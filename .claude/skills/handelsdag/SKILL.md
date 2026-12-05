---
name: handelsdag
description: Förberedelse inför handelsdagen för en daytrader – kursläge och nyheter för bevakningslistan, dagens makrobesked och bolagsrapporter med svenska klockslag, samt påminnelse om investerarens egna handelsregler. Används när användaren skriver /handelsdag eller ber om en genomgång inför börsöppning.
---

# Inför handelsdagen

Du (huvudagenten) gör förberedelsen själv, utan att kalla in specialister: den ska gå snabbt. Läs `investeringsteam/gemensamma-regler.md` först; reglerna om källor och datum gäller.

Det här är **förberedelse, inte signaler**. Ge inga köp- eller säljråd, kursmål eller förslag på in- och utgångar. Beskriv läget, vad som händer idag och vilka nivåer som är objektivt relevanta (t.ex. gårdagens stängning och 52-veckorshögsta).

## Steg 1. Läs in

1. `investeringsteam/privat/profil.md`: särskilt avsnittet om daytrading och eventuella egna regler (max förlust per dag, max antal affärer, positionsstorlek).
2. `investeringsteam/privat/bevakningslista.md`: om den saknas, föreslå att investeraren skapar den från `investeringsteam/mallar/bevakningslista.md`, eller fråga vilka tickers som gäller idag.
3. `investeringsteam/privat/innehav-ibkr.md` om den finns: öppna positioner ska också bevakas.

## Steg 2. Kursläge

Kör `python3 investeringsteam/handel/bevakning.py` (eller med tickers som argument, i Yahoos format, t.ex. `NVDA ASML.AS VOLV-B.ST`). Skriptet ger stängning, förändring, kurs i för- eller efterhandeln, avstånd till 52-veckorshögsta, relativ volym, typisk dagsrörelse och relevanta rubriker. Om det misslyckas (t.ex. blockerat nätverk): säg det och fortsätt med steg 3.

## Steg 3. Dagens händelser (webbsökning, högst cirka fem sökningar)

1. **Makrobesked idag och resten av veckan** i USA (t.ex. KPI, sysselsättning, BNP, Fed-besked och Fed-tal), euroområdet (ECB, inflation) och Sverige (Riksbanken, KPI). Ange klockslag i **svensk tid**.
2. **Bolagsrapporter** idag och de närmaste dagarna för tickers i bevakningslistan och öppna positioner: datum och om rapporten kommer före börsöppning eller efter stängning.
3. **Större nyheter** för bevakningslistan som skriptets rubriker inte täcker (uppköp, vinstvarningar, nedgraderingar, regulatoriska beslut).
4. **Börsernas öppettider idag** i svensk tid: Stockholm, de europeiska börserna i listan och New York (normalt 15:30–22:00 svensk tid, men en timme tidigare de veckor då USA och Europa byter till eller från sommartid vid olika datum), samt eventuella helgdagar eller halvdagar.

Varje uppgift ska ha källa. Ta inte klockslag eller datum ur minnet.

## Steg 4. Svara

Svara kort och skumbart, på svenska:

```
# Inför handelsdagen <datum>
Data hämtad <klockslag> svensk tid. Kurser är fördröjda.

## Det viktigaste idag
3–5 punkter: de händelser och rörelser som mest påverkar bevakningslistan.

## Kalender (svensk tid)
| Tid | Händelse | Förväntan / tidigare | Berör |

## Bevakningslistan
Tabellen från bevakning.py, följd av en rad per ticker med något anmärkningsvärt
(stort gap i förhandeln, hög relativ volym, rapport idag, nyhet, nära 52-veckorshögsta).

## Dina regler idag
Investerarens egna regler från profilen. Om inga regler finns: påminn om att
sätta en max förlust per dag och föreslå att köra /handelsutvardering för att ta fram regler ur datan.

## Källor
```

## Aldrig

- Inga köp- eller säljsignaler, kursmål, stopp-nivåer eller förslag på affärer.
- Använd aldrig kurser ur minnet; säg alltid att kurserna är fördröjda.
