"""Razčlenitev izpitne pole (naloge, točke, slike) in navodil za ocenjevanje (rešitve).

Knjižnica za build.py. Zahteva PyMuPDF (pip install pymupdf).
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

import pymupdf

NOISE = [
    re.compile(r"^\*M\d+\*$"),
    re.compile(r"^\d+\s*/\s*\d+$"),
    re.compile(r"^OBRNITE LIST\.?$", re.I),
    re.compile(r"^Prazna stran", re.I),
    re.compile(r"V sivo polje ne pišite", re.I),
    re.compile(r"Scientia Est Potentia", re.I),
    re.compile(r"^M\d{3}-\d{3}-\d-\d\w*$"),
    re.compile(r"Državni izpitni center|Vse pravice pridržane|Vse pravice pridrzane", re.I),
]
POINTS = re.compile(r"\((\d+)\s*to[čc]k[aeiu]*\)", re.I)
BLANK = re.compile(r"[_…]{3,}|\.{6,}")


@dataclass
class Line:
    page: int
    y0: float
    y1: float
    x0: float
    x1: float
    text: str


@dataclass
class Figure:
    page: int
    bbox: tuple[float, float, float, float]
    caption: int | None = None


@dataclass
class Task:
    number: int
    section: str
    page: int
    y0: float
    lines: list[Line] = field(default_factory=list)
    points: int | None = None
    end_page: int = 0
    figures: list[Figure] = field(default_factory=list)
    priloga: list[int] = field(default_factory=list)

    @property
    def text(self) -> str:
        out: list[str] = []
        for ln in self.lines:
            t = BLANK.sub("…", ln.text).strip()
            if t and t.strip("…: ") != "":
                out.append(t)
        return "\n".join(out)


def is_noise(text: str) -> bool:
    return any(p.search(text) for p in NOISE)


def page_lines(doc: pymupdf.Document) -> list[Line]:
    lines: list[Line] = []
    for pno, page in enumerate(doc):
        for block in page.get_text("dict")["blocks"]:
            if block.get("type") != 0:
                continue
            for ln in block["lines"]:
                if abs(ln["dir"][1]) > 0.1:  # navpično besedilo (siv rob)
                    continue
                text = "".join(s["text"] for s in ln["spans"]).strip()
                if not text or is_noise(text):
                    continue
                x0, y0, x1, y1 = ln["bbox"]
                lines.append(Line(pno, y0, y1, x0, x1, re.sub(r"\s+", " ", text)))
    # branje v vrstnem redu: stran, nato y (bloki so lahko v poljubnem vrstnem redu)
    lines.sort(key=lambda l: (l.page, round(l.y0 / 3), l.x0))
    return lines


def parse_tasks(doc: pymupdf.Document) -> tuple[list[Task], list[Line]]:
    """Vrne naloge po vrsti ter vse vrstice (za iskanje napisov slik)."""
    lines = page_lines(doc)
    tasks: list[Task] = []
    section = ""
    expected = 1
    started = False
    for ln in lines:
        m = re.match(r"^(\d{1,2})\.\s*(.*)$", ln.text)
        # Naloge so oštevilčene zaporedno, in začnejo se pri levem robu okvirja
        if m and int(m.group(1)) == expected and ln.x0 < 110 and (started or ln.page >= 2):
            started = True
            task = Task(expected, section, ln.page, ln.y0)
            rest = m.group(2).strip()
            if rest:
                task.lines.append(Line(ln.page, ln.y0, ln.y1, ln.x0, ln.x1, rest))
            tasks.append(task)
            expected += 1
            continue
        if not started:
            # naslov oddelka (npr. "Obča", "Svet 1", "Evropa") pred prvo nalogo
            if len(ln.text) < 40 and ln.page >= 2 and ln.x0 < 110 and not ln.text.endswith("."):
                section = ln.text
            continue
        # oddelek znotraj pole: kratka vrstica pred številko naloge, brez ločila
        if (
            len(ln.text) < 30
            and ln.x0 < 100
            and re.match(r"^[A-ZČŠŽ][\wčšžćđ ]*(\s\d)?$", ln.text)
            and not ln.text.isupper()
            and tasks
            and tasks[-1].points is not None
        ):
            section = ln.text
            continue
        pm = POINTS.search(ln.text)
        if pm and tasks and tasks[-1].points is None:
            tasks[-1].points = int(pm.group(1))
            tasks[-1].end_page = ln.page
            continue
        # vrstice za oznako točk (npr. barvna priloga) niso del naloge
        if tasks and tasks[-1].points is None:
            tasks[-1].lines.append(ln)
    return tasks, lines


def collect_figures(doc: pymupdf.Document, tasks: list[Task], lines: list[Line]) -> dict[int, Figure]:
    """Pripne slike nalogam; vrne slike barvne priloge po številki slike."""
    # y-razpon vsake naloge po straneh
    spans: list[tuple[Task, int, float, float]] = []
    for i, t in enumerate(tasks):
        nxt = tasks[i + 1] if i + 1 < len(tasks) else None
        last_page = (nxt.page if nxt else len(doc) - 1)
        for pno in range(t.page, last_page + 1):
            top = t.y0 if pno == t.page else 0
            bottom = nxt.y0 if (nxt and pno == nxt.page) else 10_000
            if nxt and pno == nxt.page and nxt.y0 < 120:  # naloga se je končala že na prejšnji strani
                bottom = 0
            spans.append((t, pno, top - 2, bottom))
    last_task_page = max((t.end_page or t.page for t in tasks), default=0)

    captions: dict[int, list[tuple[float, int]]] = {}
    for ln in lines:
        cm = re.match(r"^Slika (\d+)\b", ln.text)
        if cm:
            captions.setdefault(ln.page, []).append((ln.y0, int(cm.group(1))))

    def caption_for(pno: int, bbox: tuple[float, float, float, float]) -> int | None:
        below = [(y - bbox[3], n) for y, n in captions.get(pno, []) if -5 <= y - bbox[3] <= 60]
        if below:
            return min(below)[1]
        above = [(bbox[1] - y, n) for y, n in captions.get(pno, []) if 0 <= bbox[1] - y <= 40]
        return min(above)[1] if above else None

    priloga: dict[int, Figure] = {}
    for pno, page in enumerate(doc):
        infos = [i for i in page.get_image_info() if i["bbox"][2] - i["bbox"][0] > 60 and i["bbox"][3] - i["bbox"][1] > 40]
        for info in infos:
            bbox = tuple(info["bbox"])
            if pno > last_task_page:
                n = caption_for(pno, bbox)
                if n is not None and n not in priloga:
                    priloga[n] = Figure(pno, bbox, n)
                continue
            for t, sp, top, bottom in spans:
                if sp == pno and top <= (bbox[1] + bbox[3]) / 2 <= bottom:
                    t.figures.append(Figure(pno, bbox, caption_for(pno, bbox)))
                    break
    return priloga


def priloga_refs(task: Task) -> list[int]:
    """Številke slik v barvni prilogi, na katere se naloga sklicuje."""
    text = task.text
    if not re.search(r"prilog", text, re.I):
        return []
    own = {f.caption for f in task.figures if f.caption}
    nums: list[int] = []
    for m in re.finditer(r"slik\w*\s+((?:\d+\s*(?:,|in|ter|do|-)?\s*)+)", text, re.I):
        for n in re.findall(r"\d+", m.group(1)):
            if int(n) not in own and int(n) not in nums:
                nums.append(int(n))
    return nums


# --------------------------------------------------------------------------------------
# Navodila za ocenjevanje
# --------------------------------------------------------------------------------------
@dataclass
class AnswerItem:
    points: int
    text: str


@dataclass
class Answer:
    number: int
    items: list[AnswerItem] = field(default_factory=list)
    notes: str = ""
    total: int | None = None

# Pridobi vrstice z navodili za ocenjevanje
def _guide_lines(doc: pymupdf.Document) -> list[Line]:
    lines: list[Line] = []
    for pno, page in enumerate(doc):
        for block in page.get_text("dict")["blocks"]:
            if block.get("type") != 0:
                continue
            for ln in block["lines"]:
                if abs(ln["dir"][1]) > 0.1:
                    continue
                text = "".join(s["text"] for s in ln["spans"]).replace("\u00a0", " ").strip()
                if not text or is_noise(text) or re.match(r"^M\d{3}-\d{3}-\d-\d", text):
                    continue
                x0, y0, x1, y1 = ln["bbox"]
                lines.append(Line(pno, y0, y1, x0, x1, re.sub(r"\s+", " ", text)))
    lines.sort(key=lambda l: (l.page, round(l.y0 / 3), l.x0))
    return lines


def parse_guide(doc: pymupdf.Document) -> dict[int, dict[int, Answer]]:
    """Rešitve po polah in številki naloge: {pola: {naloga: Answer}}."""
    result: dict[int, dict[int, Answer]] = {}
    answers: dict[int, Answer] = {}
    cur: Answer | None = None
    item: AnswerItem | None = None
    expected = 1
    glines = _guide_lines(doc)
    # Skupno število točk stoji v isti vrstici kot »Skupaj«; ni postavka rešitve
    skupaj_y = [(l.page, l.y0) for l in glines if l.text.startswith("Skupaj")]
    for ln in glines:
        t = ln.text
        if 112 <= ln.x0 <= 135 and re.fullmatch(r"\d+", t) and any(
            p == ln.page and abs(y - ln.y0) < 6 for p, y in skupaj_y
        ):
            continue
        pm = re.match(r"^IZPITNA POLA (\d)", t)
        if pm:
            answers = result.setdefault(int(pm.group(1)), {})
            cur, item, expected = None, None, 1
            continue
        if re.match(r"^Naloga\s+To[čc]ke\s+Re[šs]itev", t) or t.startswith("Dodatna navodila"):
            continue
        if re.match(r"^Skupaj", t):
            item = None
            continue
        # začetek naloge: številka v prvem stolpcu
        if 78 <= ln.x0 <= 105 and re.fullmatch(r"\d{1,2}", t) and int(t) == expected:
            cur = Answer(expected)
            answers[expected] = cur
            item = None
            expected += 1
            continue
        if cur is None:
            continue
        if 112 <= ln.x0 <= 135 and re.fullmatch(r"\d+", t):
            item = AnswerItem(int(t), "")
            cur.items.append(item)
            continue
        if ln.x0 >= 360:
            cur.notes = (cur.notes + " " + t).strip()
            continue
        if ln.x0 >= 138 and item is not None:
            if not item.text:
                item.text = t
            elif ln.x0 < 150:
                item.text += "\n" + t
            else:
                item.text += " " + t
    for answers in result.values():
        for a in answers.values():
            a.items = [i for i in a.items if i.text.strip()]
    return result
