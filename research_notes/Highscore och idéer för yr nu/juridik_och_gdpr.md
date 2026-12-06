# Legal requirements (Sweden + EU) for a hobby site with a public first-name-only highscore list — status December 2026

Scope note for the report writer: background research, not legal advice. **Main scenario (per owner's update): players type only a first name (förnamn); the list shows first name + score + timestamp.** The owner believes GDPR therefore does not apply; question 1–3 test that belief directly. Questions 4–7 are kept shorter and weighted to this design.

Source caveat: page fetches were blocked in this session for imy.se, riksdagen.se, data.riksdagen.se, lagen.nu, cloudflare.com, ec.europa.eu and ico.org.uk (network allowlist). Content from those hosts comes from search-result extracts. EU legal texts and CJEU judgments are cited by their canonical EUR-Lex links and marked "(canonical link, not fetched)": they are established law, but wording should be spot-checked before publication. Nothing here concerns the owner personally.

## 1. Main question: is a bare first name + score + timestamp on a public list personal data, and when does it become personal data?

### Takeaway
Not automatically, but often yes — and the owner should not rely on "first names are anonymous". Identifiability is judged in context and by the means reasonably likely to be used "by the controller or by another person" (recital 26). On a list shared mainly among friends, classmates or a school (the likely way a teen game spreads), "Ella – 87 km/h – 14:03" frequently identifies Ella to the people who see it; a common first name on a large anonymous list usually does not. The design becomes clearly personal data, at least for the operator, as soon as (a) IP addresses are logged/linked, (b) a third-party bot check such as Turnstile collects IP/device signals on the page, or (c) a player types a full name, a rare name, or a name+class tag anyway. Practically, GDPR will apply to some part of the operation; the realistic goal is "minimal-effort compliance", not "outside GDPR".

### Cited Findings
- Definition (art. 4(1)): personal data is "any information relating to an identified or identifiable natural person"; identifiable "directly or indirectly, in particular by reference to an identifier such as a name, an identification number, location data, an online identifier". Recital 26: account must be taken of "all the means reasonably likely to be used, such as singling out, either by the controller or by another person to identify the natural person directly or indirectly", considering cost, time and available technology; anonymous information is outside GDPR. Recital 30: IP addresses and cookie identifiers can be used to identify people. — [GDPR, EUR-Lex (canonical link, not fetched)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- Article 29 Working Party Opinion 4/2007 (WP136, 20 June 2007) on the concept of personal data: four elements (any information / relating to / identified or identifiable / natural person); information "relates to" a person by content, purpose or result; a person is identifiable if they can be "distinguished" from others in a group; identifiability is assessed with all means likely reasonably to be used by the controller or any other person and is "dynamic". Still treated as authoritative although not formally endorsed by the EDPB in 2018. — [Korff DPO handbook extract (EDPB consultation)](https://www.edpb.europa.eu/sites/default/files/webform/public_consultation_reply/korff-dpo-handbook-extract-from-draft-re-personal-data-pseudonymous-data-250127.pdf); [WP136, Swedish version (canonical link, not fetched)](https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2007/wp136_sv.pdf)
- WP136 illustrates context with names: a very common family name will not single someone out from a country's whole population but is likely to identify a pupil in a classroom. — [WP136, Swedish version (canonical link, not fetched; wording recalled, verify on p. 13 of the opinion)](https://ec.europa.eu/justice/article-29/documentation/opinion-recommendation/files/2007/wp136_sv.pdf)
- The UK ICO (same GDPR definition, retained in UK law) says whether any potential identifier, including a name, identifies someone "depends on the context"; an individual is identifiable if you can distinguish them from other members of a group; where uncertain, treat the information as personal data as good practice. — [ICO: Can we identify an individual directly?](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/personal-information-what-is-it/what-is-personal-data/can-we-identify-an-individual-directly-from-the-information-we-have); [ICO: What are identifiers and related factors?](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/personal-information-what-is-it/what-is-personal-data/what-are-identifiers-and-related-factors/) (search extracts)
- Academic analysis of "singling out": both how common the name is and the size of the group matter; identification does not require a name. — [Towards Formalizing the GDPR's Notion of Singling Out (arXiv)](https://arxiv.org/pdf/1904.06009)
- Breyer (C-582/14, 19 Oct 2016): a dynamic IP address stored by a website operator is personal data for that operator where it has legal means (via authorities/ISP, e.g. after an attack) to have the user identified; it is not required that all identifying information be in the hands of one entity. — [CJEU C-582/14 (canonical link, not fetched)](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62014CJ0582)
- OC v Commission (C-479/22 P, 7 Mar 2024): information in a public press release was personal data because the person could be identified by combining it with other available information; identifiability can arise through what readers can find or know. — [CJEU C-479/22 P (canonical link, not fetched)](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62022CJ0479)
- EDPS v SRB (C-413/23 P, 4 Sept 2025): "relative" approach — pseudonymised data can be personal data for whoever can re-identify but not necessarily for a recipient without realistic means; if passed on to someone who can re-identify, it is personal data again; the original controller's information duties remain. — [A&O Shearman](https://www.aoshearman.com/en/insights/ao-shearman-on-data/cjeu-clarifies-concept-of-personal-data-for-a-transfer-of-pseudonymised-data-to-third-parties); [Osborne Clarke](https://www.osborneclarke.com/insights/cjeu-clarifies-concepts-personal-and-pseudonymised-data-implications-data-sharing); [Curia press page](https://curia.europa.eu/jcms/jcms/p1_5127926/sv)
- Fashion ID (C-40/17, 29 July 2019): a website operator that embeds third-party code which collects and transmits visitors' personal data (there: Facebook "Like" button) is a joint controller with the third party for the collection and transmission. — [CJEU C-40/17 (canonical link, not fetched)](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62017CJ0040)
- Cloudflare says it acts as controller for the Turnstile "Signals" it uses to improve bot detection, relying on legitimate interests (addendum updated 18 June 2025, search extract). — [Cloudflare Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/)
- Pending reform: the Commission's Digital Omnibus (Nov 2025) proposed codifying a relative/entity-specific personal-data definition, but as of Oct–Nov 2026 Parliament had no position and trilogues had not started; nothing in force in Dec 2026 (compliance-blog sources only). — [cookiecrumbs.eu status Oct 2026](https://cookiecrumbs.eu/blog/digital-omnibus-cookies.html); [Publicea](https://publicea.be/insights/digital-omnibus-gdpr-cookies-data-act)

### Inferences
- Scenario grid for the first-name design (inference from the sources above):
  | Situation | Personal data? |
  |---|---|
  | Common first name ("Anna", "Elias"), score, coarse date; list seen by a broad anonymous public; operator stores nothing else | Probably not, for that entry (no reasonable means to single out) |
  | Same, but the game spreads via a class/team/friend group (link in a group chat) | Often yes — peers can single out "Ella in 8B" from name + time + context (WP136 classroom logic; recital 26 "another person"; OC v Commission) |
  | Rare first name ("Hjalmar-Benedikt"), or name + class/initial ("Ella8B", "EllaS") | Yes, likely identifiable |
  | Full name typed despite instructions | Yes, directly identifying |
  | Name of a third person typed as a joke/insult | Yes, about the person named — plus bullying/defamation risk |
  | Any IP address logged (rate-limit logs, error logs) and linkable to an entry | Yes for the operator (Breyer), and it makes the linked entry personal data too |
  | Cloudflare Turnstile (or reCAPTCHA etc.) embedded | Yes: visitor IP/device signals are collected via the operator's page; operator likely joint controller for collection/transmission (Fashion ID); Cloudflare is controller for its own signal use |
  | Precise timestamp (to the second) | Increases identifiability for people who were present ("she played at lunch") — use date only or round |
- Hosting layer: every request to any web host exposes the visitor's IP; hosts typically log it. Whether the site owner or the host is controller for those logs depends on the provider's terms, but this means "zero personal data" is practically unattainable for a public site with a backend. The SRB relative approach helps the host/DB provider (who sees only rows) more than the owner.
- Bottom line for the owner's belief: "first names only" sharply reduces risk and effort but does not reliably take the site outside GDPR. The safe posture is: treat the list as personal data, apply the light measures in Q3, and the residual GDPR workload is small.

### Gaps
- No CJEU judgment, EDPB guideline or IMY decision found that addresses first names alone on a public list; analysis is by analogy (WP136, ICO, Breyer, OC v Commission).
- WP136 classroom wording could not be fetched for verbatim confirmation.
- No provider-specific check of what Vercel/Supabase/Upstash log by default (IP in request logs) and in what controller/processor role.

## 2. Does the household exemption cover a publicly accessible hobby website?

### Takeaway
No. Publishing on an open website to an indefinite audience is outside "purely personal or household activity" (Lindqvist, confirmed by later CJEU case law and IMY). Being non-commercial does not help; it only matters for other regimes (DSA, e-commerce law).

### Cited Findings
- GDPR art. 2(2)(c) excludes processing "by a natural person in the course of a purely personal or household activity"; recital 18: activity "with no connection to a professional or commercial activity". — [GDPR, EUR-Lex (canonical link, not fetched)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- Lindqvist (C-101/01, 6 Nov 2003): a private individual's web page naming fellow parishioners was processing of personal data; the exception covers only activities in the course of private or family life, which is "clearly not the case" for internet publication that makes data accessible to an indefinite number of people. — [CJEU C-101/01 (canonical link, not fetched)](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62001CJ0101)
- Ryneš (C-212/13, 11 Dec 2014): the exemption must be narrowly construed ("purely"). Buivids (C-345/17, 2019): a YouTube video with unrestricted access is outside it. Jehovan todistajat (C-25/17, 2018): not applicable where data are accessible to an unrestricted number of persons. — [C-212/13](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62013CJ0212); [C-345/17](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62017CJ0345); [C-25/17](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62017CJ0025) (canonical links, not fetched)
- IMY: GDPR does not apply to "verksamhet av rent privat natur", but sharing personal data with "ett stort antal personer" is not purely private; how many people you share with is decisive; if the exemption does not apply the publisher "blir personuppgiftsansvarig"; the exemption "ska tolkas snävt". — [IMY: När GDPR inte gäller](https://www.imy.se/privatperson/dataskydd/introduktion-till-gdpr/nar-gdpr-inte-galler/); [IMY FAQ sociala medier](https://www.imy.se/vanliga-fragor-och-svar/ar-jag-ansvarig-for-det-jag-publicerar-pa-sociala-medier/); [IMY: Kamerabevaka inom privatundantaget](https://www.imy.se/privatperson/kamerabevakning/regler-for-dig-som-kamerabevakar/kamerabevaka-inom-privatundantaget/) (search extracts)

### Inferences
- So whether GDPR applies turns entirely on Q1 (is there personal data?), not on the hobby/private status. A password-protected list for one family would be different, but that is not this site.
- The owner is the controller (personuppgiftsansvarig) for whatever personal data the site handles.

### Gaps
- No IMY text specifically on private persons' websites/blogs was retrievable; IMY guidance is framed around social media and cameras.

## 3. Smallest practical set of measures — staying (mostly) outside GDPR, or compliant with minimal effort

### Takeaway
Design to minimise personal data, then add a tiny compliance layer that costs an evening: first-name-only input validation, no stored IPs, no third-party bot check (or one that runs only on submit), date-only timestamps, a capped/rotating list, a one-line notice by the input plus a short "Om sidan" text, and a no-questions-asked removal route. With these, most entries are probably not personal data, and for those that are, the owner meets GDPR on legitimate interest (art. 6(1)(f)) without consent or age checks.

### Cited Findings
- Lawful basis: art. 6(1)(f) legitimate interests, "except where … overridden by the interests or fundamental rights … of the data subject … in particular where the data subject is a child"; recital 47 (fraud prevention) and recital 49 (network and information security, e.g. preventing DoS) are legitimate interests. Consent (6(1)(a)) would trigger art. 8 child rules. — [GDPR, EUR-Lex (canonical link, not fetched)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- Data minimisation and storage limitation (art. 5(1)(c), (e)); data protection by design and default (art. 25). — [GDPR, EUR-Lex (canonical link, not fetched)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- Information (art. 13): controller identity + contact; purposes + legal basis; legitimate interest pursued; recipients (e.g. hosting provider); third-country transfer + safeguard; retention; rights (access, rectification, erasure, restriction, objection); right to complain to IMY. Art. 12(1): concise, plain language, "in particular for any information addressed specifically to a child". — [GDPR, EUR-Lex (canonical link, not fetched)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- Rights handling: respond without undue delay and within one month (art. 12(3)), free (art. 12(5)); art. 11 — a controller that cannot identify the data subject need not collect extra data just to comply, and arts. 15–20 then do not apply unless the person supplies information enabling identification; erasure right art. 17; objection art. 21. — [GDPR, EUR-Lex (canonical link, not fetched)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- Other duties if GDPR applies: art. 28 DPA with processors; art. 30 record (small-entity exemption does not cover processing that is "not occasional"); art. 32 security; art. 33 breach notice within 72 h unless unlikely to cause risk. — [GDPR, EUR-Lex (canonical link, not fetched)](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- IMY training material for small private-sector actors exists ("grundkurs GDPR privat sektor"); no IMY guidance specific to hobby sites or leaderboards was found. — [IMY eftermaterial grundkurs GDPR privat sektor](https://www.imy.se/globalassets/dokument/ovrigt/eftermaterial-grundkurs-gdpr-privat-sektor.pdf)

### Inferences
Minimum package (inference, ordered by value):
1. **Input rules (enforced server-side, not just in the browser):** one word, letters only incl. å/ä/ö and hyphen, max ~12–15 characters, no digits/spaces/@/URLs (blocks surnames, "Ella8B", phone numbers, handles); blocklist for slurs/sexual terms. Placeholder: "Ditt förnamn".
2. **No IP logging at app level.** For spam protection prefer: server-side score plausibility checks, a global submission rate cap, a capped list (top 50/100), and manual removal. If per-client rate limiting is needed, keep only an in-memory/Redis counter keyed by a salted hash with a TTL of minutes, never written to logs or joined to entries — this is still (transient) personal data processing, so mention it in the notice. Turn off or shorten platform request-log retention where possible.
3. **No Turnstile by default.** If bots become a real problem, add it only on the submit action and disclose it (see Q5).
4. **Timestamp:** store/show date only (or nothing); avoid second-level times.
5. **Retention built in:** keep only top N; reset monthly/per season or delete entries older than e.g. 12 months.
6. **One-line notice next to the field:** "Topplistan är offentlig. Skriv bara ditt förnamn – inte efternamn. Vill du få ett namn borttaget? Mejla [adress]." plus a link to a ~150-word "Om sidan & integritet" text covering art. 13 points (who runs it + email; what is stored and why; legitimate interest; where hosted and transfer safeguard; how long; rights incl. complaint to IMY; that the personal record stays in the browser).
7. **Removal:** delete any reasonably described entry on request without ID checks (art. 11 means no need to verify; over-deleting is harmless); optionally a "ta bort mitt resultat" button using a random token saved in localStorage at submission.
8. **Paperwork (if treating as GDPR-covered):** accept providers' standard DPAs; a half-page record of processing; know that a database leak of first names+scores is very unlikely to require a breach report (low risk), but note it if it happens.
- If the owner wants maximum distance from GDPR: drop timestamps, drop per-client rate limiting, keep a short top-N list, and validate names hard. Even then, hosting-layer IP processing and the occasional identifiable name mean the notice + removal route should stay.
- What changes if commercial: GDPR analysis is largely the same; ads/analytics bring consent requirements (Q5) and DSA duties (Q6); Swedish e-commerce provider-information rules likely apply (not verified — see Gaps).

### Gaps
- Whether a private controller may omit full name/postal address in the notice (art. 13 requires "identity and contact details") — no IMY statement found.
- Lag (2002:562) om elektronisk handel information duties for a commercial version not researched/verified.

## 4. Children: Swedish age 13 (GDPR art. 8) and age-appropriate design — first-name design

### Takeaway
Sweden's age for a child's own consent to information society services is 13 (dataskyddslagen 2018:218, 2 kap. 4 §), but art. 8 only applies if the site relies on consent. Using legitimate interest avoids age checks; children's interests still weigh heavily, which the first-name-only, no-tracking design largely satisfies.

### Cited Findings
- GDPR art. 8: where consent is used for information society services offered directly to a child, the child must be 16 unless national law lowers it (not below 13); below that age a guardian must give/authorise consent with reasonable verification efforts. — [GDPR art. 8 (Swedish text)](https://gdpr-text.com/sv/read/article-8/)
- Sweden set 13; applies to children living in Sweden regardless of where the controller is established. — [Bird & Bird: Sweden](https://childreninthedigitalworld.twobirds.com/home/sweden); [Linklaters: Data Protected – Sweden](https://www.linklaters.com/en/insights/data-protected/data-protected---sweden)
- For consent outside art. 8, IMY expects an individual maturity assessment for ages 13–16. — [Bird & Bird: Sweden](https://childreninthedigitalworld.twobirds.com/home/sweden)
- IMY report on children's and young people's rights on digital platforms (not fetched). — [IMY report](https://www.datainspektionen.se/globalassets/dokument/rapporter/the-rights-of-children-and-young-people-on-digital-platforms_accessible.pdf)

### Inferences
- No age gate needed under 6(1)(f). Child-oriented safeguards = the Q3 package (no surnames, no tracking/ads, short retention, easy removal, plain-language notice a 13-year-old understands, name filter against bullying).
- Main child-specific risk is not data protection but bullying via names of classmates/insults — handled by input rules + quick removal (Q6).
- If commercial with ads: avoid profiled/targeted ads to minors (DSA art. 28 for online platforms, though micro/small enterprises are exempt via art. 19; Swedish marketing law not researched).

### Gaps
- Primary text of dataskyddslagen 2 kap. 4 § not retrieved (riksdagen.se blocked); confirmed via two law-firm sources.

## 5. Cookies and similar storage: localStorage personal record and Cloudflare Turnstile (LEK 9 kap. 28 §, PTS)

### Takeaway
LEK 9:28 applies to any storage/reading on the user's device, not only cookies. The localStorage personal best that only shows the player their own record fits the "strictly necessary for a service the user explicitly requested" exemption — no banner, just a sentence in the notice. Turnstile is defensible as necessary only if executed on the submit action; on every page load it is contestable. With no analytics/ads/third-party embeds, no cookie banner is needed.

### Cited Findings
- LEK 9:28: storage/retrieval only with information about the purpose and consent; exceptions for transmission of a message and for what is necessary to provide a service the user explicitly requested; PTS applies it to techniques beyond cookies; consent has GDPR meaning. — [PTS underrättelse Tele2 (2023)](https://www.pts.se/globalassets/startpage/dokument/legala-dokument/beslut/2023/internet/underrattelse-beslutad-tele2.pdf); [PTS underrättelse Tele2 kaktillsyn](https://www.pts.se/contentassets/7b02c828f0984bfba1d1614dc666ab1a/underrattelse-tele2-kaktillsyn.pdf)
- PTS: consent before non-necessary cookies; reject as easy as accept in the same view; no pre-ticks, cookie walls or "continued browsing = consent"; necessity is judged by the service the user requested, not what the operator finds useful (statistics is not necessary). — [PTS: Kakor (cookies)](https://pts.se/internet-och-telefoni/kakor-cookies/)
- PTS (not IMY) supervises LEK's cookie rule. — [IMY tillsynsbeslut Warner Music Sweden AB (2025)](https://www.imy.se/globalassets/dokument/beslut/2025/tillsynsbeslut-warner-music-sweden-ab.pdf)
- EDPB Guidelines 2/2023 (v2.0, 7 Oct 2024): art. 5(3) ePrivacy is technology-neutral, covering storage of and access to information on the device beyond cookies. — [EDPB Guidelines 2/2023 v2](https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)
- Turnstile modes (secondary, competitor sources): "Ephemeral ID" without cookies/local storage; "Pre-Clearance" sets cf_clearance; commentators split on whether bot-check access is "strictly necessary". — [captcha.eu (competitor)](https://www.captcha.eu/is-cloudflare-turnstile-gdpr-compliant/); [Friendly Captcha (competitor)](https://friendlycaptcha.com/insights/cloudflare-turnstile-gdpr/)
- Digital Omnibus cookie reform: Council mandate 21 Oct 2026 reportedly rewrote ePrivacy art. 5(3) instead of moving rules into GDPR; Parliament has no position; no change in force. Sources conflict on details. — [cookiecrumbs.eu](https://cookiecrumbs.eu/blog/digital-omnibus-cookies.html); [arktis.so](https://arktis.so/learning-hub/eu-digital-omnibus-cookies)

### Inferences
- localStorage record and an optional delete-token: exempt as necessary for user-requested features; disclose in notice; offer "nollställ mitt rekord".
- Turnstile: lowest-risk = render only on "Skicka", cookie-less mode, disclosed; Cloudflare's controller-role reuse of signals weakens the "strictly necessary" argument. Server-side anti-abuse avoids the LEK question entirely.
- Commercial version with ads/analytics → PTS-compliant consent banner required.

### Gaps
- No PTS statement on localStorage or bot checks specifically; Cloudflare docs not fetchable to confirm Turnstile storage behaviour.

## 6. Offensive or unlawful names: BBS law (1998:112) and the DSA

### Takeaway
First-name-only input shrinks but does not remove the risk: a single word can still be a slur or a classmate's name used to bully. A public list of user-typed text plausibly is an "elektronisk anslagstavla"; the proportionate response is an identity line, a name filter, a report/remove route and prompt removal of obviously criminal content. Since 1 Dec 2024 (SFS 2024:956, new 4 a §) the BBS supervision duty does not apply to DSA intermediary services, but the removal duty (5 §) does. An ad-free hobby site may fall outside the DSA (not "normally provided for remuneration"), so the BBS supervision duty would then remain; a commercial version would get DSA hosting duties (notice-and-action) but not the online-platform duties while micro/small.

### Cited Findings
- SFS 2024:956 (issued 31 Oct 2024) added 4 a § to BBS-lagen, lifting the 4 § supervision duty for bulletin boards that are DSA intermediary services; part of the DSA-supplement package (prop. 2023/24:160; lag 2024:954; förordning 2024:958); proposed in force 1 Dec 2024. — [SFS 2024:956 (PDF)](https://svenskforfattningssamling.se/sites/default/files/sfs/2024-10/SFS2024-956.pdf); [lagen.nu consolidated 1998:112](https://lagen.nu/1998:112/konsolidering/2024:956); [Prop. 2023/24:160](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/kompletterande-bestammelser-till-eus-forordning_hb03160/html/) (search extracts; exact wording not retrieved)
- SOU 2023:39 considered repealing/amending the BBS law and proposed only this targeted exception. — [SOU 2023:39](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/statens-offentliga-utredningar/en-inre-marknad-for-digitala-tjanster-_hbb339/html/)
- Advokatsamfundet: the criminally sanctioned removal duty in 5 § continues to apply to DSA services. — [Advokatsamfundet remissvar](https://www.regeringen.se/contentassets/273a006ae284476a962cfa2cb799635f/sveriges-advokatsamfund.pdf)
- BBS law not repealed; 2025/26 motions to tighten it rejected (JuU11). — [JuU11](https://data.riksdagen.se/dokument/GL01JuU11); original bill [Prop. 1997/98:15](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/ansvar-for-elektroniska-anslagstavlor_gl0315/html/)
- BBS-law substance (statute as known; not re-read here): 1 § service for electronic transmission of messages that users can post and others can read (exceptions incl. mere network provision, internal company/authority messages, TF/YGL-covered services, e-mail); 3 § inform users of provider identity and how messages are made available; 4 § reasonable supervision; 5 § remove messages that obviously constitute listed crimes (incl. hets mot folkgrupp, uppvigling, barnpornografibrott, olaga våldsskildring, upphovsrättsintrång; later amendments added offences); 7 § penalties. — [Lag (1998:112), data.riksdagen.se (canonical link, not fetched — verify current 5 § list)](https://data.riksdagen.se/dokument/sfs-1998-112.html)
- DSA: Section 2 hosting duties (art. 16 notice-and-action, art. 17 statement of reasons) apply to all hosting providers; art. 19 exempts micro/small enterprises from Section 3 online-platform duties (except art. 24(3)). — [springlex DSA art. 19](https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-19/); [Luxembourg authority DSA guide for micro/small enterprises](https://concurrence.public.lu/dam-assets/fr/publications/documents-information/digital-services-act/guide-dsa-micro-et-petites-entreprises.pdf)
- DSA scope rests on "information society service" — "normally provided for remuneration, at a distance, by electronic means and at the individual request of a recipient" (Directive 2015/1535 art. 1(1)(b)); art. 6 liability shield; art. 8 no general monitoring; arts. 11–12 contact points; art. 14 T&Cs; art. 3(i) excludes from "online platform" dissemination that is a "minor and purely ancillary feature". — [DSA, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2065/oj); [Directive 2015/1535](https://eur-lex.europa.eu/eli/dir/2015/1535/oj) (canonical links, not fetched)

### Inferences
- Treat the list as a BBS (duties are cheap): identity/contact line; "Kränkande eller olagliga namn tas bort"; server-side filter (Q3 input rules); a report email/link; look at the list periodically and on reports; remove fast; keep a short removal log.
- Non-commercial, ad-free → arguably outside DSA → BBS 4 § supervision applies (light, given scope). Ads/sponsorship → probably "remunerated" (CJEU treats ad-funded free services as remunerated, e.g. Papasavvas C-291/13) → DSA hosting duties apply, BBS 4 § falls away, BBS 5 § remains. These are inferences, not settled law.
- Defamation/olaga integritetsintrång liability is the practical worst case for insult names about real people; quick removal on notice is the defence.

### Gaps
- Exact text of 4 a § and current 5 § offence list not verified; no commentary found on whether leaderboards count as BBS; PTS's role as Swedish DSA coordinator (lag 2024:954) believed but not sourced here.

## 7. US-based services (Vercel, Upstash, Supabase, Cloudflare) and transfers — DPF status December 2026

### Takeaway
For first names and scores the substantive transfer risk is low, but formal rules apply if any personal data (incl. IPs) is processed. The EU–US Data Privacy Framework (Decision (EU) 2023/1795) is still valid in Dec 2026: the General Court upheld it (Latombe, T-553/23, 3 Sept 2025) and the appeal C-703/25 P is pending without judgment; appeals do not suspend it. Political risk is elevated (PCLOB without quorum; US Supreme Court's Trump v. Slaughter). Choose EU regions, check DPF certification/SCCs in each DPA, and name the providers in the notice.

### Cited Findings
- Adequacy decision (EU) 2023/1795. — [EUR-Lex](https://eur-lex.europa.eu/eli/dec_impl/2023/1795)
- Latombe dismissed 3 Sept 2025; appeal lodged 31 Oct 2025 (C-703/25 P), four grounds incl. Data Protection Review Court independence; Microsoft reportedly admitted to intervene (order 4 June 2026); no judgment found as of Oct 2026; rulings expected 2027–28; appeal does not suspend the decision (secondary sources, partly inconsistent). — [EDPL article](https://edpl.lexxion.eu/article/EDPL/2026/1/15); [Captain Compliance](https://captaincompliance.com/education/eu-us-data-privacy-framework-litigation-status-2026/); [continentalbrief.org](https://continentalbrief.org/eu-us-data-privacy-framework-status); [Lawfare](https://www.lawfaremedia.org/article/the-european-commission-s-rejection-of-latombe)
- PCLOB: members removed Jan 2025, reported lacking quorum; Sept 2025 PCLOB report found agency procedures aligned with EO 14086; Sept 2026 analysis of Trump v. Slaughter: Commission "has taken note", continues to monitor while EO 14086 remains in force. — [CDT](https://cdt.org/insights/what-the-pclob-firings-mean-for-the-eu-us-data-privacy-framework/); [PCLOB press release Sept 2025](https://documents.pclob.gov/prod/Documents/EventsAndPress/af98b693-0c84-41a4-ab8d-b7b7efd0a569/PCLOB%20EO%2014086%20press%20release%20-%20Completed%20508%20-%20September%2025,%202025.pdf); [Faegre Drinker (Sept 2026)](https://www.faegredrinker.com/en/insights/publications/2026/9/trump-v-slaughter-implications-of-the-us-supreme-court-ruling-for-eu-us-data-transfers-and-the-data-privacy-framework)
- EDPB report on first DPF review (4 Nov 2024). — [EDPB](https://edpb.europa.eu/system/files/2024-11/edpb_report_20241104_reportonfirstreviewofeu-u.s.dpf_en.pdf)

### Inferences
- Steps: EU region for database and functions; verify DPF listing (dataprivacyframework.gov) and SCC fallback in each provider's DPA; no IPs stored → little to transfer; name providers/regions/safeguards in the notice; EU-headquartered alternatives remove the question if DPF falls. Hobby vs commercial makes no difference here.

### Gaps
- DPF certification and EU-region availability for Vercel, Upstash, Supabase and Cloudflare not verified in this session; Curia docket for C-703/25 P not retrieved; next Commission DPF review date not confirmed.
