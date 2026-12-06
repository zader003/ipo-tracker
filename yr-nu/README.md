# yr.nu – Yr i bollen

En lekfull sida där man snurrar ett huvud tills man blir yr i bollen. Har en rekordrunda (flest varv på 10 sekunder) och en gemensam topplista där man skriver sitt förnamn.

- `index.html` – hela sidan. Fungerar på egen hand; utan server visas en topplista som bara finns på den egna enheten.
- `api/topplista.js` – Vercel-funktion som sparar topplistan i Upstash Redis.
- `fonts/` – typsnitten Shrikhand och Nunito (SIL Open Font License). De ligger här så att inga besökare skickas till Google.
- `dela.png` – bilden som chattappar visar när någon delar en länk till yr.nu (1200 × 630, 145 kB).
- `favicon.svg` – ikonen i webbläsarens flik.
- `GDPR.md` – förteckning över vad som behandlas och vad ägaren behöver göra.

Fler funktioner:

- **Utmaningslänk.** Efter en runda skapar knappen *Utmana en kompis* en länk som `https://yr.nu/#utmaning-166-G100f6ran` (16,6 varv, namnet Göran). Den som öppnar länken får en utmaning högst upp och ser efter rundan om hen vann. Länken behöver ingen server.
- **Ljud och vibration.** Ljudet skapas i webbläsaren (inga ljudfiler): ett sus som följer farten, en ton som stiger med yrseln, ett pling per varv och små melodier vid ny nivå och ny hatt. Det startar först när spelaren rör sidan, och en iPhone på ljudlöst förblir tyst. Vibration finns bara i Chrome och liknande på Android; på iPhone visas ingen vibrationsknapp. Båda är på från början utom i lugnt läge, och spelarens val sparas.
- **Delning.** Utmaningslänken skickas med en kort rad med emojier som visar resultatet, ungefär som Wordle. Sidan har Open Graph-taggar, så WhatsApp, Snapchat, iMessage och andra visar `dela.png` som förhandsbild. Bilden visar inget namn eller resultat.
- **Paus.** Efter fem rundor i rad föreslår sidan en paus.
- **Hattar.** Sex hattar låses upp av bedrifter (Mössan vid 40 % yrsel, Kepsen efter första rundan, Propellern vid 80 % yrsel, Partyhatten vid 30 varv, Kronan vid 50 varv och Cylindern när man slår en kompis utmaning). De sparas bara i spelarens webbläsare.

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

Förnamn, antal varv och datum. Varje lista behåller de 200 bästa namnen, dagslistor raderas efter tre dagar och namn på Alla tider raderas tolv månader efter sitt senaste rekord. Städningen körs högst en gång per dygn, när någon sparar ett resultat. Inga IP-adresser sparas. I spelarens webbläsare sparas bästa runda, senaste namnet, hattar, lugnt läge, ljud och vibration och en nyckel som låter spelaren ta bort sitt eget namn. Knappen *Radera mina uppgifter* tömmer allt det och tar bort spelarens egna namn ur topplistan. Se `GDPR.md` för resten, och fyll i ditt namn och din kontaktadress där det står `FYLL I` i `index.html`.
