"""Human-friendly daily summary generation."""
from __future__ import annotations

from .policy import escalation_reasons


def build_briefing(state: dict, config: dict) -> dict:
    open_tasks = state.get("tasks", [])
    events = state.get("events", [])
    messages = state.get("messages", [])
    alerts = escalation_reasons(state, config)
    next_event = events[0] if events else None
    lines = [
        f"You have {len(open_tasks)} open task{'s' if len(open_tasks) != 1 else ''} and {len(messages)} unread message{'s' if len(messages) != 1 else ''}.",
    ]
    if next_event:
        lines.append(f"Your next event is {next_event['title']} at {next_event['starts_at']}.")
    if alerts:
        lines.append(f"I found {len(alerts)} item{'s' if len(alerts) != 1 else ''} that need your attention.")
    else:
        lines.append("Nothing currently crosses your escalation rules.")
    return {
        "summary": " ".join(lines),
        "open_tasks": len(open_tasks),
        "unread_messages": len(messages),
        "next_event": next_event,
        "alerts": alerts,
    }

