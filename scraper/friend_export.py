"""Экспорт расписания в формат сайта KGMU Community (kgmu-v8-multigroup).

    python scraper/friend_export.py --raw raw --template site-template/schedule.json --out out/

Берёт список групп, programs и groupMeta из текущего schedule.json сайта (template),
а сами занятия — из Excel-файлов КГМУ, разобранных нашим парсером.
Пишет schedule.json и schedule-data.js (встроенная копия для index.html).
"""
import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

import openpyxl

sys.path.insert(0, str(Path(__file__).parent))
import parse as P  # noqa: E402
from parse import HOLIDAYS, clean, fmt_time, parse_file, to_date  # noqa: E402

# Семестр: понедельник 1-й недели, число недель, название — в scraper/semester.json
SEMESTER = json.loads((Path(__file__).resolve().parent / "semester.json").read_text("utf-8"))
WEEK1 = dt.date.fromisoformat(SEMESTER["week1"])
MAX_WEEK = int(SEMESTER["weeks"])


def use_semester(sem):
    """Собрать расписание под другой семестр (автоопределение в update_friend.py)."""
    global SEMESTER, WEEK1, MAX_WEEK
    SEMESTER, WEEK1, MAX_WEEK = dict(sem), dt.date.fromisoformat(sem["week1"]), int(sem["weeks"])
    HOLIDAYS.clear()
    HOLIDAYS.update(sem.get("holidays", []))
PROGRAM_BY_PROG = {"Лечебное дело": "lechebnoe", "Педиатрия": "pediatriya", "Стоматология": "stomatologiya",
                   "Медико-профилактическое дело": "medprof", "Фармация": "farmaciya",
                   "Медицинская биофизика": "biofizika", "Медицинская биохимия": "biohimiya",
                   "Психология (бакалавриат)": "psihologiya", "Сестринское дело (очн.)": "sestrinskoe",
                   "Социальная работа (бакалавриат, очн.)": "socrabota"}
PROGRAM_LABELS = {"lechebnoe": "Лечебное дело", "pediatriya": "Педиатрия", "stomatologiya": "Стоматология",
                  "medprof": "Медико-профилактическое дело", "farmaciya": "Фармация",
                  "biofizika": "Медицинская биофизика", "biohimiya": "Медицинская биохимия",
                  "psihologiya": "Психология", "sestrinskoe": "Сестринское дело", "socrabota": "Социальная работа"}
PROGRAM_ORDER = list(PROGRAM_LABELS)
_NORM = {re.sub(r"[\s\u00a0]+", "", k).lower(): v for k, v in PROGRAM_BY_PROG.items()}


def prog_of(name):
    """Направление по названию со страницы вуза (без учёта пробелов и переносов строк)."""
    return _NORM.get(re.sub(r"[\s\u00a0]+", "", str(name)).lower())


def gkey(g):
    d = re.sub(r"\D", "", g)
    return (len(d), d, g)


def week_of(d):
    return (d - WEEK1).days // 7 + 1


def grid_event(e, short_names):
    title = e.get("tf") or e.get("t", "")
    weeks = sorted(w for w in e.get("w", []) if 1 <= w <= MAX_WEEK)
    loc = e.get("l") or e.get("lraw") or ""
    lec = bool(e.get("lec0")) or e.get("k") == "lec"
    if e.get("ts"):  # тема занятия с описанием (1103/1203/1303): название — тема, описание — в topic
        return {**grid_event({k: v for k, v in e.items() if k != "ts"}, short_names),
                "subject": e["ts"], "fullSubject": e["ts"], "topic": title}
    return {
        "day": e["d"], "start": e["s"], "end": e["e"], "row": e.get("row", 0),
        "subject": e.get("ts") or short_names.get(title, title), "fullSubject": title,
        "lecture": lec, "teacher": e.get("p", "") or "",
        "location": loc, "shortLocation": loc,
        "weeks": weeks, "subgroup": str(e["sg"]) if e.get("sg") else None,
        "weekSpec": e.get("ws", ""), "lessonType": "lecture" if lec else "practice",
    }


def cycle_dates(value, source):
    """Только интервал подразумевает рабочие дни. В списке каждая дата явная."""
    if isinstance(value, dt.date):
        value = value.strftime("%d.%m.%Y")
    days = set()
    for item in re.split(r"[,;\n]+", str(value).strip()):
        parts = re.split(r"[-–—−]", item.strip())
        if len(parts) > 2:
            raise ValueError(f"{source}: {value!r}")
        try:
            dates = [dt.datetime.strptime(x.strip(), "%d.%m.%Y").date() for x in parts]
        except ValueError as exc:
            raise ValueError(f"{source}: не разобраны даты {value!r}") from exc
        a, b = dates[0], dates[-1]
        if a == b:
            if a.isoformat() in HOLIDAYS:
                print(f"::warning::{source}: явно назначен праздник {a}")
            days.add(a)
        elif a < b:
            days.update(P.daterange_weekdays(a, b))
        else:
            raise ValueError(f"{source}: обратный интервал {value}")
    return sorted(days)


def parse_cycles(path, wanted, short_names):
    """Циклы: блок = строка с дисциплиной + строки-продолжения с отдельными датами."""
    wb = openpyxl.load_workbook(path, data_only=True)
    out = {}
    for ws in wb.worksheets:
        hdr, hdr_row = None, None
        for row in ws.iter_rows(min_row=1, max_row=30):
            names = [clean(c.value) if c.value else "" for c in row]
            if "Группа" in names and "Дисциплина" in names:
                hdr = {n: i for i, n in enumerate(names) if n}
                hdr_row = row[0].row
                break
        if not hdr:
            continue
        col = lambda name: next((i for n, i in hdr.items() if n.startswith(name)), None)  # noqa: E731
        cg, cd, cp, cl, cr, cn, cdt, cs, ce = (col("Группа"), col("Дисциплина"), col("Преподаватель"), col("Локация"),
                                               col("Помещение"), col("Суммарное"), col("Даты"), col("Начало"), col("Окончание"))
        grp, block = None, None
        merged = {}
        for rng in ws.merged_cells.ranges:
            top = ws.cell(rng.min_row, rng.min_col).value
            for rr in range(rng.min_row, rng.max_row + 1):
                for cc in range(rng.min_col, rng.max_col + 1):
                    merged[(rr, cc)] = top

        # Объединённое поле количества задаёт границы блока независимо
        # от того, повторяется ли название дисциплины в продолжении.
        count_rows = {}
        for rng in ws.merged_cells.ranges:
            if cn is not None and rng.min_col == cn + 1:
                for r in range(rng.min_row, rng.max_row + 1):
                    count_rows[r] = (rng.min_row, rng.max_row)
        totals = {}
        for row in ws.iter_rows(min_row=hdr_row + 1):
            r = row[0].row

            def get(i):
                if i is not None:
                    return merged.get((r, i + 1), row[i].value)

            if get(cg) and re.match(r"^\d{3,5}", clean(get(cg))):
                current = clean(get(cg))
                if current != grp:
                    grp, block = current, None
            if grp not in wanted:
                continue
            dates = get(cdt)
            if dates in (None, "") and not get(cd):
                continue
            source = f"{path} / {ws.title} / {grp} / строка {r}"
            if not dates or not (get(cd) or block):
                raise ValueError(f"{source}: нет даты или дисциплины")
            days = cycle_dates(dates, source)
            if not days or any(not 1 <= week_of(d) <= MAX_WEEK for d in days):
                raise ValueError(f"{source}: нет учебных дат или выход за пределы семестра")
            prev = block if block and not row[cd].value else {}
            loc = ", ".join(clean(x) for x in (get(cl), get(cr)) if x)
            first, last = count_rows.get(r, (r, r))
            cnt = get(cn)
            if cnt is None and prev:
                first, last, cnt = prev["first"], r, prev["count"]
            count = int(cnt) if cnt is not None else None
            block = {"row": r, "first": first, "count": count, "days": days,
                     "title": clean(get(cd) or prev["title"]),
                     "teacher": clean(get(cp)) if get(cp) else prev.get("teacher", ""),
                     "location": loc or prev.get("location", ""),
                     "d1": days[0], "d2": days[-1],
                     "start": fmt_time(get(cs)) or prev.get("start"),
                     "end": fmt_time(get(ce)) or prev.get("end")}
            if not block["start"] or not block["end"] or block["start"] >= block["end"]:
                raise ValueError(f"{source}: неверное время")
            totals[grp, first] = (last, count, totals.get((grp, first), (0, 0, 0))[2] + len(days))
            out.setdefault(grp, []).append(block)
        for (g, first), (last, count, actual) in totals.items():
            if count is not None and actual != count:
                raise ValueError(f"{path} / {ws.title} / {g} / строки {first}–{last}: план {count}, получено {actual}")
    res = {}
    for g, blocks in out.items():
        for b in blocks:
            for wd in sorted({d.weekday() for d in b["days"]}):
                weeks = sorted({week_of(d) for d in b["days"] if d.weekday() == wd})
                ev = {"day": wd, "start": b["start"], "end": b["end"], "row": b["row"],
                      "subject": b["title"], "fullSubject": b["title"], "lecture": False,
                      "teacher": b["teacher"], "location": b["location"], "shortLocation": b["location"],
                      "weeks": weeks, "subgroup": None, "weekSpec": str(b["row"]), "lessonType": "cycle",
                      "dateStart": b["d1"].isoformat(), "dateEnd": b["d2"].isoformat()}
                if b["count"] is not None:
                    ev["cycleSourceCount"] = b["count"]
                ev["cycleNeedsVerification"] = True
                ev["cycleRange"] = f"{b['d1']:%d.%m.%Y} — {b['d2']:%d.%m.%Y}"
                res.setdefault(g, []).append(ev)
    return res


def export(raw: Path, template: dict, out: Path, all_groups: bool = True):
    # новый семестр: группы без занятий убираем, а не останавливаем обновление
    new_semester = (template.get("semester") or {}).get("week1", "2026-08-31") != SEMESTER["week1"]
    groups_wanted = set(template["groups"])
    dev_groups = {g for g, evs in template["groups"].items() if not evs}
    short_names = {}
    for evs in template["groups"].values():
        for e in evs:
            if e.get("fullSubject") and e.get("subject") and e["subject"] != e["fullSubject"]:
                short_names[e["fullSubject"]] = e["subject"]
    manifest = json.loads((raw / "manifest.json").read_text("utf-8"))
    import semester_auto
    manifest = [m for m in manifest if prog_of(m["prog"]) and m["fn"].lower().endswith(".xlsx")]
    det = semester_auto.detect(raw, manifest)
    if not det or det["title"] != SEMESTER["title"] or abs((dt.date.fromisoformat(det["week1"]) - WEEK1).days) > 28:
        raise ValueError(f"Источники не соответствуют семестру {SEMESTER['title']}")
    required = {(meta["program"], meta["course"], "cycle" if e["lessonType"] == "cycle" else "grid")
                for g, meta in template["groupMeta"].items() for e in template["groups"][g]}
    covered = set()
    result = {g: [] for g in groups_wanted}
    used_sources = {}
    new_meta = {}  # группы, которых ещё нет на сайте: program/course
    parsed = {}
    for m in manifest:
        try:
            parsed[m["fn"]] = parse_file(raw / m["fn"])
        except ValueError as exc:
            raise ValueError(f"{m['fn']}: {exc}") from exc
    if all_groups:  # сначала узнаём все группы нужных направлений
        for m in manifest:
            prog = prog_of(m["prog"])
            if not prog or not m["fn"].lower().endswith(".xlsx"):
                continue
            _, res, _ = parsed[m["fn"]]
            for g, v in res.items():
                if g not in groups_wanted:
                    nm = new_meta.setdefault(g, {"program": prog, "course": str(v["course"] or "1")})
                    if v["course"]:
                        nm["course"] = str(v["course"])
        groups_wanted |= set(new_meta)
        for g in new_meta:
            result.setdefault(g, [])
    for m in manifest:
        if not prog_of(m["prog"]) or not m["fn"].lower().endswith(".xlsx"):
            continue
        if not all_groups and prog_of(m["prog"]) not in template["programs"]:
            continue
        path = raw / m["fn"]
        first = openpyxl.load_workbook(path, read_only=True).worksheets[0]
        is_cycle = "ЦИКЛ" in str(first["B2"].value or "").upper()
        first.parent.close()
        if is_cycle:
            part = parse_cycles(path, groups_wanted, short_names)
            for g in part:
                meta = template["groupMeta"].get(g) or new_meta[g]
                covered.add((prog_of(m["prog"]), meta["course"], "cycle"))
            for g, evs in part.items():
                result[g].extend(evs)
                used_sources.setdefault(g, m["fn"])
            continue
        _, res, _ = parsed[m["fn"]]
        for g, v in res.items():
            if g in groups_wanted:  # «пустые» группы тоже разбираем: раньше они скрывались навсегда (1103/1203/1303)
                if v["events"]:
                    meta = template["groupMeta"].get(g) or new_meta[g]
                    covered.add((prog_of(m["prog"]), meta["course"], "grid"))
                for e in v["events"]:
                    if not e.get("w"):
                        raise ValueError(f"{path} / {g} / строка {e.get('row')}: не определены недели")
                    only = re.search(r"\{гр\.?\s*([^}]*)\}", e.get("tf") or e.get("t", ""))
                    if only and g not in [x.strip() for x in only.group(1).split(",")]:
                        continue  # занятие только для перечисленных групп
                    result[g].append(grid_event(e, short_names))
                used_sources.setdefault(g, m["fn"])
    problems = [f"Нет источника: {prog}, курс {course}, {kind}" for prog, course, kind in sorted(required - covered)]
    gone = []
    for g in groups_wanted:
        if g in dev_groups and not any(e["weeks"] for e in result[g]):
            result[g] = []  # группа была пустой и в источнике по-прежнему нет занятий — остаётся «в разработке»
            continue
        seen, uniq = set(), []
        for e in result[g]:
            if not e["weeks"]:
                continue
            k = json.dumps(e, sort_keys=True, ensure_ascii=False)
            if k not in seen:
                seen.add(k)
                uniq.append(e)
        uniq.sort(key=lambda e: (e["day"], e["start"], e["row"]))
        result[g] = uniq
        if not uniq and g in new_meta:
            continue  # новая группа без занятий в пределах семестра — не показываем
        if not uniq and new_semester:
            gone.append(g)
            continue
        if not uniq:
            problems.append(f"группа {g}: не найдено ни одного занятия")
        if len(uniq) > 1500:
            problems.append(f"группа {g}: слишком много занятий ({len(uniq)})")
    if gone and len(gone) > 0.3 * len(template["groups"]):
        problems.append(f"в новом семестре нет занятий у {len(gone)} групп из {len(template['groups'])} — похоже, файлы КГМУ ещё не опубликованы")
    if problems:
        raise SystemExit("Экспорт остановлен, сайт оставит прошлые данные:\n  " + "\n  ".join(problems))
    if gone:
        print(f"Новый семестр: убираю группы без занятий: {', '.join(sorted(gone, key=gkey))}")
    meta = {g: m for g, m in json.loads(json.dumps(template["groupMeta"])).items() if g not in gone}
    programs = json.loads(json.dumps(template["programs"]))
    for prog in programs.values():
        for c in prog["courses"].values():
            for st in list(c):
                c[st] = [g for g in c[st] if g not in gone]
    order = [g for g in template["groups"] if g not in gone]
    added = sorted((g for g in new_meta if result.get(g)),
                   key=lambda g: (PROGRAM_ORDER.index(new_meta[g]["program"]), int(new_meta[g]["course"]), gkey(g)))
    for g in added:
        nm = new_meta[g]
        stream = P.GROUP_STREAMS.get(g, "1")
        meta[g] = {"program": nm["program"], "course": nm["course"], "stream": stream,
                   "source": used_sources.get(g, ""), "signed": template.get("signed"),
                   "hasCycles": any(e["lessonType"] == "cycle" for e in result[g])}
        prog = programs.setdefault(nm["program"], {"label": PROGRAM_LABELS[nm["program"]], "courses": {}})
        lst = prog["courses"].setdefault(nm["course"], {}).setdefault(stream, [])
        if g not in lst:
            lst.append(g)
        order.append(g)
    for prog in programs.values():
        prog["courses"] = {c: {st: sorted(gs, key=gkey) for st, gs in sorted(v.items())}
                           for c, v in sorted(prog["courses"].items(), key=lambda kv: int(kv[0]))}
    programs = {k: programs[k] for k in sorted(programs, key=lambda k: PROGRAM_ORDER.index(k) if k in PROGRAM_ORDER else 99)}
    for g, fn in used_sources.items():
        if g in meta:
            meta[g]["source"] = fn
    payload = {"format": "kgmu-v8-multigroup", "version": (template.get("version", "8.5").split("-auto")[0]) + "-auto",
               "updated": dt.date.today().isoformat(), "signed": template.get("signed"),
               "semester": {k: SEMESTER[k] for k in ("title", "week1", "weeks")},
               "programs": programs, "groupMeta": meta,
               "groups": {g: result[g] for g in order}}
    out.mkdir(parents=True, exist_ok=True)
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    (out / "schedule.json").write_text(body, "utf-8")
    write_site_data(payload, out)
    print(f"✓ {sum(len(v) for v in payload['groups'].values())} занятий в {len(payload['groups'])} группах → {out}")
    return payload


def group_file(gid):
    """Имя файла группы: латиница, цифры и «-» как есть, остальное — uXXXX (то же правило в index.html, kgGroupSrc)."""
    return "".join(c if (c.isascii() and c.isalnum()) or c == "-" else "u%04x" % ord(c) for c in gid) + ".js"


def write_site_data(payload, out):
    """Для сайта: лёгкий schedule-data.js (список групп, направления, семестр, версии файлов)
    и data/g/<группа>.js с расписанием одной группы — сайт грузит только свою группу (~35 КБ вместо 8 МБ).
    schedule.json (все группы целиком) пишется отдельно — его читают бот и экспорт."""
    import base64, hashlib, shutil
    J = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    gdir = out / "data" / "g"
    if gdir.exists():
        shutil.rmtree(gdir)
    gdir.mkdir(parents=True)
    vers, integrity = {}, {}
    for gid, events in payload["groups"].items():
        body = J(events)
        vers[gid] = hashlib.sha1(body.encode("utf-8")).hexdigest()[:8]
        target = gdir / group_file(gid)
        target.write_text(
            "KGMU_EMBEDDED_GROUPS[" + J(gid) + "]=" + body + ";KGMU_LOADED[" + J(gid) + "]=1;\n", "utf-8")
        integrity[gid] = "sha256-" + base64.b64encode(hashlib.sha256(target.read_bytes()).digest()).decode()
    (out / "schedule-data.js").write_text(
        "/* Список групп и служебные данные; расписание каждой группы — в data/g/<группа>.js. Собрано автоматически. */\n"
        "window.KGMU_EMBEDDED_GROUPS=" + J({g: [] for g in payload["groups"]}) + ";\n"
        "window.KGMU_LOADED={};\n"
        "window.KGMU_GROUP_V=" + J(vers) + ";\n"
        "window.KGMU_INTEGRITY=" + J(integrity) + ";\n"
        # группы без занятий — сайт показывает заставку «В разработке» (раньше список был вписан в index.html)
        "window.KGMU_DEV_GROUPS=" + J(sorted(g for g, ev in payload["groups"].items() if not ev)) + ";\n"
        "window.KGMU_DATA_UPDATED=" + J(payload.get("updated")) + ";\n"
        "window.KGMU_PROGRAMS=" + J(payload["programs"]) + ";\n"
        "window.KGMU_GROUP_INFO=" + J(payload["groupMeta"]) + ";\n"
        "window.KGMU_SEMESTER=" + J(payload["semester"]) + ";\n",
        "utf-8")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True)
    ap.add_argument("--template", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    export(Path(a.raw), json.loads(Path(a.template).read_text("utf-8")), Path(a.out))
