"""Prenese slovenske izpitne pole 1 in 2 ter navodila za ocenjevanje s strani RIC.

Uporaba: python fetch.py <mapa za PDF-je>
Izvirni PDF-ji so last Državnega izpitnega centra, zato jih ne shranjujemo v repozitorij.
"""
import re
import sys
import time
import urllib.request
from pathlib import Path

PAGE = "https://www.ric.si/splosna-matura/predmeti/geografija/"
UA = {"User-Agent": "Mozilla/5.0"}


def get(url: str) -> bytes:
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()


def main(out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    html = get(PAGE).decode("utf-8", "ignore")
    found: dict[str, str] = {}
    # M251-501-1-1.pdf, M242-501-2-3.pdf, starejše različice so z malimi črkami (m211-501-1-1-pdf)
    for href in re.findall(r'href="(/mma/[^"]+)"', html):
        m = re.match(r"/mma/[mM](\d{2})([12])-501-([12])-([123])(?:[._-]|/)", href)
        if m:
            yy, season, term, kind = m.groups()
            found[f"M{yy}{season}-{term}-{kind}"] = href
    print(len(found), "datotek")
    for key, href in sorted(found.items()):
        dest = out / f"{key}.pdf"
        if dest.exists() and dest.stat().st_size > 10_000:
            continue
        dest.write_bytes(get("https://www.ric.si" + href))
        print("prenesen", key, dest.stat().st_size)
        time.sleep(0.5)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
