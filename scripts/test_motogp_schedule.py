"""Unit tests for safe MotoGP off-season detection."""
from __future__ import annotations
import sys
import types
import unittest
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.modules.setdefault("requests", types.ModuleType("requests"))
import update_motogp_schedule as sync

class SeasonCompletionTests(unittest.TestCase):
    def setUp(self):
        self.today = date(2026, 12, 13)
        self.races = [{"date": (date(2026, 1, 1) + timedelta(days=7 * i)).isoformat()} for i in range(22)]
        self.events = [
            {"date_start": race["date"], "date_end": (date.fromisoformat(race["date"]) + timedelta(days=3)).isoformat(), "id": str(i)}
            for i, race in enumerate(self.races)
        ]

    def test_all_22_official_rounds_finished(self):
        self.assertTrue(sync.season_is_complete(self.events, self.races, self.today))

    def test_missing_official_round_is_not_a_completed_season(self):
        self.assertFalse(sync.season_is_complete(self.events[:-1], self.races, self.today))

    def test_duplicate_official_round_is_not_a_completed_season(self):
        self.assertFalse(sync.season_is_complete(self.events + [self.events[0]], self.races, self.today))

    def test_future_or_today_event_is_not_completed(self):
        events = [dict(event) for event in self.events]
        events[-1]["date_end"] = self.today.isoformat()
        self.assertFalse(sync.season_is_complete(events, self.races, self.today))

    def test_invalid_official_end_date_is_not_completed(self):
        events = [dict(event) for event in self.events]
        events[0]["date_end"] = "not-a-date"
        self.assertFalse(sync.season_is_complete(events, self.races, self.today))

if __name__ == "__main__":
    unittest.main()
