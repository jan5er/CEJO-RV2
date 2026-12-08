"""Prenese dnevne podatke reanalize ERA5 (Open-Meteo) za mesta s klimatogramom.

Uporaba: python fetch_climate.py <mapa za predpomnilnik> [--years 10] [--cities 1] [--limit N]

Najprej poženi fetch_countries.py, ker so glavna mesta in koordinate iz seznama World Bank.
Vsako mesto gre v svojo datoteko v <predpomnilnik>/era5/, zato je Ctrl+C varen in ponovni zagon
prenese samo manjkajoča mesta. Ob dnevni omejitvi Open-Meteo se ustavi, ponovno ga poženi naslednji dan.
"""

from __future__ import annotations

import argparse
import datetime
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
from pathlib import Path
from typing import Any

from common import get_json, load_json, map_countries, remove_partial, run, save_json

API = "https://archive-api.open-meteo.com/v1/archive"
CITIES = Path(__file__).with_name("cities.json")

# Izmerjeno z glavo X-RateLimit-Cost pri dveh spremenljivkah: 10 let za eno mesto stane 52,2 klica
COST_PER_YEAR = 5.22
# Presledek med zahtevami drži porabo pod brezplačno urno omejitvijo, minutna je s tem tudi pokrita
HOURLY_LIMIT = 5000

EXIT_DAILY_LIMIT = 2


def slug(name: str) -> str:
    ascii_name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    return re.sub(r"[^A-Za-z0-9]+", "-", ascii_name).strip("-")


def stations(cache: Path, cities: int) -> list[dict[str, Any]]:  # pyright: ignore[reportExplicitAny]
    on_map = map_countries()
    result: list[dict[str, Any]] = [  # pyright: ignore[reportExplicitAny]
        {
            "iso3": c["id"],
            "name": c["capitalCity"],
            "capital": True,
            "lat": float(c["latitude"]),  # pyright: ignore[reportAny]
            "lng": float(c["longitude"]),  # pyright: ignore[reportAny]
            "rank": 1,
        }
        for c in load_json(cache / "worldbank" / "countries.json")[1]  # pyright: ignore[reportAny]
        if c["id"] in on_map and c["capitalCity"] and c["latitude"]
    ]
    result += [
        c
        for c in load_json(CITIES)  # pyright: ignore[reportAny]
        if c["iso3"] in on_map and c["rank"] <= cities
    ]
    # Najprej glavna mesta vseh držav, da dnevna omejitev ne pusti katere države brez klimatograma
    result.sort(key=lambda s: (s["rank"], s["iso3"], s["name"]))
    return result


def fetch(station: dict[str, Any], start: int, end: int) -> Any:  # pyright: ignore[reportAny, reportExplicitAny]
    query = urllib.parse.urlencode(
        {
            "latitude": station["lat"],
            "longitude": station["lng"],
            "start_date": f"{start}-01-01",
            "end_date": f"{end}-12-31",
            "daily": "temperature_2m_mean,precipitation_sum",
            "timezone": "auto",
        }
    )
    while True:
        try:
            return get_json(f"{API}?{query}", timeout=120)  # pyright: ignore[reportAny]
        except urllib.error.HTTPError as error:
            if error.code != 429:
                raise
            try:
                reason: str = json.load(error).get("reason", "")  # pyright: ignore[reportAny]
            except ValueError:
                reason = ""
            if "Daily" in reason:
                print("Dosežena dnevna omejitev Open-Meteo, ponovno poženi jutri.")
                sys.exit(EXIT_DAILY_LIMIT)
            wait = 60 if "Minutely" in reason else 600
            print(f"  {reason or 'Omejitev klicev.'} Čakam {wait} s.")
            time.sleep(wait)


def main(cache: Path, years: int, cities: int, limit: int | None) -> None:
    end = datetime.date.today().year - 1  # noqa: DTZ011
    start = end - years + 1
    folder = cache / "era5"
    folder.mkdir(parents=True, exist_ok=True)
    remove_partial(folder)

    every = stations(cache, cities)
    todo = [
        s
        for s in every
        if not (folder / f"{s['iso3']}-{slug(s['name'])}-{start}-{end}.json").exists()  # pyright: ignore[reportAny]
    ]
    pause = 3600 * COST_PER_YEAR * years / HOURLY_LIMIT
    print(f"{len(every)} mest za obdobje {start}–{end}, manjka {len(todo)}")
    if limit is not None:
        todo = todo[:limit]
    print(
        f"Ocenjen čas: {len(todo) * pause / 60:.0f} min (brez čakanja na dnevno omejitev)"
    )

    for i, station in enumerate(todo):
        if i:
            time.sleep(pause)
        data = fetch(station, start, end)  # pyright: ignore[reportAny]
        if "daily" not in data:
            raise SystemExit(
                f"Nepričakovan odgovor za {station['name']}: {str(data)[:300]}"  # pyright: ignore[reportAny]
            )
        save_json(
            folder / f"{station['iso3']}-{slug(station['name'])}-{start}-{end}.json",  # pyright: ignore[reportAny]
            {
                "station": {
                    k: station[k] for k in ("iso3", "name", "capital", "lat", "lng")
                },
                "start": start,
                "end": end,
                "response": data,
            },
        )
        print(f"[{i + 1}/{len(todo)}] {station['iso3']} {station['name']}")


if __name__ == "__main__":
    description = __doc__
    if description is not None:
        description = description.splitlines()[0]
    parser = argparse.ArgumentParser(description=description)
    _ = parser.add_argument("cache", type=Path)
    _ = parser.add_argument(
        "--years", type=int, default=10, help="število zadnjih celih let (privzeto 10)"
    )
    _ = parser.add_argument(
        "--cities",
        type=int,
        default=1,
        choices=[1, 2, 3],
        help="mest na državo (privzeto 1)",
    )
    _ = parser.add_argument(
        "--limit", type=int, help="prenese največ toliko mest, za preizkus"
    )
    args = parser.parse_args()
    run(lambda: main(args.cache, args.years, args.cities, args.limit))  # pyright: ignore[reportAny]
