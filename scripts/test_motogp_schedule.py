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
        self.today = date(2027, 1, 2)
        self.races = [
            {"date": (date(2026, 1, 2) + timedelta(days=7 * i)).isoformat()}
            for i in range(22)
        ]

    def test_all_22_local_rounds_finished(self):
        self.assertTrue(sync.season_is_complete(self.races, self.today))

    def test_repository_2027_calendar_is_not_in_off_season_yet(self):
        actual_races = sync.calendar_races()
        self.assertEqual(len(actual_races), 22)
        self.assertEqual([race["round"] for race in actual_races], list(range(1, 23)))
        self.assertTrue(all(race["date"].startswith("2027-") for race in actual_races))
        self.assertFalse(sync.season_is_complete(actual_races, date(2027, 1, 2)))

    def test_missing_round_does_not_confirm_completion(self):
        self.assertFalse(sync.season_is_complete(self.races[:-1], self.today))

    def test_duplicate_round_date_does_not_confirm_completion(self):
        races = [dict(race) for race in self.races]
        races[-1]["date"] = races[0]["date"]
        self.assertFalse(sync.season_is_complete(races, self.today))

    def test_current_weekend_is_not_finished_until_monday(self):
        races = [dict(race) for race in self.races]
        races[-1]["date"] = (self.today - timedelta(days=2)).isoformat()
        self.assertFalse(sync.season_is_complete(races, self.today))

    def test_future_round_does_not_confirm_completion(self):
        races = [dict(race) for race in self.races]
        races[-1]["date"] = (self.today + timedelta(days=10)).isoformat()
        self.assertFalse(sync.season_is_complete(races, self.today))

    def test_invalid_calendar_date_does_not_confirm_completion(self):
        races = [dict(race) for race in self.races]
        races[0]["date"] = "not-a-date"
        self.assertFalse(sync.season_is_complete(races, self.today))


if __name__ == "__main__":
    unittest.main()
