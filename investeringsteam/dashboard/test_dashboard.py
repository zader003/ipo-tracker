"""Tester för bygg_dashboard.py. Kör: python3 -m unittest discover -s investeringsteam/dashboard

Använder de påhittade exempelrapporterna; inget nätverk behövs.
"""

import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

HAR = Path(__file__).resolve().parent
sys.path.insert(0, str(HAR))
import bygg_dashboard as d  # noqa: E402

IBKR = HAR.parent / "ibkr"
STANG_TID = 1_800_000_000


def data_ur_html(html: str) -> dict:
    m = re.search(r'<script id="data" type="application/json">(.*?)</script>', html, re.S)
    return json.loads(m.group(1))


class TestIbkr(unittest.TestCase):
    def test_affarer_i_sek(self):
        data = d.ibkr_data((IBKR / "exempel_affarer.xml").read_bytes(), "exempel_affarer.xml")
        self.assertEqual(data["valuta"], "SEK")
        # Samma handräknade värden som i test_handelsstatistik: 48, -22, 98, -102, 96 USD, 1 USD = 10 SEK.
        self.assertEqual([a["netto"] for a in data["avslut"]], [480.0, -220.0, 980.0, -1020.0, 960.0])
        self.assertAlmostEqual(sum(a["netto"] for a in data["avslut"]), 1180.0)
        self.assertEqual(len(data["fore_perioden"]), 1)
        self.assertTrue(all(a["in"] and a["ut"] for a in data["avslut"]))
        self.assertIn(data["avslut"][0]["klass"], d.hs.INNEHAVSORDNING)

    def test_innehav(self):
        data = d.ibkr_data((IBKR / "exempel_flex.xml").read_bytes(), "exempel_flex.xml")
        self.assertEqual(data["nav"], 250000.0)
        self.assertEqual(len(data["positioner"]), 2)
        self.assertEqual(data["avslut"], [])


class TestBevakning(unittest.TestCase):
    INTRADAG = {"chart": {"result": [{
        "meta": {"currency": "USD", "regularMarketPrice": 110.0, "regularMarketTime": STANG_TID,
                 "fiftyTwoWeekHigh": 125.0, "longName": "Fiktiv Teknik Inc.", "fullExchangeName": "NasdaqGS",
                 "currentTradingPeriod": {"regular": {"start": STANG_TID - 23400}}},
        "timestamp": [STANG_TID - 300, STANG_TID, STANG_TID + 300],
        "indicators": {"quote": [{"close": [109.0, 110.0, None]}]},
    }]}}
    DAGAR = {"chart": {"result": [{
        "timestamp": [STANG_TID - 86400, STANG_TID],
        "indicators": {"quote": [{"high": [101.0, 111.0], "low": [99.0, 104.0],
                                  "close": [100.0, 110.0], "volume": [1, 2]}]},
    }]}}

    def test_tolka(self):
        b = d.bevakning_tolka("FIKT", self.INTRADAG, self.DAGAR, "Rapport på torsdag")
        self.assertEqual(b["namn"], "Fiktiv Teknik Inc.")
        self.assertEqual(b["foreg"], 100.0)
        self.assertEqual(b["dag_pct"], 10.0)
        self.assertEqual(b["intradag"], [[STANG_TID - 300, 109.0], [STANG_TID, 110.0]])
        self.assertEqual(len(b["dagar"]), 2)
        self.assertEqual(b["ordinarie_start"], STANG_TID - 23400)
        self.assertEqual(b["anteckning"], "Rapport på torsdag")

    def test_okand_ticker(self):
        svar = {"chart": {"result": None, "error": {"description": "No data found"}}}
        self.assertEqual(d.bevakning_tolka("XXXX", svar, svar)["fel"], "No data found")

    def test_anteckningar(self):
        text = "| Ticker | Varför | Anteckningar |\n|---|---|---|\n| `LAES` | Säkra chip | x |\n| NVDA | AI | |\n"
        self.assertEqual(d.las_anteckningar(text), {"LAES": "Säkra chip", "NVDA": "AI"})


class TestSidan(unittest.TestCase):
    def test_data_kan_inte_bryta_ut_ur_script(self):
        html = d.bygg_html({"ibkr": None, "bevakning": [{"ticker": "</script><script>alert(1)</script>"}],
                            "meddelanden": [], "byggd": "x"})
        self.assertEqual(html.count("</script>"), d.MALL.read_text(encoding="utf-8").count("</script>"))
        self.assertEqual(data_ur_html(html)["bevakning"][0]["ticker"], "</script><script>alert(1)</script>")

    def test_sidan_hamtar_inget_externt(self):
        mall = d.MALL.read_text(encoding="utf-8")
        self.assertNotRegex(mall, r'(src|href)\s*=\s*["\']?https?:')
        self.assertIn("default-src 'none'", mall)

    def test_main_utan_kurser(self):
        with tempfile.TemporaryDirectory() as tmp:
            ut = Path(tmp) / "dashboard.html"
            kod = d.main([str(IBKR / "exempel_affarer.xml"), "--utan-kurser", "--ut", str(ut)])
            self.assertEqual(kod, 0)
            data = data_ur_html(ut.read_text(encoding="utf-8"))
            self.assertEqual(len(data["ibkr"]["avslut"]), 5)
            self.assertEqual(data["bevakning"], [])


if __name__ == "__main__":
    unittest.main()
