# Orodja za način Matura

Skripte, ki iz uradnih izpitnih pol splošne mature iz geografije (RIC) sestavijo zbirko nalog
za način **Matura**. Rezultat je v repozitoriju že shranjen, skripte so potrebne samo za
ponovno sestavo (npr. ko RIC objavi nov izpitni rok ali popraviš kategorije).

| Rezultat | Kje |
| --- | --- |
| Naloge, rešitve in kategorije | `backend/src/data/matura.json` |
| Seznam kategorij | `backend/src/data/matura-categories.json` |
| Slike (izrezi iz pol) | `frontend/ui/public/matura/` |

Vir: <https://www.ric.si/splosna-matura/predmeti/geografija/>, izpitni roki od 2012 naprej
(starejše pole imajo drugačno obliko navodil in jih orodje ne razčleni).
Izvirni PDF-ji so last Državnega izpitnega centra, zato jih ne shranjujemo v repozitorij.

## Ponovna sestava

Potrebuješ Python 3.10+ in `pip install pymupdf`.

```bash
python fetch.py ../../.matura-pdf        # prenese pole 1 in 2 ter navodila za ocenjevanje
python build.py ../../.matura-pdf ../../backend/src/data/matura.json ../../frontend/ui/public/matura
```

(`.matura-pdf` je samo predlog za mapo; naj bo zunaj repozitorija ali dodana v `.gitignore`.)

`build.py` ohrani nalogo samo, če se vsota točk v navodilih ujema s točkami v poli in če so
najdene vse slike, na katere se sklicuje. Izpiše, koliko nalog je razčlenil in koliko izpustil.

## Kategorije

Teme in regije določa `categorize.py` iz oddelka pole (Slovenija, Evropa, …) in ključnih besed
v nalogi ter rešitvi. Ocena je približna: pravila popravi tam in poženi `python recat.py <matura.json>`,
ki ponovno razvrsti obstoječe naloge brez ponovne obdelave PDF-jev. Nato ponovno ustvari
`matura-categories.json` z `build.py` (ali ročno iz `categorize.catalog()`).
