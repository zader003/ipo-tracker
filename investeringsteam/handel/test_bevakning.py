"""Tester för bevakning.py. Kör: python3 -m unittest discover -s investeringsteam/handel

Använder påhittad data i Yahoos format; inget nätverk behövs.
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bevakning as b  # noqa: E402

STANG_TID = 1_800_000_000  # ordinarie stängning (påhittad tidpunkt)

INTRADAG = {"chart": {"result": [{
    "meta": {"currency": "USD", "regularMarketPrice": 110.0, "regularMarketTime": STANG_TID,
             "fiftyTwoWeekHigh": 125.0, "fiftyTwoWeekLow": 80.0, "regularMarketVolume": 3_000_000,
             "longName": "Fiktiv Teknik Inc."},
    "timestamp": [STANG_TID - 600, STANG_TID - 300, STANG_TID + 300, STANG_TID + 600, STANG_TID + 900],
    "indicators": {"quote": [{"close": [109.0, 110.0, 111.0, 112.2, None]}]},
}], "error": None}}

# 21 dagar: 20 historiska dagar med spann 2 på stängning 100 (2 %) och volym 2 miljoner,
# sedan den senaste dagen. Näst sista stängning = 100.
DAGAR = {"chart": {"result": [{"indicators": {"quote": [{
    "high": [101.0] * 20 + [111.0],
    "low": [99.0] * 20 + [104.0],
    "close": [100.0] * 20 + [110.0],
    "volume": [2_000_000] * 20 + [3_000_000],
}]}}]}}

NYHETER = {"news": [
    {"title": "Fiktiv rapport slår förväntningarna", "publisher": "Exempelbyrån", "providerPublishTime": STANG_TID},
    {"title": "FIKT stiger efter uppköpsrykte", "publisher": "Exempelbyrån", "providerPublishTime": STANG_TID},
    {"title": "Helt orelaterad artikel om räntor", "publisher": "Exempelbyrån", "providerPublishTime": STANG_TID},
]}


class TestLista(unittest.TestCase):
    def test_tabell_och_punktlista(self):
        text = """# Bevakningslista
| Ticker | Varför |
|---|---|
| NVDA | AI |
| ASML.AS | litografi |
| <TICKER> | platshållare |
| NVDA | dubblett |

- VOLV-B.ST industri
- inte en ticker
"""
        self.assertEqual(b.las_lista(text), ["NVDA", "ASML.AS", "VOLV-B.ST"])


class TestSokord(unittest.TestCase):
    def test_namn(self):
        self.assertEqual(b.sokord("VOLV-B.ST", "AB Volvo (publ)"), ["VOLV", "Volvo"])
        self.assertEqual(b.sokord("ASML.AS", "ASML Holding N.V."), ["ASML"])
        self.assertEqual(b.sokord("NVDA", "NVIDIA Corporation"), ["NVDA", "NVIDIA"])
        self.assertEqual(b.sokord("X", ""), [])


class TestTolka(unittest.TestCase):
    def setUp(self):
        self.l = b.tolka("FIKT", INTRADAG, DAGAR, NYHETER)

    def test_kurser(self):
        l = self.l
        self.assertEqual(l.stangning, 110.0)
        self.assertEqual(l.foreg_stangning, 100.0)
        self.assertAlmostEqual(l.dag_pct, 10.0)
        self.assertEqual(l.utokad_kurs, 112.2)        # sista stapeln efter stängning med ett värde
        self.assertAlmostEqual(l.utokad_pct, 2.0)
        self.assertAlmostEqual(l.fran_hogsta_pct, -12.0)

    def test_volym_och_spann(self):
        self.assertAlmostEqual(self.l.relativ_volym, 1.5)
        self.assertAlmostEqual(self.l.snittspann_20d, 2.0)

    def test_nyheter_filtreras(self):
        titlar = [t for t, _, _ in self.l.nyheter]
        self.assertEqual(titlar, ["Fiktiv rapport slår förväntningarna", "FIKT stiger efter uppköpsrykte"])

    def test_ingen_utokad_handel(self):
        intradag = {"chart": {"result": [dict(INTRADAG["chart"]["result"][0],
                                              timestamp=[STANG_TID - 300],
                                              indicators={"quote": [{"close": [110.0]}]})]}}
        self.assertIsNone(b.tolka("FIKT", intradag, DAGAR, {}).utokad_kurs)

    def test_okand_ticker(self):
        fel = {"chart": {"result": None, "error": {"code": "Not Found", "description": "No data found"}}}
        l = b.tolka("FINNSEJ", fel, {}, {})
        self.assertEqual(l.fel, "No data found")

    def test_rapport(self):
        md = b.skriv([self.l, b.Lage(ticker="FEL", fel="HTTP 404")])
        self.assertIn("| FIKT | USD | 110,00 | +10,0 % | 112,20 (+2,0 %,", md)
        self.assertIn("| -12,0 % | 1,5x | 2,0 % |", md)
        self.assertIn("| FEL | – | fel: HTTP 404 |", md)
        self.assertIn("**FIKT**", md)


if __name__ == "__main__":
    unittest.main()
