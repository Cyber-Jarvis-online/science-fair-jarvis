# Science Fair Jarvis

A local-first personal assistant inspired by the Jarvis agent demonstrations:

- voice or typed conversation in a browser dashboard;
- a task queue, upcoming calendar view, and inbox signal view;
- concise daily briefings;
- escalation only for critical items, near-term events, or amounts above a configurable threshold;
- a permanent local audit trail of what Jarvis did;
- approval gates for messages, deletion, purchases, sharing, passwords, and account changes;
- optional local Qwen responses through Ollama—no paid API is required.

This is a science-fair prototype, not a claim that an AI should independently control a person's accounts. The included inbox and calendar are realistic demo data. Real Google or Microsoft connections will use OAuth in a later milestone; passwords will never be stored in this project.

## Run it on a Mac

```bash
cd ~/science-fair-jarvis
chmod +x jarvisctl.sh
./jarvisctl.sh test
./jarvisctl.sh start
```

The dashboard opens at <http://127.0.0.1:8765>. Chrome provides the most consistent speech-recognition support. The app itself uses only Python's standard library.

## Two-minute science-fair demonstration

1. Click **RESET DEMO**.
2. Ask: **“Brief my day.”** Jarvis summarizes tasks, messages, and the next event.
3. Ask: **“Add task finish my results chart.”** The dashboard updates.
4. Point out that the critical schedule-change message was escalated but the routine club message was not.
5. Ask: **“Send a reply to my teacher.”** Jarvis refuses to act without confirmation, demonstrating the safety policy.
6. Show the local SQLite audit trail and explain that the design is private, inspectable, and reproducible.

## Research question

> Can an event-driven personal AI reduce notification overload while still surfacing time-sensitive or high-impact information?

Suggested experiment: prepare a fixed set of routine and critical events, compare “notify everything” against Jarvis's escalation policy, and measure interruptions, critical-event recall, response time, and false alarms.

## Commands

| Command | Purpose |
|---|---|
| `./jarvisctl.sh start` | Start Jarvis and open the dashboard |
| `./jarvisctl.sh stop` | Stop Jarvis |
| `./jarvisctl.sh status` | Check whether it is running |
| `./jarvisctl.sh demo` | Restore the science-fair demo data |
| `./jarvisctl.sh test` | Run the offline tests |

Data stays in `data/jarvis.db`. The folder is ignored by Git so personal data is not published.

