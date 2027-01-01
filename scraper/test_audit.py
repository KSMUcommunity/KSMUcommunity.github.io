import datetime as dt
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import openpyxl

import friend_export as fe
import parse
import release
import semester_auto

ROOT = Path(__file__).resolve().parents[1]


def occurrences(events, week1):
    for e in events:
        for w in e["weeks"]:
            date = (week1 + dt.timedelta(days=7*(w-1) + e["day"])).isoformat()
            if e["dateStart"] <= date <= e["dateEnd"]:
                yield date, e["start"], e["end"]


class Audit(unittest.TestCase):
    def test_winter(self):
        data = json.loads((ROOT / "schedule.json").read_text())
        if data["semester"]["week1"] != "2026-08-31":
            self.skipTest("Контрольный семестр завершён")
        rows = json.loads((ROOT / "scraper/winter_2026.json").read_text())
        self.assertEqual(len(rows), 37)
        total = 0
        for g, span, before, plan in rows:
            start, *end = map(int, span.split("–"))
            events = [e for e in data["groups"][g] if e["lessonType"] == "cycle"
                      and start <= e["row"] <= (end or [start])[0]]
            dates = list(occurrences(events, dt.date(2026, 8, 31)))
            self.assertEqual(len(dates), int(plan), g)
            self.assertFalse({d for d, *_ in dates} & fe.HOLIDAYS, g)
            if g == "1401":
                self.assertIn(("2027-01-15", "08:00", "10:25"), dates)
            total += len(dates)
        self.assertEqual(total, 329)

    def test_ranges(self):
        for dash in "-–—":
            self.assertEqual(parse.parse_entry(f"Физика (2 {dash} 4)")["w"], [2,3,4])
        self.assertEqual([x.day for x in fe.cycle_dates("02.09.2026, 04.09.2026;05.09.2026", "test")], [2,4,5])
        self.assertEqual(fe.cycle_dates("31.12.2026", "test"), [dt.date(2026,12,31)])

    def test_merged(self):
        with TemporaryDirectory() as tmp, patch.object(fe, "WEEK1", dt.date(2026,8,31)), \
             patch.object(fe, "MAX_WEEK", 22), patch.object(parse, "HOLIDAYS", {f"2027-01-0{i}" for i in range(1,9)} | {"2026-12-31"}):
            path = Path(tmp)/"cycles.xlsx"
            wb = openpyxl.Workbook()
            ws = wb.active
            ws.append(["Группа","Дисциплина","Даты","Начало","Окончание","Суммарное"])
            ws.append(["1401","МК","28.12.2026 — 14.01.2027","08:00","12:50",8])
            ws.append([None,None,"15.01.2027",None,"10:25"])
            for c in "ABF":
                ws.merge_cells(f"{c}2:{c}3")
            wb.save(path)
            dates = list(occurrences(fe.parse_cycles(path, {"1401"}, {})["1401"], fe.WEEK1))
            self.assertEqual(len(dates),8)
            self.assertIn(("2027-01-15","08:00","10:25"), dates)
            ws["F2"] = 9
            wb.save(path)
            with self.assertRaisesRegex(ValueError, "план 9, получено 8"):
                fe.parse_cycles(path, {"1401"}, {})

    def test_headers(self):
        with TemporaryDirectory() as tmp:
            raw = Path(tmp)
            for names in [["весенний"]+["?"]*9, ["весенний"]*4+["осенний"], ["весенний"]*5]:
                manifest = []
                for i, season in enumerate(names):
                    wb = openpyxl.Workbook()
                    wb.active["A1"] = season + " семестр 2026/2027"
                    manifest.append({"fn":f"{i}.xlsx"})
                    wb.save(raw/manifest[-1]["fn"])
                if len(set(names)) > 1:
                    with self.assertRaises(ValueError):
                        semester_auto.detect(raw, manifest)
                else:
                    self.assertEqual(semester_auto.detect(raw, manifest)["title"], "Весна 2026/27")

    def test_rollback(self):
        for step in range(8):
            with TemporaryDirectory() as tmp:
                root, stage = Path(tmp)/"old", Path(tmp)/"new"
                for folder in (root,stage):
                    for name in release.FILES:
                        path = folder / name
                        path.parent.mkdir(parents=True,exist_ok=True)
                        path.write_text(folder.name)
                calls = iter(range(8))

                def replace(a,b):
                    if next(calls)==step:
                        raise OSError("test")
                    a.rename(b)

                with patch.object(release,"validate"), patch.object(release.os,"replace",replace), self.assertRaises(OSError):
                    release.install(stage,root,{})
                for name in release.FILES:
                    self.assertEqual((root/name).read_text(),"old")
