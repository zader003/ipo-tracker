# yr.nu: current status, history and naming context (as of 6 December 2026)

Note on access: this research ran in a cloud environment where the network proxy allowed only a small set of hosts. yr.nu, web.archive.org/archive.org, Wikipedia, dns.google/cloudflare-dns, RDAP servers, svenska.se, ordbokene.no, ordnet.dk, nrk.no, met.no, yr.no and most news sites could NOT be fetched directly. internetstiftelsen.se could be fetched. Everything else comes from web-search result summaries, so dates and figures from those are marked as approximate where the search tool only gave relative dates ("about N days old").

## 1. What does yr.nu currently show or resolve to? (registration facts)

### Takeaway
The live state of yr.nu (website, parking page, redirect, DNS records) and its WHOIS data (dates, registrar, name servers) could not be checked from this environment. No evidence of a live website at yr.nu turned up in search results. The owner should check the domain directly in a normal browser and in Internetstiftelsen's web WHOIS.

### Cited Findings
- A direct HTTPS request to yr.nu was refused by this environment's egress proxy ("HTTP 403 ... no rule or network setting allows this host"). A plain HTTP request failed with "Could not resolve host: yr.nu" because DNS is not available outside the proxy here. — Own check from the research environment, 2026-12-06 (no URL)
- The WebFetch tool returned "getaddrinfo ENOTFOUND yr.nu". The tool itself says this means either that the host is outside the session's allowed network or that it does not exist, so the two cannot be told apart. The same error occurred for archive.org, en.wikipedia.org and www.webb.se, so it is not evidence that yr.nu lacks DNS. — Own check, 2026-12-06
- DNS-over-HTTPS (dns.google, cloudflare-dns.com) and RDAP (rdap.nic.nu, rdap.org) were also blocked by the proxy. — Own check, 2026-12-06
- Internetstiftelsen's public web WHOIS ("Sök domän") is the official lookup tool for .nu. The page says it is used to "söka efter lediga domännamn, se innehavare av domännamn och hitta återförsäljare". Its detailed registration view sits behind a CAPTCHA (Friendly Captcha) in the page's script. An attempt to query the underlying API from a script was denied by this session's permission system and was not pursued, so registration date, expiry date, registrar, name servers and status for yr.nu were NOT obtained. — [Internetstiftelsen – Sök domän](https://internetstiftelsen.se/sok-doman/)
- The web WHOIS shows (per its interface text) fields such as Registrar, "Transferred" (the date the domain last changed registrar), "Release date" for domains in quarantine, and "Registry lock". — [Internetstiftelsen – Sök domän](https://internetstiftelsen.se/sok-doman/)
- The IANA delegation record for .nu lists the Swedish foundation as registry contact, with WHOIS server whois.iis.nu (per search summary). — [IANA Delegation Record for .NU](https://www.iana.org/domains/root/db/.nu.html)
- A general web search for "yr.nu" found no website at yr.nu. Results were dominated by yr.no, the .nu Wikipedia article, an unrelated music release and a Facebook page titled "YR nu". — [Search result: Facebook "YR nu"](https://www.facebook.com/yr.nu.2024/); [Wikipedia: Yr.no](https://en.wikipedia.org/wiki/Yr.no)

### Inferences
- Because the owner holds yr.nu, the domain is registered. Whether it currently has name servers or web content set up is unknown from here.
- The absence of any indexed yr.nu page in search results suggests no significant indexed website at present. Search coverage is incomplete, though, so this is weak evidence.

### Gaps
- Registration date, expiry date, registrar, name servers, DNSSEC status and registry lock for yr.nu: not obtained, because the WHOIS detail view needs a CAPTCHA and RDAP/DNS endpoints were blocked. The owner can see all of these in the registrar account or at internetstiftelsen.se/sok-doman.
- What yr.nu shows in a browser right now: not verified, since the host was blocked. yr.nu would need to be allowed in the session's network settings to check from here.

## 2. Historical use of yr.nu (Wayback Machine)

### Takeaway
The Wayback Machine could not be reached from this environment: web.archive.org and archive.org were both blocked. No archived history of yr.nu could be verified, and no secondary source describing earlier content at yr.nu was found.

### Cited Findings
- Requests to the Wayback CDX API (web.archive.org/cdx/search/cdx?url=yr.nu) and the availability API (archive.org/wayback/available?url=yr.nu) were refused by the proxy (HTTP 403 / ENOTFOUND). — Own check, 2026-12-06
- Two web searches ("yr.nu" and "www.yr.nu" OR "yr.nu") found no page describing a past website at yr.nu. The only hits were the Yr weather service (yr.no), a low-quality Swedish "Yr väder" blog page that points to yr.no, and unrelated items. — [vildaliv.se – "Yr Väder"](https://vildaliv.se/yr-vader-din-kalla-for-norskt-vader/); [Wikipedia: Yr](https://en.wikipedia.org/wiki/Yr)

### Inferences
- No evidence was found that yr.nu has ever hosted a prominent or widely cited site. If it had, mentions would likely appear in search results or on Wikipedia. This is an absence-of-evidence inference.

### Gaps
- Wayback snapshot list (first/last capture, number of captures, what each era looked like): not obtained. Open https://web.archive.org/web/*/yr.nu in a normal browser to fill this gap.
- Earlier registrants and earlier uses of the domain before the current holding: unknown.

## 3. Backlinks, search visibility and traffic signals

### Takeaway
Search visibility for the exact string "yr.nu" is close to nil, and no backlinks to yr.nu were found. The string "yr nu" does have a few unrelated uses: a Facebook page "YR nu", an English text-speak EP title "Yr Nu Favourite" ("your new favourite") and a rice wine listing. The main traffic-relevant fact is that yr.nu differs by one letter from yr.no, a very large weather site with a substantial Swedish audience.

### Cited Findings
- A Facebook page titled "YR nu" exists at facebook.com/yr.nu.2024. The search results showed nothing about its content, and a second search for "YR nu" on Facebook returned nothing relevant. — [Facebook – YR nu](https://www.facebook.com/yr.nu.2024/)
- "Yr Nu Favourite EP" is a release by Joey Fourr and Eerie Glue listed on Discogs. The search summary describes it as a 2014 cassette. — [Discogs – Joey Fourr, eerie glue – Yr Nu Favourite EP](https://www.discogs.com/release/15500180-Joey-Fourr-eerie-glue-Yr-Nu-Favourite-EP)
- "8 yr Nu Er Hong" is a Shaoxing rice-wine product ("8-year Nu Er Hong"). This is an unrelated string match. — [Yue Hwa – 8 yr Nu Er Hong Wine](https://www.yuehwa.com.sg/en-us/8-yr-nu-er-hong-wine-clay-060265981)
- Swedish SEO and affiliate pages target the query "yr väder" and tell readers to go to yr.no. This shows Swedish search demand for "yr" as a weather term. — [vildaliv.se – Yr Väder](https://vildaliv.se/yr-vader-din-kalla-for-norskt-vader/)
- Search engines answering "yr.nu" queries point users to yr.no ("If you meant the weather service, the address is yr.no, not yr.nu"). — Search-engine summary for "yr.nu", 2026-12-06; [Wikipedia: Yr.no](https://en.wikipedia.org/wiki/Yr.no)

### Inferences
- Any type-in traffic to yr.nu is most likely mistyped or misremembered visits meant for yr.no, especially from Sweden, where Yr is widely used (see section 5). This is plausible but unmeasured.
- Using that traffic for weather or weather-adjacent content, or for advertising that trades on Yr, would carry legal and trademark risk. .nu registration terms forbid names that infringe others' rights, e.g. trademarks, and .nu has a dispute-resolution procedure (see section 6). Whether "Yr" is a registered trademark in Sweden or the EU was not checked.

### Gaps
- No backlink data (Ahrefs, Majestic, Moz) or traffic data (Similarweb, registrar parking stats) could be obtained. All such tools were unreachable. The owner's registrar or parking provider may have visit logs.
- No measurement of yr.nu's actual type-in traffic.

## 4. Meaning of "yr" in relevant languages and how "yr.nu" reads

### Takeaway
"Yr" is a real, common word in Swedish (adjective "dizzy/giddy; wild, giddy with excitement"; also the present tense of the verb "yra", as in "snön yr" = "the snow is whirling") and in Norwegian (noun "drizzle, fine rain"; adjective "lively/merry"). In English it is an abbreviation of "year" and "your". In Welsh, "yr" is the definite article "the", and it is also the name of a rune ᛦ meaning "yew". In Swedish and Danish, "nu" means "now"; in Dutch it also means "now". So yr.nu reads naturally to Swedes as "dizzy now" / "(snow) whirls now", and to English text-speak readers as "your new" or "your now".

### Cited Findings
- Swedish adjective "yr": sense 1 dizzy/befuddled ("schwindelig, benommen"), with "yr i huvudet" given as an expression. Sense 2 exuberant/wild ("ausgelassen, lebhaft, unbändig", e.g. about children). Expressions: "springa omkring som yra höns", "yr i bollen", "yr i mössan". — [de.wiktionary: yr](https://de.wiktionary.org/wiki/yr)
- Swedish verb "yra" (present tense "yr"): "(of snow) whirl", e.g. "snön yr". Also "to rave/talk incoherently" ("Vad yrar han om?"). — [en.wiktionary: yra](https://en.wiktionary.com/wiki/yra); [Langenscheidt: yra](https://en.langenscheidt.com/swedish-german/yra)
- Swedish noun "yrsel" = dizziness. 1177 (the Swedish health service) describes being "yr" as feeling unsteady and "snurrig". — [1177 – Yrsel, svimning och kramper](https://www.1177.se/yrsel)
- Norwegian noun "yr": fine rain (e.g. from fog), drizzle, synonym "duskregn". Compounds include "regnyr" and "snøyr" (fine snowfall). — [Nynorskordboka (ordbokene.no) 91708](https://pwa.ordbokene.no/eng/nn/91708); [Bokmålsordboka (ordbokene.no)](https://ordbokene.no/eng/bm/130557)
- Det Norske Akademis Ordbok lists the Bokmål noun "yr" (masculine, "yren") as literary/rare, with related words "yrhet", "yrsel", "ørske". — [NAOB: yr 2](https://naob.no/ordbok/yr_2)
- Norwegian adjective "yr" is a separate word, glossed as cheerful/jolly/merry. — [Wikiwand dictionary: yr](https://www.wikiwand.com/en/dictionary/yr)
- English: "yr" is an abbreviation of "year" and of "your" (informal). — [Wiktionary: yr](https://www.wiktionary.com/wiki/yr)
- Welsh: "yr" is the definite article "the", the form of "y" used before vowels and h. It appears in place names such as "Hendy, Yr". — [Wiktionary: yr](https://www.wiktionary.com/wiki/yr); [Welsh Language Commissioner – Hendy, Yr](https://www.welshlanguagecommissioner.wales/standard-welsh-place-names/hendy-yr)
- Runes: the Younger Futhark rune ᛦ is named "yr", meaning "yew" according to the Icelandic and Norwegian rune poems. Per the search summary, it came to be used for the sound /y/. — [Wikipedia: Younger Futhark](https://EN.wikipedia.com/wiki/Younger_Futhark); [Wiktionary: ᛦ](https://www.wiktionary.com/wiki/%E1%9B%A6)
- Other uses listed in disambiguation sources: a Faroese/Icelandic given name (Ýr) and the album "Yr" by Steve Tibbetts. — [Wikipedia: Yr (disambiguation)](https://en.wikipedia.org/wiki/Yr)
- "Nu" means "now" in Swedish, Danish and Dutch (also used in Norwegian and in Belgium's Dutch-speaking areas), and this is why .nu is popular in those markets. — [Wikipedia: .nu](https://en.wikipedia.org/wiki/.nu)
- English text-speak reads "yr nu" as "your new", as in the EP title "Yr Nu Favourite" (= "your new favourite"). — [Discogs – Yr Nu Favourite EP](https://www.discogs.com/release/15500180-Joey-Fourr-eerie-glue-Yr-Nu-Favourite-EP)

### Inferences
- Swedish readings: "yr nu" = "dizzy now" / "giddy now"; "(det) yr nu" = "it's whirling/blowing snow now". These fit brandable phrasings around excitement, fun, party or "spinning" ("bli yr nu!", "yr i mössan"), snow and winter conditions, or (with care) dizziness and health.
- Norwegian/weather reading: "yr nu" ≈ "drizzle now". This reinforces the association with the Yr weather service and with weather, so it is attractive for a weather or "nowcast" concept but also brings the trademark and confusion risk noted in section 3.
- Danish and Dutch readers would understand "nu" as "now". "Yr" is not a common word in standard Danish or Dutch (Danish not confirmed, see Gaps), so they would likely read it as an abbreviation ("your now" / "year now") or as the Yr weather brand.
- English: "yr.nu" can be read as "your new …" or "your now". This suits a short-link or personal-brand use ("yr.nu/…") but is informal.
- Very short (2 letters + 2-letter TLD = 5 characters including the dot), easy to say in Swedish ("yr nu"). The main weakness is its one-letter closeness to yr.no.

### Gaps
- Authoritative SAOL/Svensk ordbok (svenska.se) wording for "yr" and "yra" could not be retrieved (blocked). The meanings above rely on Wiktionary and Langenscheidt.
- Danish: no dictionary entry for "yr" was found (ordnet.dk blocked, search found nothing). Whether "yr" exists in modern Danish (e.g., as a rare adjective or as drizzle) is unconfirmed.
- Dutch: no source checked for any Dutch meaning of "yr". It is assumed to have none.

## 5. Well-known brands and services named "Yr"

### Takeaway
"Yr" is dominated by the Norwegian weather service Yr (yr.no, app "Yr"), run jointly by NRK and the Norwegian Meteorological Institute (MET Norway). It has roughly 8–11 million weekly users, and historically about a quarter of its users have been in Sweden. No other significant "YR" brand in Sweden, Norway, Denmark or the Netherlands was found.

### Cited Findings
- Yr is "a weather service jointly produced by NRK and the Norwegian Meteorological Institute". It offers hourly and long-term forecasts and precipitation maps for millions of places worldwide. — [yr.no (English)](https://www.yr.no/en); [Wikipedia: Yr.no](https://en.wikipedia.org/wiki/Yr.no)
- Yr's help page says "up to 11 million" people use it every week (undated). — [Yr help – Om Yr](https://hjelp.yr.no/hc/en-us/articles/206550539-Om-Yr)
- Novanet, a supplier to Yr, says Yr has over 8 million unique weekly users (page dated approx. mid-2025 by the search tool). — [Novanet – Yr reference](https://novanet.no/referanser/yr/)
- NRK, "Rekordår for Yr": an average of 10.5 million weekly users, and a peak of 13.5 million visitors in one week in July (article approx. 2024 per search tool; exact date not retrieved). — [NRK – Rekordår for Yr](https://www.nrk.no/norge/rekordar-for-yr-1.16995457)
- Older figures: about 1.5 million Swedes used Yr every week (Yr project lead, approx. 2014). — [Teknisk Ukeblad – Yr.no brukes av lokalbefolkning over hele verden](https://www.tu.no/artikler/yr-no-brukes-av-lokalbefolkning-over-hele-verden/223117); [E24 (same story)](https://e24.no/teknologi/i/4qO1og/yr-no-brukes-av-lokalbefolkning-over-hele-verden)
- Older figures: of roughly 4 million weekly users, half were from Norway, 25% from Sweden and 25% from the rest of the world (yr.no's 5-year anniversary article, approx. 2012). — [yr.no – Hipp hurra, yr.no fyller 5 år i dag!](https://www.yr.no/artikkel/yr.no-fyller-5-ar-1.8326222)
- NRK reported Yr as "the world's fifth largest weather site" (date not retrieved, approx. mid-2010s). — [NRK – Yr er verdens femte største værside](https://www.nrk.no/kultur/yr-er-verdens-femte-storste-vaerside-1.11815974)
- SVT, citing a Respons Analyse survey (approx. 2016): a quarter of Swedes go first to Yr.no for the weather, versus 41% for SMHI. Yr attributed this to many Swedes adopting Yr early, when SMHI's equivalent service was paid. — [SVT – Svenskar litar mer på norska meteorologer](https://www.svt.se/nyheter/utrikes/svenskar-litar-mer-pa-norska-meteorologer)
- GP (approx. 2012): SMHI appeared most popular among Swedes, "but Norwegian YR is not far behind". The sites measured visitors differently. — [GP – Mest ytan som skiljer sajterna åt](https://gp.se/nyheter/sverige/mest-ytan-som-skiljer-sajterna-%C3%A5t-1.625075)
- Swedish weather apps such as Klart and MultiWeather present Yr's forecast next to SMHI's. This shows Yr is an established reference brand in Sweden. — [App Store – Klart Väder](https://apps.apple.com/us/app/-/id352024322); [App Store – MultiWeather](https://apps.apple.com/ae/app/multiweather/id1524201020)
- The Yr app (App Store id 490989206) is listed as "Yr" and describes itself as "one of the most popular weather services in the world" with millions of daily users. The Yr app has won awards per MET Norway. — [App Store – Yr](https://apps.apple.com/gb/app/yr-no/id490989206); [MET Norway – Yr-appen er prisvinner](https://www.met.no/nyhetsarkiv/yr-appen-er-prisvinner)
- A search for "YR" fashion or other brands in Sweden, Norway, Denmark and the Netherlands found no brand named "YR". The nearest was the Swedish running-wear label YMR Track Club, which is not a match. — [YMR Track Club](https://ymrtrackclub.com/en-eu)

### Inferences
- For a Swedish audience, "Yr" is strongly associated with weather and with the Norwegian service. This boosts recognisability of "yr.nu" but means a weather-related use would invite confusion with an NRK/MET brand.
- With no other dominant "YR" brand in the Nordics or Benelux, non-weather uses (e.g., a "dizzy/giddy/fun" brand, an English "your new" short link) face less direct name competition.

### Gaps
- No current (2025–2026), independent figure for Yr's Swedish user numbers. The Swedish figures above date from about 2012–2016.
- Trademark registrations for "YR"/"Yr" (EUIPO, PRV, Norwegian Patentstyret) were not checked.
- Smaller Swedish/Danish/Dutch companies named "Yr"/"YR" (e.g., in Bolagsverket or KVK registers) were not checked.

## 6. Facts about the .nu top-level domain

### Takeaway
.nu is Niue's country-code TLD. The right to manage it belongs to IUSN (Internet Users Society Niue), and since 2013 Internetstiftelsen (the Swedish Internet Foundation) has handled its administration and technical operation. Niue's damages lawsuit against Internetstiftelsen, started in November 2018, was rejected by the district court (March 2024) and the Svea Court of Appeal (5 June 2025). .nu is in steady decline: 203,073 active domains at end-November 2026, down from a peak of 551,065 at year-end 2017. New .se/.nu registration terms apply from 15 January 2026. Retail prices in Sweden are roughly 130–200+ SEK per year excluding VAT.

### Cited Findings
**Governance and the Niue dispute**
- Internetstiftelsen became administrator of .nu in 2013. The right to manage .nu belongs to IUSN, not to Internetstiftelsen, Pär Brumark or Niue. "Neither Pär Brumark nor Niue is a contracting party", and in practice nothing changed for Niue when Internetstiftelsen took over administration and technical operation. — [Internetstiftelsen – press release on the Court of Appeal ruling, 5 June 2025](https://internetstiftelsen.se/om-oss/press/pressmeddelanden/internetstiftelsen-valkomnar-hovrattens-dom-i-nu-malet/)
- Administration and technical operation were transferred to Internetstiftelsen in September 2013 (per Wikipedia summary). — [Wikipedia: .nu](https://en.wikipedia.org/wiki/.nu)
- The lawsuit was started in November 2018 by Niue's government in Stockholm (Södertörn) district court. Breakit reported the claim at about 200 million SEK. — [Breakit – Ön Niue stämmer Internetstiftelsen i Sverige](https://www.breakit.se/artikel/17135/on-niue-stammer-internetstiftelsen-i-sverige); [Hawaii Public Radio, 11 Dec 2018](https://www.hawaiipublicradio.org/pacific-news-minute/2018-12-11/pacific-news-minute-niue-sues-swedish-company-that-markets-its-domain-name-nu)
- Södertörns tingsrätt rejected the claims in March 2024 (court press release 13 March 2024). Brumark, who had taken over the government's claim, had sought 210 million SEK and was ordered to pay Internetstiftelsen's legal costs of about 2.6 million SEK. The court found a foundation cannot be liable under the relevant provision of the Foundations Act, and that Internetstiftelsen had followed the rules. — [Realtid – Tingsrätten avslår krav mot Internetstiftelsen](https://www.realtid.se/it-tech/tingsrattens-avslar-krav-mot-internetstiftelsen/); [Feber – Internetstiftelsen vann tvist om .nu-domänen](https://feber.se/samhalle/internetstiftelsen-vann-tvist-om-nu-domanen/465640/); [Internetstiftelsen press release (hovrätt) referring to 13 March 2024](https://internetstiftelsen.se/om-oss/press/pressmeddelanden/internetstiftelsen-valkomnar-hovrattens-dom-i-nu-malet/)
- Abion (March 2024) put the hearing costs to be covered by Niue's side at roughly USD 250,000, which is consistent with about 2.6 MSEK. — [Abion – The .nu Domain Debate](https://abion.com/the-nu-domain-debate-insights-from-the-recent-court-decision/)
- On 5 June 2025, Svea hovrätt rejected the damages claims by Pär Brumark and Niue's government, finding that Internetstiftelsen had followed the applicable rules. — [Internetstiftelsen – press release, 5 June 2025](https://internetstiftelsen.se/om-oss/press/pressmeddelanden/internetstiftelsen-valkomnar-hovrattens-dom-i-nu-malet/)
- An earlier report says one ruling confirmed Niue's government had standing to sue, despite a lower-court ruling for IIS (date unclear). — [Domain Incite – tag Niue](https://domainincite.com/tag/niue)
- A domain-industry report cited about 250,000 .nu registrations generating about USD 5 million a year (date unclear, likely around 2018–2019). — [Domain Incite – tag .nu](https://domainincite.com/tag/nu)

**Size and trend (official Internetstiftelsen statistics)**
- Active .nu domains at year-end: 2010: 202,169; 2013: 248,005; 2015: 303,067; 2016: 347,092; 2017: 551,065 (peak); 2018: 398,574; 2019: 265,159; 2020: 264,473; 2021: 254,081; 2022: 244,100; 2023: 230,771; 2024: 217,845; 2025: 208,222. — [Internetstiftelsen – activedomainsyearend.csv (.nu)](https://internetstiftelsen.se/registrar-stats/nu/activedomainsyearend.csv)
- Monthly active .nu domains in 2026: Jan 207,156; Mar 206,440; Jun 204,391; Sep 203,574; Oct 203,576; Nov 203,073. — [Internetstiftelsen – activedomainsmonthend.csv (.nu)](https://internetstiftelsen.se/registrar-stats/nu/activedomainsmonthend.csv)
- For comparison, .se had 1,446,349 active domains at year-end 2025 (1,493,998 at end of 2021). — [Internetstiftelsen – activedomainsyearend.csv (.se)](https://internetstiftelsen.se/registrar-stats/se/activedomainsyearend.csv)
- Internetstiftelsen publishes daily statistics on .nu growth, new registrations, deregistrations and registrar transfers. — [Internetstiftelsen – Tillväxt .nu](https://internetstiftelsen.se/domaner/domannamnsbranschen/domanstatistik/tillvaxt-nu/)

**Usage by country**
- .nu is especially popular in Sweden, Norway, Denmark, the Netherlands and Belgium, where "nu" means "now". Examples: tv.nu (Swedish TV listings) and waarbenjij.nu (Netherlands). — [Wikipedia: .nu](https://en.wikipedia.org/wiki/.nu)
- Registrars market .nu as a call-to-action ("now"), e.g. boka.nu as a Swedish example. This is commercial content. — [365i – .nu domains](https://www.365i.co.uk/domains/nu/)

**Rules and policy**
- New registration terms for .se and .nu apply from 15 January 2026. Registration goes through Internetstiftelsen's accredited registrars. Anyone may register a free name not on the block list. There is no pre-examination, but the name must not break the law or infringe others' rights, e.g. a trademark. The holder must give a working e-mail address and full contact details. — [Internetstiftelsen – Villkor och regler för .se- och .nu-domäner](https://internetstiftelsen.se/domaner/registrera-ett-domannamn/villkor-och-regler-for-se-och-nu-domaner/)
- A .se or .nu domain may have 1 to 63 characters. .nu allows a–z, 0–9, hyphen, and letters needed for Swedish, the Nordic languages and other Western European languages (å, ä, ö, ü, é etc., IDN). — [Internetstiftelsen – Villkor och regler](https://internetstiftelsen.se/domaner/registrera-ett-domannamn/villkor-och-regler-for-se-och-nu-domaner/)
- Names made of two letters followed by two hyphens are blocked because that pattern is reserved for IDN. — [Internetstiftelsen – Villkor och regler](https://internetstiftelsen.se/domaner/registrera-ett-domannamn/villkor-och-regler-for-se-och-nu-domaner/)
- Earlier terms revisions took effect 3 June 2024 (".nu registreringsvillkor 2024-06-03", after a 2024 consultation) and 1 November 2021. — [Internetstiftelsen – .nu registreringsvillkor 2024-06-03 (PDF)](https://internetstiftelsen.se/app/uploads/2024/05/nu-registreringsvillkor-2024-06-03.pdf); [Internetstiftelsen – information om remiss 2024 (PDF)](https://internetstiftelsen.se/app/uploads/2024/03/information-om-remiss-2024.pdf); [.nu terms and conditions 2021-11-01 (PDF)](https://internetstiftelsen.se/app/uploads/2021/10/nu-terms-and-conditions-2021-11-01.pdf)
- .nu has its own dispute-resolution procedure. WIPO also has a .nu page in its ccTLD domain-dispute database (the scope of WIPO's role was not verified). — [Internetstiftelsen – Tvistlösning för .nu-domäner](https://internetstiftelsen.se/domaner/tvistlosning/tvistlosning-for-nu-domaner/); [WIPO – .nu](https://www.wipo.int/amc/en/domains/cctld/nu/)
- Internetstiftelsen publishes a nightly list of .nu names that may become available in the coming months (expiry/quarantine releases). — [Internetstiftelsen – .se- och .nu-domäner som snart kan bli lediga](https://internetstiftelsen.se/domaner/registrera-ett-domannamn/se-och-nu-domaner-som-snart-kan-bli-lediga/)
- Technical note: in 2018 Internetstiftelsen moved .nu's name-server hostnames into the .nu zone (a.ns.nu–d.ns.nu) so .nu would not depend on .se. — [Internetstiftelsen DNS-Labs – The renaming of .nu (8 March 2018)](https://internetstiftelsen.se/dns-labs/tech/the-renaming-of-nu/)

**Prices (registrar retail, Internetstiftelsen's wholesale price list is not public on its site)**
- From 1 January 2021, .se/.nu cost 130 SEK/year at Oderland, after Internetstiftelsen raised its price by 10 SEK/year. — [Oderland – New prices for .se/.nu domains](https://www.oderland.com/new-prices-for-se-nu-domains/)
- From 1 February 2023, Oderland charged 189 SEK/year for .se and 199 SEK/year for .nu (excl. VAT), citing Internetstiftelsen's change of pricing model. — [Oderland – New prices for .se and .nu domains from February 1](https://www.oderland.com/new-prices-for-se-and-nu-domains-from-february-1/)
- Webb.se reported that Internetstiftelsen raised .se and .nu prices from 1 January 2025: the annual domain price by 15 SEK and the registration fee by 10 SEK (per search summary; not verified against Internetstiftelsen's own announcement). A second search could not confirm this. — [Webb.se – Prisjustering för .SE och .NU](https://www.webb.se/domannamn/prisjustering-for-se-och-nu/)
- Third-party 2026 pages claim a uniform registry base fee of 92 SEK/year (unverified, not from Internetstiftelsen). — [Sörmlands webbyrå – Vad kostar en domän 2026?](https://www.sormlandswebbyra.se/blogg/vad-kostar-en-doman-egentligen/)
- International retail examples: Gandi lists .nu at USD 41.27/year registration and USD 87.98/year renewal. 365i lists .nu from GBP 29.49/year. — [Gandi – .nu](https://www.gandi.net/en-US/domain/tld/nu); [365i – .nu](https://www.365i.co.uk/domains/nu/)

### Inferences
- With the Court of Appeal ruling in June 2025 and no sign of a Supreme Court case, the Niue legal threat to .nu's operation appears resolved for now. This is not confirmed (see Gaps).
- The decline from 551k (2017) to about 203k (Nov 2026) means .nu is a shrinking niche TLD. Short, meaningful .nu names still carry Scandinavian/Dutch "now" appeal, but the aftermarket audience is smaller than for .se or .com. The 2017 spike followed by a sharp drop suggests a temporary bulk or promotional registration wave. The cause was not researched.
- Renewal costs for a single .nu are modest, roughly 150–250 SEK/year at Swedish registrars, so holding costs are low.

### Gaps
- Whether Niue/Brumark sought leave to appeal to the Supreme Court (Högsta domstolen) after 5 June 2025, and the outcome: not found.
- Internetstiftelsen's current (2026) wholesale .nu fee: not public on its site. Conflicting third-party figures (2025 +15 SEK; "92 SEK base fee").
- Breakdown of .nu holders by country (Sweden vs Netherlands/Denmark/Belgium) for 2025–2026: not found.

## 7. Other two-letter .nu domains and how they are used

### Takeaway
Only one two-letter .nu domain, tv.nu (a Swedish TV-listings site), could be confirmed from sources. No list or sales data for two-letter .nu names was found. Two-letter .nu names are technically allowed, since names can be 1–63 characters.

### Cited Findings
- tv.nu is a Swedish site showing what is on TV now. Wikipedia cites it as an example of the "now" wordplay. — [Wikipedia: .nu](https://en.wikipedia.org/wiki/.nu)
- .nu names can be as short as one character, so two-letter names like yr.nu are ordinary registrations, not a premium class. — [Internetstiftelsen – Villkor och regler](https://internetstiftelsen.se/domaner/registrera-ett-domannamn/villkor-och-regler-for-se-och-nu-domaner/)
- A Swedish list of past .nu sales showed prices mostly in the hundreds of SEK, with some around 5,000 SEK (e.g. kreta.nu at 5,000 SEK in 2018). No two-letter names appeared on the list. (The search summary did not clearly name the page. Hurfungerar.se is the most likely match but was not opened.) — [Hurfungerar.se – Investera i domäner](https://hurfungerar.se/samhalle/investera/domaner)

### Inferences
- tv.nu shows the strongest model for a two-letter .nu: a word or abbreviation plus "nu" = "now" that forms a natural phrase ("tv nu" = "TV now"). "yr nu" fits the same pattern in Swedish ("dizzy now", "snow whirling now") and Norwegian ("drizzle now").

### Gaps
- No verified list of other active two-letter .nu domains or their use. A registry-level lookup (blocked here) or manual checks in a browser would be needed.
- No public sale prices found for any two-letter .nu domain.
