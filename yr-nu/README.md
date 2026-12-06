# yr.nu – Yr i bollen

En lekfull sida där man snurrar ett huvud tills man blir yr i bollen. Har tre lägen (Rekord, Pricka och Lagom yr), en gemensam topplista för rekordrundan där man skriver sitt förnamn, ett spöke av ens egen bästa runda och en samling hattar, tröjor och märken. Sidan går att installera som app och fungerar utan nät.

- `index.html` – hela sidan. Fungerar på egen hand; utan server visas en topplista som bara finns på den egna enheten.
- `api/topplista.js` – Vercel-funktion som sparar topplistan i Upstash Redis.
- `fonts/` – typsnitten Shrikhand och Nunito (SIL Open Font License). De ligger här så att inga besökare skickas till Google.
- `dela.png` – bilden som chattappar visar när någon delar en länk till yr.nu (1200 × 630, 145 kB).
- `favicon.svg` – ikonen i webbläsarens flik.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png` och `apple-touch-icon.png` – gör att sidan kan läggas på hemskärmen som en app.
- `sw.js` – service worker som sparar en kopia av sidan så att den startar utan nät.
- `GDPR.md` – förteckning över vad som behandlas och vad ägaren behöver göra.

Fler funktioner:

- **Utmaningslänk.** Efter en runda skapar knappen *Utmana en kompis* en länk som `https://yr.nu/#utmaning-166-G100f6ran` (16,6 varv, namnet Göran). Den som öppnar länken får en utmaning högst upp och ser efter rundan om hen vann. Länken behöver ingen server.
- **Ljud och vibration.** Ljudet skapas i webbläsaren (inga ljudfiler): ett sus som följer farten, en ton som stiger med yrseln, ett pling per varv och små melodier vid ny nivå och ny hatt. Det startar först när spelaren rör sidan, och en iPhone på ljudlöst förblir tyst. Vibration finns bara i Chrome och liknande på Android; på iPhone visas ingen vibrationsknapp. Båda är på från början utom i lugnt läge, och spelarens val sparas.
- **Delning.** Utmaningslänken skickas med en kort rad med emojier som visar resultatet, ungefär som Wordle. Sidan har Open Graph-taggar, så WhatsApp, Snapchat, iMessage och andra visar `dela.png` som förhandsbild. Bilden visar inget namn eller resultat.
- **Paus.** Efter fem rundor i rad föreslår sidan en paus.
- **Tre lägen.** *Rekord* är flest varv på 10 sekunder och det enda läget med topplista. I *Pricka* visas tre mål mellan 25 och 85 %; spelaren snurrar och stoppar mätaren så nära målet som möjligt (knappen Stopp, mellanslag eller ett tryck på huvudet). Lägst sammanlagd skillnad vinner. I *Lagom yr* ska yrseln hållas inom ett band i 30 sekunder medan bandet sakta flyttar sig; i lugnt läge står bandet still. I Pricka och Lagom yr stiger yrseln långsammare, och de går att spela med tangentbordet. Resultaten i dem sparas bara i webbläsaren.
- **Spöket.** Spelarens bästa rekordrunda sparas som ett halvgenomskinligt huvud i hörnet som snurrar likadant nästa gång, med antal varv bredvid. Knappen *Spöke* stänger av det. I lugnt läge visas bara siffran.
- **Samlingen.** 12 hattar, 4 tröjor och 9 märken (två av dem hemliga) låses upp genom att snurra, pricka, hålla lagom, spela flera dagar och snurra många varv sammanlagt. Fyra hattar hör till högtider: Luciakronan 1–13 december, Tomteluvan 14 december–6 januari, Semlan i februari och Midsommarkransen i juni. Var och en går också att få på ett hemligt sätt resten av året:
  - Luciakronan: stanna mätaren på 13 % i Pricka.
  - Tomteluvan: få 24 varv (24,0–24,9) på en rekordrunda.
  - Semlan: tryck på huvudet tio gånger i rad.
  - Midsommarkransen: nå 100 % yrsel i Lagom yr.

  Det spelaren har låst upp försvinner aldrig. Avsnittet *Samlingen* på sidan visar allt, och där väljer man hatt och tröja.
- **Återställningskod.** Under Samlingen kan spelaren skapa en kod som `YR1-7Q8LJ-4-3A-HJ-1-16-1-7-1R-GI` och skriva in den i en annan webbläsare för att få tillbaka samling, bästa resultat och dagar. Koden räknas fram i webbläsaren och innehåller inget namn. Den har en kontrollsumma, så en felskriven kod avvisas. Den går att fuska fram, men den påverkar bara den egna samlingen, aldrig topplistan.
- **Installera som app.** På Android och i Chrome på datorn erbjuder webbläsaren att installera sidan. På iPhone lägger man till den via Dela → Lägg till på hemskärmen. Service workern registreras bara på `yr.nu` och `localhost`. Den hämtar sidan från nätet i första hand, så att ändringar i `index.html` syns direkt, och använder den sparade kopian när nätet saknas. Typsnitt och ikoner tas från den sparade kopian. **Byt `CACHE = 'yr-v1'` i `sw.js` till `yr-v2` (och så vidare) när typsnitt eller ikoner ändras**, annars kan gamla filer ligga kvar. Topplistan (`/api/`) går alltid via nätet.

## Lägga ut sidan på yr.nu

1. **Nytt projekt i Vercel.** Add New → Project → importera repot `zader003/ipo-tracker`. Sätt *Root Directory* till `yr-nu` och *Framework Preset* till *Other*. Deploya.
2. **Databas.** I projektet: Storage (eller Marketplace) → Upstash for Redis → gratisplanen, region **Frankfurt (eu-central-1)** → koppla till projektet. Vercel sätter då `KV_REST_API_URL` och `KV_REST_API_TOKEN` (eller `UPSTASH_REDIS_REST_URL` och `UPSTASH_REDIS_REST_TOKEN`). Båda varianterna fungerar.
3. **Två hemliga nycklar.** Settings → Environment Variables:
   - `TOPPLISTA_SECRET` – en lång slumpad sträng (minst 16 tecken), t.ex. från `openssl rand -base64 32`.
   - `TOPPLISTA_ADMIN` – en annan lång slumpad sträng. Den använder du för att ta bort namn.
   Deploya om efteråt så att nycklarna kommer med.
4. **Domänen.** Settings → Domains → lägg till `yr.nu` och `www.yr.nu`. Vercel visar vilka DNS-poster som ska in hos registraren för yr.nu (normalt en A-post för `yr.nu` och en CNAME för `www`).
5. **Testa.** Öppna yr.nu, kör en rekordrunda och spara. Under topplistan ska det stå "Listan är gemensam för alla som snurrar på yr.nu".

Vercels gratisplan (Hobby) är för icke-kommersiellt bruk. Upstash gratisplan räcker gott för tusentals rundor per dag. Topplistan sparas 30 sekunder i Vercels cache, så att de flesta besök inte kostar något i databasen; sidan lägger själv in det spelaren just sparat eller tagit bort.

Förhandsbilden pekar på `https://yr.nu/dela.png`. Ligger sidan på en annan adress, byt `og:url` och `og:image` i `index.html`.

## Moderera topplistan

Byt `DIN_ADMIN_NYCKEL` mot värdet i `TOPPLISTA_ADMIN`.

Se anmälda namn:

```sh
curl -H "x-admin: DIN_ADMIN_NYCKEL" "https://yr.nu/api/topplista?anmalda=1"
```

Ta bort ett namn från alla listor:

```sh
curl -X POST -H "x-admin: DIN_ADMIN_NYCKEL" -H "Content-Type: application/json" \
  -d '{"typ":"admin-ta-bort","namn":"exempelnamn"}' https://yr.nu/api/topplista
```

Spärrlistan för olämpliga namn finns överst i `api/topplista.js` (`SPARR_DEL`, `SPARR_HELA` och `UNDANTAG`). Lägg till ord där vid behov.

## Hur fusk begränsas

- Farten i spelet har ett tak på 2600 grader per sekund, så en runda kan ge högst cirka 72 varv. Servern avvisar allt över 75.
- Bara det spelaren själv drar räknas under rundan; knappar och tangenter är låsta.
- Varje runda får en signerad biljett från servern när den startar. Ett resultat godtas bara om biljetten är äkta, minst 10 sekunder gammal och inte redan använd.
- Högst 6 godkända inskick per minut från samma anonyma nyckel (en hash av IP-adress och datum som försvinner efter en minut), och högst 3000 per timme totalt.

Den som verkligen vill fuska kan fortfarande skicka in ett påhittat resultat under taket. För en gratis leksak utan priser är det en rimlig nivå.

## Vad som sparas

Förnamn, antal varv och datum. Varje lista behåller de 200 bästa namnen, dagslistor raderas efter tre dagar och namn på Alla tider raderas tolv månader efter sitt senaste rekord. Städningen körs högst en gång per dygn, när någon sparar ett resultat. Inga IP-adresser sparas. I spelarens webbläsare sparas bästa resultat i varje läge, senaste namnet, spöket, samlingen, antal dagar och varv, lugnt läge, ljud, vibration och spöke på eller av, en nyckel som låter spelaren ta bort sitt eget namn och en kopia av sidan för att den ska fungera utan nät. Knappen *Radera mina uppgifter* tömmer allt det utom kopian av sidan (som inte innehåller något om spelaren) och tar bort spelarens egna namn ur topplistan. Se `GDPR.md` för resten, och fyll i ditt namn och din kontaktadress där det står `FYLL I` i `index.html`.
