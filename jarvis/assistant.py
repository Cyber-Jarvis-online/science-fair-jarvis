"""Deterministic assistant commands with an optional local Ollama fallback."""
from __future__ import annotations

import json
import re
import urllib.request

from .briefing import build_briefing
from .policy import requires_confirmation


class Assistant:
    def __init__(self, store, config: dict):
        self.store = store
        self.config = config

    def state(self) -> dict:
        return {
            "tasks": self.store.tasks("open"),
            "events": self.store.events(),
            "messages": self.store.messages(),
            "audit": self.store.recent_audit(),
        }

    def respond(self, text: str) -> dict:
        text = (text or "").strip()
        lower = text.lower()
        if not text:
            return self._reply("Say or type a request.")
        if requires_confirmation(text):
            self.store.audit("ACTION_BLOCKED", {"request": text, "reason": "confirmation required"})
            return self._reply(
                "I can prepare that action, but I will not send, delete, purchase, share, or change an account without your confirmation.",
                needs_confirmation=True,
            )
        if any(x in lower for x in ("brief", "my day", "what's happening", "whats happening", "status")):
            briefing = build_briefing(self.state(), self.config)
            self.store.audit("BRIEFING_REQUESTED", briefing)
            return self._reply(briefing["summary"], briefing=briefing)
        match = re.match(r"(?:add|create)(?: a)? task(?: to)?\s+(.+)", text, re.I)
        if match:
            title = match.group(1).strip(" .")
            priority = "high" if any(x in lower for x in ("urgent", "important", "high priority")) else "normal"
            task = self.store.add_task(title, priority)
            return self._reply(f"Added task {task['id']}: {task['title']}.", refresh=True)
        match = re.search(r"(?:complete|finish|done with) task\s+#?(\d+)", lower)
        if match:
            try:
                task = self.store.complete_task(int(match.group(1)))
            except KeyError:
                return self._reply("I couldn't find that task.")
            return self._reply(f"Completed: {task['title']}.", refresh=True)
        if "help" in lower or "what can you do" in lower:
            return self._reply(
                "I can brief your day, manage local tasks, surface important messages and deadlines, explain my actions, and keep an audit trail. Try: add task finish poster, or brief my day."
            )
        llm = self._local_llm(text)
        if llm:
            self.store.audit("LOCAL_LLM_RESPONSE", {"request": text})
            return self._reply(llm)
        return self._reply(
            "I don't have a safe tool for that yet. I can brief your day, add a task, complete a task by number, or explain my capabilities."
        )

    @staticmethod
    def _reply(message: str, **extra) -> dict:
        return {"message": message, **extra}

    def _local_llm(self, user_text: str) -> str | None:
        llm = self.config.get("llm", {})
        if not llm.get("enabled"):
            return None
        payload = {
            "model": llm["model"],
            "stream": False,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "You are Jarvis, a concise science-fair personal assistant. You may explain and suggest, "
                        "but you cannot claim to send messages, access accounts, make purchases, or change data. "
                        "Use at most 60 words."
                    ),
                },
                {"role": "user", "content": user_text},
            ],
        }
        req = urllib.request.Request(
            llm["url"], data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"}
        )
        try:
            with urllib.request.urlopen(req, timeout=llm.get("timeout_seconds", 20)) as response:
                return json.load(response).get("message", {}).get("content", "").strip() or None
        except Exception:
            return None

