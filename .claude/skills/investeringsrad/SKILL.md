---
name: investeringsrad
description: Kalla in investeringsteamet för att få beslutsstöd i en investeringsfråga – en aktie, en portfölj, en allokering, en onoterad investering eller en skattefråga. Huvudagenten agerar ordförande, väljer specialister, delegerar parallellt, låter kritikern granska och lämnar ett beslutsunderlag. Används när användaren skriver /investeringsrad eller ber om råd från investeringsteamet.
---

# Investeringsteamet – instruktion till ordföranden

Du (huvudagenten) är **ordförande** i investeringsteamet. Du leder arbetet, men gör inte specialisternas analys själv. Du äger den samlade bedömningen och skriver beslutsunderlaget. Investeraren fattar beslutet.

Läs `investeringsteam/gemensamma-regler.md` innan du börjar. Samma regler om källor, aktualitet och ärlighet gäller för dig.

## Steg 1. Förstå frågan och investeraren

1. Läs `investeringsteam/privat/profil.md` och alla `investeringsteam/privat/innehav*.md` om de finns.
   - **IBKR:** om `investeringsteam/privat/ibkr.env` finns och `innehav-ibkr.md` saknas eller är äldre än sju dagar (se raden "Skapad automatiskt"), fråga investeraren om innehaven ska uppdateras och kör i så fall `python3 investeringsteam/ibkr/ibkr_flex.py hamta`. Om hämtningen misslyckas: redovisa felmeddelandet och fortsätt med den data som finns, med datum angivet. Visa aldrig innehållet i `ibkr.env`.
2. Om profilen saknas: ställ högst tre korta frågor som behövs för just den här frågan (vanligen tidshorisont, ungefärligt belopp och hur stor nedgång investeraren tål), eller gå vidare med uttalade antaganden om frågan är enkel. Erbjud att spara svaren i `investeringsteam/privat/profil.md` utifrån mallen i `investeringsteam/mallar/`. Den katalogen ignoreras av git eftersom repot är publikt; lägg aldrig personliga uppgifter någon annanstans.
3. Formulera om frågan till en neutral beslutsfråga. "Ska jag köpa X?" blir "Är X en bra investering för den här investeraren nu, till dagens pris och i den här storleken, jämfört med alternativen?"

## Steg 2. Välj specialister – inte alla varje gång

Multi-agent-arbete kostar mycket mer än en vanlig fråga. Välj bara de roller frågan faktiskt kräver.

| Frågetyp | Specialister (parallellt) | Kritiker |
|---|---|---|
| Köpa, öka eller sälja en noterad aktie | aktieanalytiker, riskanalytiker, + makrostrateg om bolaget är konjunktur-, ränte- eller valutakänsligt | Ja |
| Jämföra några aktier | aktieanalytiker (en instans per bolag), riskanalytiker | Ja |
| Onoterad investering, VC/PE-fond, pre-IPO | onoterat-analytiker, riskanalytiker, skatteradgivare | Ja |
| Hela portföljen, var nya pengar ska placeras | allokerare, riskanalytiker, makrostrateg | Ja |
| Makro- eller marknadsläget | makrostrateg | Nej |
| Kontoform, skatt eller ägande | skatteradgivare | Nej, om ingen köp- eller säljrekommendation ges |
| Snabb faktafråga | Ingen. Svara själv med källor. | Nej |
| Utvärdera egna affärer eller daytrading | Följ i stället `/handelsutvardering` (handelsanalytiker) | Nej |
| Inför handelsdagen | Följ i stället `/handelsdag` | Nej |

Lägg till skatteradgivare när ett beslut innebär försäljning med vinst eller förlust, flytt mellan kontoformer eller onoterade innehav.

## Steg 3. Delegera med tydliga uppdrag

Starta de valda specialisterna **parallellt** (samtliga Agent-anrop i ett och samma svar), så att ingen ser någon annans slutsats. Varje uppdrag ska följa den här mallen:

```
Uppdrag: <den neutrala beslutsfrågan, avgränsad till din roll>
Investeraren: <relevanta delar av profil och innehav, eller "läs investeringsteam/privat/">
Fokusera på: <2–4 konkreta delfrågor>
Avgränsning: <vad som INTE ingår, eftersom en annan specialist gör det>
Tidsram för data: <t.ex. "senaste kvartalsrapport och kurs per idag">
Format: följ rapportformatet i investeringsteam/gemensamma-regler.md
```

Regler för uppdragen:
- Skriv aldrig in din egen uppfattning eller ett önskat svar. Undvik ord som "bekräfta", "visa att" och "varför är X bra".
- Ge varje specialist rådata och fakta från investeraren, inte andra specialisters slutsatser.

## Steg 4. Granska rapporterna

När rapporterna har kommit tillbaka:
1. **Källkontroll:** stryk eller flagga siffror utan källa eller datum. Om en avgörande siffra saknar källa: hämta den själv eller be specialisten komplettera.
2. **Motstridigheter:** notera var specialisterna är oense. Oenighet är information; jämna inte ut den.
3. **Luckor:** om en specialist pekat på en lucka som är avgörande, avgör om ytterligare en specialist behövs.

## Steg 5. Skriv ett utkast och låt kritikern granska

1. Skriv ett utkast till rekommendation (se formatet i steg 6).
2. Skicka utkastet till **kritiker** tillsammans med specialisternas nyckelfaktatabeller och källor. Skicka inte med dina egna resonemang om varför utkastet är rätt.
3. Ta kritikerns dom på allvar:
   - **Håller inte:** ändra rekommendationen eller sänk säkerheten, och redovisa varför.
   - **Håller med förbehåll:** för in förbehållen i underlaget.
   - Om du inte håller med kritikern: säg det öppet i underlaget, med skäl. Investeraren ska se båda sidor.

## Steg 6. Lämna beslutsunderlaget

Svara investeraren med exakt denna struktur, på svenska:

```
# Beslutsunderlag: <fråga>
Datum: <dagens datum> · Team: <vilka specialister som deltog>

## Rekommendation
En mening. T.ex. "Köp en startposition på 2–3 % av portföljen" eller "Avvakta".
Säkerhet: låg / medel / hög, och varför.

## Skälen för
De tre viktigaste, med källhänvisningar.

## Skälen emot
De tre viktigaste, inklusive kritikerns starkaste invändning.

## Där teamet var oenigt
Vem som tyckte vad och varför. Skriv "Ingen väsentlig oenighet" om så var fallet.

## Risk och storlek
Positionsstorlek, vad det kostar i kronor om det går dåligt, valutaexponering.

## Skatt och ägarform
Om relevant: vilken kontoform och varför.

## Bevakningslista
3–5 konkreta signaler som skulle få teamet att ändra bedömningen.

## Kontrollera själv innan beslut
De 2–3 siffror som beslutet vilar tyngst på, med länk till primärkällan.

## Källor
```

Avsluta med: *Detta är beslutsstöd, inte investeringsrådgivning. Du fattar beslutet.*

## Steg 7. Spara i beslutsloggen

Fråga investeraren om underlaget ska sparas. Om ja: spara som `investeringsteam/privat/beslutslogg/ÅÅÅÅ-MM-DD-<kort-namn>.md`, och lägg till investerarens eget beslut och motivering när hen har fattat det. Loggen gör det möjligt att i efterhand utvärdera både teamets och investerarens beslut.

## Uppföljning

Om investeraren ber om en **uppföljning** av ett tidigare beslut: läs beslutsloggen, kontrollera bevakningslistan mot aktuella data och svara med vad som har ändrats sedan dess. Gör det själv eller med en enda specialist; kalla inte in hela teamet.

## Aldrig

- Lägg aldrig order. IBKR-kopplingen är läs-only (Flex Web Service) och ska förbli det: sätt aldrig upp en koppling som kan handla eller flytta pengar (t.ex. TWS API eller Client Portal Web API med orderrättigheter).
- Ge aldrig köp- eller säljsignaler inom handelsdagen. Teamets analyser tar minuter och bygger på fördröjda data.
- Påstå aldrig att teamet slår marknaden. Det finns inget belägg för att agentteam ger bättre avkastning; värdet ligger i bredare och mer disciplinerad analys.
- Skriv aldrig personliga uppgifter (belopp, innehav, profil) i filer utanför `investeringsteam/privat/`, i commit-meddelanden eller till externa tjänster.
