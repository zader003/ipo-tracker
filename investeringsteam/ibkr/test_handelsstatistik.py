"""Tester för handelsstatistik.py. Kör: python3 -m unittest discover -s investeringsteam/ibkr

Förväntade värden är uträknade för hand från den påhittade filen exempel_affarer.xml
(basvaluta USD, 1 USD = 10 SEK):
  AAA lång dagsaffär  +50 brutto, 2 avgift  -> +48  (15 min)
  BBB kort dagsaffär  -20 brutto, 2 avgift  -> -22  (3 min)
  AAA lång över natt +100 brutto, 2 avgift  -> +98
  AAA lång över natt -100 brutto, 2 avgift  -> -102 (vändning till kort)
  AAA kort dagsaffär +100 brutto, 4 avgift  -> +96  (30 min)
  CCC stänger position från före perioden -> ej matchad
  DDD öppen vid periodens slut -> ej med
"""

import datetime as dt
import sys
import unittest
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import handelsstatistik as hs  # noqa: E402
import ibkr_flex as fx  # noqa: E402

XML = (Path(__file__).resolve().parent / "exempel_affarer.xml").read_bytes()


class TestTid(unittest.TestCase):
    def test_format(self):
        vantat = dt.datetime(2026, 11, 2, 9, 35)
        for text in ("20261102;093500", "2026-11-02, 09:35:00", "2026-11-02;09:35:00",
                     "11/02/2026 09:35:00", "20261102 093500"):
            self.assertEqual(hs.tolka_tid(text), vantat, text)
        self.assertEqual(hs.tolka_tid("20261102"), dt.datetime(2026, 11, 2))
        self.assertIsNone(hs.tolka_tid("skräp"))


class TestMatchning(unittest.TestCase):
    def setUp(self):
        self.konto = fx.tolka(XML)[0]
        ex = hs.las_exekveringar(XML, self.konto)
        self.matchade, self.omatchade, self.oppna = hs.matcha(ex)

    def test_order_rader_ignoreras(self):
        ex = hs.las_exekveringar(XML, self.konto)
        self.assertEqual(len(ex), 10)

    def test_avslut(self):
        netto = [a.netto for a in sorted(self.matchade, key=lambda a: a.ut_tid)]
        self.assertEqual(netto, [Decimal(48), Decimal(-22), Decimal(98), Decimal(-102), Decimal(96)])
        sidor = [a.sida for a in sorted(self.matchade, key=lambda a: a.ut_tid)]
        self.assertEqual(sidor, ["Lång", "Kort", "Lång", "Lång", "Kort"])

    def test_dagsaffarer_och_innehavstid(self):
        a = sorted(self.matchade, key=lambda a: a.ut_tid)
        self.assertEqual([x.dagsaffar for x in a], [True, True, False, False, True])
        self.assertEqual([hs.innehavsklass(x) for x in a],
                         ["5–30 min", "Under 5 min", "Över natten eller längre",
                          "Över natten eller längre", "30 min – 2 tim"])

    def test_omatchade_och_oppna(self):
        self.assertEqual(len(self.omatchade), 1)
        o = self.omatchade[0]
        self.assertEqual(o.symbol, "CCC")
        self.assertEqual(o.brutto, Decimal("33.0"))   # 30 EUR * 1,1
        self.assertEqual(o.avgift, Decimal("2.2"))
        self.assertEqual(self.oppna, 1)                # DDD


class TestNyckeltal(unittest.TestCase):
    def setUp(self):
        konto = fx.tolka(XML)[0]
        matchade, _, _ = hs.matcha(hs.las_exekveringar(XML, konto))
        self.nt = hs.nyckeltal(matchade)

    def test_varden(self):
        nt = self.nt
        self.assertEqual((nt.antal, nt.vinnare, nt.forlorare), (5, 3, 2))
        self.assertAlmostEqual(nt.traffsakerhet, 0.6)
        self.assertEqual(nt.brutto, Decimal(130))
        self.assertEqual(nt.avgifter, Decimal(12))
        self.assertEqual(nt.netto, Decimal(118))
        self.assertAlmostEqual(float(nt.vantevarde), 23.6)
        self.assertAlmostEqual(float(nt.snittvinst), 242 / 3)
        self.assertEqual(nt.snittforlust, Decimal(-62))
        self.assertAlmostEqual(nt.profitfaktor, 242 / 124)
        self.assertEqual(nt.max_drawdown, Decimal(102))
        self.assertEqual(nt.langsta_forlustserie, 1)
        self.assertAlmostEqual(nt.brytpunkt, 1 / (1 + (242 / 3) / 62))
        self.assertLess(nt.ki_lag, 0)   # 5 affärer räcker inte för att utesluta slumpen
        self.assertGreater(nt.ki_hog, 0)

    def test_tom_lista(self):
        nt = hs.nyckeltal([])
        self.assertEqual(nt.antal, 0)
        self.assertIsNone(nt.traffsakerhet)


class TestRapport(unittest.TestCase):
    def test_rapport_i_sek(self):
        md = hs.analysera(XML, "exempel_affarer.xml")
        self.assertIn("| Avslutade affärer | 5 | 3 | 2 |", md)
        self.assertIn("| Resultat efter avgifter | 1 180 |", md)     # 118 USD * 10
        self.assertIn("| Avgifter | 120 |", md)
        self.assertIn("går inte att skilja resultatet från slumpen", md)
        self.assertIn("Endast 5 affärer", md)
        self.assertIn("| 09:00–09:59 | 1 | 100 % |", md)
        self.assertIn("1 avslut av positioner öppnade före perioden", md)
        self.assertIn("1 instrument har öppna positioner", md)

    def test_utan_affarer(self):
        xml = XML.split(b"<Trades>")[0] + b"</FlexStatement></FlexStatements></FlexQueryResponse>"
        md = hs.analysera(xml, "tom.xml")
        self.assertIn("Inga avslutade affärer", md)


if __name__ == "__main__":
    unittest.main()
