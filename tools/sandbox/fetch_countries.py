"""Prenese seznam držav in kazalnike World Bank (World Development Indicators) v predpomnilnik.

Uporaba: python fetch_countries.py <mapa za predpomnilnik> [--refresh]

Vsaka zahteva gre v svojo datoteko v <predpomnilnik>/worldbank/, zato je Ctrl+C varen in ponovni
zagon prenese samo manjkajoče. World Bank podatke posodablja enkrat na leto, takrat poženi z
--refresh, ki najprej pobriše stare datoteke.
"""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

from common import get_json, remove_partial, run, save_json

API = "https://api.worldbank.org/v2"

INDICATORS = {
    "population": "SP.POP.TOTL",
    "gdp_per_capita": "NY.GDP.PCAP.CD",
    "area": "AG.SRF.TOTL.K2",
    # Na kopno površino, zato je ne računamo sami iz skupne površine
    "population_density": "EN.POP.DNST",
}

# mrnev=1 vrne zadnjo neprazno vrednost, per_page=1000 vse države v enem odgovoru
REQUESTS = {
    "countries": f"{API}/country?format=json&per_page=400",
    **{
        code: f"{API}/country/all/indicator/{code}?format=json&mrnev=1&per_page=1000"
        for code in INDICATORS.values()
    },
}


def main(cache: Path, refresh: bool) -> None:
    folder = cache / "worldbank"
    if refresh and folder.exists():
        shutil.rmtree(folder)
    folder.mkdir(parents=True, exist_ok=True)
    remove_partial(folder)

    for name, url in REQUESTS.items():
        dest = folder / f"{name}.json"
        if dest.exists():
            print("že prenesen", name)
            continue
        data = get_json(url)  # pyright: ignore[reportAny]
        # Pravilen odgovor je [metapodatki, vrstice], napaka pa [{"message": [...]}]
        if not (
            isinstance(data, list) and len(data) == 2 and isinstance(data[1], list)  # pyright: ignore[reportUnknownArgumentType]
        ):
            raise SystemExit(f"Nepričakovan odgovor za {name}: {str(data)[:300]}")  # pyright: ignore[reportUnknownArgumentType]
        if data[0]["pages"] != 1:
            raise SystemExit(f"{name} ima {data[0]['pages']} strani, povečaj per_page")
        save_json(dest, data)
        print("prenesen", name, len(data[1]))  # pyright: ignore[reportUnknownArgumentType]


if __name__ == "__main__":
    description = __doc__
    if description is not None:
        description = description.splitlines()[0]
    parser = argparse.ArgumentParser(description=description)
    _ = parser.add_argument("cache", type=Path)
    _ = parser.add_argument(
        "--refresh", action="store_true", help="pobriše in znova prenese vse"
    )
    args = parser.parse_args()
    run(lambda: main(args.cache, args.refresh))  # pyright: ignore[reportAny]
