"""Tester för ibkr_flex.py. Kör: python3 -m unittest discover -s investeringsteam/ibkr

Använder en påhittad exempelrapport och en simulerad IBKR-server. Inget nätverk
och ingen riktig token behövs.
"""

import sys
import unittest
from decimal import Decimal
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ibkr_flex as fx  # noqa: E402

EXEMPEL = (Path(__file__).resolve().parent / "exempel_flex.xml").read_bytes()

SVAR_OK = b"""<FlexStatementResponse timestamp="05 December, 2026 08:15 AM EST">
<Status>Success</Status><ReferenceCode>1234567890</ReferenceCode>
<Url>https://ndcdyn.interactivebrokers.com/AccountManagement/FlexWebService/GetStatement</Url>
</FlexStatementResponse>"""


def felsvar(kod: str, text: str = "fel") -> bytes:
    return (f"<FlexStatementResponse><Status>Fail</Status><ErrorCode>{kod}</ErrorCode>"
            f"<ErrorMessage>{text}</ErrorMessage></FlexStatementResponse>").encode()


class TestTolkning(unittest.TestCase):
    def setUp(self):
        self.konto = fx.tolka(EXEMPEL)[0]

    def test_kontouppgifter(self):
        k = self.konto
        self.assertEqual(k.konto_id, "U0000000")
        self.assertEqual(k.basvaluta, "USD")
        self.assertEqual(k.nav_bas, Decimal("25000"))  # senaste datum
        self.assertEqual(k.nav_datum, "20261204")

    def test_bara_summeringsrader_for_positioner(self):
        self.assertEqual([p.symbol for p in self.konto.positioner], ["EXMPL", "FIKT"])

    def test_kassa_och_bas_summa(self):
        self.assertEqual(self.konto.kassa_bas, Decimal("2500"))
        self.assertEqual(self.konto.kassa, {"USD": Decimal("1950"), "EUR": Decimal("500")})

    def test_senaste_vaxelkurs_anvands_och_sek_visas(self):
        k = self.konto
        self.assertEqual(k.kurser["SEK"], Decimal("0.1"))
        self.assertEqual(k.visningsvaluta, "SEK")
        self.assertEqual(k.till_visning(Decimal("25000")), Decimal("250000"))

    def test_affarer_utan_dubbletter(self):
        # EXECUTION-rader väljs, ORDER-raden för samma affär hoppas över
        self.assertEqual(len(self.konto.affarer), 2)
        self.assertEqual(self.konto.affarer[0].symbol, "FIKT")  # nyast först

    def test_markdown(self):
        md = fx.skriv_markdown([self.konto])
        self.assertIn("Totalt kontovärde (NAV): 250 000 SEK", md)
        self.assertIn("| EXEMPEL CORP | EXMPL | US0000000001 | Aktie | USD | 100 | 150,00 | 150 000 |", md)
        self.assertIn("| FIKTIV AG | FIKT | DE0000000002 | Aktie | EUR | 50,5000 |", md)
        self.assertIn("60,0 %", md)  # 15000 / 25000
        self.assertIn("### Valutaexponering", md)
        self.assertNotIn("växelkurs saknades", md)

    def test_bas_sek_utan_kurser(self):
        xml = EXEMPEL.replace(b'currency="USD" name', b'currency="SEK" name')
        k = fx.tolka(xml)[0]
        self.assertEqual(k.visningsvaluta, "SEK")
        self.assertEqual(k.till_visning(Decimal("100")), Decimal("100"))

    def test_saknad_sek_kurs_visar_basvaluta(self):
        xml = EXEMPEL.replace(b'fromCurrency="SEK"', b'fromCurrency="NOK"')
        k = fx.tolka(xml)[0]
        self.assertEqual(k.visningsvaluta, "USD")
        self.assertIn("kunde inte räkna om till SEK", fx.skriv_markdown([k]))

    def test_felsvar_och_ogiltig_xml(self):
        with self.assertRaises(fx.FlexFel):
            fx.tolka(felsvar("1015"))
        with self.assertRaises(fx.FlexFel):
            fx.tolka(b"inte xml")


class TestHamtning(unittest.TestCase):
    TOKEN = "hemlig-token-123"

    def kor(self, svar):
        anrop = []

        def falsk_get(url, params):
            anrop.append((url, dict(params)))
            return svar.pop(0)

        with mock.patch.object(fx, "_get", side_effect=falsk_get), \
                mock.patch.object(fx.time, "sleep"):
            ref, url = fx.skicka_begaran(self.TOKEN, "999")
            data = fx.hamta_rapport(self.TOKEN, ref, url)
        return data, anrop

    def test_vantar_medan_rapporten_genereras(self):
        data, anrop = self.kor([SVAR_OK, felsvar("1019"), felsvar("1019"), EXEMPEL])
        self.assertEqual(data, EXEMPEL)
        self.assertEqual(anrop[0][1], {"t": self.TOKEN, "q": "999", "v": "3"})
        self.assertEqual(anrop[1][1]["q"], "1234567890")
        self.assertEqual(len(anrop), 4)

    def test_permanent_fel_avbryter_utan_att_visa_token(self):
        with self.assertRaises(fx.FlexFel) as fel:
            self.kor([felsvar("1012", "Token has expired.")])
        self.assertIn("Token har gått ut", str(fel.exception))
        self.assertNotIn(self.TOKEN, str(fel.exception))

    def test_okand_vard_for_rapport_avvisas(self):
        falsk = SVAR_OK.replace(b"ndcdyn.interactivebrokers.com", b"evil.example.com")
        with self.assertRaises(fx.FlexFel):
            self.kor([falsk])

    def test_user_agent_skickas_och_url_lacker_inte(self):
        class Svar:
            def __enter__(self):
                return self

            def __exit__(self, *a):
                return False

            def read(self):
                return b"ok"

        with mock.patch.object(fx.urllib.request, "urlopen", return_value=Svar()) as m:
            fx._get("https://x.interactivebrokers.com/a", {"t": "abc"})
        req = m.call_args[0][0]
        self.assertEqual(req.get_header("User-agent"), "Java")

        fel = fx.urllib.error.HTTPError("https://x/?t=abc", 500, "err", {}, None)
        with mock.patch.object(fx.urllib.request, "urlopen", side_effect=fel):
            with self.assertRaises(fx.FlexFel) as e:
                fx._get("https://x.interactivebrokers.com/a", {"t": "abc"})
        self.assertNotIn("abc", str(e.exception))


class TestKonfiguration(unittest.TestCase):
    def test_saknad_konfiguration_ger_tydligt_fel(self):
        with mock.patch.dict(fx.os.environ, {}, clear=True), \
                mock.patch.object(fx, "ENV_FIL", Path("/finns/inte/ibkr.env")):
            with self.assertRaises(fx.FlexFel) as e:
                fx.las_konfiguration()
        self.assertIn("IBKR_FLEX_TOKEN", str(e.exception))

    def test_env_fil_lases(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            fil = Path(d) / "ibkr.env"
            fil.write_text('# kommentar\nIBKR_FLEX_TOKEN="abc"\nIBKR_FLEX_QUERY_ID=42\n')
            with mock.patch.dict(fx.os.environ, {}, clear=True), \
                    mock.patch.object(fx, "ENV_FIL", fil):
                self.assertEqual(fx.las_konfiguration(), ("abc", "42"))


if __name__ == "__main__":
    unittest.main()
