# Investeringsteamet

Ett team av AI-specialister (Claude Code-subagenter) som ger beslutsstöd i investeringsfrågor, med fokus på utländska aktier, onoterat/VC/PE och portföljallokering för en investerare i Sverige.

Det är **beslutsstöd, inte investeringsrådgivning**. Teamet lägger inga order. Det finns inget belägg för att AI-agentteam ger bättre avkastning; värdet ligger i bredare, källbelagd och mer disciplinerad analys, och i att någon aktivt letar fel i resonemanget.

## Så använder du det

```
/investeringsrad Ska jag köpa ASML för 50 000 kr?
/investeringsrad Hur bör jag fördela 500 000 kr i nya pengar?
/investeringsrad Jag har fått erbjudande om att investera i en seed-runda i <bolag>. Vad ska jag titta på?
/investeringsrad ISK eller KF för mina amerikanska utdelningsaktier?
/investeringsrad Följ upp mitt beslut om <bolag> från i våras.

/handelsutvardering        Statistik och regler ur dina egna affärer hos IBKR
/handelsdag                Förberedelse inför börsöppning: bevakningslista, kalender, dina regler
```

Grafer över allt finns på en översiktssida som du bygger lokalt (se [Översiktssidan](#översiktssidan) nedan):

```
python3 investeringsteam/dashboard/bygg_dashboard.py --oppna
```

Första gången: kopiera mallarna och fyll i, så slipper teamet gissa. Har du konto hos Interactive Brokers kan innehaven hämtas automatiskt, se [ibkr/README.md](ibkr/README.md).

```
mkdir -p investeringsteam/privat/beslutslogg
cp investeringsteam/mallar/*.md investeringsteam/privat/
```

## Teamet

| Roll | Fil | Ansvar |
|---|---|---|
| **Ordförande** | `.claude/skills/investeringsrad/SKILL.md` | Huvudagenten. Väljer specialister, skriver uppdragen, väger samman och lämnar beslutsunderlaget. |
| Aktieanalytiker | `.claude/agents/aktieanalytiker.md` | Enskilda utländska bolag: räkenskaper, värdering, ledning, insynshandel, katalysatorer. |
| Makrostrateg | `.claude/agents/makrostrateg.md` | Konjunktur, räntor, centralbanker, sektorer och valuta (SEK mot USD, EUR m.fl.). |
| Riskanalytiker | `.claude/agents/riskanalytiker.md` | Volatilitet, drawdown, korrelation, koncentration, positionsstorlek, pre-mortem, varningssignaler. |
| Onoterat-analytiker | `.claude/agents/onoterat-analytiker.md` | Due diligence på onoterade bolag, pre-IPO, VC/PE-fonder, ELTIF, investmentbolag. |
| Allokerare | `.claude/agents/allokerare.md` | Fördelning mellan tillgångsslag, valutasäkring, rebalansering, instrument för svenska privatpersoner. |
| Skatterådgivare | `.claude/agents/skatteradgivare.md` | ISK, KF, depå, eget bolag, utländsk källskatt och W-8BEN, onoterat utanför ISK, arvsfrågor. |
| Handelsanalytiker | `.claude/agents/handelsanalytiker.md` | Dina egna affärer: finns det en fördel, var tjänas och förloras pengarna, vilka regler stöder datan. Används via `/handelsutvardering`. |
| Kritiker | `.claude/agents/kritiker.md` | Djävulens advokat. Kontrollerar de viktigaste siffrorna själv och prövar tesen innan du får den. Kör på en annan modell. |

Gemensamma regler för alla roller (källkrav, aktualitet, rapportformat): `investeringsteam/gemensamma-regler.md`.

## Daytrading

Två kommandon är byggda för den som daytradar. Inget av dem ger köp- eller säljsignaler.

- **`/handelsutvardering`** kör `investeringsteam/ibkr/handelsstatistik.py` på dina IBKR-affärer och låter handelsanalytikern tolka resultatet: träffsäkerhet, vinst/förlust-kvot, avgifternas andel, resultat per tid på dagen, innehavstid, lång/kort och instrument, med konfidensintervall så att du ser om resultatet går att skilja från slumpen. Du får högst fem regler som datan stöder.
- **`/handelsdag`** kör `investeringsteam/handel/bevakning.py` för din bevakningslista (kurs i förhandeln, gap, relativ volym, typisk dagsrörelse, rubriker), tar fram dagens makrobesked och bolagsrapporter med svenska klockslag och påminner om dina egna regler. Skapa listan från `investeringsteam/mallar/bevakningslista.md`.

## Översiktssidan

`investeringsteam/dashboard/bygg_dashboard.py` bygger `investeringsteam/privat/dashboard.html`, en enda fil som du öppnar i webbläsaren. Den har fyra flikar:

- **Översikt:** resultat efter courtage, träffsäkerhet, vinst/förlust-kvot, profitfaktor, snitt per affär med 95 % intervall och om resultatet går att skilja från slumpen. Grafer över ackumulerat resultat, nedgång från toppen, resultat per dag, fördelning per affär samt resultat per klockslag, veckodag, innehavstid och instrument.
- **Affärer:** alla avslutade affärer och exekveringar i sorterbara tabeller.
- **Bevakning:** för varje ticker i bevakningslistan en graf över senaste handelsdagen (5 minuter, med för- och efterhandel) och ett år bakåt, plus gap, relativ volym och avstånd till 52-veckorshögsta.
- **Innehav:** kontovärde, kassa och positioner med orealiserat resultat.

Filtren (dagsaffärer eller längre, period, instrument, lång eller kort) gäller alla grafer och tabeller samtidigt. Sidan har ljust och mörkt läge.

```
python3 investeringsteam/dashboard/bygg_dashboard.py                # senaste IBKR-rapporten + kurser
python3 investeringsteam/dashboard/bygg_dashboard.py --oppna        # öppna i webbläsaren efteråt
python3 investeringsteam/dashboard/bygg_dashboard.py --utan-kurser  # bara IBKR-data, ingen kurshämtning
python3 investeringsteam/dashboard/bygg_dashboard.py rapport.xml    # en viss Flex-rapport
```

Sidan är en ögonblicksbild: bygg om den för färska data (t.ex. efter `ibkr_flex.py hamta`). Den hämtar ingenting själv när den öppnas och anropar inga externa adresser, så dina affärer stannar på datorn. Kurserna kommer från Yahoo Finance och är fördröjda. Sidan visar historik och läge, inga köp- eller säljsignaler.

## Hur ett ärende går till

1. Ordföranden läser din profil och dina innehav och formulerar om frågan neutralt.
2. Bara de specialister frågan kräver kallas in. De arbetar **parallellt och oberoende** och ser inte varandras slutsatser.
3. Ordföranden kontrollerar att siffror har källa och datum och noterar var specialisterna är oense.
4. Kritikern granskar utkastet och kontrollerar de bärande siffrorna mot primärkällor.
5. Du får ett beslutsunderlag: rekommendation med säkerhetsgrad, skäl för och emot, oenighet, risk och storlek, skatt, bevakningslista och siffror att kontrollera själv.
6. Om du vill sparas underlaget, tillsammans med ditt eget beslut, i beslutsloggen.

## Varför teamet är uppbyggt så här

- **Ordförande plus specialister i egna kontexter** är det best belagda mönstret (Anthropics researchsystem, TradingAgents).
- **Inte alla specialister varje gång:** multi-agent-arbete drar många gånger fler tokens än en vanlig fråga och lönar sig bara för breda frågor som kan delas upp.
- **Källa på varje siffra och aldrig siffror ur minnet:** det vanligaste felet hos språkmodeller i finans är inaktuella eller påhittade siffror.
- **Oberoende rapporter och en kritiker på en annan modell:** minskar risken att alla agenter gör samma misstag. Uppdragen skrivs neutralt, eftersom ordförandens formulering annars läcker in i specialisternas analys.
- **Människan beslutar:** inget verktyg i teamet kan lägga order. IBKR-kopplingen använder Flex Web Service, som bara kan läsa rapporter.

## Integritet

Repot är **publikt**. Allt personligt (profil, innehav, beslutslogg, IBKR-token och IBKR-rapporter) ligger i `investeringsteam/privat/`, som ignoreras av git. Lägg aldrig sådana uppgifter någon annanstans i repot.

Molnsessioner i Claude Code startar från en ny kopia av repot, så filerna i `privat/` finns inte kvar mellan sessioner där. Alternativ: kör teamet lokalt, klistra in profilen i början av sessionen, eller flytta teamet till ett privat repo.

## Anpassa

- **Byt modell per roll** med fältet `model` (`opus`, `sonnet`, `haiku` eller `inherit`). Kritikern kör `sonnet` för att få en annan modell än resten av teamet.
- **Använd teamet i alla projekt:** kopiera `.claude/agents/*.md` till `~/.claude/agents/` och skillen till `~/.claude/skills/`. Justera då sökvägarna till `investeringsteam/` i filerna.
- **Bättre data:** teamet använder öppna källor (SEC EDGAR, bolagens IR-sidor, FRED, centralbanker, Skatteverket). Med en betald datakälla, till exempel via en MCP-koppling, blir framför allt värdering och riskberäkningar bättre.
