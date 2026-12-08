"""Iz predpomnilnika sestavi podatke za način Raziskuj.

Uporaba: python build.py <mapa s predpomnilnikom> <mapa backend/src/data>

Zapiše country-stats.json in climate-stations.json, ki ju backend ob seedu prebere v tabeli
country_stats in climate_stations. Datoteka, za katero v predpomnilniku ni podatkov, ostane nespremenjena.
"""

from __future__ import annotations

import sys
from pathlib import Path
from statistics import mean
from typing import Any

from common import load_json, map_countries, run, save_json
from fetch_countries import INDICATORS

# Manj držav pomeni, da je prenos uspel le delno, zato raje ne prepišemo obstoječih podatkov
MIN_COUNTRIES = 150

# Število decimalk, da ponovna sestava v gitu pokaže samo prave spremembe
DECIMALS = {"population": 0, "gdp_per_capita": 0, "area": 1, "population_density": 1}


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


def monthly(daily: dict[str, list[Any]]) -> tuple[list[float], list[float]]:  # pyright: ignore[reportExplicitAny]
    temperatures: list[list[float]] = [[] for _ in range(12)]
    precipitation: dict[tuple[int, int], float] = {}
    for day, temp, rain in zip(  # pyright: ignore[reportAny]
        daily["time"], daily["temperature_2m_mean"], daily["precipitation_sum"]
    ):
        year, month = int(day[:4]), int(day[5:7])  # pyright: ignore[reportAny]
        if temp is not None:
            temperatures[month - 1].append(temp)  # pyright: ignore[reportAny]
        if rain is not None:
            precipitation[year, month] = precipitation.get((year, month), 0) + rain
    # Padavine najprej seštejemo po posameznih mesecih, nato povprečimo te vsote čez leta
    return (
        [round(mean(t), 1) for t in temperatures],
        [
            round(mean(s for (_, m), s in precipitation.items() if m == month), 1)
            for month in range(1, 13)
        ],
    )


def build_climate_stations(
    cache: Path,
    previous: list[dict[str, Any]],  # pyright: ignore[reportExplicitAny]
) -> list[dict[str, Any]]:  # pyright: ignore[reportExplicitAny]
    best: dict[tuple[str, str], dict[str, Any]] = {}  # pyright: ignore[reportExplicitAny]
    for path in sorted((cache / "era5").glob("*.json")):
        entry = load_json(path)  # pyright: ignore[reportAny]
        key = (entry["station"]["iso3"], entry["station"]["name"])
        current = best.get(key)
        # Če je za mesto preneseno več obdobij, uporabi najdaljše, med enako dolgimi pa najnovejše
        if current is None or (entry["end"] - entry["start"], entry["end"]) > (
            current["end"] - current["start"],
            current["end"],
        ):
            best[key] = entry

    # Številke ostanejo enake ob vsaki ponovni sestavi, nova mesta dobijo naslednjo prosto
    ids: dict[tuple[str, str], int] = {
        (s["iso3"], s["name"]): s["id"] for s in previous
    }
    next_id = max(ids.values(), default=0) + 1
    rows: list[dict[str, Any]] = []  # pyright: ignore[reportExplicitAny]
    for key in sorted(best):
        if key not in ids:
            ids[key] = next_id
            next_id += 1
        entry = best[key]
        station = entry["station"]  # pyright: ignore[reportAny]
        temperature, precipitation = monthly(entry["response"]["daily"])  # pyright: ignore[reportAny]
        rows.append(
            {
                "id": ids[key],
                "iso3": station["iso3"],
                "name": station["name"],
                "capital": station["capital"],
                "lat": station["lat"],
                "lng": station["lng"],
                "elevation": round(entry["response"]["elevation"]),  # pyright: ignore[reportAny]
                "periodStart": entry["start"],
                "periodEnd": entry["end"],
                "temperature": temperature,
                "precipitation": precipitation,
            }
        )
    rows.sort(key=lambda r: r["id"])  # pyright: ignore[reportAny]

    missing = sorted(map_countries() - {r["iso3"] for r in rows} - {"-99"})
    if missing:
        print("Na zemljevidu, a brez klimatograma:", ", ".join(missing))
    return rows


def build(cache: Path, out: Path) -> None:
    if (cache / "worldbank" / "countries.json").exists():
        rows = build_country_stats(cache)
        save_json(out / "country-stats.json", rows)
        print(f"Zapisano {len(rows)} vrstic v {out / 'country-stats.json'}")
    else:
        print("Ni podatkov World Bank, country-stats.json ostane nespremenjen")

    if any((cache / "era5").glob("*.json")):
        stations_path = out / "climate-stations.json"
        previous = load_json(stations_path) if stations_path.exists() else []  # pyright: ignore[reportUnknownVariableType]
        stations = build_climate_stations(cache, previous)  # pyright: ignore[reportUnknownArgumentType]
        save_json(stations_path, stations)
        print(f"Zapisanih {len(stations)} mest v {stations_path}")
    else:
        print("Ni podatkov ERA5, climate-stations.json ostane nespremenjen")


if __name__ == "__main__":
    run(lambda: build(Path(sys.argv[1]), Path(sys.argv[2])))
