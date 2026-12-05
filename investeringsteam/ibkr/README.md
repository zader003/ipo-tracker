# Koppling till Interactive Brokers (IBKR)

Hämtar dina innehav, din kassa, ditt kontovärde och dina senaste affärer från IBKR och skriver dem till `investeringsteam/privat/innehav-ibkr.md`, som investeringsteamet läser. Belopp räknas om till SEK när IBKR:s växelkurser finns med i rapporten.

## Bara läsning, avsiktligt

Kopplingen använder IBKR:s **Flex Web Service**. Den kan bara hämta rapporter och kan inte lägga order, flytta pengar eller ändra något i kontot. Därför valdes den framför IBKR:s andra API:er (TWS API och Client Portal Web API), som kan handla och dessutom kräver att ett gateway-program är igång med daglig inloggning.

Begränsning: Flex-rapporter bygger på IBKR:s stängningskurser, inte realtid. Det räcker för analys och portföljbeslut.

## Engångsinställning i IBKR

Menynamnen kan skilja sig något mellan versioner av IBKR:s portal.

### 1. Skapa en Activity Flex Query

I Client Portal: **Performance & Reports → Flex Queries → Activity Flex Query → +** (skapa ny).

Välj dessa avsnitt, med alla fält:

| Avsnitt | Inställning | Används till |
|---|---|---|
| Account Information | | Basvaluta |
| Net Asset Value (NAV) in Base | | Totalt kontovärde |
| Cash Report | | Kassa per valuta |
| Open Positions | Options: **Summary** | Innehav |
| Conversion Rates | | Omräkning till SEK |
| Trades | Options: **Execution** | Senaste affärer |

Under leveransinställningar: **Format = XML** och en period som täcker de affärer du vill se, till exempel de senaste 30 eller 365 dagarna. Spara och notera **Query ID** (info-ikonen bredvid frågan).

### 2. Skapa en token

På samma sida: **Flex Web Service Configuration** → aktivera tjänsten och skapa en token.

- Välj giltighetstid. IBKR erbjuder från 6 timmar upp till 1 år. Kortare är säkrare; ett år är bekvämare.
- Om du har en fast IP-adress: begränsa token till den.
- Att skapa en ny token gör den gamla ogiltig.

### 3. Spara uppgifterna lokalt

Skapa filen `investeringsteam/privat/ibkr.env`:

```
IBKR_FLEX_TOKEN=din-token
IBKR_FLEX_QUERY_ID=ditt-query-id
```

Katalogen `privat/` ignoreras av git, så filen hamnar aldrig i det publika repot. Du kan också sätta värdena som miljövariabler.

**Behandla token som ett lösenord.** Den ger läsåtkomst till hela kontohistoriken. Klistra aldrig in den i en chatt, ett ärende eller en commit. Om den läcker: skapa en ny token i portalen, så blir den gamla ogiltig.

## Användning

```
python3 investeringsteam/ibkr/ibkr_flex.py hamta
```

Skriptet begär rapporten, väntar tills IBKR har genererat den (oftast några sekunder, ibland upp till någon minut), sparar rådata i `investeringsteam/privat/ibkr/` och skriver `investeringsteam/privat/innehav-ibkr.md`.

Utan token: ladda ned rapporten som XML manuellt i portalen (kör frågan under Flex Queries) och konvertera den:

```
python3 investeringsteam/ibkr/ibkr_flex.py konvertera ~/Downloads/rapport.xml
```

Med `/investeringsrad` frågar ordföranden om innehaven ska uppdateras när filen är äldre än en vecka.

Skriptet använder bara Pythons standardbibliotek; inget behöver installeras. IBKR tillåter högst 1 anrop per sekund och 10 per minut per token, och skriptet håller sig inom det.

## Statistik över dina affärer

```
python3 investeringsteam/ibkr/handelsstatistik.py
```

Läser den senast hämtade rapporten (eller en XML-fil du anger), matchar köp och sälj per instrument enligt först in, först ut och skriver `investeringsteam/privat/handelsstatistik.md`: träffsäkerhet, vinst/förlust-kvot, profitfaktor, avgifter, största nedgång, längsta förlustserie och ett konfidensintervall för resultatet per affär, uppdelat på dagsaffärer och längre affärer, lång/kort, innehavstid, tid på dagen, veckodag och instrument. Används av `/handelsutvardering`.

Krav på Flex Query: avsnittet **Trades** med Options **Execution** och fältet **Date/Time**, och en lång period (gärna de senaste 365 dagarna). Positioner som öppnades före perioden kan inte matchas; deras avslut redovisas separat med IBKR:s eget resultat. Välj därför helst en period som börjar när du inte hade några öppna positioner.

## Lokalt eller i molnet

**Kör lokalt.** Det rekommenderas:
- I molnsessioner i Claude Code är IBKR:s servrar inte nåbara med standardinställningarna för nätverket.
- Token skickas som en del av adressen, så den kan inte sparas som en säker hemlighet i molnmiljön.
- Filerna i `privat/` finns inte kvar mellan molnsessioner.

Om du ändå vill använda teamet i molnet: kör `hamta` lokalt och klistra in innehållet i `innehav-ibkr.md` i början av sessionen.

## Test

```
python3 -m unittest discover -s investeringsteam/ibkr
python3 -m unittest discover -s investeringsteam/handel
python3 -m unittest discover -s investeringsteam/dashboard
```

Testerna använder en påhittad exempelrapport (`exempel_flex.xml`) och en simulerad IBKR-server; inget nätverk eller token behövs.

## Felsökning

| Meddelande | Åtgärd |
|---|---|
| Token har gått ut / Token är ogiltig | Skapa en ny token (steg 2) och uppdatera `ibkr.env`. |
| Query-id är ogiltigt | Kontrollera Query ID i portalen. |
| IP-begränsning | Token är låst till andra IP-adresser; ändra begränsningen eller skapa en ny token. |
| Rapporten är inte XML | Ändra Format till XML i din Flex Query. |
| Kunde inte räkna om till SEK | Lägg till avsnittet Conversion Rates i din Flex Query. |
| Inga affärer visas | Lägg till Trades och välj en längre period. |

## Källor

Tekniska detaljer (adresser, version 3, User-Agent-krav, felkoder och anropsgränser) är hämtade från IBKR:s dokumentation och kontrollerade mot källkoden i de öppna biblioteken `ibflex` och `ib_async`:

- [IBKR Flex Web Service](https://www.interactivebrokers.com/campus/ibkr-api-page/flex-web-service/)
- [Felkoder](https://www.interactivebrokers.com/docs/web-api/flex-web-service/error-codes)
- [Skapa token](https://www.interactivebrokers.com/docs/web-api/flex-web-service/client-portal-configuration/enable-and-create-access-token)
- [Generera rapporten](https://www.interactivebrokers.com/docs/web-api/flex-web-service/using-flex-web-service/generate-the-report)
