# Children, costs and limits when "Yr i bollen" (yr.nu) grows: legal duties, moderation and free-tier economics (status 6 December 2026)

Method note: page fetching was blocked in this session for eur-lex.europa.eu, imy.se, vercel.com and digital-strategy.ec.europa.eu, so most findings below come from search-engine extracts of the primary pages (Cloudflare, Supabase, Ably, Upstash, Skatteverket, EDPB, regeringen.se) plus law-firm and press summaries. Where a point rests on statute text known from the regulation itself rather than a fetched page, it is marked "(statute text, not fetched)". The earlier round already covered basic GDPR, BBS law and DSA for the public leaderboard (see `Highscore och idéer för yr nu/juridik_och_gdpr.md`); this file covers what changes as the game grows. This is not legal advice. Points flagged "ask a lawyer" need a Swedish IT/data protection lawyer or tax adviser.

## 1. Children: GDPR art. 8 and the Swedish age of 13 under legitimate interest; IMY, EDPB and Swedish guidance; DSA art. 28

### Takeaway
Because the leaderboard relies on legitimate interest (art. 6.1 f), not consent, the art. 8 age rules (13 in Sweden) and parental consent are not triggered. But art. 6.1 f itself says children's interests weigh especially heavily, and art. 25(2) requires that personal data not be shown to an unlimited audience by default without the person's own action. The DSA art. 28 duties and the Commission's July 2025 guidelines do not legally bind a one-person micro-provider, but they are the best available benchmark for "safe for children" design. The safe working assumption is that many players are 8–15 years old. Avoid adding any consent-based features for children, keep everything private by default, and never offer free text or contact with strangers.

### Cited Findings
- GDPR art. 8: where consent is the legal basis for information society services offered directly to a child, the child must be 16, unless national law sets a lower age (not below 13). Below that age a guardian must give or authorise consent, with reasonable efforts to verify this. — [GDPR art. 8 (Swedish text)](https://gdpr-text.com/sv/read/article-8/)
- Sweden set the age at 13 in dataskyddslagen (2018:218) 2 kap. 4 §. For consent outside art. 8, IMY expects an individual maturity assessment for ages 13–16. — [Bird & Bird, Children in the digital world: Sweden](https://childreninthedigitalworld.twobirds.com/home/sweden) (cited in the earlier round)
- Art. 6(1)(f) applies "except where such interests are overridden by the interests or fundamental rights and freedoms of the data subject ..., in particular where the data subject is a child". Recital 38: children "merit specific protection", in particular for marketing, for creating personality or user profiles, and for services offered directly to a child. — [GDPR, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (statute text, not fetched)
- Art. 25(2) GDPR: data protection by default must ensure that "by default personal data are not made accessible without the individual's intervention to an indefinite number of natural persons". Art. 12(1) and recital 58: information addressed to a child must be in clear, plain language that the child can easily understand. — [GDPR, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (statute text, not fetched)
- The EDPB adopted the final version 2.0 of Guidelines 1/2024 on legitimate interest on 10 November 2026. The October 2024 draft had a dedicated section on children's data. According to a law-firm summary, the draft said controllers must recalibrate the balancing test when children are the data subjects, because children are less aware of risks. Whether the final text changed the children section was not verified. A summary of the final text says personalised advertising may be equated with direct marketing and that cross-site ad tracking will rarely pass the legitimate interest test. — [EDPB Guidelines 1/2024 v2.0 (PDF)](https://www.edpb.europa.eu/system/files/2026-11/edpb_guidelines_202401_legitimateinterest_v2_en.pdf); [EDPB document page](https://www.edpb.europa.eu/documents/guideline/guidelines-12024-on-processing-of-personal-data-based-on-article-61f-gdpr_en); [A&O Shearman on the draft](https://www.aoshearman.com/en/insights/ao-shearman-on-data/the-european-data-protection-board-publishes-draft-guidelines-on-legitimate-interest-under-gdpr); [5Rights consultation response](https://edpb.europa.eu/sites/default/files/webform/public_consultation_reply/5rights-edpb-guidelines-legitimate-interest.pdf); [PPC Land on the final text](https://ppc.land/cross-site-ad-tracking-will-rarely-pass-legitimate-interest-test-edpb-says/); [Foley, Dec 2026](https://www.foley.com/es/insights/publications/2026/12/no-more-default-setting-what-the-edpbs-final-guidance-on-legitimate-interests-means-for-your-business/)
- The EDPB has not adopted dedicated guidelines on children's data. As of Data Protection Day 2026 (28 January 2026) the Board said it "is currently working on Guidelines on the processing of children's data" (EDPB strategy 2024–2027). In February 2025 it adopted a Statement on age assurance with ten principles. It has launched a "Privacy for Kids" hub with Swedish-language resources. — [EDPB, Data Protection Day 2026](https://www.edpb.europa.eu/news/data-protection-day-2026-keeping-childrens-personal-data-safe-online_sv); [EDPB Privacy for Kids resources (sv)](https://www.edpb.europa.eu/privacy-for-kids/resources_sv?page=10)
- Swedish guidance for operators: "Barns och ungas rättigheter på digitala plattformar – en vägledning till aktörer" (Stockholm, 2020). It was written by Datainspektionen (now IMY), Barnombudsmannen and Statens medieråd, combines the UN Convention on the Rights of the Child (especially art. 13 on freedom of expression and art. 16 on privacy) with GDPR, and has a chapter on what is needed to process names, images and other personal data. It is dated 2020. — [IMY publication page](https://www.imy.se/en/publications/the-rights-of-children-and-young-people-on-digital-platforms/); [English PDF](https://www.datainspektionen.se/globalassets/dokument/rapporter/the-rights-of-children-and-young-people-on-digital-platforms_accessible.pdf)
- The UN Committee's General Comment No. 25 (2021) on children's rights in the digital environment is published in Swedish by Barnombudsmannen. — [Barnombudsmannen, allmän kommentar 25](https://www.barnombudsmannen.se/globalassets/dokument/barnkonventionen/allmanna-kommentarer/allman-kommentar-25-svenska.pdf)
- IMY's most recent guidance on publishing children online is about streaming children's and youth sport (IMY-2026-9401, dated 26 June 2026). It covers under-18s and recordings published online after the event. According to a news summary, IMY sets no fixed age at which publication becomes forbidden, and "the younger the child, the more heavily the child's right to privacy normally weighs". — [IMY, vägledning om streaming av barn- och ungdomsidrott (PDF)](https://www.imy.se/globalassets/dokument/vagledningar/vagledning-om-streaming-av-barn--och-ungdomsidrott.pdf); [hurbra.se summary](https://hurbra.se/gdpr-barnidrott-matchklipp-streaming/)
- Mediemyndigheten (which now publishes Statens medieråd's material) has a "Spela snällt" fact sheet on toxic language in online games. It notes that communication in games often happens through chat, voice or comment fields. Its 2026 report "Det hjälper men räcker inte" covers online vulnerability among 13–18-year-olds. Its sharenting analysis notes that "en publicering på internet går aldrig att fullt ut återkalla" (a publication on the internet can never be fully recalled). — [Spela snällt fact sheet](https://mediemyndigheten.se/globalassets/barn-och-pedagogik/pedagogiskt-material/pedagogiska-spel/spela-snallt/spela-snallt-faktablad-a4.pdf); [Det hjälper men räcker inte (2026)](https://mediemyndigheten.se/globalassets/rapporter-och-analyser/2026/det-hjalper-men-racker-inte.pdf); [Juridiken bakom sharenting](https://mediemyndigheten.se/globalassets/rapporter-och-analyser/2021/juridiken-bakom-sharenting.pdf)
- DSA art. 28 guidelines: the Commission published guidelines on the protection of minors in July 2025 (C/2025/5519). They are non-binding, but the Commission will use them as the reference for assessing compliance with art. 28(1). They do not apply to micro and small enterprises, which are exempt under art. 19 unless designated as very large platforms. A platform cannot escape scope just by banning minors in its terms if minors in fact use it. — [EUR-Lex C/2025/5519](https://eur-lex.europa.eu/eli/C/2025/5519/oj); [Commission news](https://digital-strategy.ec.europa.eu/en/library/commission-publishes-guidelines-protection-minors); [Taylor Wessing](https://www.taylorwessing.com/en/insights-and-events/insights/2025/07/rd-european-commission-guidelines-on-protection-of-minors-under-the-digital-services-act); [A&L Goodbody](https://www.algoodbody.com/files/uploads/news_insights_pub/Protection_of_minors_on_online_platforms_DSA_Guidelines.pdf)
- Micro enterprise = fewer than 10 persons and annual turnover and/or balance sheet ≤ EUR 2 million; small = fewer than 50 persons, ≤ EUR 10 million. — [Merlin/Council of Europe on the guidelines](https://merlin.obs.coe.int/article/10383) (search extract)
- Measures recommended in the guidelines include:
  - minors' accounts private by default, with personal information and content hidden from people they are not connected with, to reduce unsolicited contact by strangers;
  - geolocation, camera and microphone off by default;
  - limited interactions;
  - features that drive excessive use (autoplay, push notifications, especially at night) off by default.
  — [Taylor Wessing](https://www.taylorwessing.com/en/insights-and-events/insights/2025/07/rd-european-commission-guidelines-on-protection-of-minors-under-the-digital-services-act); [5Rights analysis](https://5rightsfoundation.com/wp-content/uploads/2025/08/Analysis-of-the-Guidelines-to-Article-28.1-of-the-Digital-Services-Act-PDF.pdf); [CMS](https://cms.law/en/fra/news-information/protecting-minors-in-the-digital-space)
- DSA art. 14(3) applies to all intermediary services, including micro ones: providers whose service is "primarily directed at minors or ... predominantly used by them" must explain the conditions and restrictions of use in a way minors can understand. — [DSA, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2065/oj) (statute text, not fetched)
- Coming Swedish rules: SOU 2026:35 (2 June 2026) proposes a law giving children no logged-in access to certain online platforms that let end users interact until the year they turn 15. Final report was due 14 November 2026. Consultation responses (October 2026) are split: Internetstiftelsen opposes it in its current form, Regelrådet criticised the impact assessment, and Skärmtrygg Barndom wants 16. A separate inquiry (Dir. 2026:48) covers protecting children from violence in digital environments. — [Regeringen, SOU 2026:35](https://regeringen.se/rattsliga-dokument/statens-offentliga-utredningar/2026/06/sou-202635/); [press release](https://regeringen.se/pressmeddelanden/2026/06/utredning-foreslar-aldersgrans-for-sociala-medier/); [Internetstiftelsen remissvar](https://www.regeringen.se/contentassets/9749352ad9724cd89625ad26807ea933/internetstiftelsen.pdf); [Regelrådet](https://www.regeringen.se/contentassets/9749352ad9724cd89625ad26807ea933/regelradet.pdf); [Dir. 2026:48](https://regeringen.se/contentassets/ddb70e9c20d64313b04689045673923c/starkt-skydd-for-barn-mot-vald-i-digitala-miljoer-dir.-202648.pdf)

### Inferences
- **Legitimate interest vs consent.** As long as no processing relies on consent, there is no art. 8 duty to verify age or get parental consent. Adding "I agree" checkboxes for children (for example for group boards or share images) would be counterproductive: for under-13s it would require guardian consent with verification. Keep legitimate interest and design so that the balancing test clearly favours the child.
- **Balancing test for new features.** The test gets harder when features add:
  - identifiability: group code plus first name means "Elsa in class 4B" is clearly identifiable to classmates;
  - persistence: share images and third-party caches;
  - interaction: duels.
  
  Mitigations that keep the test favourable:
  - group boards visible only to people with the code (art. 25(2) default);
  - optional nicknames or emoji instead of real first names;
  - show only the top N in a group, not a full ranking of the weakest players;
  - automatic deletion of inactive groups (for example after 30–90 days);
  - no free text other than the filtered name;
  - a short child-friendly explanation (art. 12, recital 58, DSA art. 14(3)).
- **DSA art. 28 does not bind yr.nu.** A one-person, low-revenue operator is a micro enterprise, and the site may not be an "online platform" or even a DSA service while it is non-commercial (see question 2). Following the guidelines' defaults anyway is cheap and defensible: private by default, no contact with strangers, no location, no push notifications, no streaks or nagging. Live duels with random strangers are the feature that departs most from the guidelines; friend-invite-only duels fit them.
- **The proposed Swedish age limit (SOU 2026:35)** targets logged-in social media where users interact. An account-less toy without messaging is unlikely to be covered, but adding accounts or profiles plus user-to-user interaction would move yr.nu closer to the definition. Watch the bill.

### Gaps
- The full text of the 2020 IMY/BO/Statens medieråd guide and of IMY-2026-9401 could not be read (imy.se was blocked), so their exact recommendations on publishing children's names were not verified.
- No IMY statement specifically on children's names in game leaderboards was found.
- Whether the final EDPB LI guidelines v2.0 changed the children section is unverified.
- Exact paragraph numbers and wording of C/2025/5519 (for example on live features and gamification) were not read; EUR-Lex was blocked.
- Whether LEK cookie consent given by a child is subject to the art. 8 age rule is not settled in the sources found. Ask a lawyer if consent-based ads or analytics are ever considered.

## 2. Group leaderboards, live duels and a live counter: BBS law, DSA hosting duties and reasonable moderation

### Takeaway
Group codes and chat-free duels do not create a new legal regime; they keep yr.nu where it already is. A public name list is plausibly an elektronisk anslagstavla (BBS law). If the site becomes "remunerated" (ads, sales), it is plausibly a DSA hosting service with notice-and-action duties, but exempt from the online-platform duties as a micro enterprise. Groups slightly reduce the "public" character but add bullying risk inside classes. Reasonable moderation means:
- the existing name filter, applied to group names too;
- a report button in every group view;
- removal on report, with a short log;
- group auto-expiry;
- no free text beyond names;
- duels without chat or free text.

### Cited Findings
- BBS law (1998:112):
  - 1 § defines an electronic bulletin board as "en tjänst för elektronisk förmedling av meddelanden";
  - exceptions are in 2 §, including mere provision of a network or connections;
  - the law remains in force in consolidated form; 8 § was repealed by SFS 2024:833;
  - 2024 amendments added a 4 a §.
  
  — [lagen.nu 1998:112](https://lagen.nu/1998:112); [data.riksdagen.se SFS 1998:112](https://data.riksdagen.se/dokument/sfs-1998-112.html); [SFS 2024:956](https://svenskforfattningssamling.se/sites/default/files/sfs/2024-10/SFS2024-956.pdf)
- Conflict on 4 a §: the earlier round found that SFS 2024:956 added 4 a §, lifting the 4 § supervision duty for bulletin boards that are DSA intermediary services, while the 5 § duty to remove obviously criminal messages remains. A search extract this round described 4 a § differently, as concerning a provider that has delegated the running of the service. — [lagen.nu consolidated version 2024:956](https://lagen.nu/1998:112/konsolidering/2024:956); [Advokatsamfundet remissvar](https://www.regeringen.se/contentassets/273a006ae284476a962cfa2cb799635f/sveriges-advokatsamfund.pdf); contradicted by the search extract summarised from [lagen.nu 1998:112](https://lagen.nu/1998:112)
- The DSA's scope rests on "information society services", which are "normally provided for remuneration, at a distance, by electronic means and at the individual request of a recipient". Hosting is "storage of information provided by, and at the request of, a recipient of the service", and regulators read hosting broadly; free services can be hosting. No source was found deciding whether a free, ad-free hobby site is "normally provided for remuneration". — [Freshfields, DSA scoping](https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/dsa-decoded-2-the-art-of-scoping-which-intermediary-are-you-102jqey); [Traficom, hosting services](https://traficom.fi/en/data-economy-and-data-intermediation/hosting-services); [BIPT, providers of online intermediary services](https://www.bipt.be/operators/digital/digital-services-act/providers-of-online-intermediary-services)
- DSA duties for hosting services (statute text, not fetched):
  - art. 16: notice-and-action mechanism; confirm receipt and inform the notifier of the decision;
  - art. 17: statement of reasons to the affected user when content is removed; under art. 17(2) this applies only where the provider knows the user's electronic contact details, so anonymous name entries need no statement;
  - art. 18: notify authorities of suspected crimes threatening life or safety;
  - arts. 11–12: points of contact;
  - art. 14: terms and conditions, including (14(3)) child-understandable terms if the service is directed at or mostly used by minors;
  - art. 15(2): micro and small enterprises are exempt from transparency reports;
  - art. 19: micro and small enterprises are exempt from Section 3 (online platform duties, including art. 25 dark patterns, art. 26 ad transparency and art. 28 minors).
  
  — [DSA, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2065/oj); [springlex DSA art. 19](https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-19/)
- "Online platform" requires dissemination to the public. Recital 14 explains that where access requires admission to a group, the information counts as disseminated to the public only if users are admitted automatically, without a human decision on whom to admit. Art. 3(i) excludes features that are a "minor and purely ancillary feature" of another service. — [DSA, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2065/oj) (statute text, not fetched); [springlex DSA art. 3](https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-3/)
- Mediemyndigheten's material on toxic language in games points to chat, voice and comment fields as the channels where abuse happens. — [Spela snällt fact sheet](https://mediemyndigheten.se/globalassets/barn-och-pedagogik/pedagogiskt-material/pedagogiska-spel/spela-snallt/spela-snallt-faktablad-a4.pdf)
- Swedish parent guidance on online games highlights grooming signs (quick contact, flattery, pressure to send pictures) and moving from in-game chat to private platforms. — [Länsstyrelsen, Nätet och gängen (2025)](https://www.lansstyrelsen.se/download/18.57c2d35a1969f8a67de62768/1758697771174/A4%20-%20N%C3%A4tet%20och%20g%C3%A4ngen%20-%20V%C3%A4gledning%20f%C3%B6r%20vuxna%20-%20DIGITAL.pdf); [Danderyd, Nätkollen 2025](https://danderyd.se/contentassets/d22be5a9fb574441a37d97895c510238/natkollen_2025_i.pdf)

### Inferences
- **Group boards.** Anyone holding a group code is admitted automatically, so under recital 14 a widely shared code arguably still makes a group board "public". Practically, it is safest to treat group boards as part of the same BBS/DSA service. Groups do not add new statutory duties; they add context that makes names identifiable and enables in-class bullying (low ranks shown to classmates, offensive names aimed at a classmate).
- **Proportionate moderation for private groups.** All of these are cheap:
  - run the same server-side name blocklist on names and any group label; better, generate group names ("Snurrgänget-4821") instead of allowing free text;
  - put a report button on every group view that sends to the owner;
  - let the group creator hide an entry (with care: this can also be used to exclude a child);
  - cap group size (for example about 40, a school class);
  - show only the top 10 inside a group;
  - delete groups automatically after inactivity;
  - remove reported names quickly and keep a removal log;
  - add one sentence in the terms and privacy text, written for children, about what is not allowed and how to report.
- **Duels and the live counter.**
  - A "people spinning now" counter shows no personal data and needs no moderation.
  - Chat-free duels against friends via an invite link add little risk.
  - Random matchmaking with strangers is the riskiest variant. If offered, show only generated nicknames (not typed names) and no location, have no messaging at all, and keep it opt-in. This matches the private-by-default and limited-interaction ideas in the DSA guidelines.
- **Commercial switch.** Ads or sales likely move yr.nu into the DSA as a hosting service (the earlier round inferred that ad-funded free services count as remunerated, per CJEU Papasavvas C-291/13). The practical new duties are a notice form, a point of contact and terms. As a micro enterprise it stays outside the platform duties.

### Gaps
- The exact current wording of BBS-lagen 2 § (whether messages "intended for a specific recipient or a defined circle of recipients" are excluded, which could cover closed groups) and of 4 a § could not be verified; the sources found conflict.
- No guidance or case law was found on whether a game leaderboard or group board is a BBS or a DSA online platform.
- PTS's role as Sweden's DSA coordinator was not re-verified this round.

## 3. Dynamic share images and link previews containing a name

### Takeaway
A share image or URL containing "Elsa – 6.8 varv/s" is personal data that leaves the owner's control the moment it is shared:
- Meta and Discord fetch and cache it on their servers (cache lifetimes are reported at about 30 days and 7 days, but this is unverified);
- WhatsApp builds the preview on the sender's phone and sends the image to every recipient, where it stays.

The owner cannot recall these copies. The defensible design:
- generate share cards only when the player taps "Dela";
- put an opaque ID, never the name, in the URL;
- stop serving the card when the entry is deleted;
- tell users that shared copies cannot be recalled.

### Cited Findings
- WhatsApp and iMessage generate link previews on the sender's device. The summary and preview image are created there and sent as an attachment. Discord, Facebook Messenger and Slack generate previews on their own servers, so those servers see the link; one researcher noted that previews of personal files are stored on these servers. Dated 2020 research. — [Mysk/Bakry research via SecurityWeek (2020)](https://www.securityweek.com/link-previews-chat-apps-pose-privacy-security-issues-researchers); [9to5Mac (2020)](https://9to5mac.com/2020/10/26/researchers-demonstrate-how-link-previews-in-apps-can-expose-data-from-users/); [Radboud thesis, "You Have Been Previewed" (2021)](https://www.cs.ru.nl/bachelors-theses/2021/Stefan_Popa___1027672___You_Have_Been_Previewed_-_Information_Leaks_of_Content_Previews_in_Mobile_Messengers.pdf)
- Signal fetches previews via a privacy-enhancing proxy, so the previewed site does not see users' IPs and Signal does not see the URL. — [Signal blog, "I link therefore I am"](https://signal.org/blog/i-link-therefore-i-am/)
- Cache lifetimes per a third-party blog (unverified): Facebook up to 30 days, Discord 7 days, LinkedIn and Slack days to weeks, all held server-side. Facebook's official docs describe forcing a re-scrape through the Sharing Debugger or Graph API to update a cached preview. Changing the URL (for example `?v=2`) is the usual way to bypass caches. — [DEV Community, link preview caching](https://dev.to/ctrlzed/link-preview-not-showing-fix-it-on-whatsapp-x-linkedin-1l25); [Meta, Link Sharing FAQ](https://developers.facebook.com/docs/sharing/webmasters/faq); [Meta, Images in Link Shares](https://developers.facebook.com/docs/sharing/webmasters/images); [htmlcsstoimage, OG image caching](https://docs.htmlcsstoimage.com/guides/debugging/og-image-caching/)
- GDPR art. 17(2): where the controller has made personal data public and must erase them, it must, "taking account of available technology and the cost of implementation", take reasonable steps to inform other controllers processing the data of the erasure request. — [GDPR, EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj) (statute text, not fetched)
- "En publicering på internet går aldrig att fullt ut återkalla" (Mediemyndigheten's sharenting analysis). — [Juridiken bakom sharenting](https://mediemyndigheten.se/globalassets/rapporter-och-analyser/2021/juridiken-bakom-sharenting.pdf)

### Inferences
- **Name in the URL** (for example `yr.nu/s?name=Elsa&score=6.8`):
  - the name is copied into every chat message, browser history, Vercel request logs, Referer headers and the server-side preview caches of Meta, Discord and Slack;
  - anyone can forge a card with any name and score, which enables bullying ("Elsa: 0.1 varv/s");
  - the owner cannot erase it.
  
  An opaque, server-issued share ID (`yr.nu/d/k3x9q`) that maps to a stored entry avoids forging and lets the owner stop serving the image.
- **Card content.** Make the card opt-in at share time, and consider a variant without a name ("Kan du slå 6,8 varv/s?"). Children rarely understand that a preview image lands permanently in a class group chat.
- **Deletion.** When an entry is deleted, have the card endpoint return a generic image, and optionally trigger a Facebook re-scrape. Note in the privacy text that copies already shared in apps cannot be removed. This is a reasonable reading of the art. 17(2) "reasonable steps" duty, not a verified standard.
- **Cost.** Each unique card render is a function invocation on Vercel (`@vercel/og`). With an opaque ID, CDN caching (`s-maxage`), and crawlers fetching each card only once or twice, the cost is small. Many unique cards in a spike still count against the 1M Hobby invocations (see question 5).

### Gaps
- No official cache-lifetime figures from Meta, WhatsApp or Discord were found; the 30-day and 7-day figures are from a blog.
- Whether WhatsApp's 2026 link-preview changes moved generation server-side was not verified ([The Star, March 2026](https://www.thestar.com.my/tech/tech-news/2026/03/25/the-price-users-pay-for-whatsapp039s-handy-new-link-previews) mentions new previews but the content was not read).
- Vercel log retention on Hobby was not verified.
- No IMY/EDPB statement on Open Graph images was found.

## 4. Money: ads, affiliate links, donations and merchandise

### Takeaway
Any money changes four things at once.
1. **Hosting plan:** Vercel Hobby forbids commercial use. Ads and affiliate-driven sites count as commercial. Donations are contradictory between sources, so ask Vercel. A move to Pro costs $20 a month.
2. **Cookies:** ad networks need LEK consent and a Google-certified TCF consent banner. EDPB and Google rules make personalised ads to children close to impossible, and using them is a bad idea anyway.
3. **Marketing law:** marketing to a child audience brings in Marknadsföringslagen (the direct exhortation ban), the ICC code and EU in-game purchase principles. The Commission's November 2026 Digital Fairness Act proposal would ban paid loot boxes and pay-to-win for minors.
4. **Tax:** Skatteverket treats donations from followers as taxable income, and any hobby surplus must be declared (T2). Regular merchandise sales may become näringsverksamhet; VAT can be avoided below 120,000 SEK turnover per year.

Commercial activity also likely brings yr.nu into the DSA and e-handelslagen information duties, and turns use of the name "yr" into use "in the course of trade" (see question 6). The cheapest and safest money option is no ads and no merch. Second best is a plain donation link with no rewards, after checking Vercel's position.

### Cited Findings
- **Vercel Hobby is personal, non-commercial use only.**
  - Vercel's fair-use guidelines list as commercial usage: advertisements (for example Google AdSense) and sites whose primary purpose is affiliate linking. All commercial usage requires Pro or Enterprise.
  - On donations, sources conflict. A search extract of the official page says asking for donations also counts as commercial; Vercel Community replies say "asking for donations does not fall under commercial usage". Vercel suggests contacting support when unsure.
  
  — [Vercel fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines); [Vercel fair use policy (v2 path)](https://vercel.com/docs/v2/platform/fair-use-policy); [Vercel Community, donations on the Hobby plan](https://community.vercel.com/t/donations-on-the-hobby-plan/50665); [Vercel Community, fair use of Hobby](https://community.vercel.com/t/fair-use-of-the-hobby-plan/2725/2); [zplatform guide](https://zplatform.ai/guides/is-vercel-free/)
- **Cookies and consent.**
  - PTS is the only authority supervising LEK (2022:482), including the cookie storage rule (9 kap. 28 §); IMY supervises the personal data processing behind cookies.
  - IMY requires that withdrawing consent be as easy as giving it, and that the information about withdrawal be in clear language (Warner Music decision).
  
  — [IMY, tillsynsbeslut Warner Music Sweden AB](https://www.imy.se/globalassets/dokument/beslut/2025/tillsynsbeslut-warner-music-sweden-ab.pdf); [IMY, ATG decision](https://www.imy.se/globalassets/dokument/beslut/2025/tillsynsbeslut-aktiebolaget-trav-och-galopp.pdf)
- **Google ads in the EEA.**
  - Since 16 January 2024, Google requires publishers using AdSense, Ad Manager or AdMob to use a Google-certified CMP integrated with the IAB TCF to serve personalised ads in the EEA and UK. Without it, the publisher is not eligible to serve personalised ads.
  - Google does not audit CMPs for full legal compliance.
  - For child-directed content, Google "will not serve personalized ads" regardless of consent signals (fragment only).
  
  — [Google AdSense Help, CMP requirements](https://support.google.com/adsense/answer/13554116?hl=en); [Google blog](https://blog.google/products/adsense/new-consent-management-platform-requirements-for-serving-ads-in-the-eea-and-uk/amp/); [Google Ad Manager Help](https://support.google.com/admanager/answer/13554116?hl=en)
- **Marketing to children.**
  - Direct exhortations to children to buy (UCPD Annex I point 28, part of the Swedish Marknadsföringslag's blacklist) are banned. Konsumentverket's guidance on marketing aimed at children dates from 2014.
  - A Konsumentverket draft from 2023 on marketing of gambling bars such marketing on sites aimed at children; final adoption not confirmed. It concerns gambling, not ordinary games.
  
  — [Konsumentverket, vägledning om marknadsföring riktad till barn och unga (2014, PDF)](https://stpubshop.blob.core.windows.net/publikationer/vagledning-om-marknadsforing-riktad-till-barn-och-unga-konsumentverket.pdf); [Sveriges Konsumenter, complaint against Star Stable (2024)](https://www.sverigeskonsumenter.se/media/adwiyut2/anmälan-star-stable-entertainment-ab-20241312.pdf); [Sveriges Konsumenter, Barn i digitala miljöer (March 2026)](https://www.sverigeskonsumenter.se/media/e1lebodx/barn-i-digitala-miljo-er_mars-2026.pdf); [Spelinspektionen remissvar 2023/565](https://www.spelinspektionen.se/globalassets/dokument/rapport-o-remiss/remissvar-2023_565-konsumentverkets-forslag-till-allmanna-rad-om-marknadsforing-av-spel-till-konsumenter.pdf)
- **ICC code.** In the 2024 code, children and teens are covered by art. 20 and Chapter E: children are 12 or younger, teens under 18. The old art. 18 numbering is from the 2018 code. Reklamombudsmannen has applied the 2024 code since 1 January 2025. — [ICC 2024 Marketing Code (Swedish, PDF)](https://iccwbo.org/wp-content/uploads/sites/3/2024/11/ICC_2024_MarketingCode_Swedish.pdf); [ICC Sverige, Kapitel E](https://www.icc.se/wp-content/uploads/2024/10/8c_ICC-koden-2024-Kapitel-E-Version-3_clean.docx); [Reklamombudsmannen](https://reklamombudsmannen.org/en/)
- **In-game currencies.**
  - The CPC Network's seven key principles (21 March 2025) cover only currencies bought with real money; earn-only currencies are excluded. They call for real-money prices, clear pre-contract information and design that accounts for children. They are not binding.
  - Coordinated action targeted Star Stable Entertainment AB (Swedish) for time-limited pressure and unclear information for children.
  
  — [Reed Smith Q&A](https://www.reedsmith.com/en/perspectives/2025/03/qas-on-the-eu-consumer-protection-authorities-joint-guidance-paper); [Lewis Silkin](https://www.lewissilkin.com/insights/2025/03/26/eu-bodies-act-against-gaming-companies-to-protect-children-from-in-game-purchase-102k658?page=254); [Commission, stakeholder talks 3 June 2025](https://commission.europa.eu/news-and-media/news/european-commission-hosts-stakeholders-talks-application-cpc-networks-key-principles-games-virtual-2025-06-03_en)
- **Digital Fairness Act proposal (11 November 2026).**
  - It would ban paid loot boxes and pay-to-win or pay-to-progress mechanics for minors.
  - Paid virtual currency would be off by default for minors and need guardian approval.
  - Free rewards earned through play are not covered.
  - It is still a proposal; Parliament and Council must agree.
  
  — [Lovguiden, 11 Nov 2026](https://www.lovguiden.dk/en/det-offentlige/eur-lex-kommissionsforslag/2026-11-11-digital-fairness-act-eu-seeks-to-ban-dark-patterns-and-loot-boxes-for-minors); [Freshfields game developer guide](https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/the-eus-proposed-digital-fairness-act-a-game-developers-guide-to-potential-imp-102ltio); [EP Legislative Train](https://www.europarl.europa.eu/legislative-train/theme-protecting-our-democracy-upholding-our-values/file-digital-fairness-act)
- **E-handelslagen (2002:562).**
  - 8 §: an information society service provider must disclose its name, geographic address of establishment and e-mail address, plus organisation and VAT number where applicable.
  - An information society service is one "normally provided against remuneration" (2 §).
  - Under 15 §, failure to give the information is handled under Marknadsföringslagen.
  - The act is amended up to SFS 2025:989.
  
  — [data.riksdagen.se SFS 2002:562](https://data.riksdagen.se/dokument/sfs-2002-562.html); [SFS 2022:1670](https://svenskforfattningssamling.se/sites/default/files/sfs/2022-12/SFS2022-1670.pdf)
- **Tax on hobby income.**
  - A hobby surplus must be declared (form T2, SKV 2051, one per hobby), and egenavgifter are due on the surplus.
  - Losses can be carried forward five years against the same hobby.
  - The hobby rules apply only if the activity is not näringsverksamhet; independence, continuity and profit motive decide.
  
  — [Skatteverket, hobby](https://skatteverket.se/privat/skatter/arbeteochinkomst/inkomster/hobby); [Skatteverket, vad är näringsverksamhet](https://www.skatteverket.se/foretagorganisationer/foretagare/vadarnaringsverksamhet.4.6efe6285127ab4f1d25800025792.html); [Skatteverket, rättslig vägledning 2025.1](https://www4.skatteverket.se/rattsligvagledning/edition/2025.1/326274.html)
- **Tax on donations.**
  - Skatteverket: donations that followers voluntarily give to someone running a streaming channel, blog or video channel are taxable income, reported on T2.
  - A gift is tax-free only if it is voluntary and made with gift intent; payments that function as compensation are taxable.
  - A Lawline answer treats Patreon payments as remuneratory, and therefore taxable.
  
  — [Skatteverket, influencers och reklamsamarbeten](https://skatteverket.se/influencer); [Skatteverket, e-sport, spel och streaming](https://www.skatteverket.se/foretag/drivaforetag/branscher/spelpainternet.4.96cca41179bad4b1aa864b.html); [Företagarna, skattefria gåvor](https://www.foretagarna.se/juridisk-faq/skatter/vad-galler-for-skattefria-gavor/); [Lawline, Patreon](https://lawline.se/answers/patreon-remuneratoriska-gavor)
- **VAT.** Exemption (momsbefrielse) applies while taxable turnover is at most 120,000 SEK in the calendar year and did not exceed that in the two preceding years. In force since 1 January 2025; earlier 80,000 and 30,000 SEK. — [Skatteverket, momsbefrielse](https://skatteverket.se/momsbefrielse); [Skatteverket, belopp inkomstår 2025 (PDF)](https://www.skatteverket.se/download/18.262c54c219391f2e9633f9b/1737037270131/Belopp%20och%20procentsatser%20f%C3%B6r%20inkomst%C3%A5ret%202025.pdf)
- **Swish.**
  - Swish Privat may only be used by private individuals (bank terms copy).
  - Swish Företag is intended for sellers taking payment for goods and services and for transfers of fundraising money from donors; banks require a business account.
  
  — [Northmill, allmänna villkor för Swish](https://northmill.com/media/jiyj3aqh/allma-nna-villkor-fo-r-swish.pdf); [Handelsbanken, Swish Företag terms](https://handelsbanken.se/tron/public/info/contents/v1/document/32-112210); [SEB, Swish Företag](https://seb.se/foretag/digitala-tjanster/swish-foretag); [Swedbank, Swish](https://www.swedbank.se/foretag/betala-och-ta-betalt/swish.html)

### Inferences
- **Ads are the worst fit.** They:
  - trigger Vercel Pro ($20/month);
  - need a TCF consent banner (LEK);
  - bring a likely DSA hosting status and e-handelslagen 8 § duties, including publishing a geographic address, which is awkward for a private person;
  - make the "yr" name commercial use;
  - face near-zero revenue, because personalised ads to a child audience are effectively unavailable and ethically poor.
  
  Even non-personalised ads probably still set cookies for fraud and frequency control, so the consent banner remains (unverified, see Gaps).
- **Affiliate links:** they are not commercial on Vercel unless they are the site's primary purpose, but under the Marknadsföringslag a link urging children to buy would be risky. Avoid.
- **Donations.** A plain Ko-fi or Buy Me a Coffee link ("Bjud på serverkostnaden"):
  - is taxable income under Skatteverket's influencer guidance, but a small surplus after costs (hosting, domain) declared on T2 is manageable;
  - must not carry rewards that children are pushed to buy (no "Donate to unlock");
  - should use a platform payout, not Swish Privat, which is for private transfers between individuals;
  - needs Vercel's explicit answer on whether donations are commercial.
  
  Placing the link so that it addresses parents ("För vuxna: ...") rather than children reduces the direct-exhortation risk (inference, not tested).
- **Merchandise:** print-on-demand where the platform is the seller keeps the owner out of consumer-sales duties (inference, not verified). Regular own sales risk näringsverksamhet (F-skatt registration), consumer law duties and use of "yr" on goods. VAT is avoided under 120,000 SEK per year.
- **Unlockables:** keep all unlockables earn-only and never sold. That keeps the game outside the CPC principles and the proposed Digital Fairness Act rules entirely. Avoid time-limited pressure ("Bara idag!"), daily streak nagging and push notifications, which are the patterns flagged in the Star Stable case and the DSA guidelines.
- **What changes when money is added:**
  - Vercel's non-commercial terms (Hobby) no longer fit;
  - the arguable DSA "not remunerated" exclusion and the e-handelslagen exclusion are probably lost;
  - the "private sphere" defence in trademark law is lost;
  - the GDPR household exemption never applied, so nothing changes there.

### Gaps
- The exact text of LEK 9 kap. 28 § and PTS's current cookie guidance were not retrieved.
- Whether Google's non-personalised or limited ads still need LEK consent was not verified.
- Ko-fi, Buy Me a Coffee and PayPal fees and terms, and whether they file control statements (KU) to Skatteverket, were not researched.
- The 2026 grundavdrag and egenavgift rates for small hobby surpluses were not verified (one source cited 24,873 SEK as a declaration threshold; unconfirmed).
- No Swedish source was found that directly states a private person may not receive donations via Swish Privat.
- Consumer-law duties for merch (distansavtalslagen, ångerrätt) were not researched.
- Ask a tax adviser before any regular sales.

## 5. Costs: free tiers, price steps, how many daily players each supports, and a 100,000-visitor TikTok spike

### Takeaway
At steady state the free stack (Vercel Hobby plus Upstash free) supports roughly a few thousand visitors a day. The binding limits are Vercel's 1M edge requests and 100 GB transfer per month, and Upstash's 500K commands per month. A 100,000-visitor day would likely exhaust Vercel Hobby's monthly edge-request and transfer allowance in one day; Vercel then pauses the exceeded feature until the 30-day window resets. The realistic fixes are Vercel Pro ($20/month, 1 TB and 10M edge requests included), which also legalises commercial use, or moving static assets elsewhere.

Upstash overage is trivial: about $2–6 for such a spike on pay-as-you-go. For realtime, Cloudflare Durable Objects (free tier, or $5/month Workers Paid) is the cheapest and scales furthest. Supabase Realtime (200 peak connections) and Ably (200–500 connections) free tiers would reject connections during a spike. Live features should therefore degrade gracefully, and a "spinning now" counter should be a CDN-cached number, not WebSockets.

### Cited Findings
- **Vercel Hobby (2026), mostly third-party summaries.**
  - Included per month: 100 GB Fast Data Transfer, 10 GB Fast Origin Transfer, 1M edge requests, 1M function invocations, 4 CPU-hours Active CPU. One outlier blog says 100K invocations; Vercel's own material was contradictory in February 2026.
  - Account caps: 200 projects, 100 deployments per day, 1 concurrent build, 1 seat.
  - Usage resets every 30 days. If a Hobby limit is exceeded, "you will have to wait until 30 days have passed before you can use the feature again".
  
  — [Vercel docs, Hobby plan](https://vercel.com/docs/plans/hobby); [costbench](https://costbench.com/software/developer-tools/vercel/free-plan/); [deploywise](https://deploywise.dev/blog/vercel-pricing-explained); [formsubmit](https://formsubmit.app/blog/vercel-free-plan-limits); [Vercel Community, invocation discrepancy (Feb 2026)](https://community.vercel.com/t/vercel-hobby-tier-function-invocation-limit-discrepancy-between-dashboard-and-email/32796.md)
- **Vercel Pro.**
  - $20/month platform fee including $20 usage credit and 1 seat.
  - Includes 1 TB Fast Data Transfer and 10M edge requests per month; transfer overage from $0.15/GB.
  - Spend Management is on by default with alerts.
  
  — [Vercel pricing](https://vercel.com/pricing); [Vercel docs, Pro plan](https://vercel.com/docs/plans/pro-plan); [Vercel blog, new Pro pricing](https://vercel.com/blog/new-pro-pricing-plan)
- **Upstash Redis.**
  - Free tier: 500K commands per month, 256 MB data (some pages say 250 MB), 10 GB bandwidth per month, 10 MB max request. No credit card needed.
  - On the free tier, traffic is blocked when the bandwidth limit is hit without auto-upgrade.
  - Pay-as-you-go: $0.20 per 100K commands, $0.25/GB storage, free bandwidth up to 200 GB/month, $0 when idle.
  - The concurrent-connection limit was raised to 10K for all plans including Free (undated blog).
  - The older 10K-commands-per-day limit is outdated (changed March 2025).
  
  — [Upstash docs, pricing](https://upstash.com/docs/redis/overall/pricing); [Upstash docs, billing](https://upstash.com/docs/redis/overall/billing); [Upstash pricing](https://upstash.com/pricing/redis); [Upstash blog, Redis cloud pricing 2026](https://upstash.com/blog/redis-cloud-pricing-in-2026-plans-costs-and-real-examples); [Upstash blog, 10x limits increase](https://upstash.com/blog/10x-limits-increase)
- **Cloudflare Workers and Durable Objects.**
  - Workers Free: 100K requests per day, 10 ms CPU per request; daily limits reset at 00:00 UTC.
  - Workers Paid: minimum $5/month.
  - Durable Objects have been on the Free plan since 7 April 2025 (SQLite-backed only): 100,000 requests per day and 13,000 GB-s duration per day, 5 GB total storage. Exceeding any free limit makes further operations of that type fail with an error until 00:00 UTC.
  - Paid Durable Objects: 1M requests/month included, then $0.15/million.
  - Incoming WebSocket messages are billed at 20:1 (1M messages = 50,000 requests). Outgoing messages and pings are free.
  - Idle, hibernation-eligible objects are not billed for duration.
  
  — [Cloudflare DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing); [Cloudflare DO limits](https://developers.cloudflare.com/durable-objects/platform/limits); [Changelog, DO free tier 2025-04-07](https://developers.cloudflare.com/changelog/2025-04-07-durable-objects-free-tier); [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- **PartyKit** was acquired by Cloudflare in April 2024. Projects deploy into the user's own Cloudflare account and pay only for Workers and Durable Objects usage, with no extra charge for commercial use. — [PartyKit blog](https://blog.partykit.io/posts/partykit-is-joining-cloudflare/); [Cloudflare blog](https://blog.cloudflare.com/cloudflare-acquires-partykit)
- **Supabase Realtime.**
  - Free plan: 200 concurrent peak connections, 2M messages per month, 100 messages/second, no overage billing. Over the limit, connections are disconnected; projects far over the limit can be suspended.
  - Pro and Team include 500 peak connections and 5M messages; extra messages $2.50/million, extra peak connections $10 per 1,000.
  - The peak is the highest number of simultaneous connections in the billing cycle.
  
  — [Supabase Realtime pricing](https://supabase.com/docs/guides/realtime/pricing); [Supabase Realtime limits](https://supabase.com/docs/guides/realtime/limits); [Supabase, peak connections](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-peak-connections); [Supabase, project suspended for exceeding quotas](https://supabase.com/docs/guides/troubleshooting/realtime-project-suspended-for-exceeding-quotas)
- **Ably.**
  - Free: 6M messages per month, 500 messages/second, about 500 monthly active users. Concurrent connections and channels are 200 on most Ably pages but 500 on the current free-package page (conflict).
  - Over the message cap: throttled to 1,600 messages/hour until month end. Connections above the limit are rejected.
  
  — [Ably free package](https://ably.com/docs/platform/pricing/free); [Ably limits](https://ably.com/docs/general/limits); [Ably pricing FAQs](https://ably.com/docs/pricing/faqs)

### Inferences
Calculations below use stated assumptions; verify against yr.nu's real page weight and request count in Vercel's usage tab.

**Steady state on the free stack:**

| Limit | Assumption | Roughly supports |
|---|---|---|
| Vercel Hobby, 1M edge requests/month (≈33K/day) | 5–15 edge requests per first visit (HTML, JS, CSS, self-hosted fonts, images, API calls); returning visitors with cached assets 1–3 | ≈2,000–7,000 visitors/day |
| Vercel Hobby, 100 GB/month (≈3.3 GB/day) | 0.5 MB first load | ≈6,600 first visits/day |
| Upstash free, 500K commands/month (≈16.7K/day) | ≈9–10 commands per score submission (earlier round's design); edge-cached leaderboard reads | ≈1,500–1,800 submissions/day; group boards (+2–3 commands each) lower this to ≈1,200. If only personal bests are submitted, that is a few thousand daily players. |

**100,000 visitors in one day:**
- Vercel Hobby: 100K × 5–15 = 0.5–1.5M edge requests and 50–100 GB transfer at 0.5–1 MB. That is likely to exceed the monthly edge-request and/or transfer allowance in one day, so the feature (or site) is paused for the rest of the 30-day window. This is the real risk. On Pro, the same day fits inside the included 1 TB and 10M edge requests, so the cost stays at about $20/month.
- Upstash: 100K–300K submissions × ~10 = 1–3M commands, which exceeds the free 500K. On pay-as-you-go that is about $2–6. On the free tier, requests would be refused once the limit is hit (exact behaviour for the command limit is not verified).
- Function invocations: one per submission plus uncached reads, about 0.1–0.4M, under 1M if leaderboard reads are CDN-cached (`s-maxage` of 10–30 s).

**Realtime "spinning now" counter:**
- Do not build it with per-player heartbeats through Vercel and Redis. For example, a heartbeat every 10 s × 2 commands over a 2-minute visit is about 24 commands per visitor, which would exhaust Upstash free at about 700 visitors/day.
- Instead, compute "spelare senaste minuten" (players in the last minute) from recent submissions with one `ZCOUNT` on a time-indexed set, served via a CDN-cached endpoint (for example 10 s). That costs at most about 8,640 reads/day regardless of traffic.
- A WebSocket counter on one global Durable Object would spend one request per connection, so 100K visitors = the whole free daily quota. The Workers Paid plan ($5/month, 1M requests included plus $0.15/million) covers it.

**Live duels on Durable Objects (free):**
- Assume a 30-second duel room, 2 WebSocket connects, and about 60 incoming messages (÷20 = 3 requests), so about 5 requests per duel. Requests then allow about 20,000 duels/day.
- Duration (13,000 GB-s/day) is the tighter limit if an object counts as 128 MB while active (assumption, not verified): about 28 object-hours/day, or about 3,000 duels/day if rooms close promptly. Hibernation reduces this.
- Over the limit, new duels fail until 00:00 UTC, so show "Dueller är fulla just nu" and fall back to solo play.

**Supabase and Ably during a spike:**
- If 100K visitors of about 2 minutes each arrive over about 6 hours, average concurrency is about 550 and peaks are probably 1,000+.
- That exceeds Supabase free (200, then disconnects or suspension) and Ably free (200–500, then rejections). These suit invite-only duels at small scale, not a viral public feature.

**Cheapest robust path:**
1. Stay on Vercel Hobby plus Upstash free while traffic is low and non-commercial.
2. Make every live feature optional and degrade gracefully.
3. Cache leaderboard and counter reads at the CDN.
4. Add an Upstash payment card (pay-as-you-go caps the cost at cents to a few dollars).
5. If a spike or commercial plans arrive, switch to Vercel Pro ($20/month), or serve the static game from a host with no per-request limit (alternatives not researched here).

### Gaps
- Vercel's own Hobby page could not be fetched. The 1M edge-request figure and the exact "paused" behaviour come from third-party summaries plus the earlier round's fetch. Whether exceeding the transfer limit pauses the whole site or only one feature was not verified.
- yr.nu's actual page weight and request count are unknown, so the estimates depend on the stated assumptions.
- Upstash behaviour when the free command limit (not bandwidth) is reached, whether a Lua script or pipeline counts as one command, and whether free-tier terms differ when created via the Vercel Marketplace were not verified.
- Memory size billed for Durable Objects duration (128 MB assumed) was not verified.
- The Supabase Pro base price was not retrieved this session.
- Ably's 200 vs 500 connection limit conflicts across Ably's own pages.
- Alternatives for static hosting (Cloudflare Pages, GitHub Pages) and their limits were not researched.

## 6. Trademark: extra risk from the name "yr" if the site grows or makes money

### Takeaway
Growth alone does not change much. Money does: trademark infringement requires use "in the course of trade" (commercial activity aimed at economic advantage, not the private sphere). A purely hobby site has a reasonable "private use" argument; ads, affiliate links or "YR"-branded merchandise remove it. The earlier advice stands and becomes more important: no weather themes, weather words or weather ad keywords. Prefer the full name "Yr i bollen" with the cartoon head as the brand on any merch, never "YR" alone. Before any merch or ads, do a TMview and Patentstyret search; it could not be done here.

### Cited Findings
- The Yr weather service is run jointly by NRK and MET Norway: MET is responsible for weather data and content, NRK for presentation, design and delivery. "Yr" means drizzle in Norwegian. — [Yr help centre, Our collaborators](https://hjelp.yr.no/hc/en-us/articles/206550249-Our-collaborators); [Yr help centre, Om Yr](https://hjelp.yr.no/hc/en-us/articles/206550539-Om-Yr); [Wikipedia, Yr.no](https://wikipedia.com/wiki/Yr.no)
- No registration record for a "YR" mark held by NRK or MET was found in this round or the previous one. Patentstyret registrations run 10 years before renewal. — [Patentstyret, why register your trademark](https://patentstyret.no/en/services/trademarks/apply-for-a-trademark-in-norway2/why-register-your-trademark); earlier round: `Alternativ för domänen yr nu/varumarke_och_juridik.md`
- "Use in the course of trade" in the Arsenal/Google France line means use "in the context of a commercial activity aimed at an economic advantage and not in the private sphere". In Google France, economic advantage alone did not make Google a user of the marks. A commentary on later case law (C-772/18) suggests the concept is not strictly limited to commercial activity where trade mark functions are affected. A UK Court of Appeal case (Argos) treated a site earning AdSense revenue from traffic as using the sign in the course of trade (UK, not binding in the EU). — [Kluwer Trademark Blog](https://trademarkblog.kluweriplaw.com/?p=3887); [Wolters Kluwer, private or infringing use (C-772/18)](https://legalblogs.wolterskluwer.com/trademark-blog/private-or-infringing-use-cigars-cognacs-and-ball-bearings-in-cjeus-tale-of-counterfeiting/); [EWCA Civ 2018/2211 (Argos v Argos Systems)](https://caselaw.nationalarchives.gov.uk/ewca/civ/2018/2211)
- Earlier-round finding: under UDRP practice (WIPO Overview 3.5), weather-related pay-per-click or ad content on a domain identical to a weather brand counts towards bad faith even when a third party picks the ads. The dictionary-word defence works only when the use relates to the dictionary meaning and does not trade off the mark. — `Alternativ för domänen yr nu/varumarke_och_juridik.md`, citing [WIPO D2022-2632](https://www.wipo.int/amc/en/domains/decisions/pdf/2022/d2022-2632.pdf) and [Domain Name Wire on section 3.5](https://domainnamewire.com/2022/08/10/its-time-to-rethink-wipo-guide-section-3-5/)

### Inferences
- **Ads on yr.nu.**
  - Ad networks choose ads by content and context. A Norwegian visitor arriving from a "yr" search could be shown weather or travel ads, the exact UDRP section 3.5 pattern, even without the owner choosing them.
  - With ads, block weather, travel and outdoor categories in the ad network, and add no SEO text targeting "yr väder".
  - Ads also turn the site's use of "yr" into commercial use for any infringement claim, not only a UDRP domain complaint.
- **Merch.**
  - Selling T-shirts or mugs printed "YR" is the clearest "use in the course of trade" of the sign on goods.
  - Risk depends on whether NRK or MET hold marks covering clothing or goods (class 25 and similar) or can claim reputation protection in Sweden. This is unknown.
  - Branding merch with the full phrase "Yr i bollen" plus the dizzy head, in a non-weather look, keeps distance. Get a register search, and preferably a trademark lawyer's view, before ordering stock.
- **Growth without money** (more players, PWA install name "Yr i bollen") adds visibility but not commercial use. The main residual risk remains a UDRP complaint over the domain, which a clearly non-weather Swedish idiom use helps defend against.
- **PWA naming.** The app name and short name should be "Yr i bollen" or "Snurra!" rather than "Yr", to avoid an app icon reading just "Yr" next to the Yr weather app on the same phone.

### Gaps
- TMview, EUIPO, PRV, Patentstyret and WIPO Brand Database could not be queried (no search-indexed records; fetches blocked). Whether NRK or MET hold YR marks, and in which classes, remains unknown and must be checked manually ([TMview](https://www.tmdn.org/tmview), [search.patentstyret.no](https://search.patentstyret.no)).
- No case was found on a private hobby website that earns small ad revenue under EU or Swedish trademark law. Ask a lawyer before merch.
