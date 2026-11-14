#!/usr/bin/env python3
"""Local Jarvis dashboard server. Uses only the Python standard library."""
from __future__ import annotations

import json
import mimetypes
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from jarvis.assistant import Assistant
from jarvis.briefing import build_briefing
from jarvis.policy import escalation_reasons
from jarvis.store import Store

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
CONFIG = json.loads((ROOT / "config.json").read_text())
STORE = Store(ROOT / "data" / "jarvis.db")
ASSISTANT = Assistant(STORE, CONFIG)


def state() -> dict:
    current = ASSISTANT.state()
    current["briefing"] = build_briefing(current, CONFIG)
    current["alerts"] = escalation_reasons(current, CONFIG)
    current["assistant"] = {"name": CONFIG["name"], "version": "0.1.0", "mode": "LOCAL DEMO"}
    return current


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        return

    def _json(self, payload: dict, status: int = 200):
        body = json.dumps(payload, default=str).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        return json.loads(self.rfile.read(length) or b"{}")

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/state":
            return self._json(state())
        if path == "/api/health":
            return self._json({"ok": True, "mode": "local"})
        target = STATIC / ("index.html" if path == "/" else path.lstrip("/"))
        try:
            resolved = target.resolve()
            if STATIC.resolve() not in resolved.parents and resolved != STATIC.resolve():
                raise FileNotFoundError
            data = resolved.read_bytes()
        except (FileNotFoundError, IsADirectoryError):
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(resolved.name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            body = self._body()
            if path == "/api/chat":
                return self._json(ASSISTANT.respond(body.get("message", "")))
            if path == "/api/tasks":
                task = STORE.add_task(body.get("title", ""), body.get("priority", "normal"), body.get("due_at"))
                return self._json({"task": task}, 201)
            match = re.fullmatch(r"/api/tasks/(\d+)/complete", path)
            if match:
                return self._json({"task": STORE.complete_task(int(match.group(1)))})
            if path == "/api/demo/reset":
                STORE.reset_demo()
                return self._json({"ok": True, "state": state()})
            return self._json({"error": "not found"}, 404)
        except (ValueError, KeyError, json.JSONDecodeError) as error:
            return self._json({"error": str(error)}, 400)


def main():
    port = int(os.environ.get("JARVIS_PORT", "8765"))
    if not STORE.tasks() and not STORE.events() and not STORE.messages(False):
        STORE.reset_demo()
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Jarvis is ready at http://127.0.0.1:{port}")
    print("Local demo mode: no email, calendar, or external actions are connected.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

