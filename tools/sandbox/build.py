"""Iz predpomnilnika sestavi podatke za način Raziskuj.

Uporaba: python build.py <mapa s predpomnilnikom> <mapa backend/src/data>

Zapiše country-stats.json, ki ga backend ob seedu prebere v tabelo country_stats.
"""

from __future__ import annotations

import sys
from pathlib import Path

from common import load_json, run, save_json
from fetch_countries import INDICATORS

MAP_DIR = Path(__file__).resolve().parents[2] / "frontend" / "ui" / "api"

# Manj držav pomeni, da je prenos uspel le delno, zato raje ne prepišemo obstoječih podatkov
MIN_COUNTRIES = 150

# Število decimalk, da ponovna sestava v gitu pokaže samo prave spremembe
DECIMALS = {"population": 0, "gdp_per_capita": 0, "area": 1, "population_density": 1}


def map_countries() -> set[str]:
    codes: set[str] = set()
    for path in MAP_DIR.glob("*.geo.json"):
        for feature in load_json(path)["features"]:  # pyright: ignore[reportAny]
            codes.add(feature["properties"]["ISO3166-1-Alpha-3"])  # pyright: ignore[reportAny]
    return codes


def build_country_stats(cache: Path) -> list[dict[str, str | int]]:
    wb = cache / "worldbank"
    # Seznam vsebuje tudi regije in dohodkovne skupine, ki niso države
    countries = {
        c["id"]
        for c in load_json(wb / "countries.json")[1]  # pyright: ignore[reportAny]
        if c["region"]["value"] != "Aggregates"
    }

    rows: list[dict[str, str | int]] = []
    for indicator, code in INDICATORS.items():
        found = 0
        for r in load_json(wb / f"{code}.json")[1]:  # pyright: ignore[reportAny]
            if r["countryiso3code"] not in countries or r["value"] is None:
                continue
            digits = DECIMALS[indicator]
            rows.append(
                {
                    "iso3": r["countryiso3code"],
                    "indicator": indicator,
                    "value": round(r["value"], digits) if digits else round(r["value"]),  # pyright: ignore[reportAny]
                    "year": int(r["date"]),  # pyright: ignore[reportAny]
                }
            )
            found += 1
        if found < MIN_COUNTRIES:
            raise SystemExit(
                f"{code} ima podatke samo za {found} držav, preveri prenos (--refresh)"
            )
        print(f"{indicator}: {found} držav")

    order = list(INDICATORS)
    rows.sort(key=lambda r: (r["iso3"], order.index(r["indicator"])))  # pyright: ignore[reportArgumentType]

    with_data = {r["iso3"] for r in rows}
    missing = sorted(map_countries() - with_data - {"-99"})
    if missing:
        print("Na zemljevidu, a brez podatkov:", ", ".join(missing))
    return rows


def build(cache: Path, out: Path) -> None:
    rows = build_country_stats(cache)
    save_json(out / "country-stats.json", rows)
    print(f"Zapisano {len(rows)} vrstic v {out / 'country-stats.json'}")


if __name__ == "__main__":
    run(lambda: build(Path(sys.argv[1]), Path(sys.argv[2])))
