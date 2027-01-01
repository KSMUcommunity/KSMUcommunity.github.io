"""Переключение сайта на новый семестр (весенний или осенний).

Обычно не нужен: автообновление (update_friend.py) само замечает новый семестр в файлах КГМУ.
Это ручная замена на случай, если автоматика ошиблась. Из GitHub Actions: Actions →
«Расписание КГМУ» → Run workflow, заполнить «Понедельник 1-й недели» и т. д. Из консоли:

    python scraper/new_semester.py --title "Весна 2026/27" --week1 2027-02-08 --weeks 18
    python scraper/new_semester.py --auto            # взять семестр из шапки свежих Excel-файлов КГМУ

Настройки устанавливаются вместе с проверенными данными.
"""
import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SEM_FILE = HERE / "semester.json"


def load():
    return json.loads(SEM_FILE.read_text("utf-8"))


def default_holidays(start: dt.date, weeks: int):
    """Нерабочие праздничные дни РФ, попадающие в семестр (+4 недели на сессию)."""
    fixed = ["01-01", "01-02", "01-03", "01-04", "01-05", "01-06", "01-07", "01-08",
             "02-23", "03-08", "05-01", "05-09", "06-12", "11-04", "12-31"]
    end = start + dt.timedelta(weeks=weeks + 4)
    out = []
    for y in range(start.year, end.year + 1):
        for md in fixed:
            d = dt.date.fromisoformat(f"{y}-{md}")
            if start <= d <= end:
                out.append(d.isoformat())
    return sorted(out)


def check(title, week1, weeks):
    try:
        d = dt.date.fromisoformat(week1)
    except ValueError:
        sys.exit(f"Дата «{week1}» не похожа на ГГГГ-ММ-ДД")
    if d.weekday() != 0:
        monday = d - dt.timedelta(days=d.weekday())
        sys.exit(f"{week1} — не понедельник. Понедельник этой недели: {monday.isoformat()}")
    if not 1 <= weeks <= 30:
        sys.exit("Число недель должно быть от 1 до 30")
    if not re.match(r"^(Осень|Весна) \d{4}/\d{2}$", title):
        print(f"! Название «{title}» необычное (ожидается, например, «Весна 2026/27») — записываю как есть")
    return d


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--title", help="Название, например «Весна 2026/27»")
    ap.add_argument("--week1", help="Понедельник 1-й учебной недели, ГГГГ-ММ-ДД")
    ap.add_argument("--weeks", type=int, help="Число учебных недель (по умолчанию как сейчас)")
    ap.add_argument("--auto", action="store_true", help="Определить название и 1-ю неделю по файлам КГМУ")
    a = ap.parse_args()
    if not (a.week1 or a.auto):
        ap.error("Укажите --week1 или --auto")
    from update_friend import update
    update(a)
