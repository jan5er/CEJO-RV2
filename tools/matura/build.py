"""Sestavi zbirko nalog za način Matura iz prenesenih PDF-jev.

Uporaba:
    python build.py <mapa s PDF-ji> <izhodna datoteka .json> <mapa za slike>

Naloge ohrani samo, če:
  * se vsota točk v navodilih ujema s točkami v poli,
  * so vse slike, na katere se naloga sklicuje, najdene.
"""
from __future__ import annotations

import json
import re
import sys
import warnings
from pathlib import Path

import pymupdf

import categorize
import parse_paper as pp

warnings.filterwarnings("ignore")

SEASONS = {"1": "spomladanski", "2": "jesenski"}
SOURCE_START = re.compile(r"^\((Vir|Prirejeno|Povzeto|Podatki|Po)\b", re.I)
FIRST_YEAR = 2012  # starejše pole imajo drugačno obliko navodil


def session_label(key: str, doc: pymupdf.Document) -> dict:
    yy, season, term = int(key[1:3]), key[3], key[5]
    text = doc[0].get_text()
    date = re.search(r"((?:Ponedeljek|Torek|Sreda|Četrtek|Petek|Sobota),\s+\d{1,2}\.\s+\w+\s+\d{4})", text)
    return {
        "year": 2000 + yy,
        "season": SEASONS[season],
        "term": int(term),
        "date": date.group(1) if date else None,
    }


def split_sources(text: str) -> tuple[str, list[str]]:
    """Loči vire slik (»(Vir: ...)«) od besedila naloge."""
    body: list[str] = []
    sources: list[str] = []
    capture: list[str] | None = None
    for line in text.split("\n"):
        if capture is None and SOURCE_START.match(line):
            capture = [line]
        elif capture is not None:
            capture.append(line)
        else:
            body.append(line)
            continue
        if capture and capture[-1].rstrip().endswith(")"):
            sources.append(" ".join(capture).strip("() ").strip())
            capture = None
    if capture:
        sources.append(" ".join(capture).strip("() ").strip())
    return "\n".join(body).strip(), sources


def save_crop(page: pymupdf.Page, bbox: tuple[float, float, float, float], dest: Path) -> None:
    if dest.exists():
        return
    pad = 3
    rect = pymupdf.Rect(bbox[0] - pad, bbox[1] - pad, bbox[2] + pad, bbox[3] + pad) & page.rect
    pix = page.get_pixmap(clip=rect, dpi=110)
    pix.save(str(dest), jpg_quality=70)


def clean_answer(items: list[pp.AnswerItem]) -> list[dict]:
    out = []
    for it in items:
        lines = [ln.lstrip("•· ").strip() for ln in it.text.split("\n")]
        out.append({"points": it.points, "text": "\n".join(l for l in lines if l)})
    return out


def build(pdf_dir: Path, out_json: Path, img_dir: Path) -> None:
    img_dir.mkdir(parents=True, exist_ok=True)
    questions: list[dict] = []
    stats = {"parsed": 0, "kept": 0, "dropped_points": 0, "dropped_figure": 0, "dropped_text": 0}
    keys = sorted({p.stem.rsplit("-", 1)[0] for p in pdf_dir.glob("M*-?-3.pdf")})
    for key in keys:  # npr. M251-1
        if 2000 + int(key[1:3]) < FIRST_YEAR:
            continue
        guide = pp.parse_guide(pymupdf.open(pdf_dir / f"{key}-3.pdf"))
        for pola in (1, 2):
            path = pdf_dir / f"{key}-{pola}.pdf"
            doc = pymupdf.open(path)
            meta = session_label(key, doc)
            tasks, lines = pp.parse_tasks(doc)
            priloga = pp.collect_figures(doc, tasks, lines)
            answers = guide.get(pola, {})
            own_images: dict[tuple[int, int], list[str]] = {}
            for t in tasks:
                stats["parsed"] += 1
                ans = answers.get(t.number)
                if t.points is None or not ans or sum(i.points for i in ans.items) != t.points:
                    stats["dropped_points"] += 1
                    continue
                prompt, sources = split_sources(t.text)
                if len(prompt) < 15:
                    stats["dropped_text"] += 1
                    continue
                qid = f"{key}-p{pola}-n{t.number}"
                images: list[str] = []
                for i, fig in enumerate(t.figures):
                    name = f"{qid}-{i + 1}.jpg"
                    save_crop(doc[fig.page], fig.bbox, img_dir / name)
                    images.append(name)
                own_images[(pola, t.number)] = list(images)
                refs = pp.priloga_refs(t)
                missing = [n for n in refs if n not in priloga]
                # sklic na sliko v nalogi brez najdene slike pomeni, da naloge ni mogoče rešiti
                own_refs = {int(n) for n in re.findall(r"slik\w*\s+(\d+)", prompt, re.I)}
                have = {f.caption for f in t.figures if f.caption} | set(refs)
                # »slika 3 v nalogi 8«: slika je v drugi nalogi iste pole
                for fig_no, task_no in re.findall(r"slik\w*\s+(\d+)\s+v\s+nalogi\s+(\d+)", prompt, re.I):
                    extra = own_images.get((pola, int(task_no)), [])
                    if extra:
                        have.add(int(fig_no))
                        images.extend(x for x in extra if x not in images)
                if missing or (own_refs and not own_refs <= have and not t.figures):
                    stats["dropped_figure"] += 1
                    continue
                for n in refs:
                    fig = priloga[n]
                    name = f"{key}-p{pola}-priloga-{n}.jpg"
                    save_crop(doc[fig.page], fig.bbox, img_dir / name)
                    images.append(name)
                questions.append(
                    {
                        "id": qid,
                        **meta,
                        "pola": pola,
                        "number": t.number,
                        "section": t.section,
                        "points": t.points,
                        "prompt": prompt,
                        "images": images,
                        "sources": sources,
                        "answer": clean_answer(ans.items),
                        "notes": ans.notes,
                    }
                )
                stats["kept"] += 1
    for q in questions:
        q["categories"] = categorize.classify(q)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(questions, ensure_ascii=False, indent=1), encoding="utf-8")
    catalog_path = out_json.with_name("matura-categories.json")
    catalog_path.write_text(json.dumps(categorize.catalog(), ensure_ascii=False, indent=1), encoding="utf-8")
    print(stats)


if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]))
