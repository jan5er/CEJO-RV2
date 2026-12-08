# Orodja za način Raziskuj

Skripte, ki iz podatkov World Bank in Open-Meteo sestavijo kazalnike držav in klimatograme za način
**Raziskuj**. Rezultat je v repozitoriju že shranjen, skripte so potrebne samo za ponovno sestavo
(npr. ko World Bank objavi nove podatke ali ko dodamo mesta). Raziskava virov in licenc je v
`docs/viri-podatkov.md`.

| Rezultat | Kje |
| --- | --- |
| Kazalniki držav (prebivalstvo, BDP na prebivalca, površina, gostota) | `backend/src/data/country-stats.json` |
| Mesta z mesečnimi povprečji temperature in padavin | `backend/src/data/climate-stations.json` |

Backend obe datoteki ob vsakem seedu prebere v tabeli `country_stats` in `climate_stations`, zato
med igro ne kliče zunanjih API-jev.

## Ponovna sestava

Potrebuješ Python 3.10+, dodatni paketi niso potrebni.

```bash
python fetch_countries.py ../../.sandbox-cache   # World Bank, nekaj sekund
python fetch_climate.py ../../.sandbox-cache     # Open-Meteo, približno 2 uri
python build.py ../../.sandbox-cache ../../backend/src/data
```

Nato v mapi `backend` zaženi `npm run db:seed` (Docker ga izvede sam ob vsakem zagonu).

Predpomnilnik `.sandbox-cache` je v `.gitignore`. Ne briši ga: iz njega `build.py` v nekaj sekundah
ponovno izračuna podatke, ne da bi jih bilo treba znova prenesti.

`build.py` lahko poženeš kadar koli, tudi med prenosom. Zapiše mesta, ki so že prenesena, in ohrani
številke obstoječih mest. Če v predpomnilniku ni podatkov za enega od virov, njegova datoteka ostane
nespremenjena.

## Prekinitev in nadaljevanje

Vsaka zahteva se shrani v svojo datoteko (`worldbank/<koda>.json`, `era5/<ISO3>-<mesto>-<od>-<do>.json`),
ki se pojavi šele, ko je zapisana v celoti. Ctrl+C lahko pritisneš kadar koli, ponovni zagon istega
ukaza prenese samo manjkajoče.

| Izhodna koda | Pomen |
| --- | --- |
| 0 | Končano |
| 2 | Dosežena dnevna omejitev Open-Meteo, isti ukaz poženi naslednji dan |
| 130 | Prekinjeno s Ctrl+C |

World Bank podatke posodablja enkrat na leto. Takrat poženi `fetch_countries.py --refresh`, ki
najprej pobriše stare datoteke, in nato `build.py`.

## Podnebni podatki

Vir je reanaliza ERA5 prek Open-Meteo Historical Weather API, ki je blizu dejanskim meritvam
(Climate API vrača rezultate podnebnih modelov). Privzeto prenese glavna mesta in zadnjih 10 celih
let. Mesečna temperatura je povprečje dnevnih povprečij, padavine pa povprečje mesečnih vsot čez leta.

Brezplačni Open-Meteo dovoli 10.000 klicev na dan, 5.000 na uro in 600 na minuto. Eno mesto z 10 leti
stane približno 52 klicev, zato skripta med zahtevami počaka približno 38 s in ostane pod urno
omejitvijo. Ob dnevni omejitvi se ustavi z izhodno kodo 2.

| Ukaz | Mest | Klicev | Trajanje |
| --- | --- | --- | --- |
| `fetch_climate.py <predpomnilnik>` | 191 | ~10.000 | ~2 h |
| `... --years 30` | 191 | ~30.000 | ~3 dni |
| `... --years 30 --cities 3` | do 573 | do ~90.000 | do ~9 dni |

Obdobje je del imena datoteke, zato novo obdobje ne prepiše starega. `build.py` za vsako mesto
uporabi najdaljše preneseno obdobje.

## Ročno vpisana mesta

`cities.json` dopolni glavna mesta iz World Bank:

| Polje | Pomen |
| --- | --- |
| `iso3`, `name`, `lat`, `lng` | Država, ime v angleščini in koordinate |
| `capital` | Ali je mesto glavno mesto |
| `rank` | `1` se uporabi vedno, `2` in `3` šele z `--cities 2` oz. `--cities 3` |

Za `--cities 2` ali `3` je treba druga in tretja mesta najprej vpisati sem.

World Bank za Izrael in Palestino ne navaja glavnega mesta, ker je njun status mednarodno sporen.
Jeruzalem in Ramallah sta zato vpisana z `"capital": false`, da aplikacija ne zavzame stališča,
klimatogram pa vseeno prikaže podnebje države.

Imena mest so angleška, kot pri World Bank. Slovenska imena bodo dodana s prevodi (CEJO-57).

## Navedba vira

Ob vsakem prikazu podatkov v aplikaciji:

- kazalniki: *Vir: World Bank, World Development Indicators (CC BY 4.0)*
- klimatogrami: *Podnebni podatki: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0), reanaliza ERA5 (Copernicus)*

Brezplačni Open-Meteo je dovoljen samo za nekomercialno rabo.
