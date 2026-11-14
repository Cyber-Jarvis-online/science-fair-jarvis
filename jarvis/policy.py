"""Escalation and action-safety policy."""
from __future__ import annotations

import re
from datetime import datetime


MONEY = re.compile(r"\$\s*([0-9][0-9,]*(?:\.\d{1,2})?)")


def money_amount(text: str) -> float:
    amounts = [float(x.replace(",", "")) for x in MONEY.findall(text or "")]
    return max(amounts, default=0.0)


def escalation_reasons(state: dict, config: dict, now: datetime | None = None) -> list[str]:
    now = now or datetime.now().astimezone()
    rules = config["escalation"]
    reasons: list[str] = []
    for message in state.get("messages", []):
        text = f"{message['subject']} {message.get('preview', '')}"
        if message.get("importance") in rules["priority_levels"]:
            reasons.append(f"Critical message from {message['sender']}: {message['subject']}")
        amount = money_amount(text)
        if amount >= rules["money_threshold"]:
            reasons.append(f"Message mentions ${amount:,.0f}, above the ${rules['money_threshold']:,.0f} escalation threshold")
    for event in state.get("events", []):
        try:
            starts = datetime.fromisoformat(event["starts_at"])
        except ValueError:
            continue
        minutes = (starts - now).total_seconds() / 60
        if 0 <= minutes <= rules["urgent_minutes"]:
            reasons.append(f"{event['title']} starts in {max(1, round(minutes))} minutes")
    for task in state.get("tasks", []):
        if task.get("priority") in rules["priority_levels"]:
            reasons.append(f"Critical task needs attention: {task['title']}")
    return list(dict.fromkeys(reasons))


def requires_confirmation(action: str) -> bool:
    """External communication, deletion, purchases, and account changes never auto-run."""
    lowered = action.lower()
    sensitive = ("send", "reply", "delete", "buy", "purchase", "pay", "login", "password", "share")
    return any(word in lowered for word in sensitive)

