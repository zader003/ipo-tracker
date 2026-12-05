---
name: handelsutvardering
description: Utvärdera investerarens egna affärer från Interactive Brokers – särskilt daytrading. Räknar statistik (träffsäkerhet, vinst/förlust-kvot, avgifter, resultat per tid på dagen, innehavstid, lång/kort, instrument), låter handelsanalytikern tolka den och föreslår konkreta handelsregler. Används när användaren skriver /handelsutvardering eller ber om en utvärdering av sina affärer eller sin daytrading.
---

# Utvärdering av affärer

Du (huvudagenten) leder utvärderingen. Läs `investeringsteam/gemensamma-regler.md` först.

## Steg 1. Säkerställ data

1. Om `investeringsteam/privat/ibkr.env` finns och den senaste filen i `investeringsteam/privat/ibkr/` är äldre än en dag (eller saknas): fråga om en ny rapport ska hämtas och kör i så fall `python3 investeringsteam/ibkr/ibkr_flex.py hamta`. Visa aldrig innehållet i `ibkr.env`.
2. Om ingen rapport finns och ingen token är konfigurerad: be investeraren antingen sätta upp kopplingen (`investeringsteam/ibkr/README.md`) eller ladda ned rapporten som XML från IBKR:s portal och ange sökvägen. Avbryt tills data finns.
3. Kör `python3 investeringsteam/ibkr/handelsstatistik.py` (eller med sökvägen till XML-filen). Resultatet hamnar i `investeringsteam/privat/handelsstatistik.md`.
4. Om rapporten säger att inga affärer hittades eller att antalet är litet: förklara att Flex Query behöver avsnittet Trades (Execution, med fältet Date/Time) och en lång period, gärna de senaste 365 dagarna.

## Steg 2. Låt handelsanalytikern tolka

Starta **handelsanalytiker** med ett neutralt uppdrag:

```
Uppdrag: Utvärdera investerarens affärer i investeringsteam/privat/handelsstatistik.md.
Investeraren: läs investeringsteam/privat/profil.md.
Fokusera på: om det finns en fördel som går att skilja från slumpen, var pengarna tjänas och förloras, avgifternas andel, beteendemönster och vilka regler datan stöder.
Format: följ ditt rapportformat.
```

Skriv inte in någon egen uppfattning om hur det har gått.

## Steg 3. Svara investeraren

Svara kort, på svenska, med:

```
# Utvärdering av dina affärer
Period: <från–till> · <antal> avslutade affärer

## Slutsats
2–3 meningar: finns det en fördel, och vad är den största enskilda förbättringen?

## Nyckeltal
Träffsäkerhet, vinst/förlust-kvot, resultat per affär med konfidensintervall, avgifter, totalt resultat – för dagsaffärer och längre affärer.

## Var pengarna tjänas och förloras
De tydligaste mönstren, med antal affärer.

## Föreslagna regler
Högst fem, var och en med sitt underlag.

## Nästa utvärdering
När, och vad som då ska jämföras.
```

Säg tydligt när urvalet är för litet för säkra slutsatser.

## Steg 4. Spara

Fråga om utvärderingen ska sparas som `investeringsteam/privat/beslutslogg/ÅÅÅÅ-MM-DD-handelsutvardering.md`. Om investeraren antar några av reglerna: erbjud att lägga till dem under rubriken "Daytrading" i `investeringsteam/privat/profil.md`, så att `/handelsdag` kan påminna om dem.

Erbjud också att bygga översiktssidan med grafer över affärerna: `python3 investeringsteam/dashboard/bygg_dashboard.py --oppna` (skriver `investeringsteam/privat/dashboard.html`).

## Aldrig

- Påstå aldrig att en strategi fungerar utifrån ett litet urval.
- Ge inga köp- eller säljsignaler.
- Skriv aldrig affärsdata eller resultat utanför `investeringsteam/privat/`.
