"""Skupne funkcije za skripte načina Raziskuj.

Vsaka zahteva se shrani v svojo datoteko, ki se pojavi šele, ko je zapisana v celoti.
Zato Ctrl+C nikoli ne pusti pokvarjene datoteke in ponovni zagon nadaljuje pri manjkajočih.
"""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.request
from collections.abc import Callable
from pathlib import Path
from typing import Any

UA = {"User-Agent": "Meridiani/1.0 (+https://github.com/jan5er/CEJO-RV2)"}

MAP_DIR = Path(__file__).resolve().parents[2] / "frontend" / "ui" / "api"


def load_json(path: Path) -> Any:  # pyright: ignore[reportAny, reportExplicitAny]
    return json.loads(path.read_text(encoding="utf-8"))  # pyright: ignore[reportAny]


def map_countries() -> set[str]:
    codes: set[str] = set()
    for path in MAP_DIR.glob("*.geo.json"):
        for feature in load_json(path)["features"]:  # pyright: ignore[reportAny]
            codes.add(feature["properties"]["ISO3166-1-Alpha-3"])  # pyright: ignore[reportAny]
    return codes


def save_json(path: Path, data: Any) -> None:  # pyright: ignore[reportAny, reportExplicitAny]
    """Zapiše v začasno datoteko in jo preimenuje, da datoteka obstaja v celoti ali sploh ne."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    _ = tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, path)


def remove_partial(folder: Path) -> None:
    for tmp in folder.rglob("*.tmp"):
        tmp.unlink()


def get_json(url: str, timeout: float = 30, retries: int = 3) -> Any:  # pyright: ignore[reportAny, reportExplicitAny]
    """Ponovi samo napake povezave in 5xx. Ostale napake HTTP (npr. 429) obravnava klicatelj."""
    for attempt in range(retries + 1):
        try:
            request = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(request, timeout=timeout) as response:  # pyright: ignore[reportAny]
                return json.load(response)  # pyright: ignore[reportAny]
        except urllib.error.HTTPError as error:
            if error.code < 500 or attempt == retries:
                raise
        except OSError:
            # World Bank občasno obvisi ali prekine povezavo
            if attempt == retries:
                raise
        wait = 5 * 2**attempt
        print(f"  napaka pri prenosu, ponovni poskus čez {wait} s")
        time.sleep(wait)
    raise AssertionError("nedosegljivo")


def run(main: Callable[[], None]) -> None:
    try:
        main()
    except KeyboardInterrupt:
        print("\nPrekinjeno, ponovni zagon nadaljuje, kjer se je ustavil.")
        sys.exit(130)
