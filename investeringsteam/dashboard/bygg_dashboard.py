#!/usr/bin/env python3
"""Bygger en lokal översiktssida (dashboard) med dina affärer, innehav och
kursgrafer för bevakningslistan.

Användning:
    python3 investeringsteam/dashboard/bygg_dashboard.py                # senaste IBKR-rapporten + bevakningslistan
    python3 investeringsteam/dashboard/bygg_dashboard.py RAPPORT.xml    # en viss rapport
    python3 investeringsteam/dashboard/bygg_dashboard.py --utan-kurser  # hoppa över kurshämtning
    python3 investeringsteam/dashboard/bygg_dashboard.py --oppna        # öppna i webbläsaren efteråt

Resultatet skrivs till investeringsteam/privat/dashboard.html: en enda fil utan
externa beroenden. Den hämtar ingenting när den öppnas, så dina affärer lämnar
aldrig datorn. Bygg om sidan för att få färska data.

Endast Pythons standardbibliotek används.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
import time
import urllib.parse
import webbrowser
from decimal import Decimal
from pathlib import Path

HAR = Path(__file__).resolve().parent
sys.path.insert(0, str(HAR.parent / "ibkr"))
sys.path.insert(0, str(HAR.parent / "handel"))
import ibkr_flex as fx  # noqa: E402
import handelsstatistik as hs  # noqa: E402
import bevakning as bv  # noqa: E402

MALL = HAR / "mall.html"
UTFIL = fx.PRIVAT / "dashboard.html"
PLATSHALLARE = "/*__DATA__*/null"


def _tal(x: Decimal | float | None, dec: int = 2) -> float | None:
    return None if x is None else round(float(x), dec)


def _tid(t: dt.datetime | None) -> str | None:
    return None if t is None else t.strftime("%Y-%m-%dT%H:%M:%S")


# --------------------------------------------------------------------------
# IBKR
# --------------------------------------------------------------------------

def ibkr_data(xml: bytes, kalla: str) -> dict:
    konto = fx.tolka(xml)[0]
    vis = konto.till_visning
    exekveringar = hs.las_exekveringar(xml, konto)
    matchade, omatchade, oppna = hs.matcha(exekveringar)

    def avslut(a: hs.Avslut) -> dict:
        tid = a.innehavstid
        return {
            "symbol": a.symbol,
            "sida": a.sida,
            "in": _tid(a.in_tid),
            "ut": _tid(a.ut_tid),
            "antal": _tal(a.antal, 4),
            "brutto": _tal(vis(a.brutto)),
            "avgift": _tal(vis(a.avgift)),
            "netto": _tal(vis(a.netto)),
            "dag": a.dagsaffar,
            "minuter": None if tid is None else round(tid.total_seconds() / 60, 1),
            "klass": hs.innehavsklass(a),
        }

    def position(p: fx.Position) -> dict:
        return {
            "symbol": p.symbol,
            "beskrivning": p.beskrivning,
            "typ": fx.TYPNAMN.get(p.typ, p.typ),
            "valuta": p.valuta,
            "antal": _tal(p.antal, 4),
            "kurs": _tal(p.kurs, 4),
            "varde": _tal(vis(p.i_bas(p.varde))),
            "orealiserat": _tal(vis(p.i_bas(p.orealiserat))),
            "andel": _tal(p.andel_nav, 2),
        }

    return {
        "kalla": kalla,
        "konto": konto.konto_id,
        "valuta": konto.visningsvaluta,
        "fran": fx._datum(konto.fran),
        "till": fx._datum(konto.till),
        "genererad": konto.genererad,
        "nav": _tal(vis(konto.nav_bas)),
        "nav_datum": fx._datum(konto.nav_datum) if konto.nav_datum else "",
        "kassa": _tal(vis(konto.kassa_bas)),
        "avslut": [avslut(a) for a in sorted(matchade, key=lambda a: a.ut_tid)],
        "fore_perioden": [avslut(a) for a in sorted(omatchade, key=lambda a: a.ut_tid)],
        "oppna_instrument": oppna,
        "exekveringar": [{
            "tid": _tid(e.tid),
            "symbol": e.symbol,
            "riktning": "Köp" if e.antal > 0 else "Sälj",
            "antal": _tal(abs(e.antal), 4),
            "pris": _tal(e.pris, 4),
            "valuta": e.valuta,
            "avgift": _tal(vis(e.avgift_bas)),
            "oppna_stang": e.oppna_stang,
        } for e in exekveringar],
        "positioner": [position(p) for p in konto.positioner],
    }


# --------------------------------------------------------------------------
# Bevakningslistan (Yahoo Finance, fördröjda kurser)
# --------------------------------------------------------------------------

def _serie(svar: dict) -> tuple[dict, list[list[float]]]:
    res = svar["chart"]["result"][0]
    tider = res.get("timestamp") or []
    stang = ((res.get("indicators") or {}).get("quote") or [{}])[0].get("close") or []
    punkter = [[t, round(c, 4)] for t, c in zip(tider, stang) if c is not None]
    return res.get("meta", {}), punkter


def bevakning_tolka(ticker: str, intradag: dict, dagar: dict, anteckning: str = "") -> dict:
    ut: dict = {"ticker": ticker, "anteckning": anteckning}
    try:
        meta, intra = _serie(intradag)
        _, daglig = _serie(dagar)
    except (KeyError, IndexError, TypeError):
        fel = (intradag.get("chart", {}) or {}).get("error") or {}
        ut["fel"] = fel.get("description", "okänd ticker") if isinstance(fel, dict) else "okänd ticker"
        return ut
    lage = bv.tolka(ticker, intradag, dagar, {})
    ordinarie_start = ((meta.get("currentTradingPeriod") or {}).get("regular") or {}).get("start")
    ut.update({
        "namn": meta.get("longName") or meta.get("shortName") or ticker,
        "valuta": lage.valuta,
        "borsen": meta.get("fullExchangeName") or meta.get("exchangeName") or "",
        "stangning": lage.stangning,
        "foreg": lage.foreg_stangning,
        "dag_pct": _tal(lage.dag_pct),
        "utokad": lage.utokad_kurs,
        "utokad_pct": _tal(lage.utokad_pct),
        "hogsta52": lage.hogsta_52v,
        "lagsta52": lage.lagsta_52v,
        "fran_hogsta_pct": _tal(lage.fran_hogsta_pct, 1),
        "rel_volym": _tal(lage.relativ_volym),
        "spann": _tal(lage.snittspann_20d, 1),
        "ordinarie_start": ordinarie_start,
        "ordinarie_slut": meta.get("regularMarketTime"),
        "intradag": intra,
        "dagar": daglig,
    })
    return ut


def las_anteckningar(text: str) -> dict[str, str]:
    """Andra kolumnen ('Varför jag bevakar') per ticker i bevakningslistan."""
    ut = {}
    for rad in text.splitlines():
        delar = [d.strip() for d in rad.strip().strip("|").split("|")]
        if len(delar) >= 2 and bv.TICKER.match(delar[0].strip("`")):
            ut[delar[0].strip("`")] = delar[1]
    return ut


def bevakning_data(tickers: list[str], anteckningar: dict[str, str]) -> list[dict]:
    ut = []
    for t in tickers:
        q = urllib.parse.quote(t, safe="")
        try:
            intradag = bv._hamta_json(bv.CHART_URL.format(q),
                                      {"range": "1d", "interval": "5m", "includePrePost": "true"})
            time.sleep(bv.PAUS_S)
            dagar = bv._hamta_json(bv.CHART_URL.format(q), {"range": "1y", "interval": "1d"})
            time.sleep(bv.PAUS_S)
        except bv.HamtningsFel as e:
            ut.append({"ticker": t, "fel": str(e), "anteckning": anteckningar.get(t, "")})
            continue
        ut.append(bevakning_tolka(t, intradag, dagar, anteckningar.get(t, "")))
    return ut


# --------------------------------------------------------------------------
# Sidan
# --------------------------------------------------------------------------

def bygg_html(data: dict) -> str:
    mall = MALL.read_text(encoding="utf-8")
    if PLATSHALLARE not in mall:
        raise RuntimeError("Platshållaren för data saknas i mall.html")
    # "<" kodas så att text från rapporten aldrig kan avsluta script-taggen.
    js = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c").replace("\u2028", "\\u2028") \
        .replace("\u2029", "\\u2029")
    return mall.replace(PLATSHALLARE, js)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Bygg en lokal dashboard över affärer, innehav och bevakningslista.")
    parser.add_argument("fil", nargs="?", help="Flex-rapport i XML (standard: senaste hämtade)")
    parser.add_argument("--utan-kurser", action="store_true", help="hämta inga kurser för bevakningslistan")
    parser.add_argument("--oppna", action="store_true", help="öppna sidan i webbläsaren")
    parser.add_argument("--ut", help="annan utfil (standard: investeringsteam/privat/dashboard.html)")
    args = parser.parse_args(argv)

    data: dict = {"byggd": dt.datetime.now().strftime("%Y-%m-%d %H:%M"), "ibkr": None,
                  "bevakning": [], "meddelanden": []}

    try:
        sokvag = Path(args.fil) if args.fil else hs.senaste_rapport()
        data["ibkr"] = ibkr_data(sokvag.read_bytes(), sokvag.name)
        print(f"IBKR: {len(data['ibkr']['avslut'])} avslutade affärer från {sokvag.name}")
    except fx.FlexFel as e:
        data["meddelanden"].append(f"IBKR: {e}")
        print(f"IBKR: {e}", file=sys.stderr)

    if not args.utan_kurser and bv.LISTA.exists():
        text = bv.LISTA.read_text(encoding="utf-8")
        tickers = bv.las_lista(text)
        print(f"Hämtar kurser för {len(tickers)} tickers ...")
        data["bevakning"] = bevakning_data(tickers, las_anteckningar(text))
    elif not args.utan_kurser:
        data["meddelanden"].append("Ingen bevakningslista: skapa investeringsteam/privat/bevakningslista.md "
                                   "från mallen i investeringsteam/mallar/.")

    utfil = Path(args.ut) if args.ut else UTFIL
    utfil.parent.mkdir(parents=True, exist_ok=True)
    utfil.write_text(bygg_html(data), encoding="utf-8")
    try:
        visad = utfil.resolve().relative_to(fx.ROT)
    except ValueError:
        visad = utfil
    print(f"Skrev {visad}")
    if args.oppna:
        webbrowser.open(utfil.resolve().as_uri())
    return 0


if __name__ == "__main__":
    sys.exit(main())
