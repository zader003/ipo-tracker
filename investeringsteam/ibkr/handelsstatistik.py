#!/usr/bin/env python3
"""Statistik över dina affärer hos Interactive Brokers.

Läser en Flex-rapport (XML) med avsnittet Trades, matchar köp och sälj per
instrument enligt först in, först ut, och räknar ut hur affärerna faktiskt har
gått: träffsäkerhet, snittvinst mot snittförlust, avgifternas andel, resultat per
tid på dagen, innehavstid, veckodag och instrument, samt om resultatet går att
skilja från slumpen.

Användning:
    python3 investeringsteam/ibkr/handelsstatistik.py [RAPPORT.xml]

Utan argument används den senaste rapporten i investeringsteam/privat/ibkr/
(som `ibkr_flex.py hamta` sparar). Resultatet skrivs till
investeringsteam/privat/handelsstatistik.md.

Endast Pythons standardbibliotek används.
"""

from __future__ import annotations

import argparse
import datetime as dt
import math
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ibkr_flex as fx  # noqa: E402

UTFIL = fx.PRIVAT / "handelsstatistik.md"
VECKODAGAR = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
NOLL = Decimal(0)


# --------------------------------------------------------------------------
# Inläsning
# --------------------------------------------------------------------------

def tolka_tid(text: str | None) -> dt.datetime | None:
    """Tolkar IBKR:s datum/tid-format, t.ex. '20261120;093512',
    '2026-11-20, 09:35:12' eller '11/20/2026 09:35:12'."""
    if not text:
        return None
    text = text.strip().replace(", ", ",")
    datum, tid = text, ""
    for sep in (";", ",", " ", "T"):
        if sep in text:
            datum, tid = text.split(sep, 1)
            break
    tid = tid.split("+")[0].split("-")[0] if tid else ""
    datumformat = ("%Y%m%d", "%Y-%m-%d", "%m/%d/%Y", "%d/%m/%Y")
    tidformat = ("%H%M%S", "%H:%M:%S", "%H:%M", "")
    for df in datumformat:
        for tf in tidformat:
            if bool(tf) != bool(tid):
                continue
            try:
                return dt.datetime.strptime(f"{datum} {tid}".strip(), f"{df} {tf}".strip())
            except ValueError:
                continue
    return None


@dataclass
class Exekvering:
    tid: dt.datetime
    symbol: str
    beskrivning: str
    valuta: str
    kategori: str
    antal: Decimal            # positivt = köp, negativt = sälj
    pris: Decimal
    multiplikator: Decimal
    avgift_bas: Decimal       # kostnad som positivt tal, i basvaluta
    kurs_till_bas: Decimal
    oppna_stang: str          # "O", "C", "C;O" eller ""
    fifo_realiserat_bas: Decimal | None


def las_exekveringar(xml: bytes, konto: fx.Konto) -> list[Exekvering]:
    rot = ET.fromstring(xml)
    alla = rot.findall(".//FlexStatement/Trades/Trade")
    nivaer = {(t.get("levelOfDetail") or "EXECUTION").upper() for t in alla}
    vald = "EXECUTION" if "EXECUTION" in nivaer else "ORDER"
    ut: list[Exekvering] = []
    for t in alla:
        if (t.get("levelOfDetail") or "EXECUTION").upper() != vald:
            continue
        tid = tolka_tid(t.get("dateTime")) or tolka_tid(t.get("tradeDate"))
        antal = fx._dec(t.get("quantity"))
        pris = fx._dec(t.get("tradePrice"))
        if tid is None or antal is None or pris is None or antal == 0:
            continue
        if t.get("buySell", "").upper().startswith("SELL") and antal > 0:
            antal = -antal
        valuta = t.get("currency", "")
        kurs = fx._dec(t.get("fxRateToBase")) or konto.kurs_till_bas(valuta)
        if kurs is None:
            raise fx.FlexFel(
                f"Växelkurs saknas för {valuta}. Ta med fältet fxRateToBase i Trades "
                "eller avsnittet Conversion Rates i din Flex Query."
            )
        avgift = fx._dec(t.get("ibCommission")) or NOLL
        avgiftsvaluta = t.get("ibCommissionCurrency") or valuta
        if avgiftsvaluta == valuta:
            avgiftskurs = kurs
        else:
            avgiftskurs = konto.kurs_till_bas(avgiftsvaluta) or kurs
        fifo = fx._dec(t.get("fifoPnlRealized"))
        ut.append(Exekvering(
            tid=tid,
            symbol=t.get("symbol", ""),
            beskrivning=t.get("description", ""),
            valuta=valuta,
            kategori=t.get("assetCategory", ""),
            antal=antal,
            pris=pris,
            multiplikator=fx._dec(t.get("multiplier")) or Decimal(1),
            avgift_bas=-avgift * avgiftskurs,   # IBKR anger courtage som negativt tal
            kurs_till_bas=kurs,
            oppna_stang=(t.get("openCloseIndicator") or "").upper(),
            fifo_realiserat_bas=fifo * kurs if fifo is not None else None,
        ))
    ut.sort(key=lambda e: e.tid)
    return ut


# --------------------------------------------------------------------------
# Matchning: exekveringar -> avslutade affärer
# --------------------------------------------------------------------------

@dataclass
class Avslut:
    symbol: str
    sida: str                       # "Lång" eller "Kort"
    in_tid: dt.datetime | None      # None = öppnad före rapportperioden
    ut_tid: dt.datetime
    antal: Decimal
    brutto: Decimal                 # i basvaluta
    avgift: Decimal                 # i basvaluta, positivt tal
    netto: Decimal

    @property
    def dagsaffar(self) -> bool:
        return self.in_tid is not None and self.in_tid.date() == self.ut_tid.date()

    @property
    def innehavstid(self) -> dt.timedelta | None:
        return None if self.in_tid is None else self.ut_tid - self.in_tid


@dataclass
class _Post:
    antal: Decimal          # signerat: + lång, - kort
    pris: Decimal
    tid: dt.datetime
    avgift_per_st: Decimal  # i basvaluta
    kurs: Decimal


def matcha(exekveringar: list[Exekvering]) -> tuple[list[Avslut], list[Avslut], int]:
    """Returnerar (matchade avslut, avslut av positioner öppnade före perioden,
    antal instrument med öppen position vid periodens slut)."""
    poster: dict[tuple[str, str, str], list[_Post]] = defaultdict(list)
    matchade: list[Avslut] = []
    omatchade: list[Avslut] = []

    for e in exekveringar:
        nyckel = (e.symbol, e.valuta, e.kategori)
        kö = poster[nyckel]
        kvar = e.antal
        avgift_per_st = e.avgift_bas / abs(e.antal)

        while kvar != 0 and kö and (kö[0].antal > 0) != (kvar > 0):
            post = kö[0]
            mangd = min(abs(kvar), abs(post.antal))
            riktning = Decimal(1) if post.antal > 0 else Decimal(-1)
            brutto = (e.pris - post.pris) * mangd * e.multiplikator * riktning * e.kurs_till_bas
            avgift = (post.avgift_per_st + avgift_per_st) * mangd
            matchade.append(Avslut(
                symbol=e.symbol, sida="Lång" if riktning > 0 else "Kort",
                in_tid=post.tid, ut_tid=e.tid, antal=mangd,
                brutto=brutto, avgift=avgift, netto=brutto - avgift,
            ))
            post.antal -= mangd * riktning
            kvar += mangd * riktning
            if post.antal == 0:
                kö.pop(0)

        if kvar == 0:
            continue
        if not kö and e.oppna_stang == "C":
            # Stänger en position som öppnades före rapportperioden.
            andel = abs(kvar) / abs(e.antal)
            if e.fifo_realiserat_bas is not None:
                brutto = e.fifo_realiserat_bas * andel
                avgift = avgift_per_st * abs(kvar)
                omatchade.append(Avslut(
                    symbol=e.symbol, sida="Lång" if kvar < 0 else "Kort",
                    in_tid=None, ut_tid=e.tid, antal=abs(kvar),
                    brutto=brutto, avgift=avgift, netto=brutto - avgift,
                ))
            continue
        kö.append(_Post(antal=kvar, pris=e.pris, tid=e.tid,
                        avgift_per_st=avgift_per_st, kurs=e.kurs_till_bas))

    oppna = sum(1 for kö in poster.values() if kö)
    return matchade, omatchade, oppna


# --------------------------------------------------------------------------
# Statistik
# --------------------------------------------------------------------------

@dataclass
class Nyckeltal:
    antal: int
    vinnare: int
    forlorare: int
    traffsakerhet: float | None
    snittvinst: Decimal | None
    snittforlust: Decimal | None
    kvot: float | None              # snittvinst / |snittförlust|
    profitfaktor: float | None      # summa vinster / |summa förluster|
    vantevarde: Decimal | None      # snitt netto per affär
    ki_lag: float | None            # 95 % konfidensintervall för väntevärdet
    ki_hog: float | None
    brutto: Decimal
    avgifter: Decimal
    netto: Decimal
    storsta_vinst: Decimal | None
    storsta_forlust: Decimal | None
    langsta_forlustserie: int
    max_drawdown: Decimal

    @property
    def brytpunkt(self) -> float | None:
        """Träffsäkerhet som krävs för nollresultat med nuvarande vinst/förlust-kvot."""
        return None if not self.kvot else 1 / (1 + self.kvot)


def nyckeltal(avslut: list[Avslut]) -> Nyckeltal:
    n = len(avslut)
    netton = [a.netto for a in sorted(avslut, key=lambda a: a.ut_tid)]
    vinster = [x for x in netton if x > 0]
    forluster = [x for x in netton if x < 0]
    snittv = sum(vinster) / len(vinster) if vinster else None
    snittf = sum(forluster) / len(forluster) if forluster else None
    medel = sum(netton) / n if n else None

    ki_lag = ki_hog = None
    if n >= 2:
        m = float(medel)
        varians = sum((float(x) - m) ** 2 for x in netton) / (n - 1)
        marginal = 1.96 * math.sqrt(varians / n)
        ki_lag, ki_hog = m - marginal, m + marginal

    serie = langsta = 0
    for x in netton:
        serie = serie + 1 if x < 0 else 0
        langsta = max(langsta, serie)

    topp = kum = max_dd = NOLL
    for x in netton:
        kum += x
        topp = max(topp, kum)
        max_dd = max(max_dd, topp - kum)

    return Nyckeltal(
        antal=n,
        vinnare=len(vinster),
        forlorare=len(forluster),
        traffsakerhet=len(vinster) / n if n else None,
        snittvinst=snittv,
        snittforlust=snittf,
        kvot=float(snittv / -snittf) if snittv and snittf else None,
        profitfaktor=float(sum(vinster) / -sum(forluster)) if vinster and forluster else None,
        vantevarde=medel,
        ki_lag=ki_lag,
        ki_hog=ki_hog,
        brutto=sum((a.brutto for a in avslut), NOLL),
        avgifter=sum((a.avgift for a in avslut), NOLL),
        netto=sum(netton, NOLL),
        storsta_vinst=max(netton) if netton else None,
        storsta_forlust=min(netton) if netton else None,
        langsta_forlustserie=langsta,
        max_drawdown=max_dd,
    )


def innehavsklass(a: Avslut) -> str:
    t = a.innehavstid
    if t is None:
        return "Okänd"
    if not a.dagsaffar:
        return "Över natten eller längre"
    minuter = t.total_seconds() / 60
    if minuter < 5:
        return "Under 5 min"
    if minuter < 30:
        return "5–30 min"
    if minuter < 120:
        return "30 min – 2 tim"
    return "Över 2 tim, samma dag"


INNEHAVSORDNING = ["Under 5 min", "5–30 min", "30 min – 2 tim", "Över 2 tim, samma dag",
                   "Över natten eller längre", "Okänd"]


def gruppera(avslut: list[Avslut], nyckel) -> dict[str, list[Avslut]]:
    grupper: dict[str, list[Avslut]] = defaultdict(list)
    for a in avslut:
        grupper[nyckel(a)].append(a)
    return grupper


# --------------------------------------------------------------------------
# Rapport
# --------------------------------------------------------------------------

def _pct(x: float | None) -> str:
    return "–" if x is None else f"{x * 100:.0f} %".replace(".", ",")


def _tal(x: float | None, dec: int = 2) -> str:
    return "–" if x is None else f"{x:.{dec}f}".replace(".", ",")


def skriv_rapport(konto: fx.Konto, matchade: list[Avslut], omatchade: list[Avslut],
                  oppna: int, kalla: str) -> str:
    vis = konto.visningsvaluta
    v = lambda x: fx._fmt(konto.till_visning(x)) if x is not None else "–"  # noqa: E731
    nu = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    rader = [
        "# Handelsstatistik",
        "",
        f"Skapad {nu} av `investeringsteam/ibkr/handelsstatistik.py` från `{kalla}`.",
        f"Rapportperiod {fx._datum(konto.fran)} – {fx._datum(konto.till)}. Belopp i {vis}, "
        "efter courtage. Klockslag enligt IBKR:s rapport.",
        "",
    ]
    if not matchade:
        rader += ["Inga avslutade affärer hittades i perioden. Kontrollera att din Flex Query "
                  "innehåller avsnittet Trades (Execution) och en tillräckligt lång period.", ""]
        return "\n".join(rader)

    alla = nyckeltal(matchade)
    dags = [a for a in matchade if a.dagsaffar]
    langre = [a for a in matchade if not a.dagsaffar]

    # --- Huvudtabell
    def kolumn(nt: Nyckeltal) -> list[str]:
        return [
            str(nt.antal), _pct(nt.traffsakerhet), v(nt.snittvinst), v(nt.snittforlust),
            _tal(nt.kvot), _tal(nt.profitfaktor), v(nt.vantevarde), v(nt.brutto),
            v(nt.avgifter), v(nt.netto), v(nt.max_drawdown), str(nt.langsta_forlustserie),
        ]

    etiketter = ["Avslutade affärer", "Träffsäkerhet", "Snittvinst", "Snittförlust",
                 "Vinst/förlust-kvot", "Profitfaktor", "Resultat per affär", "Resultat före avgifter",
                 "Avgifter", "Resultat efter avgifter", "Största nedgång (från topp)",
                 "Längsta förlustserie"]
    grupper = [("Alla", alla)]
    if dags:
        grupper.append(("Dagsaffärer", nyckeltal(dags)))
    if langre:
        grupper.append(("Längre affärer", nyckeltal(langre)))
    kolumner = [kolumn(nt) for _, nt in grupper]
    rader += [
        "## Översikt",
        "",
        "| | " + " | ".join(namn for namn, _ in grupper) + " |",
        "|---|" + "---:|" * len(grupper),
    ]
    for i, etikett in enumerate(etiketter):
        rader.append(f"| {etikett} | " + " | ".join(k[i] for k in kolumner) + " |")
    rader.append("")

    # --- Tolkningshjälp
    rader += ["## Vad siffrorna säger", ""]
    if alla.brytpunkt is not None and alla.traffsakerhet is not None:
        rader.append(
            f"- Med din vinst/förlust-kvot på {_tal(alla.kvot)} behövs en träffsäkerhet på "
            f"{_pct(alla.brytpunkt)} för att gå jämnt ut. Du har {_pct(alla.traffsakerhet)}."
        )
    if alla.brutto > 0:
        rader.append(f"- Avgifterna åt upp {_pct(float(alla.avgifter / alla.brutto))} av resultatet före avgifter.")
    elif alla.avgifter > 0:
        rader.append(f"- Resultatet före avgifter är negativt; avgifterna ökade förlusten med {v(alla.avgifter)} {vis}.")
    if alla.ki_lag is not None:
        lag = konto.till_visning(Decimal(str(alla.ki_lag)))
        hog = konto.till_visning(Decimal(str(alla.ki_hog)))
        if alla.ki_lag > 0:
            slutsats = "Resultatet per affär är positivt även med hänsyn till slumpen (95 % säkerhet)."
        elif alla.ki_hog < 0:
            slutsats = "Resultatet per affär är negativt även med hänsyn till slumpen (95 % säkerhet)."
        else:
            slutsats = ("Intervallet innehåller noll: det går inte att skilja resultatet från slumpen "
                        "med det här antalet affärer.")
        rader.append(
            f"- Resultat per affär, 95 % konfidensintervall: {fx._fmt(lag)} till {fx._fmt(hog)} {vis}. {slutsats}"
        )
    if alla.antal < 30:
        rader.append(f"- Endast {alla.antal} affärer: för få för säkra slutsatser. Hämta en längre period.")
    rader.append("")

    # --- Uppdelningar
    def tabell(titel: str, grupper: dict[str, list[Avslut]], ordning: list[str] | None = None,
               fotnot: str = "") -> None:
        nycklar = ordning or sorted(grupper)
        rader.extend([f"## {titel}", "",
                      f"| | Affärer | Träffsäkerhet | Resultat per affär ({vis}) | Totalt ({vis}) |",
                      "|---|---:|---:|---:|---:|"])
        for k in nycklar:
            if k not in grupper:
                continue
            nt = nyckeltal(grupper[k])
            rader.append(f"| {k} | {nt.antal} | {_pct(nt.traffsakerhet)} | {v(nt.vantevarde)} | {v(nt.netto)} |")
        if fotnot:
            rader.extend(["", fotnot])
        rader.append("")

    tabell("Lång eller kort", gruppera(matchade, lambda a: a.sida), ["Lång", "Kort"])
    tabell("Innehavstid", gruppera(matchade, innehavsklass), INNEHAVSORDNING)
    if dags:
        tabell("Dagsaffärer per timme för köp/inträde",
               gruppera(dags, lambda a: f"{a.in_tid.hour:02d}:00–{a.in_tid.hour:02d}:59"),
               fotnot="Klockslagen är i den tidszon IBKR använder i rapporten.")
    tabell("Veckodag (avslut)", gruppera(matchade, lambda a: VECKODAGAR[a.ut_tid.weekday()]),
           VECKODAGAR)

    # --- Instrument
    per_symbol = sorted(((s, nyckeltal(g)) for s, g in gruppera(matchade, lambda a: a.symbol).items()),
                        key=lambda x: x[1].netto, reverse=True)
    rader += ["## Instrument", "",
              f"| Ticker | Affärer | Träffsäkerhet | Totalt ({vis}) |", "|---|---:|---:|---:|"]
    visade = per_symbol if len(per_symbol) <= 10 else per_symbol[:5] + per_symbol[-5:]
    for s, nt in visade:
        rader.append(f"| {s} | {nt.antal} | {_pct(nt.traffsakerhet)} | {v(nt.netto)} |")
    if len(per_symbol) > 10:
        rader += ["", f"Visar de fem bästa och fem sämsta av {len(per_symbol)} instrument."]
    rader.append("")

    # --- Övrigt
    rader += ["## Ej med i statistiken", ""]
    if omatchade:
        nt = nyckeltal(omatchade)
        rader.append(f"- {nt.antal} avslut av positioner öppnade före perioden, totalt {v(nt.netto)} {vis} "
                     "(enligt IBKR:s FIFO-resultat). Innehavstid okänd.")
    if oppna:
        rader.append(f"- {oppna} instrument har öppna positioner som inte är avslutade i perioden.")
    if not omatchade and not oppna:
        rader.append("- Inget.")
    rader.append("")
    return "\n".join(rader)


# --------------------------------------------------------------------------
# Kommando
# --------------------------------------------------------------------------

def senaste_rapport() -> Path:
    filer = sorted(fx.RA_DATA.glob("flex-*.xml"))
    if not filer:
        raise fx.FlexFel(
            "Hittade ingen rapport i investeringsteam/privat/ibkr/. Kör först "
            "`python3 investeringsteam/ibkr/ibkr_flex.py hamta`, eller ange en XML-fil."
        )
    return filer[-1]


def analysera(xml: bytes, kalla: str) -> str:
    konton = fx.tolka(xml)
    konto = konton[0]
    exekveringar = las_exekveringar(xml, konto)
    matchade, omatchade, oppna = matcha(exekveringar)
    return skriv_rapport(konto, matchade, omatchade, oppna, kalla)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Statistik över affärer från en IBKR Flex-rapport.")
    parser.add_argument("fil", nargs="?", help="Flex-rapport i XML (standard: senaste hämtade)")
    args = parser.parse_args(argv)
    try:
        sokvag = Path(args.fil) if args.fil else senaste_rapport()
        md = analysera(sokvag.read_bytes(), sokvag.name)
        fx.PRIVAT.mkdir(parents=True, exist_ok=True)
        UTFIL.write_text(md, encoding="utf-8")
        print(f"Skrev {UTFIL.relative_to(fx.ROT)}")
    except fx.FlexFel as e:
        print(f"Fel: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
