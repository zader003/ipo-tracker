# yr.nu – Yr i bollen

En lekfull sida där man snurrar ett huvud tills man blir yr i bollen. Har tre lägen (Rekord, Pricka och Lagom yr) med var sin gemensam topplista där man skriver sitt förnamn, ett spöke av ens egen bästa runda och en samling hattar, tröjor och märken. Sidan går att installera som app och fungerar utan nät.

- `index.html` – hela sidan. Fungerar på egen hand; utan server visas en topplista som bara finns på den egna enheten.
- `api/topplista.js` – Vercel-funktion som kontrollerar rundor och sparar topplistorna i Upstash Redis.
- `fysik.js` – spelets fysik: fasta tidssteg, yrselmätaren, målen i Pricka och bandet i Lagom yr. Både sidan och servern använder filen, så att servern kan räkna om varje runda.
- `fonts/` – typsnitten Shrikhand och Nunito (SIL Open Font License). De ligger här så att inga besökare skickas till Google.
- `dela-4.png` – bilden som chattappar visar när någon delar en länk till yr.nu (1200 × 630, 50 kB): huvudet på kvällstivolit, spelets namn och adressen. Filen får nytt namn varje gång bilden ändras, så att chattapparna inte visar den gamla bilden från sitt minne. `dela-3.png` är den förra och ligger kvar för länkar som redan har delats.
- `utmaning/` – 73 förhandsbilder till utmaningslänkar, en per helt varv från 0 till 72.
- `api/u.js` och `vercel.json` – sidan bakom utmaningslänkar som `yr.nu/u/r166`. `vercel.json` skickar `/u/…` till funktionen.
- `skarmbild-1.png` till `skarmbild-3.png` – visas när webbläsaren erbjuder att installera sidan.
- `logga/rita-forhandsbilder.mjs` – ritar delningsbilden, utmaningsbilderna och skärmbilderna ur spelets egen scen. Kör den från `yr-nu` när scenen har ändrats: `node logga/rita-forhandsbilder.mjs`.
- `logga/` – källfilerna till loggan Snurrhuvudet i SVG: symbolen, liggande logga, sidhuvudet, app-ikonerna, delningsbilden och faviconen i 16 px. Bokstäverna är Shrikhand omgjord till konturer (licens i `fonts/OFL-Shrikhand.txt`). PNG-filerna och `favicon.ico` är renderade från dem.
- `favicon.svg` och `favicon.ico` – ikonen i webbläsarens flik. SVG-filen är ritad för 32 px och ICO-filen har en egen, enklare ritning för 16 px. Båda har en ljus kant så att huvudet syns i mörka flikar.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` och `apple-touch-icon.png` – gör att sidan kan läggas på hemskärmen som en app. Den maskbara ikonen har huvudet mindre, så att det får plats när Android beskär ikonen till en cirkel.
- `sw.js` – service worker som sparar en kopia av sidan så att den startar utan nät.
- `GDPR.md` – förteckning över vad som behandlas och vad ägaren behöver göra.

Fler funktioner:

- **Utmaningslänk.** Efter en rekordrunda skapar knappen *Utmana en kompis* en länk som `https://yr.nu/u/r166#G100f6ran` (16,6 varv, namnet Göran). Chattappen hämtar `/u/r166` och visar en bild med antalet varv; den som trycker skickas direkt vidare till `https://yr.nu/#utmaning-166-G100f6ran`. Namnet står efter `#`, och den delen skickar webbläsaren aldrig till servern, så varken servern eller chattappens förhandsbild får veta namnet. Äldre länkar direkt till `#utmaning-…` fungerar fortfarande. Samma knapp finns bredvid *Starta rekordrunda* och utmanar då med spelarens bästa rekordrunda; den som inte har spelat någon rekordrunda ser *Dela yr.nu* där, som bara skickar sidan. Den som öppnar en utmaningslänk får en utmaning högst upp och ser efter rundan om hen vann. Utan nät går länken till det sparade spelet.
- **Yrare än.** När en rekordrunda är klar skickas huvudets rörelse till servern (`typ: 'klar'`), som räknar om rundan och svarar hur stor del av dagens andra rundor som var långsammare. Det visas i resultatet och på den stående bilden, men bara när minst tio andra rundor finns den dagen, och aldrig när svaret är noll. Bara färre hela varv räknas som slagna, så andelen blir aldrig för hög. Servern sparar ett antal per helt varv och dag (`yr:hist:…`) i tre dagar.
- **Ditt snurrår.** Mellan 27 december och 10 januari visas ett kort under spelet med årets varv, dagar och bästa runda för den som har snurrat minst 20 varv. Det går att dela som bild och att gömma. Siffrorna räknas per år i `stat.ar` i webbläsaren och lämnar den aldrig.
- **Dela Pricka och Lagom yr.** Efter en runda i de lägena delar *Utmana en kompis* resultatet med en länk till `https://yr.nu/#pricka` eller `https://yr.nu/#lagom`, som öppnar sidan med det läget valt.
- **Ljud och vibration.** Ljudet skapas i webbläsaren (inga ljudfiler): ett sus som följer farten, en ton som stiger med yrseln, ett pling per varv och små melodier vid ny nivå och ny hatt. Det startar först när spelaren rör sidan, och en iPhone på ljudlöst förblir tyst. Vibration finns bara i Chrome och liknande på Android; på iPhone visas ingen vibrationsknapp. Båda är på från början utom i lugnt läge, och spelarens val sparas.
- **Delning.** Utmaningslänken skickas med en kort rad med emojier som visar resultatet, ungefär som Wordle. Sidan har Open Graph-taggar, så WhatsApp, Snapchat, iMessage och andra visar `dela-4.png` som förhandsbild för länkar till yr.nu och en bild med antalet varv för utmaningslänkar. Bilderna visar aldrig något namn.
- **Första sekunderna.** En hand drar runt huvudet med texten *Dra runt huvudet!* tills besökaren rör huvudet första gången, och sedan aldrig mer i den webbläsaren. Den gör det högst tre gånger, 2,6 sekunder i taget med sju sekunders vila emellan, och huvudet snurrar med, så att gesten visas i stället för att förklaras. Den visas inte för den som har ett rekord, och i lugnt läge står handen still. Ett kort tryck på huvudet ger det en knuff utanför rundorna. Innan besökaren har rört huvudet eller en knapp räknas inga varv eller dagar, inget låses upp och bakgrunden står still, så att visningen inte delar ut hattar till den som bara tittar.
- **Loggan Snurrhuvudet.** Det rosa huvudet (alltid Hallon) med en fartbåge, och "Yr.nu" bredvid. Delningsbilden visar spelets namn "Yr i bollen" med adressen under. NRK har varumärket YR (även för underhållning) och yr.no har en blå cirkel med "yr", så loggan ska aldrig sätta "yr" i en cirkel eller i blått. Loggans huvud snurrar ett varv (0,9 s) en gång strax efter att sidan laddats och när man pekar på, trycker på eller tabbar till loggan. Det snurrar aldrig i en slinga, och inte i lugnt läge eller när systemet ber om mindre rörelse. Vinkeln sätts med SVG-attributet `transform` i JavaScript, inte med CSS, så att Safari vrider huvudet kring rätt punkt. Panelen avrådde från "yr.nu" som loggtext; risken bedömdes som låg så länge sidan är gratis och utan reklam, men ska bedömas på nytt om det ändras. Panelens underlag finns i rapporten *Logotyper för Yr i bollen*.
- **Tivolit.** Scenen är ett tivoli där huvudet är åkturen. Lagren ligger på varandra med samma `viewBox`: `#bg` (tält, vimplar, prickar och spelarens rekord på en vimpel), `#hjul` (prishjulet, en vanlig ruta som webbläsaren kan vrida billigt), `#ring` (lampbågen), `#ch` (huvudet) och `#fram` (gondolen och händerna). Lampbågen är yrselmätaren: en lampa per fem procent, bandet i Lagom yr och målet i Pricka ligger på samma båge, och klockan ringer vid 100 %. I Pricka blir hjulet en måltavla. Från 60 % yrsel blir det kväll i scenen (`#stage.kvall` byter bara `color-scheme` på lagren) och under 45 % dag igen, aldrig oftare än varannan sekund, så att det inte kan blinka. Rita aldrig sol, moln, regn, snö eller måne här; sidan ska inte se ut som en vädertjänst.
- **Miner och viloliv.** Huvudet tittar mot pekaren, handen eller startknappen, blinkar, blir förvånat när man tar tag i det och kisar under nedräkningen. När yrseln sjunker reder ögonen ut sig ett i taget. Hatt och hår släpar efter snurret med två fjädrar (`fjH`, `fjK`), som bara är bild och aldrig påverkar resultatet. Lämnas huvudet orört rätar det upp sig, och efter 17 sekunder gäspar och somnar det. Det ser aldrig ledset ut och ber aldrig om uppmärksamhet. Efter fem rundor i rad somnar det i stället för att locka till en runda till.
- **Huvudet är en boll.** Ansiktets delar (`DELAR`) sitter på ett tänkt klot och vänder sig högst omkring tolv grader mot det huvudet tittar på (`vrid`). I lugnt läge står de still. Med `yr.nu/?boll` vinglar ansiktet också under snurret. Det är ett försök: en andra rotationsaxel kan göra folk mer illamående än ett plant snurr, så prova på några personer innan det blir standard.
- **Bildrutor.** När allt står still ritar sidan fyra till åtta gånger i sekunden i stället för sextio, och ett tryck, en tangent eller en pekarrörelse väcker den direkt. Är scenen utanför skärmen räknas fysiken men inget ritas. Attribut skrivs bara när de har ändrats (`sa`, `visa`). Tiden per bildruta mäts medan huvudet snurrar (`lag`), och konfettin blir färre på en långsam telefon.
- **Fem huvuden.** Hallon (rosa med lock), Apelsin (orange med fräknar och tre hårstrån), Päron (grönt med blad), Blåbär (blått med glasögon och krona) och Plommon (lila med antenner). Första besöket slumpar fram ett, som sparas i `yr-huvud` och behålls. Under *Huvuden* i Samlingen byter man huvud när man vill. Blåbär lottas inte ut till nya besökare, eftersom blått inte ska vara sidans huvudfärg, men går att välja, och den som redan har det behåller det. Färgen ligger i CSS-variablerna `--head`, `--headD` och `--headL`, så spöket och samlingens bilder följer med. Det som sticker upp göms under hattar, precis som locken.
- **Färger och fokus.** Sidans starka färger är gult, rosa och plommonlila, med gräddvitt och bläck. Topplistans band, mätarens ränder och starttröjan är lila; turkos och blått används inte som huvudfärg, av samma skäl som loggan aldrig är blå. Blåbär finns kvar som ett av fem huvuden. Rosa betyder huvudknappen och ligger aldrig som botten under en rosa knapp. Fokusramen har två linjer, en i textfärgen och en i bakgrundsfärgen, så att minst en av dem syns mot varje botten. Linjerna i huvudets ansikte är alltid mörka, även i mörkt tema.
- **Telefonens första skärm.** På en smal scen beskärs bilden i sidled (`viewBox` sätts i skriptet efter scenens form och är samma i alla lager), så att huvudet blir större. Scenens höjd räknas i `svh` och lämnar plats åt startknappen. Under 900 px bredd följer en kopia av startknappen med i skärmens nederkant så länge den riktiga knappen ligger under kanten (läget mäts vid rullning); i Pricka blir den *Stopp!*. En liten skylt i scenen visar procenttalet och nivån, eftersom den stora mätaren då ligger under skärmkanten. Handen som visar gesten är ritad i sidans egen stil, inte en emoji. Upplåsningsremsan ligger överst på skärmen under 900 px, så att den inte täcker startknappen.
- **Resultatet.** När rundan är slut visas resultatet i ett ark: i nederkanten under 900 px bredd, så att huvudet syns ovanför, och i högerspalten på bred skärm. Scenen rullas upp till skärmens överkant, huvudet rätar upp sig och talet räknas upp på 0,7 sekunder. Vid nytt rekord blir rubriken en stämpel, huvudet ler, alla lampor tänds och 150 konfettibitar flyger ut från huvudet över hela skärmen; de är borta efter 1,35 sekunder. Konfettin ritas på en enda canvas (`#fest`) i webbläsarens översta lager (`popover`), ovanför arket. En telefon som inte hinner med får 60 bitar eller inga. I lugnt läge visas talet direkt, stämpeln tonas in och konfettin uteblir. Nya hattar, tröjor och märken visas som bilder. Namnfältet syns först när det behövs: den som har sparat förut ser *Sparas som Anna* och en länk för att byta namn, andra får fältet när de trycker på Spara. Då flyttas arket till skärmens överkant, så att tangentbordet inte täcker det. Flera upplåsningar i rad slås ihop till en remsa. På telefon och surfplatta är arket högst 56 % av skärmen, så att huvudet alltid syns; det nya i samlingen ligger på en rad som går att dra i sidled och knapparna står kvar i nederkanten.
- **En penna.** Spelhuvudet har samma kontur som kroppen och hattarna. Scenen, startknappen och resultatarket har en hård skugga utan oskärpa (`--skugga`), och startknappen sjunker fyra pixlar när den trycks ned. Textstorlekarna är sju steg i rem (`--f1` till `--f7`); brödtexten är steg 3. Lägg inte till storlekar utanför skalan, utom för de stora talen i mätaren, nedräkningen och resultatet.
- **Bilder under spelet.** `face(typ)` ritar ett litet huvud med en min och besökarens huvudfärg; det används vid orden i ordlistan och i den egna raden i Topplistan. `huvud(id, {min, hatt})` ritar ett helt huvud av valfri sort; det används för publiken, prishyllan, pallen och huvudet som sover vid sidfoten. Varje sak som gör en yr har en bild (`SAK`, samma ordning som `THINGS`). De färgade banden har vågkant (`--vag`). Sidfoten återanvänder logotypen med `<use href="#lg">`.
- **Resultattavlan.** Topplistan har en pall för de tre första och staplar för plats fyra till tio. Lediga platser på pallen visas som frågetecken. Den egna platsen har det egna huvudet och hatten; de andras huvuden väljs efter namnet och betyder inget. Stapeln jämför med ettan. Siffran och resultatet står alltid i text, så att formen aldrig bär betydelsen ensam. *Anmäl* är en lågmäld textknapp med 44 pixlars tryckyta. Ovanför står hur många rundor som har startats idag; det hämtas från `/api/topplista?rundor=1` först när listan närmar sig skärmen.
- **Resultatkort som bild.** Knappen *Dela bild* i resultatarket ger två val: en stående bild (1080 × 1920) för storyn och en kvadrat (1080 × 1080) för chatten. Båda ritas i webbläsaren och visar tivolit med huvudet som det ser ut just då, resultatet, adressen och stämpeln vid nytt rekord. Den stående visar också en yrseltyp i Rekord (`TYPER`), som säger något om farten, inte om hur bra det gick. Bilderna innehåller inget namn och skickas ingenstans av sidan. Där webbläsaren kan dela filer öppnas delningsmenyn med bilden och samma text och länk som *Utmana en kompis*; annars sparas bilden som `yr-i-bollen-story.png` eller `yr-i-bollen.png`. Vissa appar tar bara emot bilden och släpper texten, så *Utmana en kompis* finns kvar bredvid. Scenens lager kopieras till en fristående SVG (`scenSvg`), där det dolda tas bort och färgvariablerna byts mot färger, eftersom en bild inte kan läsa sidans stilmall. Hjulet är en vanlig ruta på sidan och ritas om i kortet.
- **Bred skärm.** Från 1500 px bredd står några stjärnor, ringar och krumelurer i marginalerna (`.dek`). Från 1700 px står i stället två tivolistånd (`stand`) bredvid scenen, där de andra fyra huvudena tittar på och hoppar till vid nytt rekord. Annars står allt i marginalerna still.
- **Enkel första skärm.** En ny besökare ser bara Rekord, *Starta rekordrunda*, *Dela yr.nu* och *Snurra!*. Valet av läge och knapparna *Åt andra hållet* och *Lugna ner* visas efter första rundan, och rutan efter den rundan berättar att Pricka och Lagom yr finns. De visas direkt om en delad länk har valt Pricka eller Lagom yr. Ljud, Vibration och Spöke står i en mindre rad.
- **Lugnt läge** ligger som knapp i hörnet av bilden, så att rörelsen går att stoppa direkt där den syns. Det följer också webbläsarens inställning för minskad rörelse. Ändras inställningen medan sidan är öppen ändras läget direkt. All rörelse går genom en grind: `rorelse(med, utan)` i skriptet, faktorn `M` i `rita()` och klassen `.lugn` i stilmallen. Lägg nya effekter bakom den, och ge dem en stilla variant i stället för att bara ta bort dem: vid rekord i lugnt läge står stjärnorna still runt huvudet och alla lampor är tända.
- **Paus.** Efter fem rundor i rad föreslår sidan en paus.
- **Yrselmätaren** i Rekord och när man snurrar fritt drar mot en nivå som farten bestämmer, 30 % per varv och sekund. Ett varv per sekund ger högst 30 %, och 100 % kräver omkring 3,5 varv per sekund i sex sekunder. Mätaren sjunker när man saktar ner. Pricka och Lagom yr har en egen, lugnare kurva. Resultatet i Rekord räknas i varv och beror inte på mätaren.
- **Tre lägen.** *Rekord* är flest varv på 10 sekunder. I *Pricka* visas tre mål mellan 25 och 85 %; spelaren snurrar och stoppar mätaren så nära målet som möjligt (knappen Stopp, mellanslag eller ett tryck på huvudet). Lägst sammanlagd skillnad vinner. I *Lagom yr* ska yrseln hållas inom ett band i 30 sekunder medan bandet sakta flyttar sig; i lugnt läge står bandet still. I Pricka och Lagom yr stiger yrseln långsammare, och de går att spela med tangentbordet.
- **Topplistor i alla lägen.** Varje läge har en lista för idag och en för alla tider, och fliken ovanför listan väljer läge. I Pricka vinner lägst. Lagom yr i lugnt läge, där bandet står still, kan inte sparas i topplistan; sidan förklarar det i rutan efter rundan.
- **Spöket.** Spelarens bästa rekordrunda sparas som ett halvgenomskinligt huvud i hörnet som snurrar likadant nästa gång, med antal varv bredvid. Knappen *Spöke* stänger av det. I lugnt läge visas bara siffran.
- **Samlingen.** 12 hattar, 4 tröjor och 9 märken (två av dem hemliga) låses upp genom att snurra, pricka, hålla lagom, spela flera dagar och snurra många varv sammanlagt. Fyra hattar hör till högtider: Luciakronan 1–13 december, Tomteluvan 14 december–6 januari, Semlan i februari och Midsommarkransen i juni. Var och en går också att få på ett hemligt sätt resten av året:
  - Luciakronan: stanna mätaren på 13 % i Pricka.
  - Tomteluvan: få 24 varv (24,0–24,9) på en rekordrunda.
  - Semlan: tryck på huvudet tio gånger i rad.
  - Midsommarkransen: nå 100 % yrsel i Lagom yr.

  Det spelaren har låst upp försvinner aldrig. Avsnittet *Samlingen* är en prishylla med fyra flikar: hattar, tröjor, märken och huvuden. Ett tryck på något upplåst sätter på det direkt. Ett tryck på något låst visar det på provhuvudet och vad som krävs. Låsta hattar är grå siluetter, och nya saker har en grön prick (`hats.nya`) tills hyllan har visats. Ordningen i `ITEMS` får inte ändras, eftersom återställningskoden bygger på den.
- **Återställningskod.** Under Samlingen kan spelaren skapa en kod som `YR1-7Q8LJ-4-3A-HJ-1-16-1-7-1R-GI` och skriva in den i en annan webbläsare för att få tillbaka samling, bästa resultat och dagar. Koden räknas fram i webbläsaren och innehåller inget namn. Den har en kontrollsumma, så en felskriven kod avvisas. Den går att fuska fram, men den påverkar bara den egna samlingen, aldrig topplistan.
- **Installera som app.** På Android och i Chrome på datorn erbjuder webbläsaren att installera sidan. På iPhone lägger man till den via Dela → Lägg till på hemskärmen. Service workern registreras bara på `yr.nu` och `localhost`. Den hämtar sidan och `fysik.js` från nätet i första hand, så att ändringar syns direkt och sidan alltid räknar likadant som servern, och använder den sparade kopian när nätet saknas. Typsnitt och ikoner tas från den sparade kopian. **Byt `CACHE = 'yr-v2'` i `sw.js` till `yr-v3` (och så vidare) när typsnitt eller ikoner ändras**, annars kan gamla filer ligga kvar. Topplistan (`/api/`) går alltid via nätet.
- **Märkta länkar på Instagram.** Lägg ut `yr.nu/?ig=profil` i profilen, `yr.nu/?ig=story` i en story, `yr.nu/?ig=dm` i meddelanden och `yr.nu/?ig=annons` i annonser, så visar besöksräkningen på b9.se var besökarna klickade. Andra ord räknas inte. Raden finns sist i `index.html` och beskrivs i integritetstexten.

## Lägga ut sidan på yr.nu

1. **Nytt projekt i Vercel.** Add New → Project → importera repot `zader003/ipo-tracker`. Sätt *Root Directory* till `yr-nu` och *Framework Preset* till *Other*. Deploya.
2. **Databas.** I projektet: Storage (eller Marketplace) → Upstash for Redis → gratisplanen, region **Frankfurt (eu-central-1)** → koppla till projektet. Vercel sätter då `KV_REST_API_URL` och `KV_REST_API_TOKEN` (eller `UPSTASH_REDIS_REST_URL` och `UPSTASH_REDIS_REST_TOKEN`). Båda varianterna fungerar.
3. **Två hemliga nycklar.** Settings → Environment Variables:
   - `TOPPLISTA_SECRET` – en lång slumpad sträng (minst 16 tecken), t.ex. från `openssl rand -base64 32`.
   - `TOPPLISTA_ADMIN` – en annan lång slumpad sträng. Den använder du för att ta bort namn och granska misstänkta rundor.
   Deploya om efteråt så att nycklarna kommer med.
4. **Domänen.** Settings → Domains → lägg till `yr.nu` och `www.yr.nu`. Vercel visar vilka DNS-poster som ska in hos registraren för yr.nu (normalt en A-post för `yr.nu` och en CNAME för `www`).
5. **Testa.** Öppna yr.nu, kör en rekordrunda och spara. Under topplistan ska det stå "Listan är gemensam för alla som snurrar på yr.nu".

Vercels gratisplan (Hobby) är för icke-kommersiellt bruk. Upstash gratisplan räcker gott för tusentals rundor per dag: att spara en runda kostar omkring 16 kommandon, att starta och spela klart en rekordrunda 7, och att hämta alla sex listorna kostar 10. Listorna sparas därför en minut i Vercels cache, så att de flesta besök inte kostar något i databasen; sidan lägger själv in det spelaren just sparat eller tagit bort.

Förhandsbilden pekar på `https://yr.nu/dela-4.png`. Den ritas av `logga/rita-forhandsbilder.mjs` i 1200 × 630 (`logga/dela.svg` är källan till den äldre `dela-3.png`). Byt namn på filen nästa gång bilden ändras, och räkna upp `CACHE` i `sw.js` när ikonerna ändras. Ligger sidan på en annan adress, byt `canonical`, `og:url` och `og:image` i `index.html`.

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

Rundor som ser ut att vara gjorda av ett program (se nedan) hamnar inte på listan utan i en granskningslista. Den sparar högst 100 rundor och raderas 30 dagar efter den senaste. Se dem:

```sh
curl -H "x-admin: DIN_ADMIN_NYCKEL" "https://yr.nu/api/topplista?granska=1"
```

Släpp in en runda på listorna med dess `id`:

```sh
curl -X POST -H "x-admin: DIN_ADMIN_NYCKEL" -H "Content-Type: application/json" \
  -d '{"typ":"admin-godkann","id":"1f4200ea"}' https://yr.nu/api/topplista
```

Vill du i stället bli av med den gör du ingenting, eller tar bort namnet med `admin-ta-bort` som ovan.

Spärrlistan för olämpliga namn finns överst i `api/topplista.js` (`SPARR_DEL`, `SPARR_HELA` och `UNDANTAG`). Lägg till ord där vid behov.

## Hur många som spelar

Öppna https://yr.nu/api/topplista?rundor=1 i webbläsaren. Där står, för den här och förra månaden, hur många rundor som startats (`start`), hur många rekordrundor som spelats klart (`klar`) och hur många resultat som sparats (`sparad`) per dag och spelläge. `okant` är rundor från sidor som laddades innan räkningen fanns. Siffrorna mellanlagras i fem minuter. Inget om spelarna sparas, och antalen ligger kvar i 400 dagar.

## Hur fusk begränsas

- **Servern räknar själv.** Sidan skickar inte ett resultat utan huvudets rörelse i varje steg om 1/60 sekund: 600 tal i Rekord, 1800 i Lagom yr och högst 2952 i Pricka, plus när spelaren tryckte Stopp. Servern spelar om rundan med `fysik.js` och räknar fram resultatet. Spåret sparas aldrig.
- **Taket.** Varje steg får vara högst 43,3 grader (2600 grader per sekund), så en rekordrunda kan ge högst 72,1 varv. Ett enda steg över taket, ett spår med fel längd eller decimaler där det ska vara heltal gör att rundan avvisas.
- **Fasta steg.** Spelet räknar i fasta steg i stället för per bildruta. Samma rörelse ger därför samma resultat på en snabb och en långsam skärm, och servern får exakt samma svar som spelaren såg. Fysiken använder bara vanliga räknesätt, så att alla webbläsare räknar likadant.
- **Biljetten.** Varje runda får en signerad biljett från servern när den startar. Ett resultat godtas bara om biljetten är äkta, inte redan använd och minst så gammal som rundan är lång. I Pricka och Lagom yr bestämmer biljetten också målen och bandets väg, så spelaren kan inte välja dem. Kommer biljetten inte före Kör! spelas rundan bara på enheten.
- **Misstänkta rundor döljs.** Människor rör sig ryckigt. En runda med helt jämn fart i minst två sekunder, som inte heller saktar in som när man släpper huvudet, hamnar i granskningslistan i stället för på topplistan. Spelaren får veta att rundan syns när den har kollats. Ingen får ett felmeddelande, så ingen straffas av misstag.
- **Gränser.** Högst 6 godkända inskick per minut från samma anonyma nyckel (en hash av IP-adress och datum som försvinner efter en minut), och högst 3000 per timme totalt.

Skyddet gör fusk dyrare, inte omöjligt. Den som läser `fysik.js` kan skriva ett program som tillverkar ryckiga rörelser som ser äkta ut. För en gratis leksak utan priser är det en rimlig nivå.

`fysik.js` har ett versionsnummer (`VERSION`). Höj det när reglerna ändras, så ber servern sidor som inte hunnit laddas om att ladda om i stället för att räkna fel.

## Vad som sparas

Förnamn, resultat och datum, i sex listor (idag och alla tider i tre lägen). Varje lista behåller de 200 bästa namnen, dagslistor raderas efter tre dagar och namn på Alla tider raderas tolv månader efter sitt senaste rekord. Städningen körs högst en gång per dygn, när någon sparar ett resultat. Inga IP-adresser och inga rörelsespår sparas. Antalet färdiga rekordrundor per helt varv och dag sparas i tre dagar. Misstänkta rundor sparas med förnamn, resultat och datum i högst 30 dagar för granskning. I spelarens webbläsare sparas bästa resultat i varje läge, senaste namnet, spöket, samlingen, antal dagar och varv, lugnt läge, ljud, vibration och spöke på eller av, en nyckel som låter spelaren ta bort sitt eget namn och en kopia av sidan för att den ska fungera utan nät. Knappen *Radera mina uppgifter* tömmer allt det utom kopian av sidan (som inte innehåller något om spelaren) och tar bort spelarens egna namn ur topplistan. Se `GDPR.md` för resten. Sidan anger Joakim Andersson som ansvarig och joakim@b9.se som kontaktadress.
