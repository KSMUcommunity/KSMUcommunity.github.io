"""Проверка комплекта до первой замены и откат при ошибке записи."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

import friend_export as fe

FILES = ("data/g", "schedule.json", "schedule-data.js", "scraper/semester.json")


def validate(root):
    payload = json.loads((root / "schedule.json").read_text("utf-8"))
    semester = json.loads((root / "scraper/semester.json").read_text("utf-8"))
    if payload["semester"] != {k: semester[k] for k in ("title", "week1", "weeks")}:
        raise ValueError("Разные семестры в настройках и расписании")
    if not payload["groups"] or set(payload["groups"]) != set(payload["groupMeta"]):
        raise ValueError("Проверьте список групп")
    with TemporaryDirectory() as tmp:
        expected = Path(tmp)
        fe.write_site_data(payload, expected)
        paths = {Path("data/g") / fe.group_file(g) for g in payload["groups"]}
        if len(paths) != len(payload["groups"]) or paths != {p.relative_to(root) for p in (root / "data/g").iterdir()}:
            raise ValueError("Неполный набор файлов групп")
        for path in paths | {Path("schedule-data.js")}:
            if (expected / path).read_bytes() != (root / path).read_bytes():
                raise ValueError(f"{path} не соответствует schedule.json")


def install(stage, root, semester):
    (stage / "scraper").mkdir(exist_ok=True)
    (stage / FILES[-1]).write_text(json.dumps(semester, ensure_ascii=False, indent=1) + "\n", "utf-8")
    validate(stage)
    with TemporaryDirectory(dir=root) as tmp:
        backup = Path(tmp)
        moved = []
        try:
            for name in FILES:
                print("Установка", name)
                (backup / name).parent.mkdir(exist_ok=True)
                os.replace(root / name, backup / name)
                moved.append(name)
                os.replace(stage / name, root / name)
        except BaseException:
            for name in reversed(moved):
                if (root / name).exists():
                    os.rename(root / name, stage / name)
                os.rename(backup / name, root / name)
            raise


if __name__ == "__main__":
    validate(Path(__file__).resolve().parents[1])
