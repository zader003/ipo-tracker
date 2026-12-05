#!/usr/bin/env python3
"""Läs-only-koppling till Interactive Brokers (IBKR) via Flex Web Service.

Hämtar en Activity Flex Query (innehav, kassa, NAV och affärer) och skriver en
sammanställning till investeringsteam/privat/innehav-ibkr.md, som
investeringsteamet läser.

Flex Web Service kan bara läsa rapporter. Den kan inte lägga order, flytta
pengar eller ändra något i kontot. Det är skälet till att den används här.

Användning:
    python3 investeringsteam/ibkr/ibkr_flex.py hamta
        Hämtar rapporten från IBKR (kräver token och query-id, se README.md),
        sparar rå-XML i investeringsteam/privat/ibkr/ och skriver
        investeringsteam/privat/innehav-ibkr.md.

    python3 investeringsteam/ibkr/ibkr_flex.py konvertera RAPPORT.xml
        Gör samma sammanställning från en XML-fil du laddat ned själv från
        IBKR:s portal. Kräver ingen token och inget nätverk.

Konfiguration (miljövariabler, eller filen investeringsteam/privat/ibkr.env):
    IBKR_FLEX_TOKEN     Token från Flex Web Service Configuration.
    IBKR_FLEX_QUERY_ID  Query-id för din Activity Flex Query.

Endast Pythons standardbibliotek används.
"""

from __future__ import annotations

import argparse
import datetime as dt
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from pathlib import Path

ROT = Path(__file__).resolve().parents[2]
PRIVAT = ROT / "investeringsteam" / "privat"
ENV_FIL = PRIVAT / "ibkr.env"
UTFIL = PRIVAT / "innehav-ibkr.md"
RA_DATA = PRIVAT / "ibkr"

SEND_REQUEST_URL = (
    "https://ndcdyn.interactivebrokers.com/AccountManagement/FlexWebService/SendRequest"
)
# IBKR kräver en User-Agent. Äldre dokumentation anger "Java" som godkänt värde,
# nyare säger att värdet inte spelar roll. "Java" fungerar enligt båda.
USER_AGENT = "Java"
VERSION = "3"

# Felkoder där rapporten inte är klar ännu eller servern är upptagen: försök igen.
FORSOK_IGEN = {"1004", "1005", "1006", "1007", "1008", "1009", "1019", "1021"}
FOR_MANGA_ANROP = "1018"
FELTEXTER = {
    "1003": "Rapporten är inte tillgänglig.",
    "1010": "Gammal Flex Query-typ stöds inte. Skapa en Activity Flex Query.",
    "1011": "Kontot för Flex Web Service är inaktivt.",
    "1012": "Token har gått ut. Skapa en ny token i IBKR:s portal.",
    "1013": "IP-begränsning: token är låst till andra IP-adresser.",
    "1014": "Query-id är ogiltigt. Kontrollera IBKR_FLEX_QUERY_ID.",
    "1015": "Token är ogiltig. Kontrollera IBKR_FLEX_TOKEN.",
    "1016": "Kontot är ogiltigt.",
    "1017": "Referenskoden är ogiltig.",
    "1018": "För många anrop med denna token. Vänta en stund.",
    "1020": "Ogiltig begäran.",
}

# IBKR tillåter 1 anrop per sekund och högst 10 per minut per token.
FORSTA_VANTAN_S = 5
VANTAN_S = 7
MAX_FORSOK = 12
TIMEOUT_S = 60


class FlexFel(Exception):
    """Fel från IBKR eller i hämtningen. Innehåller aldrig token."""


# --------------------------------------------------------------------------
# Konfiguration
# --------------------------------------------------------------------------

def las_konfiguration() -> tuple[str, str]:
    varden: dict[str, str] = {}
    if ENV_FIL.exists():
        for rad in ENV_FIL.read_text(encoding="utf-8").splitlines():
            rad = rad.strip()
            if not rad or rad.startswith("#") or "=" not in rad:
                continue
            nyckel, varde = rad.split("=", 1)
            varden[nyckel.strip()] = varde.strip().strip('"').strip("'")
    token = os.environ.get("IBKR_FLEX_TOKEN") or varden.get("IBKR_FLEX_TOKEN", "")
    query = os.environ.get("IBKR_FLEX_QUERY_ID") or varden.get("IBKR_FLEX_QUERY_ID", "")
    if not token or not query:
        raise FlexFel(
            "IBKR_FLEX_TOKEN och IBKR_FLEX_QUERY_ID saknas. Sätt dem som "
            "miljövariabler eller i investeringsteam/privat/ibkr.env (se "
            "investeringsteam/ibkr/README.md)."
        )
    return token, query


# --------------------------------------------------------------------------
# Hämtning
# --------------------------------------------------------------------------

def _get(url: str, params: dict[str, str]) -> bytes:
    fullt = url + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(fullt, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_S) as svar:
            return svar.read()
    except urllib.error.HTTPError as e:
        # Ta inte med URL:en i felet: den innehåller token.
        raise FlexFel(f"IBKR svarade med HTTP {e.code}.") from None
    except urllib.error.URLError as e:
        raise FlexFel(f"Kunde inte nå IBKR: {e.reason}") from None


def _kontrollera_fel(rot: ET.Element) -> tuple[str, str] | None:
    """Returnerar (kod, meddelande) om svaret är ett felsvar, annars None."""
    if rot.tag == "FlexStatementResponse":
        status = (rot.findtext("Status") or "").strip()
        if status != "Success":
            kod = (rot.findtext("ErrorCode") or "").strip()
            text = (rot.findtext("ErrorMessage") or "").strip()
            return kod, text
    return None


def skicka_begaran(token: str, query_id: str) -> tuple[str, str]:
    """Steg 1: be IBKR generera rapporten. Returnerar (referenskod, url)."""
    for forsok in range(MAX_FORSOK):
        data = _get(SEND_REQUEST_URL, {"t": token, "q": query_id, "v": VERSION})
        try:
            rot = ET.fromstring(data)
        except ET.ParseError:
            raise FlexFel("Oväntat svar från IBKR (inte XML).") from None
        fel = _kontrollera_fel(rot)
        if fel is None:
            ref = (rot.findtext("ReferenceCode") or "").strip()
            url = (rot.findtext("Url") or "").strip()
            if not ref or not url:
                raise FlexFel("IBKR:s svar saknar referenskod eller URL.")
            vard = urllib.parse.urlparse(url).hostname or ""
            if not url.startswith("https://") or not vard.endswith(".interactivebrokers.com"):
                raise FlexFel("IBKR angav en oväntad adress för rapporten; avbryter.")
            return ref, url
        kod, text = fel
        if kod in FORSOK_IGEN or kod == FOR_MANGA_ANROP:
            time.sleep(60 if kod == FOR_MANGA_ANROP else VANTAN_S)
            continue
        raise FlexFel(f"IBKR-fel {kod}: {FELTEXTER.get(kod, text)}")
    raise FlexFel("IBKR svarade inte med en referenskod efter flera försök.")


def hamta_rapport(token: str, ref: str, url: str) -> bytes:
    """Steg 2: hämta den genererade rapporten, med väntan tills den är klar."""
    time.sleep(FORSTA_VANTAN_S)
    for forsok in range(MAX_FORSOK):
        data = _get(url, {"t": token, "q": ref, "v": VERSION})
        try:
            rot = ET.fromstring(data)
        except ET.ParseError:
            raise FlexFel(
                "Rapporten är inte XML. Ställ in Format = XML i din Flex Query."
            ) from None
        fel = _kontrollera_fel(rot)
        if fel is None:
            return data
        kod, text = fel
        if kod in FORSOK_IGEN or kod == FOR_MANGA_ANROP:
            vantan = 60 if kod == FOR_MANGA_ANROP else VANTAN_S
            print(f"Rapporten är inte klar ännu (kod {kod}), väntar {vantan} s ...",
                  file=sys.stderr)
            time.sleep(vantan)
            continue
        raise FlexFel(f"IBKR-fel {kod}: {FELTEXTER.get(kod, text)}")
    raise FlexFel("Rapporten blev inte klar i tid. Försök igen om några minuter.")


# --------------------------------------------------------------------------
# Tolkning
# --------------------------------------------------------------------------

def _dec(varde: str | None) -> Decimal | None:
    if varde is None or varde.strip() == "":
        return None
    try:
        return Decimal(varde.replace(",", ""))
    except InvalidOperation:
        return None


@dataclass
class Position:
    symbol: str
    beskrivning: str
    isin: str
    typ: str
    valuta: str
    antal: Decimal | None
    kurs: Decimal | None
    varde: Decimal | None          # i positionens valuta
    anskaffning: Decimal | None    # i positionens valuta
    orealiserat: Decimal | None    # i positionens valuta
    kurs_till_bas: Decimal | None
    andel_nav: Decimal | None

    def i_bas(self, belopp: Decimal | None) -> Decimal | None:
        if belopp is None or self.kurs_till_bas is None:
            return None
        return belopp * self.kurs_till_bas


@dataclass
class Affar:
    datum: str
    symbol: str
    beskrivning: str
    riktning: str
    antal: Decimal | None
    pris: Decimal | None
    valuta: str
    courtage: Decimal | None
    realiserat: Decimal | None


@dataclass
class Konto:
    konto_id: str
    basvaluta: str
    fran: str
    till: str
    genererad: str
    nav_bas: Decimal | None = None
    nav_datum: str = ""
    positioner: list[Position] = field(default_factory=list)
    kassa: dict[str, Decimal] = field(default_factory=dict)
    kassa_bas: Decimal | None = None
    affarer: list[Affar] = field(default_factory=list)
    # Växelkurser till basvalutan: {"USD": 10.5} betyder 1 USD = 10,5 i basvaluta.
    kurser: dict[str, Decimal] = field(default_factory=dict)

    @property
    def visningsvaluta(self) -> str:
        """SEK om det går att räkna om dit, annars kontots basvaluta."""
        if self.basvaluta == "SEK" or "SEK" in self.kurser:
            return "SEK"
        return self.basvaluta or "basvaluta"

    def till_visning(self, belopp_bas: Decimal | None) -> Decimal | None:
        """Räknar om ett belopp i basvaluta till visningsvalutan."""
        if belopp_bas is None:
            return None
        if self.basvaluta != "SEK" and "SEK" in self.kurser:
            return belopp_bas / self.kurser["SEK"]
        return belopp_bas

    def kurs_till_bas(self, valuta: str) -> Decimal | None:
        if valuta == self.basvaluta:
            return Decimal(1)
        return self.kurser.get(valuta)


TYPNAMN = {
    "STK": "Aktie", "ETF": "ETF", "FUND": "Fond", "BOND": "Obligation",
    "OPT": "Option", "FUT": "Termin", "CASH": "Valuta", "WAR": "Warrant",
    "CFD": "CFD", "BILL": "Statsskuldväxel",
}


def tolka(xml: bytes) -> list[Konto]:
    try:
        rot = ET.fromstring(xml)
    except ET.ParseError as e:
        raise FlexFel(f"Filen är inte giltig XML: {e}") from None
    fel = _kontrollera_fel(rot)
    if fel:
        raise FlexFel(f"Filen är ett felsvar från IBKR: {fel[0]} {fel[1]}")
    statements = rot.findall(".//FlexStatement")
    if not statements:
        raise FlexFel("Hittade ingen FlexStatement i filen. Är det en Activity Flex Query i XML?")

    konton = []
    for st in statements:
        info = st.find("AccountInformation")
        konto = Konto(
            konto_id=st.get("accountId", ""),
            basvaluta=(info.get("currency", "") if info is not None else "") or "",
            fran=st.get("fromDate", ""),
            till=st.get("toDate", ""),
            genererad=st.get("whenGenerated", ""),
        )

        # NAV: senaste raden i EquitySummaryInBase
        nav_rader = st.findall("EquitySummaryInBase/EquitySummaryByReportDateInBase")
        if nav_rader:
            sista = max(nav_rader, key=lambda e: e.get("reportDate", ""))
            konto.nav_bas = _dec(sista.get("total"))
            konto.nav_datum = sista.get("reportDate", "")

        # Växelkurser (avsnittet Conversion Rates). Senaste datum vinner.
        for r in sorted(st.findall("ConversionRates/ConversionRate"),
                        key=lambda e: e.get("reportDate", "")):
            kurs = _dec(r.get("rate"))
            if kurs and r.get("toCurrency") == konto.basvaluta:
                konto.kurser[r.get("fromCurrency", "")] = kurs

        for p in st.findall("OpenPositions/OpenPosition"):
            niva = p.get("levelOfDetail", "SUMMARY")
            if niva and niva.upper() != "SUMMARY":
                continue  # hoppa över enskilda köp-poster (LOT)
            konto.positioner.append(Position(
                symbol=p.get("symbol", ""),
                beskrivning=p.get("description", ""),
                isin=p.get("isin", "") or p.get("securityID", ""),
                typ=TYPNAMN.get(p.get("assetCategory", ""), p.get("assetCategory", "")),
                valuta=p.get("currency", ""),
                antal=_dec(p.get("position")),
                kurs=_dec(p.get("markPrice")),
                varde=_dec(p.get("positionValue")),
                anskaffning=_dec(p.get("costBasisMoney")),
                orealiserat=_dec(p.get("fifoPnlUnrealized")),
                kurs_till_bas=_dec(p.get("fxRateToBase")),
                andel_nav=_dec(p.get("percentOfNAV")),
            ))

        for c in st.findall("CashReport/CashReportCurrency"):
            valuta = c.get("currency", "")
            belopp = _dec(c.get("endingCash"))
            if belopp is None:
                continue
            if valuta == "BASE_SUMMARY":
                konto.kassa_bas = belopp
            else:
                konto.kassa[valuta] = belopp

        alla = st.findall("Trades/Trade")
        nivaer = {(t.get("levelOfDetail") or "EXECUTION").upper() for t in alla}
        vald = "EXECUTION" if "EXECUTION" in nivaer else "ORDER"
        for t in alla:
            if (t.get("levelOfDetail") or "EXECUTION").upper() != vald:
                continue
            konto.affarer.append(Affar(
                datum=t.get("tradeDate", "") or t.get("dateTime", "")[:8],
                symbol=t.get("symbol", ""),
                beskrivning=t.get("description", ""),
                riktning={"BUY": "Köp", "SELL": "Sälj"}.get(t.get("buySell", ""), t.get("buySell", "")),
                antal=_dec(t.get("quantity")),
                pris=_dec(t.get("tradePrice")),
                valuta=t.get("currency", ""),
                courtage=_dec(t.get("ibCommission")),
                realiserat=_dec(t.get("fifoPnlRealized")),
            ))
        for p in konto.positioner:
            if p.kurs_till_bas is None:
                p.kurs_till_bas = konto.kurs_till_bas(p.valuta)
            elif p.valuta and p.valuta not in konto.kurser:
                konto.kurser[p.valuta] = p.kurs_till_bas
        konto.positioner.sort(key=lambda p: p.i_bas(p.varde) or Decimal(0), reverse=True)
        konto.affarer.sort(key=lambda a: a.datum, reverse=True)
        konton.append(konto)
    return konton


# --------------------------------------------------------------------------
# Rapport
# --------------------------------------------------------------------------

def _fmt(belopp: Decimal | None, dec: int = 0) -> str:
    if belopp is None:
        return "–"
    text = f"{belopp:,.{dec}f}".replace(",", " ").replace(".", ",")
    return text


def _datum(text: str) -> str:
    text = text.strip()
    if len(text) >= 8 and text[:8].isdigit():
        return f"{text[:4]}-{text[4:6]}-{text[6:8]}"
    return text


def skriv_markdown(konton: list[Konto]) -> str:
    nu = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    rader = [
        "# Innehav hos Interactive Brokers",
        "",
        f"Skapad automatiskt {nu} av `investeringsteam/ibkr/ibkr_flex.py` från IBKR:s Flex-rapport.",
        "Redigera inte för hand; kör skriptet igen för att uppdatera. Kurser är IBKR:s",
        "stängningskurser per rapportdatum, inte realtid.",
        "",
    ]
    for k in konton:
        bas = k.basvaluta or "basvaluta"
        vis = k.visningsvaluta
        nav_vis = k.till_visning(k.nav_bas)
        rader += [
            f"## Konto {k.konto_id}",
            "",
            f"- Rapportperiod: {_datum(k.fran)} – {_datum(k.till)} (genererad {_datum(k.genererad)})",
            f"- Basvaluta i IBKR: {bas}. Belopp nedan visas i {vis}.",
        ]
        if nav_vis is not None:
            rader.append(f"- Totalt kontovärde (NAV): {_fmt(nav_vis)} {vis} per {_datum(k.nav_datum)}")
        if k.kassa_bas is not None:
            rader.append(f"- Likvida medel totalt: {_fmt(k.till_visning(k.kassa_bas))} {vis}")
        if vis != "SEK":
            rader.append(
                f"- Obs: kunde inte räkna om till SEK. Lägg till avsnittet Conversion Rates "
                f"i din Flex Query, eller räkna om från {bas} själv."
            )
        rader.append("")

        # Positionernas värde i visningsvaluta, och andel av kontot
        def vis_belopp(p: Position, belopp: Decimal | None) -> Decimal | None:
            return k.till_visning(p.i_bas(belopp))

        rader += [
            "### Positioner",
            "",
            f"| Innehav | Ticker | ISIN | Typ | Valuta | Antal | Kurs | Värde ({vis}) "
            f"| Anskaffning ({vis}) | Orealiserat ({vis}) | Andel av konto |",
            "|---|---|---|---|---|---:|---:|---:|---:|---:|---:|",
        ]
        for p in k.positioner:
            varde_bas = p.i_bas(p.varde)
            if k.nav_bas and varde_bas is not None:
                andel = f"{_fmt(varde_bas / k.nav_bas * 100, 1)} %"
            elif p.andel_nav is not None:
                andel = f"{_fmt(p.andel_nav, 1)} %"
            else:
                andel = "–"
            heltal = p.antal is None or p.antal == p.antal.to_integral()
            rader.append(
                f"| {p.beskrivning} | {p.symbol} | {p.isin or '–'} | {p.typ} | {p.valuta} | "
                f"{_fmt(p.antal, 0 if heltal else 4)} | {_fmt(p.kurs, 2)} | "
                f"{_fmt(vis_belopp(p, p.varde))} | {_fmt(vis_belopp(p, p.anskaffning))} | "
                f"{_fmt(vis_belopp(p, p.orealiserat))} | {andel} |"
            )
        if not k.positioner:
            rader.append("| (inga positioner i rapporten) | | | | | | | | | | |")
        rader.append("")

        # Valutaexponering: positioner och kassa
        exponering: dict[str, Decimal] = defaultdict(Decimal)
        saknar_kurs = []
        for p in k.positioner:
            v = vis_belopp(p, p.varde)
            if v is None:
                saknar_kurs.append(p.symbol)
            else:
                exponering[p.valuta] += v
        for valuta, belopp in k.kassa.items():
            kurs = k.kurs_till_bas(valuta)
            if kurs is None:
                saknar_kurs.append(f"kassa {valuta}")
            else:
                exponering[valuta] += k.till_visning(belopp * kurs)
        total = sum(exponering.values())
        if exponering and total:
            rader += [
                "### Valutaexponering (positioner och kassa)",
                "",
                f"| Valuta | Belopp ({vis}) | Andel |",
                "|---|---:|---:|",
            ]
            for valuta, belopp in sorted(exponering.items(), key=lambda x: -x[1]):
                rader.append(f"| {valuta} | {_fmt(belopp)} | {_fmt(belopp / total * 100, 1)} % |")
            if saknar_kurs:
                rader += ["", "Obs: växelkurs saknades för " + ", ".join(saknar_kurs)
                          + ", som därför inte ingår."]
            rader.append("")

        if k.kassa:
            rader += ["### Kassa per valuta", "", "| Valuta | Belopp |", "|---|---:|"]
            for valuta, belopp in sorted(k.kassa.items()):
                rader.append(f"| {valuta} | {_fmt(belopp, 2)} |")
            rader.append("")

        if k.affarer:
            rader += [
                "### Senaste affärer",
                "",
                "| Datum | Riktning | Ticker | Innehav | Antal | Pris | Valuta | Courtage | Realiserat |",
                "|---|---|---|---|---:|---:|---|---:|---:|",
            ]
            for a in k.affarer[:25]:
                antal = a.antal.copy_abs() if a.antal is not None else None
                rader.append(
                    f"| {_datum(a.datum)} | {a.riktning} | {a.symbol} | {a.beskrivning} | "
                    f"{_fmt(antal, 0)} | {_fmt(a.pris, 2)} | {a.valuta} | "
                    f"{_fmt(a.courtage, 2)} | {_fmt(a.realiserat, 2)} |"
                )
            if len(k.affarer) > 25:
                rader += ["", f"{len(k.affarer) - 25} äldre affärer finns i rå-XML:en."]
            rader.append("")
    return "\n".join(rader)


def spara(md: str) -> None:
    PRIVAT.mkdir(parents=True, exist_ok=True)
    UTFIL.write_text(md, encoding="utf-8")
    print(f"Skrev {UTFIL.relative_to(ROT)}")


# --------------------------------------------------------------------------
# Kommandon
# --------------------------------------------------------------------------

def kommando_hamta(_args) -> None:
    token, query = las_konfiguration()
    print("Begär rapport från IBKR ...", file=sys.stderr)
    ref, url = skicka_begaran(token, query)
    print("Hämtar rapport ...", file=sys.stderr)
    xml = hamta_rapport(token, ref, url)
    RA_DATA.mkdir(parents=True, exist_ok=True)
    rafil = RA_DATA / f"flex-{dt.date.today().isoformat()}.xml"
    rafil.write_bytes(xml)
    print(f"Sparade rådata i {rafil.relative_to(ROT)}", file=sys.stderr)
    spara(skriv_markdown(tolka(xml)))


def kommando_konvertera(args) -> None:
    xml = Path(args.fil).read_bytes()
    spara(skriv_markdown(tolka(xml)))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Läs-only-hämtning av innehav från Interactive Brokers (Flex Web Service)."
    )
    under = parser.add_subparsers(dest="kommando", required=True)
    under.add_parser("hamta", help="hämta rapport från IBKR och skriv innehav-ibkr.md"
                     ).set_defaults(func=kommando_hamta)
    k = under.add_parser("konvertera", help="skriv innehav-ibkr.md från en nedladdad XML-fil")
    k.add_argument("fil", help="sökväg till Flex-rapporten i XML-format")
    k.set_defaults(func=kommando_konvertera)
    args = parser.parse_args(argv)
    try:
        args.func(args)
    except FlexFel as e:
        print(f"Fel: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
