"""Samodejno razvrščanje nalog v teme in regije (na podlagi oddelka pole in ključnih besed).

Razvrstitev je ocenjena iz besedila naloge in rešitve, zato ni popolna; namenjena je
filtriranju pri učenju. Pravila popravljaj tukaj in znova poženi build.py.
"""
from __future__ import annotations

import re

# --- Teme: (id, ime, vzorci). Vzorci so koreni besed, da pokrijejo sklone. ---
TOPICS: list[tuple[str, str, list[str]]] = [
    ("klimogrami", "Klimogrami", [r"klimogram", r"klimatogram"]),
    ("podnebje", "Podnebje in vreme", [
        r"klimogram", r"podneb", r"temperatur", r"padavin", r"zračn\w* tlak", r"anticiklon", r"ciklon",
        r"vremen", r"pasat", r"monsun", r"front", r"zračn\w* mas", r"vlažnost", r"insolacij", r"sončev\w* sevanj",
        r"izohiet", r"izoterm", r"suša", r"\bveter",
    ]),
    ("relief", "Relief, kamnine in tektonika", [
        r"relief", r"gorovj", r"litosfersk", r"potres", r"vulkan", r"tektonsk", r"plošč", r"eroz", r"ledenik",
        r"\bkras", r"kamnin", r"nižav", r"planot", r"kotlin", r"ravnin", r"nagubanj", r"prelom", r"geološk",
        r"pobočj", r"doline", r"dolina", r"vrh\b", r"dolomit", r"apnenc", r"ledeniš", r"morfolog", r"gubanj",
    ]),
    ("vode", "Vode in oceani", [
        r"\breka\b", r"\breke\b", r"\brek\b", r"rečn", r"jezer", r"morsk", r"\bmorj", r"ocean", r"plim", r"odtok",
        r"porečj", r"povodj", r"pretok", r"izvir", r"podtalnic", r"vodn", r"poplav", r"estuar", r"delt[ae]\b",
        r"ledeni\w* pokrov", r"\bslanost",
    ]),
    ("prst-rastlinstvo", "Prst, rastlinstvo in biotska raznovrstnost", [
        r"\bprst", r"rastlin", r"vegetacij", r"\bgozd", r"savan", r"tajg", r"tundr", r"puščav", r"stepa",
        r"biotsk", r"biom", r"živalstv", r"ekosistem", r"deževn\w* gozd", r"mangrov",
    ]),
    ("prebivalstvo", "Prebivalstvo", [
        r"prebivalstv", r"naravni prirastek", r"selitv", r"migracij", r"gostot", r"starostn", r"demograf",
        r"rodnost", r"umrljivost", r"piramid", r"priseljen", r"izseljen", r"beguncev", r"narodnost",
        r"etnič", r"jezik", r"verstv", r"religij", r"staranj", r"življenjsk\w* doba", r"število prebivalcev",
    ]),
    ("naselja", "Naselja in urbanizacija", [
        r"naselj", r"\bmest[aoeiu]\b", r"\bmesto\b", r"urbaniz", r"podeželj", r"suburban", r"aglomeracij",
        r"megalopol", r"metropol", r"prestoln", r"poselitev", r"središč\w* naselj", r"vas\b", r"vasi\b",
    ]),
    ("gospodarstvo", "Gospodarstvo (kmetijstvo, industrija, promet, turizem)", [
        r"kmetij", r"industrij", r"promet", r"turizm", r"turist", r"energij", r"rudarstv", r"storitv", r"\bBDP\b",
        r"trgovin", r"proizvodnj", r"gospodarsk", r"energets", r"pridelek", r"pridelav", r"živinorej",
        r"ribolov", r"gozdarstv", r"obrt", r"podjet", r"zaposl", r"brezposel", r"izvoz", r"uvoz",
        r"plantaž", r"pristanišč", r"železnic", r"avtocest", r"letališč", r"hidroelektrarn", r"nafta", r"premog",
        r"obnovljiv", r"terciarn", r"primarn\w* dejavnost", r"sekundarn", r"kmet\b", r"ravnotežj\w* v trgovinski",
    ]),
    ("okolje", "Okolje in naravne nesreče", [
        r"onesnaž", r"okolj", r"podnebne spremembe", r"naravn\w* nesreč", r"plaz", r"ogrožen", r"varstv",
        r"zavarovan", r"trajnostn", r"degradacij", r"dezertifikacij", r"krčenj", r"erozij", r"odpadk",
        r"toplogredn", r"ozon", r"kisl\w* dež", r"narodni park", r"naravni park", r"emisij", r"smog",
    ]),
    ("karte", "Zemljevidi, orientacija in izračuni", [
        r"merilo", r"zemljevid", r"koordinat", r"geografsk\w* širin", r"geografsk\w* dolžin", r"nadmorsk\w* višin",
        r"poldnevnik", r"vzporednik", r"časovn\w* pas", r"\bazimut", r"topografsk", r"profil", r"izračunaj", r"izračun",
        r"vrisan", r"\bGIS\b", r"daljinsk\w* zaznavanj", r"satelitsk", r"zračn\w* posnet", r"orientacij",
        r"vzpetin", r"plastnic", r"naklon", r"višinsk\w* razlik", r"kilometr",
    ]),
]

# --- Regije ---
REGIONS: list[tuple[str, str, list[str]]] = [
    ("slovenija", "Slovenija", [
        r"sloven", r"ljubljan", r"maribor", r"kranj", r"celj", r"koper", r"novo mest", r"nova gorica", r"triglav",
        r"pomurj", r"prekmurj", r"primorsk", r"gorenjsk", r"štajersk", r"dolenjsk", r"koroš", r"notranjsk",
        r"julijske alpe", r"kamniško-savinjske", r"pohorj", r"savinjsk", r"sočo", r"soča", r"krka\b", r"sava\b",
        r"ptuj", r"velenj", r"idrij", r"bled\b", r"bohinj", r"postojn",
    ]),
    ("evropa", "Evropa", [
        r"evrop", r"\bEU\b", r"evropsk\w* unij", r"alpe\b", r"alp\b", r"alpsk", r"balkan", r"skandinavij", r"nemčij",
        r"francij", r"italij", r"španij", r"portugalsk", r"poljsk", r"češk", r"slovaš", r"madžarsk", r"avstrij",
        r"hrvaš", r"srbij", r"romunij", r"bolgarij", r"grčij", r"švic", r"nizozem", r"belgij", r"velik\w* britanij",
        r"irsk", r"islandij", r"norveš", r"švedsk", r"finsk", r"danska", r"danske", r"ukrajin", r"belorus",
        r"baltsk", r"donav", r"pirenej", r"karpat", r"apenin", r"sredozemlj", r"mediteran", r"rena\b", r"rhein",
        r"ren\b", r"volga", r"londo", r"pariz", r"berlin", r"rim\b", r"madrid", r"dunaj", r"bruselj",
    ]),
    ("azija", "Azija", [
        r"azij", r"azijsk", r"kitajsk", r"indij", r"japonsk", r"indonezij", r"rusij", r"sibirij", r"himalaj",
        r"jangce", r"ganges", r"mongolij", r"turčij", r"iran\b", r"savdsk", r"bližnj\w* vzhod", r"filipin",
        r"vietnam", r"tajsk", r"koreja", r"korej", r"pakistan", r"bangladeš", r"kazahstan", r"mezopotamij",
        r"šanghaj", r"tokio", r"peking", r"mumbaj", r"šenžen", r"singapur", r"malezij", r"nepal", r"tibet",
        r"arabsk\w* polotok", r"perzijsk\w* zaliv",
    ]),
    ("afrika", "Afrika", [
        r"afrik", r"sahara", r"sahel", r"nil\b", r"egipt", r"nigerij", r"etiopij", r"kenij", r"tanzanij",
        r"južnoafriš", r"kongo", r"alžirij", r"maroko", r"gan[aeo]\b", r"madagaskar", r"kalahari", r"namib",
        r"sudan", r"somalij", r"zambij", r"angol", r"mozambik", r"atlas\b", r"viktorijsko jezero", r"kilimand",
    ]),
    ("severna-amerika", "Severna Amerika", [
        r"severn\w* amerik", r"\bZDA\b", r"združen\w* držav", r"kanad", r"aljask", r"mississippi", r"skalno gorovj",
        r"apalač", r"mehik", r"kalifornij", r"new york", r"velika jezera", r"grönland", r"nafta\b.*ZDA",
        r"srednja amerik",
    ]),
    ("latinska-amerika", "Latinska Amerika", [
        r"latinsk\w* amerik", r"južn\w* amerik", r"brazilij", r"argentin", r"čile\b", r"amazon", r"ande\b", r"andi\b",
        r"andsk", r"peru\b", r"kolumbij", r"venezuel", r"bolivij", r"paragvaj", r"urugvaj", r"karibsk", r"kuba\b",
        r"panama", r"patagonij", r"pampa", r"orinoko", r"sao paulo", r"buenos aires",
    ]),
    ("avstralija-oceanija", "Avstralija in Oceanija", [
        r"avstralij", r"oceanij", r"nova zelandij", r"novozelandsk", r"tasmanij", r"sydney", r"melbourne",
        r"polinezij", r"melanezij", r"mikronezij", r"papua",
    ]),
    ("polarna", "Polarna območja", [r"antarktik", r"arktik", r"polarn", r"severni pol", r"južni pol", r"tundr"]),
]

SECTION_REGION = {"Slovenija": "slovenija", "Evropa": "evropa"}


def _hits(patterns: list[str], text: str) -> int:
    return sum(1 for p in patterns if re.search(p, text, re.I))


def classify(q: dict) -> dict:
    prompt = q["prompt"]
    answer = " ".join(a["text"] for a in q["answer"])
    # naloga ima večjo težo kot rešitev, da dolga rešitev ne prevlada
    body = f"{prompt} {q.get('notes', '')}"
    both = f"{prompt} {answer}"

    scored = []
    for tid, _name, pats in TOPICS:
        score = 2 * _hits(pats, body) + _hits(pats, answer)
        if score:
            scored.append((score, tid))
    scored.sort(reverse=True)
    topics = [tid for score, tid in scored if score >= max(2, scored[0][0] * 0.5)][:3] if scored else []

    section = re.sub(r"\s*\d+$", "", q["section"]).strip()
    regions: list[str] = []
    if section in SECTION_REGION:
        regions = [SECTION_REGION[section]]
    else:
        reg_scores = []
        for rid, _name, pats in REGIONS:
            score = 2 * _hits(pats, prompt) + _hits(pats, answer)
            if score:
                reg_scores.append((score, rid))
        reg_scores.sort(reverse=True)
        if reg_scores:
            regions = [rid for score, rid in reg_scores if score >= max(2, reg_scores[0][0] * 0.6)][:2]
    if not regions:
        regions = ["splosno"]

    return {"topics": topics or ["drugo"], "regions": regions}


def catalog() -> dict:
    """Seznam kategorij za uporabniški vmesnik."""
    return {
        "topics": [{"id": i, "name": n} for i, n, _ in TOPICS] + [{"id": "drugo", "name": "Drugo"}],
        "regions": [{"id": i, "name": n} for i, n, _ in REGIONS] + [{"id": "splosno", "name": "Splošno / svet"}],
    }
