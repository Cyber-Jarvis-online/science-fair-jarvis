import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path

from jarvis.assistant import Assistant
from jarvis.briefing import build_briefing
from jarvis.policy import escalation_reasons, money_amount, requires_confirmation
from jarvis.store import Store


CONFIG = {
    "escalation": {"money_threshold": 2000, "urgent_minutes": 30, "priority_levels": ["critical"]},
    "llm": {"enabled": False},
}


class JarvisTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = Store(Path(self.tmp.name) / "test.db")
        self.assistant = Assistant(self.store, CONFIG)

    def tearDown(self):
        self.store.db.close()
        self.tmp.cleanup()

    def test_add_and_complete_task(self):
        result = self.assistant.respond("add task finish the display board")
        self.assertIn("Added task", result["message"])
        task_id = self.store.tasks("open")[0]["id"]
        result = self.assistant.respond(f"complete task {task_id}")
        self.assertIn("Completed", result["message"])
        self.assertEqual([], self.store.tasks("open"))

    def test_critical_message_escalates(self):
        self.store.add_message("Teacher", "Room changed", "Come to room 204", "critical")
        state = self.assistant.state()
        self.assertIn("Critical message", escalation_reasons(state, CONFIG)[0])

    def test_large_amount_escalates(self):
        self.store.add_message("Vendor", "Quote", "The equipment costs $2,450.", "normal")
        self.assertTrue(any("threshold" in x for x in escalation_reasons(self.assistant.state(), CONFIG)))

    def test_upcoming_event_escalates(self):
        start = (datetime.now().astimezone() + timedelta(minutes=12)).isoformat()
        self.store.add_event("Judge check-in", start)
        self.assertTrue(any("starts in" in x for x in escalation_reasons(self.assistant.state(), CONFIG)))

    def test_briefing_counts(self):
        self.store.add_task("Poster")
        briefing = build_briefing(self.assistant.state(), CONFIG)
        self.assertEqual(1, briefing["open_tasks"])

    def test_external_action_requires_confirmation(self):
        self.assertTrue(requires_confirmation("send an email to my teacher"))
        result = self.assistant.respond("send an email to my teacher")
        self.assertTrue(result["needs_confirmation"])

    def test_money_parser(self):
        self.assertEqual(12345.67, money_amount("Estimate: $12,345.67"))


if __name__ == "__main__":
    unittest.main()

