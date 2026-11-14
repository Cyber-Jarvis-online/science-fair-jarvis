"""SQLite persistence for tasks, calendar events, messages, and audit events."""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any


class Store:
    def __init__(self, path: str | Path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(self.path, check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self._schema()

    def _schema(self) -> None:
        self.db.executescript(
            """
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS tasks (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              title TEXT NOT NULL,
              priority TEXT NOT NULL DEFAULT 'normal',
              due_at TEXT,
              status TEXT NOT NULL DEFAULT 'open',
              created_at TEXT NOT NULL,
              completed_at TEXT
            );
            CREATE TABLE IF NOT EXISTS calendar_events (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              title TEXT NOT NULL,
              starts_at TEXT NOT NULL,
              location TEXT,
              source TEXT NOT NULL DEFAULT 'local'
            );
            CREATE TABLE IF NOT EXISTS inbox (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              sender TEXT NOT NULL,
              subject TEXT NOT NULL,
              preview TEXT NOT NULL DEFAULT '',
              importance TEXT NOT NULL DEFAULT 'normal',
              received_at TEXT NOT NULL,
              handled INTEGER NOT NULL DEFAULT 0
            );
            CREATE TABLE IF NOT EXISTS audit (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              ts TEXT NOT NULL,
              kind TEXT NOT NULL,
              detail TEXT NOT NULL
            );
            """
        )
        self.db.commit()

    @staticmethod
    def now() -> str:
        return datetime.now().astimezone().isoformat(timespec="seconds")

    def audit(self, kind: str, detail: Any) -> None:
        payload = detail if isinstance(detail, str) else json.dumps(detail, sort_keys=True)
        self.db.execute("INSERT INTO audit(ts, kind, detail) VALUES(?,?,?)", (self.now(), kind, payload))
        self.db.commit()

    def add_task(self, title: str, priority: str = "normal", due_at: str | None = None) -> dict:
        title = title.strip()
        if not title:
            raise ValueError("Task title cannot be empty")
        if priority not in {"low", "normal", "high", "critical"}:
            raise ValueError("Invalid priority")
        cur = self.db.execute(
            "INSERT INTO tasks(title, priority, due_at, created_at) VALUES(?,?,?,?)",
            (title, priority, due_at, self.now()),
        )
        self.db.commit()
        self.audit("TASK_CREATED", {"id": cur.lastrowid, "title": title, "priority": priority})
        return self.task(cur.lastrowid)

    def task(self, task_id: int) -> dict:
        row = self.db.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone()
        if not row:
            raise KeyError(task_id)
        return dict(row)

    def complete_task(self, task_id: int) -> dict:
        if self.task(task_id)["status"] == "done":
            return self.task(task_id)
        self.db.execute(
            "UPDATE tasks SET status='done', completed_at=? WHERE id=?", (self.now(), task_id)
        )
        self.db.commit()
        self.audit("TASK_COMPLETED", {"id": task_id})
        return self.task(task_id)

    def tasks(self, status: str | None = None) -> list[dict]:
        if status:
            rows = self.db.execute(
                "SELECT * FROM tasks WHERE status=? ORDER BY CASE priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 ELSE 2 END, id",
                (status,),
            ).fetchall()
        else:
            rows = self.db.execute("SELECT * FROM tasks ORDER BY id DESC").fetchall()
        return [dict(r) for r in rows]

    def add_event(self, title: str, starts_at: str, location: str = "", source: str = "local") -> dict:
        cur = self.db.execute(
            "INSERT INTO calendar_events(title, starts_at, location, source) VALUES(?,?,?,?)",
            (title.strip(), starts_at, location.strip(), source),
        )
        self.db.commit()
        self.audit("EVENT_CREATED", {"id": cur.lastrowid, "title": title})
        return dict(self.db.execute("SELECT * FROM calendar_events WHERE id=?", (cur.lastrowid,)).fetchone())

    def events(self) -> list[dict]:
        rows = self.db.execute(
            "SELECT * FROM calendar_events WHERE starts_at >= ? ORDER BY starts_at LIMIT 20", (self.now(),)
        ).fetchall()
        return [dict(r) for r in rows]

    def add_message(self, sender: str, subject: str, preview: str = "", importance: str = "normal") -> dict:
        cur = self.db.execute(
            "INSERT INTO inbox(sender, subject, preview, importance, received_at) VALUES(?,?,?,?,?)",
            (sender, subject, preview, importance, self.now()),
        )
        self.db.commit()
        self.audit("MESSAGE_RECEIVED", {"id": cur.lastrowid, "subject": subject, "importance": importance})
        return dict(self.db.execute("SELECT * FROM inbox WHERE id=?", (cur.lastrowid,)).fetchone())

    def messages(self, unhandled_only: bool = True) -> list[dict]:
        sql = "SELECT * FROM inbox"
        if unhandled_only:
            sql += " WHERE handled=0"
        sql += " ORDER BY received_at DESC LIMIT 30"
        return [dict(r) for r in self.db.execute(sql).fetchall()]

    def recent_audit(self, limit: int = 30) -> list[dict]:
        return [dict(r) for r in self.db.execute("SELECT * FROM audit ORDER BY id DESC LIMIT ?", (limit,)).fetchall()]

    def reset_demo(self) -> None:
        self.db.executescript("DELETE FROM tasks; DELETE FROM calendar_events; DELETE FROM inbox; DELETE FROM audit;")
        self.db.commit()
        now = datetime.now().astimezone()
        self.add_task("Finish science-fair hypothesis board", "high", (now + timedelta(hours=2)).isoformat(timespec="minutes"))
        self.add_task("Practice the two-minute Jarvis demonstration", "normal", (now + timedelta(days=1)).isoformat(timespec="minutes"))
        self.add_event("Science fair check-in", (now + timedelta(hours=1)).isoformat(timespec="minutes"), "Lab 204", "demo")
        self.add_event("Project rehearsal", (now + timedelta(days=1, hours=2)).isoformat(timespec="minutes"), "Library", "demo")
        self.add_message("Ms. Rivera", "Science fair schedule changed", "Check-in moved thirty minutes earlier.", "critical")
        self.add_message("Robotics Club", "Saturday meeting", "Bring the sensor kit if you can.", "normal")
        self.audit("DEMO_RESET", {"ready": True})

