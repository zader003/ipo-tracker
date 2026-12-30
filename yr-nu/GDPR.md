# yr.nu – dataskydd

Det här dokumentet är för ägaren av yr.nu. Det innehåller en enkel förteckning över behandlingen (som artikel 30 i dataskyddsförordningen beskriver) och en lista över det som ägaren själv behöver göra. Det är ingen juridisk rådgivning.

## Förteckning över behandlingen

| | |
|---|---|
| **Personuppgiftsansvarig** | Joakim Andersson, ägare av yr.nu, kontakt joakim@b9.se |
| **Behandling** | Offentliga topplistor i spelet *Yr i bollen*: Rekord, Pricka och Lagom yr |
| **Ändamål** | Visa vilka som snurrat flest varv på 10 sekunder, kommit närmast målen i Pricka och hållit sig längst i bandet i Lagom yr, idag och för alla tider |
| **Rättslig grund** | Berättigat intresse, artikel 6.1 f. Intresset är att visa en topplista i ett gratis spel. Det väger lätt för spelaren eftersom bara ett självvalt förnamn visas, och spelaren väljer själv att spara. |
| **Registrerade** | Besökare som väljer att spara ett resultat, även barn och unga |
| **Uppgifter i topplistan** | Förnamn (1 ord, 2–15 bokstäver), resultat (varv, avstånd till målen eller sekunder i bandet), datum för rekordet. En hashad nyckel som låter spelaren ta bort sitt eget namn. Anmälda namn. |
| **Tillfälliga uppgifter** | IP-adressen görs om till en hash med hemlig nyckel och datum och används som räknare mot spam. Räknaren raderas efter 60 sekunder. IP-adressen sparas aldrig. När en rekordrunda är klar, och när ett resultat sparas, skickas också huvudets rörelser under rundan (en lista med tal). Servern räknar om resultatet från dem och kastar dem direkt; de sparas aldrig. |
| **Antal rundor** | När en runda startar, när en rekordrunda är klar och när ett resultat sparas räknar topplistans funktion upp ett antal per dag och spelläge i Upstash, till exempel `2026-12-19:start:rekord`. För färdiga rekordrundor räknas också hur många som hamnade på varje antal hela varv den dagen (`yr:hist:…`), så att sidan kan visa "Yrare än 62 % av dagens rundor". Den fördelningen raderas efter tre dagar. Inget annat sparas med antalen, varken namn, IP-adress eller rörelser. Antalen är inte personuppgifter, visas öppet på `/api/topplista?rundor=1` och sparas i 400 dagar. |
| **Besöksräkning** | När sidan öppnas skickas en signal till b9.se (samma ägare). IP-adress och webbläsarens namn görs om till en hash med ett slumptal som gäller ett dygn. Hash och slumptal raderas när dygnet är slut, senast någon timme efter midnatt UTC. Kvar blir antal besökare, besök och sidvisningar per dygn, och antal besök per land, ungefärlig ort (efter IP-adressen), webbplats besökaren kom från (bara domänen, och för en märkt länk på Instagram om den låg i en profil, en story, ett meddelande eller en annons), typ av enhet, webbläsare, operativsystem och timme. Varje uppgift räknas för sig och sparas inte ihop med de andra. Inga kakor, inget läses från eller sparas i webbläsaren. Rättslig grund: berättigat intresse av att veta hur mycket sidan används. |
| **Granskning** | En runda som ser ut att vara gjord av ett program (helt jämn fart) visas inte utan sparas med läge, förnamn, resultat och datum i en lista som bara ägaren ser. Högst 100 rundor; listan raderas 30 dagar efter den senaste. Ägaren kan släppa in en runda eller låta den försvinna. |
| **I spelarens webbläsare** | Bästa resultat i varje läge, senast skrivna namn, spöket (hur huvudet snurrade i bästa rekordrundan), samlingen av hattar, tröjor och märken, vilket av de fem huvudena spelaren har, antal dagar och varv per år och sammanlagt, lugnt läge, val av ljud, vibration och spöke, nycklar för att ta bort eget namn, lokal topplista. En kopia av sidan, typsnitten och ikonerna sparas också, så att sidan fungerar utan nät; den innehåller inget om spelaren. Lämnar inte enheten utom när ett resultat sparas. Återställningskoden räknas fram i webbläsaren, innehåller inget namn och skickas ingenstans; spelaren flyttar den själv. Undantaget i LEK 9 kap. 28 § gäller, eftersom allt detta behövs för funktioner spelaren själv använder. |
| **Mottagare** | Alla som besöker sidan ser topplistan. Personuppgiftsbiträden: Vercel (drift av sidan och funktionen), Upstash (databas, region Frankfurt) och Cloudflare (besöksräkningen på b9.se, databas i EU). |
| **Överföring till tredje land** | Vercel och Upstash är amerikanska bolag. Skyddas genom deras databehandlingsavtal (standardavtalsklausuler och, om bolaget är certifierat, EU–USA Data Privacy Framework). Kontrollera certifieringen på dataprivacyframework.gov. |
| **Lagringstid** | Dagslistor raderas efter 3 dygn. Granskade rundor raderas efter högst 30 dagar. Varje lista behåller högst 200 namn. Ett namn på Alla tider raderas 12 månader efter sitt senaste rekord. Namn som inte längre finns på någon lista raderas vid den dagliga städningen. |
| **Säkerhet** | HTTPS. Databasen nås bara från serverfunktionen med en hemlig nyckel. Rundor signeras och spelas om på servern, resultat och namn kontrolleras där, inskick begränsas per minut och timme. Namn visas som ren text på sidan. |
| **Spelarens rättigheter** | Knappen *Ta bort* på den egna raden, *Anmäl* vid andra namn, *Radera mina uppgifter* för allt i webbläsaren och egna namn i listorna, eller e-post till joakim@b9.se. Förfrågningar besvaras inom en månad. Eftersom listan bara har förnamn behöver ingen identitet kontrolleras; det är bättre att ta bort ett namn för mycket. |

Senast uppdaterad: 8 december 2026.

## Att göra för ägaren

- [x] **Kontakt på sidan.** E-postadressen joakim@b9.se står i avsnittet *Om sidan och dina uppgifter*.
- [x] **Namn på sidan.** Joakim Andersson står som ansvarig i avsnittet *Om sidan och dina uppgifter*, så att den som är personuppgiftsansvarig går att identifiera (artikel 13).
- [ ] **Region.** Välj Frankfurt (eu-central-1) när Upstash-databasen skapas. Ställ gärna in Vercel-funktionen på en EU-region också (Settings → Functions).
- [ ] **Databehandlingsavtal.** Vercels och Upstashs avtal ingår i deras villkor. Läs igenom dem och spara en kopia eller länk tillsammans med det här dokumentet.
- [ ] **Data Privacy Framework.** Sök upp Vercel och Upstash på dataprivacyframework.gov och notera om de är certifierade.
- [ ] **Loggar.** Vercel sparar egna loggar över anrop. Lägg inte till egen loggning av IP-adresser, och använd inte Vercels betalda loggtjänster som sparar länge.
- [ ] **Titta på anmälningar och granskningslistan** någon gång i veckan, och oftare om sidan sprids. Ta bort uppenbart kränkande eller olagliga namn direkt (BBS-lagen 5 §). Kommandona finns i `README.md`.
- [ ] **Besöksräkningen och samtycke.** Räknaren sätter ingen kaka och sparar inget i webbläsaren, men sidans skript skickar varifrån besökaren kom, en märkt Instagram-länks ord (`?ig=story`) och webbläsarens namn till b9.se. Enligt EDPB:s riktlinjer 2/2023 (slutliga i oktober 2024) räknas även det sannolikt som åtkomst till besökarens utrustning, och statistik räknas inte som nödvändig, så det kan kräva samtycke enligt lagen om elektronisk kommunikation (9 kap. 28 §). Det är inte prövat i Sverige, och PTS har ingen vägledning om räknare utan kakor. Bestäm om räknaren ska vara kvar som den är, skicka mindre eller bara räkna på servern. Räkningen av rundor sker redan på servern och berörs inte.
- [ ] **Om något läcker.** En läcka av förnamn och antal varv innebär sannolikt låg risk och behöver troligen inte anmälas till IMY. Skriv ändå ner vad som hände och vad du gjorde (artikel 33.5).
- [ ] **Om sidan blir kommersiell** med reklam eller statistik som använder kakor: då behövs samtycke till kakor enligt PTS regler, och reglerna i EU:s DSA för värdtjänster gäller. Gå igenom det här dokumentet igen.

## Det här behövs inte

- **Cookie-banner för kakor.** Sidan har inga kakor, ingen reklam och inga spårningskakor, och typsnitten ligger på den egna servern. Om besöksräkningen kräver samtycke, se punkten om den ovan.
- **Samtycke eller ålderskontroll.** Den rättsliga grunden är berättigat intresse, inte samtycke, så 13-årsgränsen i artikel 8 gäller inte. Barnens intressen väger tungt, och därför tillåts bara förnamn, inget spåras och allt går lätt att ta bort.
