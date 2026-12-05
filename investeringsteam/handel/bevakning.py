#!/usr/bin/env python3
"""Kursläge och nyheter för en bevakningslista, inför handelsdagen.

Hämtar för varje ticker: senaste stängningskurs, kurs i för- eller efterhandeln
och förändring mot stängning, dagens rörelse, avstånd till 52-veckorshögsta och
-lägsta, volym mot snittet, typisk dagsrörelse (snittet av dagens spann de
senaste 20 dagarna) samt de senaste nyhetsrubrikerna.

Källa: Yahoo Finance (inofficiellt gränssnitt, fördröjda kurser). Kontrollera
alltid i din handelsplattform innan du agerar.

Användning:
    python3 investeringsteam/handel/bevakning.py                 # tickers från bevakningslistan
    python3 investeringsteam/handel/bevakning.py NVDA ASML.AS    # angivna tickers

Bevakningslistan läses från investeringsteam/privat/bevakningslista.md
(se mallen i investeringsteam/mallar/bevakningslista.md). Tickers anges i
Yahoos format: AAPL, NVDA, ASML.AS (Amsterdam), SAP.DE (Xetra), VOLV-B.ST
(Stockholm).

Endast Pythons standardbibliotek används.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path

ROT = Path(__file__).resolve().parents[2]
LISTA = ROT / "investeringsteam" / "privat" / "bevakningslista.md"
CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart/{}"
SOK_URL = "https://query1.finance.yahoo.com/v1/finance/search"
USER_AGENT = "Mozilla/5.0"
TIMEOUT_S = 30
PAUS_S = 0.3

try:
    from zoneinfo import ZoneInfo
    LOKAL_TZ = ZoneInfo("Europe/Stockholm")
except Exception:  # zoneinfo/tzdata saknas (vissa Windows-installationer)
    LOKAL_TZ = dt.timezone.utc


class HamtningsFel(Exception):
    pass


# --------------------------------------------------------------------------
# Bevakningslistan
# --------------------------------------------------------------------------

TICKER = re.compile(r"^[A-Z0-9][A-Z0-9.\-=^]{0,14}$")


def las_lista(text: str) -> list[str]:
    """Plockar tickers ur första kolumnen i markdowntabeller, eller ur rader
    som börjar med '- '. Rubriker och platshållare som <TICKER> hoppas över."""
    tickers: list[str] = []
    for rad in text.splitlines():
        rad = rad.strip()
        kandidat = ""
        if rad.startswith("|"):
            celler = [c.strip() for c in rad.strip("|").split("|")]
            kandidat = celler[0] if celler else ""
        elif rad.startswith("- "):
            kandidat = rad[2:].split()[0] if rad[2:].split() else ""
        kandidat = kandidat.strip("`*")
        if TICKER.match(kandidat) and kandidat not in tickers and kandidat.upper() == kandidat:
            tickers.append(kandidat)
    return tickers


# --------------------------------------------------------------------------
# Hämtning
# --------------------------------------------------------------------------

def _hamta_json(url: str, params: dict[str, str]) -> dict:
    req = urllib.request.Request(url + "?" + urllib.parse.urlencode(params),
                                 headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT_S) as svar:
            return json.loads(svar.read())
    except urllib.error.HTTPError as e:
        raise HamtningsFel(f"HTTP {e.code}") from None
    except (urllib.error.URLError, TimeoutError) as e:
        raise HamtningsFel(f"kunde inte nå Yahoo ({getattr(e, 'reason', e)})") from None
    except json.JSONDecodeError:
        raise HamtningsFel("oväntat svar (inte JSON)") from None


def hamta(ticker: str) -> tuple[dict, dict, dict]:
    t = urllib.parse.quote(ticker, safe="")
    intradag = _hamta_json(CHART_URL.format(t), {"range": "5d", "interval": "5m", "includePrePost": "true"})
    time.sleep(PAUS_S)
    dagar = _hamta_json(CHART_URL.format(t), {"range": "2mo", "interval": "1d"})
    time.sleep(PAUS_S)
    try:
        meta = intradag["chart"]["result"][0].get("meta", {})
        fraga = sokord(ticker, meta.get("longName") or meta.get("shortName") or "")[-1]
    except (KeyError, IndexError, TypeError):
        fraga = ticker
    try:
        nyheter = _hamta_json(SOK_URL, {"q": fraga, "quotesCount": "0", "newsCount": "10"})
    except HamtningsFel:
        nyheter = {}
    time.sleep(PAUS_S)
    return intradag, dagar, nyheter


# --------------------------------------------------------------------------
# Tolkning (rena funktioner, testbara utan nätverk)
# --------------------------------------------------------------------------

@dataclass
class Lage:
    ticker: str
    valuta: str = ""
    stangning: float | None = None          # senaste ordinarie stängning/kurs
    foreg_stangning: float | None = None    # stängningen dagen före
    utokad_kurs: float | None = None        # senaste kurs i för-/efterhandel
    utokad_tid: dt.datetime | None = None
    hogsta_52v: float | None = None
    lagsta_52v: float | None = None
    volym: float | None = None
    snittvolym_20d: float | None = None
    snittspann_20d: float | None = None     # snittet av (högsta-lägsta)/stängning, i %
    nyheter: list[tuple[str, str, dt.datetime | None]] = field(default_factory=list)
    fel: str = ""

    @property
    def dag_pct(self) -> float | None:
        if self.stangning and self.foreg_stangning:
            return (self.stangning / self.foreg_stangning - 1) * 100
        return None

    @property
    def utokad_pct(self) -> float | None:
        if self.utokad_kurs and self.stangning:
            return (self.utokad_kurs / self.stangning - 1) * 100
        return None

    @property
    def fran_hogsta_pct(self) -> float | None:
        if self.stangning and self.hogsta_52v:
            return (self.stangning / self.hogsta_52v - 1) * 100
        return None

    @property
    def relativ_volym(self) -> float | None:
        if self.volym and self.snittvolym_20d:
            return self.volym / self.snittvolym_20d
        return None


BOLAGSFORMER = {"AB", "PUBL", "INC", "CORP", "CORPORATION", "HOLDING", "HOLDINGS", "NV", "N.V.",
                "PLC", "SE", "ASA", "OYJ", "A/S", "LTD", "CO", "COMPANY", "GROUP", "THE", "SA",
                "AG", "SPA", "S.P.A.", "LIMITED", "SER", "CLASS"}


def sokord(ticker: str, namn: str) -> list[str]:
    """Ord att leta efter i rubriker: tickerns grundsymbol och bolagsnamnets
    första betydelsefulla ord (t.ex. 'Volvo' ur 'AB Volvo (publ)')."""
    ord_ = [ticker.split(".")[0].split("-")[0]]
    for o in re.split(r"[\s,()]+", namn):
        rent = o.strip(".").upper()
        if len(rent) >= 3 and rent not in BOLAGSFORMER and rent.replace(".", "") not in BOLAGSFORMER:
            ord_.append(o.strip(".,"))
            break
    return [o for o in dict.fromkeys(ord_) if len(o) >= 2]


def tolka(ticker: str, intradag: dict, dagar: dict, nyheter: dict) -> Lage:
    lage = Lage(ticker=ticker)
    try:
        res = intradag["chart"]["result"][0]
    except (KeyError, IndexError, TypeError):
        fel = (intradag.get("chart", {}) or {}).get("error") or {}
        lage.fel = fel.get("description", "okänd ticker") if isinstance(fel, dict) else "okänd ticker"
        return lage
    meta = res.get("meta", {})
    lage.valuta = meta.get("currency", "")
    lage.stangning = meta.get("regularMarketPrice")
    lage.hogsta_52v = meta.get("fiftyTwoWeekHigh")
    lage.lagsta_52v = meta.get("fiftyTwoWeekLow")
    lage.volym = meta.get("regularMarketVolume")

    # Senaste kurs utanför ordinarie handel: sista stängda 5-minutersstapel
    # efter senaste ordinarie stängning.
    ordinarie_slut = meta.get("regularMarketTime") or 0
    tider = res.get("timestamp") or []
    stang = ((res.get("indicators") or {}).get("quote") or [{}])[0].get("close") or []
    for t, c in reversed(list(zip(tider, stang))):
        if c is None:
            continue
        if t > ordinarie_slut:
            lage.utokad_kurs = c
            lage.utokad_tid = dt.datetime.fromtimestamp(t, tz=dt.timezone.utc).astimezone(LOKAL_TZ)
        break

    # Dagsdata: föregående stängning, snittvolym och snittspann över 20 dagar.
    try:
        d = dagar["chart"]["result"][0]
        q = d["indicators"]["quote"][0]
        rader = [(h, lo, c, v) for h, lo, c, v in zip(q.get("high", []), q.get("low", []),
                                                    q.get("close", []), q.get("volume", []))
                 if None not in (h, lo, c)]
        if len(rader) >= 2:
            lage.foreg_stangning = rader[-2][2]
            if lage.stangning is None:
                lage.stangning = rader[-1][2]
        historik = rader[-21:-1]  # 20 dagar före den senaste
        if historik:
            volymer = [v for *_, v in historik if v]
            if volymer:
                lage.snittvolym_20d = sum(volymer) / len(volymer)
            lage.snittspann_20d = sum((h - lo) / c * 100 for h, lo, c, _ in historik) / len(historik)
    except (KeyError, IndexError, TypeError, ZeroDivisionError):
        pass

    # Bara rubriker där bolagets namn eller ticker står i rubriken. Yahoos egen
    # koppling mellan artikel och ticker är för generös för att räcka.
    nyckelord = sokord(ticker, meta.get("longName") or meta.get("shortName") or "")
    relevanta = [n for n in (nyheter.get("news") or [])
                 if any(re.search(rf"\b{re.escape(o)}\b", n.get("title", ""), re.IGNORECASE)
                        for o in nyckelord)]
    for n in relevanta[:3]:
        tid = n.get("providerPublishTime")
        lage.nyheter.append((
            n.get("title", ""),
            n.get("publisher", ""),
            dt.datetime.fromtimestamp(tid, tz=dt.timezone.utc).astimezone(LOKAL_TZ) if tid else None,
        ))
    return lage


# --------------------------------------------------------------------------
# Rapport
# --------------------------------------------------------------------------

def _f(x: float | None, dec: int = 2, tecken: bool = False, suffix: str = "") -> str:
    if x is None:
        return "–"
    text = f"{x:+.{dec}f}" if tecken else f"{x:.{dec}f}"
    return text.replace(".", ",") + suffix


def skriv(lagen: list[Lage]) -> str:
    nu = dt.datetime.now(tz=dt.timezone.utc).astimezone(LOKAL_TZ).strftime("%Y-%m-%d %H:%M")
    rader = [
        f"## Kursläge {nu} (svensk tid)",
        "",
        "Källa: Yahoo Finance, fördröjda kurser. Kontrollera i handelsplattformen innan du agerar.",
        "",
        "| Ticker | Valuta | Stängning | Dag | För-/efterhandel | Från 52v-högsta | Rel. volym | Typisk dagsrörelse |",
        "|---|---|---:|---:|---:|---:|---:|---:|",
    ]
    for l in lagen:
        if l.fel:
            rader.append(f"| {l.ticker} | – | fel: {l.fel} | | | | | |")
            continue
        utokad = "–"
        if l.utokad_kurs is not None:
            utokad = f"{_f(l.utokad_kurs)} ({_f(l.utokad_pct, 1, True, ' %')}, {l.utokad_tid:%H:%M})"
        rader.append(
            f"| {l.ticker} | {l.valuta} | {_f(l.stangning)} | {_f(l.dag_pct, 1, True, ' %')} | {utokad} | "
            f"{_f(l.fran_hogsta_pct, 1, True, ' %')} | {_f(l.relativ_volym, 1, suffix='x')} | "
            f"{_f(l.snittspann_20d, 1, suffix=' %')} |"
        )
    rader += ["", "Rel. volym = senaste dagens volym delat med snittet för de 20 dagarna före. "
              "Typisk dagsrörelse = snittet av (högsta − lägsta) / stängning de senaste 20 dagarna.", ""]

    med_nyheter = [l for l in lagen if l.nyheter]
    if med_nyheter:
        rader += ["## Senaste rubriker", ""]
        for l in med_nyheter:
            rader.append(f"**{l.ticker}**")
            for titel, kalla, tid in l.nyheter:
                tidtext = f"{tid:%Y-%m-%d %H:%M}" if tid else "okänd tid"
                rader.append(f"- {titel} ({kalla}, {tidtext})")
            rader.append("")
    return "\n".join(rader)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Kursläge och nyheter för en bevakningslista.")
    parser.add_argument("tickers", nargs="*", help="tickers i Yahoos format (standard: bevakningslistan)")
    args = parser.parse_args(argv)
    tickers = args.tickers
    if not tickers:
        if not LISTA.exists():
            print("Fel: ingen bevakningslista. Kopiera investeringsteam/mallar/bevakningslista.md till "
                  "investeringsteam/privat/ och fyll i, eller ange tickers som argument.", file=sys.stderr)
            return 1
        tickers = las_lista(LISTA.read_text(encoding="utf-8"))
        if not tickers:
            print("Fel: hittade inga tickers i bevakningslistan.", file=sys.stderr)
            return 1
    lagen = []
    for t in tickers:
        try:
            lagen.append(tolka(t, *hamta(t)))
        except HamtningsFel as e:
            lagen.append(Lage(ticker=t, fel=str(e)))
    print(skriv(lagen))
    return 0


if __name__ == "__main__":
    sys.exit(main())
