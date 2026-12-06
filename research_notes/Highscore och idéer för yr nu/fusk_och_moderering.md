# Keeping a public highscore list honest and clean for "Yr i bollen" (yr.nu): anti-cheat and name moderation

Research date: 2026-12-06. Scope: a free hobby toy with no prizes and a mainly Swedish audience that includes teenagers. Network note: most web pages (developers.cloudflare.com, itch.io, owasp.org, unicode.org, dev.to, wikipedia.org) could not be fetched directly from this session. Findings about them come from search-result summaries and are flagged as such. The profanity-library results come from my own hands-on test of the npm packages (npm registry and raw.githubusercontent.com were reachable).

## 1. Why client-side scores are trivially faked, and what realistically helps a hobby project

### Takeaway
Any score computed in the browser and sent as a number can be forged with devtools or a direct POST. A server can only make cheating more expensive, not impossible. For a no-prize toy, the proportionate set is:
- a hard upper bound in the game design, checked again on the server
- a short-lived signed round token with a minimum round time and single use
- per-IP rate limiting
- an easy way for the owner to delete entries

Input-log/replay verification and CAPTCHAs are step-two measures. Before any of this, the current code needs one fix: the score has no real upper bound today, because button and keyboard "kicks" are uncapped.

### Cited Findings

**How the current code computes the score (from reading the source)**
- Speed while dragging is a smoothed angular velocity, clamped to ±2600 deg/s, or about 7.22 rev/s (`vel=Math.max(-2600,Math.min(2600,vel))`, line 287). — [index.html](/home/user/ipo-tracker/yr-nu/index.html)
- The score is `rps = Math.abs(vel)/360` (line 311). The record is updated only when not dragging, and only if `rps > rec + 0.05` (line 342). It is stored in `localStorage['yr-rekord']` (lines 275, 342). Anyone can set it from the console with `localStorage.setItem('yr-rekord', 999)`. — [index.html](/home/user/ipo-tracker/yr-nu/index.html)
- The cap applies only inside the pointer-drag handler. `kick()` (line 298) adds +540 deg/s per click with no cap. Other uncapped sources:
  - the "Snurra!" button (line 299)
  - Space/Enter on the stage, whose keydown handler does not check `e.repeat`, so held-key auto-repeat counts (line 295)
  - ArrowRight/ArrowLeft, ±180 each (line 293)
  - the "Åt andra hållet" button, +360 (line 300)
  - the card buttons, up to +900 (lines 234, 303)
  - "Upp och snurra", +720 (line 304)
  
  Free spin only decays by `exp(-0.55·dt)` (line 309). — [index.html](/home/user/ipo-tracker/yr-nu/index.html)
- My calculation from those constants: steady-state peak speed with N kicks/s is 540/(1−e^(−0.55/N)) deg/s. That gives about 14.4 rev/s at 5 clicks/s, 28 rev/s at 10/s, and 83 rev/s at 30/s (roughly OS key-repeat speed). So an honest player using buttons or a held key, or an autoclicker, already beats the 7.2 rev/s drag cap by an order of magnitude. A server-side "max plausible score" check is meaningless until the game itself defines a bounded score. — derived from [index.html](/home/user/ipo-tracker/yr-nu/index.html)
- The footer promises "Ditt snurrekord sparas bara i din egen webbläsare" (line 207). This text becomes false once a shared highscore list exists. — [index.html](/home/user/ipo-tracker/yr-nu/index.html)

**Why client-side scores can be faked, and the classic advice**
- The long-running Stack Overflow question on this, "What is the best way to stop people hacking the PHP-based highscore table of a Flash game" (Q 73947), is still the canonical reference. Advice quoted from the thread:
  - the real goal is to make the attack more expensive than just getting really good at the game
  - log in-game events and submit that log with the score so the server can validate how it was reached
  
  Commenters note that the game runs on the player's computer, so an attacker can just swap out numbers sent to the endpoint. (Search summary of mirrors; I could not read the accepted answer directly.) — [Kiwix mirror of SO answer](https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/a/74841); [jvm-gaming.org thread](https://jvm-gaming.org/t/secure-highscore-submission-over-http/35832); [InformIT: Score List Hacking](https://informit.com/articles/article.aspx?p=377318)
- Real indie case: a browser-game player called the submit function from the console with a negative time, because the game only validated in the browser. The fix was server-side rejection of impossible values. One developer added input sanity checks plus a hash and reported that "one individual has been unable to submit any further cheated scores since". That stops casual cheaters, not determined ones. (Search summary; the itch.io page itself was unreachable.) — [javacakegames: Re: Hacking The Leaderboards](https://javacakegames.itch.io/unipop/devlog/306546/re-hacking-the-leaderboards); [albertkemp.itch.io/ocean comments](https://albertkemp.itch.io/ocean/comments)

**Server-side measures and how much they help**
- Server-side plausibility: define a maximum score from the game mechanics, reject scores outside the plausible range for the session length, and rate-limit submissions per player. A hash or salt kept in the JavaScript can be read by the attacker, so it is only a deterrent against casual request tampering. — [Bugnet: How to add leaderboards to Construct 3](https://bugnet.io/blog/how-to-add-leaderboards-to-construct-3-game)
- Outlier review: compute the mean and standard deviation over a segment, for example the top 100 scores of the last 30 days. Flag statistical outliers, look at the session log, and use human review for borderline cases. Plan for a determined cheater to get through; the realistic goal is to stop casual cheating and make suspicious scores easy to find and remove. — [Bugnet: Debugging leaderboard score anomalies](https://bugnet.io/blog/debugging-leaderboard-anomalies)
- "Authentication doesn't equal validation": a valid player token can still submit a dishonest number if the API accepts client-authored scores. The recommended order is authenticate, validate the result, then rank. One design starts the run on the server's clock and has the client send compact summaries at checkpoints. The same source says no solution stops a bot that actually plays the game. — [Supercraft: Leaderboard cheating, validate scores server-side (2026)](https://crux.supercraft.host/blog/leaderboard-cheating-public-leaderboard-server-validation-2026/)
- Single-use run IDs: the server issues a run ID with a seed at start, so a captured winning request cannot be resent. For prize games, the server re-simulates seed plus inputs and treats the client's claimed score as analytics only. — [dev.to: Don't trust the score](https://dev.to/gowtham_r_2002/dont-trust-the-score-building-server-authoritative-validation-for-a-prize-based-mobile-game-246i)

**Input logs and replay verification**
- This is the strongest approach, but it requires a deterministic simulation. Replays of honest runs fail verification when the simulation uses variable delta time or floating-point differences make it drift. The fix is to store an ordered input log plus seed (not positions) and re-derive state on the server. — [Bugnet: Fixing replay verification failing from nondeterministic simulation](https://bugnet.io/blog/how-to-fix-replay-verification-failing-from-nondeterministic-simulation)
- Real example, Open Hexagon: the client uploads a deterministic replay file instead of a score. A cheat tool that slows the simulation still produces a valid-looking replay, and the developer admitted the countermeasures were not perfect. Lesson: also bound simulated time against wall-clock time on the server. — [GIGAZINE: Open Hexagon against cheating](https://gigazine.net/gsc_news/en/20211110-open-hexagon-against-cheet); [Open Hexagon leaderboards devlog](https://comic.gamedev.net/blogs/entry/2271580-open-hexagon-leaderboards-devlog-0)
- A lighter variant: stream moves/actions as they happen and fully replay only high-scoring runs or a random sample. — [itch.io forum post](https://itch.io/post/8853995)

**Bot protection: Cloudflare Turnstile**
- Cost and limits:
  - The current plans page says the Free plan allows 20 widgets per account and 10 hostnames per widget, with unlimited challenges. — [Cloudflare Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
  - Cloudflare's 2023 GA post called Managed mode "completely free to everyone for unlimited use". — [Cloudflare blog: Turnstile GA](https://blog.cloudflare.com/turnstile-ga/)
  - Sources conflict on the numbers: a Piano integration doc lists 10 widgets and 1 million siteverify requests per month, and the GA post mentions a "1 million siteverify request limit" for advanced features. — [Piano docs](https://docs.piano.io/en/subscriptions/cloudflare-turnstile); [DreamHost](https://www.dreamhost.com/blog/captcha-alternative/)
- Implementation: the token must be validated server-side with the Siteverify API. Rendering only the client widget is "an incomplete implementation". — [Cloudflare blog: Turnstile Spin](https://blog.cloudflare.com/turnstile-spin/) (via search summary)
- Privacy:
  - Cloudflare's Turnstile Privacy Addendum cites legitimate interest as the legal basis and points to its cookie policy. — [Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/)
  - Third parties say pre-clearance mode sets a `cf_clearance` cookie, which contradicts "no cookies" marketing. — [captcha.eu](https://www.captcha.eu/is-cloudflare-turnstile-gdpr-compliant/)
  - A competitor says Cloudflare does not publish a detailed list of collected data points or retention periods, that Turnstile can be used GDPR-compliantly but is not compliant by default, and that site owners must reference the addendum in their own privacy policy. This is a competitor's reading. — [Friendly Captcha: Turnstile GDPR](https://friendlycaptcha.com/insights/cloudflare-turnstile-gdpr/)

**Bot protection: hCaptcha**
- The Basic/Publisher tier is free and claims GDPR/CCPA/LGPD/PIPL compliance. — [hCaptcha](https://hcaptcha.com/)
- Pro is about $99/month billed yearly; one third-party review cites $139 monthly. — [G2 hCaptcha pricing](https://www.g2.com/it/products/hcaptcha-hcaptcha/pricing)
- The low-friction "99.9% passive" mode is a Pro feature, so Basic shows visible image challenges more often. True no-CAPTCHA passive mode is reportedly Enterprise-only. — [hCaptcha Get started Pro](https://www.hcaptcha.com/get-started-pro); [Prosopo comparison](https://prosopo.io/blog/top-hcaptcha-alternatives/)
- hCaptcha is enrolled in the EU-US Data Privacy Framework. — [hCaptcha for WP plugin page](https://wordpress.org/plugins/hcaptcha-for-forms-and-more/)

**Bot protection: ALTCHA (self-hosted)**
- MIT-licensed, self-hosted proof-of-work widget. The project says it uses no cookies, fingerprinting or tracking, has no sign-up, API keys or usage limits, and claims WCAG 2.2 AA. These claims are the project's own. — [ALTCHA GitHub org](https://github.com/altcha-org); [altcha.org open-source captcha](https://altcha.org/open-source-captcha/)
- It needs JavaScript (a Web Worker) and has no adaptive risk scoring in the free core. — [altcha.org](https://altcha.org/open-source-captcha/)

**Rate limiting**
- Cloudflare's new rate-limiting rules are included in all plans: Free 1 rule, Pro 2, Business 5, Enterprise 100. — [Cloudflare blog: unmetered rate limiting](https://blog.cloudflare.com/unmetered-ratelimiting/); [Rate limiting deprecation notice](https://developers.cloudflare.com/waf/reference/migration-guides/old-rate-limiting-deprecation)
- Configuration options on Free are limited; the docs do not specify which ones in the snippets I could see. — [Cloudflare learning path: rate limiting](https://developers.cloudflare.com/learning-paths/application-security/rate-limiting/features/)

**Hosted services**
- Scorezilla markets "tamper-proof leaderboards for web games". It signs scores from your backend, applies rate limits and anomaly detection, and still needs your own backend. — [Scorezilla](https://scorezilla.dev/)
- Some hosted leaderboard providers allow no server-side validation at all, so check before committing. — [itch.io jmgd comments](https://jmgd.itch.io/mouse-dodger-survive/comments) (search summary)

### Inferences
- The highest-value change is game-side, not server-side. Introduce a "rekordrunda" (record round) mode where only drag-derived speed counts, or apply one global clamp to `vel` in `frame()`. Button and keyboard kicks stay as fun but do not count toward the shared list. Without this, honest players with autoclickers or held keys dominate, and the server cannot tell them from forgers.
- Even with a cap, a bot or console call can easily hit exactly the cap, about 7.2 rev/s. The top of the list will then saturate with ties at the maximum. Options:
  - accept that and break ties by earliest time
  - choose a score that is harder to saturate, such as total revolutions in a fixed 10-second round, which is still bounded by 72 at the cap but rewards sustained effort
  - show the list as bands ("Helt yr-klubben") rather than precise numbers
- A fixed 10-second drag round fits verification well:
  - The server issues an HMAC-signed token `{roundId, issuedAt}` at round start.
  - On submit it requires that 10 s ≤ elapsed ≤ about 120 s, that the score ≤ the theoretical max, and that the roundId has not been used. It stores used IDs until expiry.
  - Optionally the client sends a compact input log, for example pointer angle quantised to 1 byte at 30–60 Hz, roughly 300–600 bytes per round. The server re-runs the same fixed-timestep physics.
  - The current physics uses `performance.now()` deltas and frame-rate-dependent smoothing (lines 286–287, 307–309). It would need a fixed timestep to be replayable deterministically.
  - A replay check does not stop a scripted "perfect circle" input log, so it mainly raises effort.
- Effort, roughly:
  - plausibility cap plus server range check: under an hour
  - signed token plus minimum duration plus single use: a few hours
  - per-IP rate limit: minutes with Cloudflare's free rule if the site is proxied through Cloudflare, otherwise a few lines in the backend
  - Turnstile or ALTCHA: an hour or two, plus privacy-policy text
  - deterministic input-log replay: a day or more, and it changes the game loop
- Privacy fit for a Swedish site with teens: ALTCHA (self-hosted, no third party) or no CAPTCHA at launch is easiest to explain in a privacy notice. Turnstile is free and low-friction but brings Cloudflare as a processor and needs privacy-policy wording. hCaptcha Basic tends to show image puzzles, which is poor UX for a toy.

### Gaps
- I could not read the accepted Stack Overflow answer (Q 73947) or the javacakegames devlog in full; the hosts were blocked in this session. Claims rely on search-result summaries.
- Cloudflare's official plan table (widgets, siteverify limits) could not be fetched. 20 widgets per account is the most consistent current figure, but sources conflict.
- I found no data on what drag speed real humans reach with a mouse or finger. Whether 7.2 rev/s is humanly reachable, and therefore whether the cap itself is the realistic top score, is unknown and should be measured by playtesting.
- I found no reliable r/gamedev threads with direct quotes; Reddit was not reachable.

## 2. Name moderation: limits, Unicode pitfalls, Swedish+English profanity filtering, false positives, post-moderation vs name generators

### Takeaway
For a teen-heavy Swedish audience, free-text names are the main risk, more than fake scores. A robust minimal stack:
- strict character allowlist (Latin letters including å/ä/ö/é/ü, digits, space, a few symbols) and length 2–16
- NFKC normalisation, then reject invisible and bidi characters
- obscenity (English) plus a curated Swedish blocklist with an explicit Swedish allowlist
- reject (not asterisk-censor) matches
- owner delete plus a report button

Off-the-shelf English filters both miss Swedish slurs and block ordinary Swedish words; I verified this by test. A generated-name option (Kahoot-style) is the safest default.

### Cited Findings

**Unicode pitfalls**
- UTS #39 (Unicode Security Mechanisms) provides confusables data, mixed-script detection and identifier "restriction levels". The current version is listed as 18.0.0. — [UTS #39](https://unicode.org/reports/tr39/)
- confusables.txt maps about 6,565 characters to visual equivalents. 31 characters map differently under confusables than under NFKC (for example long s, ſ). Recommendation: run NFKC first for normalisation and do confusable checks separately for rejection. Secondary blog source. — [paultendo: confusables.txt and NFKC disagree](https://paultendo.github.io/posts/unicode-confusables-nfkc-conflict)
- Practitioner guidance for usernames:
  - NFKC-normalise
  - strip Default_Ignorable_Code_Point characters (zero-width etc.)
  - apply a restriction level and case-fold
  - check confusable collisions against existing names
  
  A zero-width-padded name can look identical to another to a moderator. — [Truly Grokking Unicode, ch. 10 Security](https://cloudstreet-dev.github.io/Truly-Grokking-Unicode/10-security.html)
- Right-to-left override (U+202E) reverses how text displays while the stored order is unchanged. It is a known masquerading technique (MITRE ATT&CK T1036.002). — [MITRE ATT&CK T1036.002](https://attack.mitre.org/techniques/T1036/002/index.html); [Zscaler](https://www.zscaler.com/blogs/cybersecurity-best-practices/right-to-left-override)
- Bidi-control detectors and strippers exist, for example the Rust crate rtl-flip-detect. Stripping all bidi controls can break legitimate Arabic or Hebrew text. — [rtl-flip-detect docs](https://docs.rs/crate/rtl-flip-detect/0.1.0)

**Library and word-list facts (checked against the npm registry and GitHub, 2026-12-06)**
- **obscenity** 0.4.6 (latest, published Jan 2026): English dataset, leetspeak and confusable transformers, whitelisted phrases, optional word boundaries. Its README says it is "far from perfect… use its output as a heuristic, and not as the sole judge". — [npm: obscenity](https://www.npmjs.com/package/obscenity); [README](https://unpkg.com/obscenity@0.4.3/README.md)
- **bad-words** 4.1.5 (registry modified July 2026): English list. Its npm metadata now points to the repository `github.com/nyvorin/badwords`, which is worth verifying before installing because of supply-chain hygiene. — [npm: bad-words](https://www.npmjs.com/package/bad-words)
- **leo-profanity** 1.9.0 (Jan 2026), based on the Shutterstock list. Built-in dictionaries are en (253 words), fr (2,432) and ru (248); no Swedish. Custom dictionaries can be added with `addDictionary`. — [npm: leo-profanity](https://www.npmjs.com/package/leo-profanity); [README](https://github.com/jojoee/leo-profanity)
- A benchmark by the allprofanity author (biased source, script published) reports that obscenity caught 16/20 evasion cases with 1/15 false positives ("shiitake"). — [AllProfanity GitHub](https://github.com/ayush-jadaun/AllProfanity)
- Swedish lists:
  - LDNOOBW has a `sv` file with only 43 entries. It contains e.g. fitta, kuk and neger but not hora, bög or jävla (exact-match check). — [LDNOOBW sv](https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/sv)
  - washyourmouthoutwithsoap has an `sv` list of 135 entries. It contains fitta, kuk, hora, bög, jävla, skit, bajs and knulla, but not neger or hitler. It mixes slurs with mild words (skit, bajs) that a toy might want to allow. — [washyourmouthoutwithsoap build.json](https://raw.githubusercontent.com/thisandagain/washyourmouthoutwithsoap/develop/data/build.json)
  - I found no maintained, Swedish-specific profanity repository. — [search: Swedish profanity lists](https://github.com/Jenyay/Obscene-Words-List)

**My own test of the three npm libraries on Swedish input (default English settings, 2026-12-06)** — packages: [obscenity](https://www.npmjs.com/package/obscenity), [bad-words](https://www.npmjs.com/package/bad-words), [leo-profanity](https://www.npmjs.com/package/leo-profanity)

| Category | Examples | obscenity | bad-words | leo-profanity |
|---|---|---|---|---|
| Ordinary Swedish words flagged (false positives) | "Slutet", "Slutspel", "Slutspurt" (slut = end); "Fart" (speed, used as a label on the yr.nu page itself); "Kock" (cook); "Fanny" (a first name); "Sex" (six); "Moby Dick"; "Cumlaude"; "Shiitake" | flagged the slut- words, Sex, Moby Dick, Cumlaude, Shiitake | flagged Fart, Snabb Fart, Kock, Fanny, Sex, Moby Dick | flagged Sex, Moby Dick |
| Swedish slurs and swear words missed | "Fitta", "F1tta", "Hora", "Bög", "Neger", "N3ger", "Hitler", "H1tler", "jävla" | all missed | caught only "Kuk" | all missed |
| English leetspeak and homoglyphs | sh1t, 5h1t, B1tch, fuuuck, ƒuck (f with hook), fսck (Armenian letter) | all caught | caught some leet (sh1t, 5h1t, B1tch) | caught none |
| Zero-width evasion | "f​uck" | missed | missed | missed |

Takeaway from the last row: strip invisible characters before filtering.

**Scunthorpe problem**
- AOL's filter blocked residents of Scunthorpe from creating accounts. — [Wikipedia: Scunthorpe problem](https://en.wikipedia.org/wiki/Scunthorpe_problem)
- A Techdirt moderation case study uses the Swedish "slut" (= end) as an example of why multilingual filters cannot avoid false positives. — [Techdirt case study 2021](https://www.techdirt.com/2021/11/04/content-moderation-case-study-facebook-struggles-to-correctly-moderate-word-hoe-2021/)
- A 2025 blog describes Estonian "politsei" being censored because it contains "lits". — [ounapuu.ee: the 'politsei' problem](https://ounapuu.ee/posts/2025/08/11/eins-zwei-polizei)

**Post-moderation and generated names in practice**
- Kahoot (heavy teen/classroom use) offers a "Friendly nickname generator": a random two-word name, up to three re-rolls, recommended "where nicknames can be used to cause harm". Without it, Kahoot relies on an automatic deny-list, host removal of players, and user requests to add missed names. Kahoot notes the filter can catch harmless words and that names targeting another student are hard to spot. — [Kahoot blog: nickname generator](https://kahoot.com/blog/2019/03/08/tips-keep-kahoot-nicknames-appropriate/); [Kahoot support: inappropriate nicknames](https://support.kahoot.com/hc/en-us/articles/115002201267)
- Offensive names that slip past filters are found mainly through player reports, often spelled-out or creatively spaced. — [ResetEra thread](https://www.resetera.com/threads/usernames-that-slip-past-the-censors.188535/page-2)

### Inferences
- A suggested name pipeline for yr.nu, all on the server; client checks are UX only:
  1. trim and collapse whitespace
  2. NFKC
  3. reject anything containing Default_Ignorable or bidi-control code points (no stripping, to avoid "looks clean but isn't")
  4. allowlist regex such as `^[A-Za-zÅÄÖåäöÉéÜü0-9 _.\-]{2,16}$`, which also removes emoji, Cyrillic or Greek homoglyphs and RTL overrides in one step; emoji could be added later as a fixed picker rather than free input
  5. case-fold plus a light leet map (0→o, 1→i/l, 3→e, 4→a, 5→s, 7→t, @→a, $→s), then strip separators
  6. check obscenity's English dataset plus a hand-curated Swedish list (start from the 135-entry washyourmouthoutwithsoap `sv` list, remove mild words you accept, add slurs it lacks such as neger/n-ordet variants, plus nazi references)
  7. allowlist known Swedish false positives (slut*, fart*, kock*, sex*, Fanny, Moby Dick…)
  8. reject with a neutral message ("Välj ett annat namn") rather than showing which word matched, so the filter cannot be probed
- Substring matching with Swedish lists creates new false positives. "Thora" contains "hora", for example. Prefer whole-token or prefix matching for short Swedish stems, and keep an allowlist.
- Do not use asterisk-censoring ("F***"). On a leaderboard a half-censored name still reads as the offensive word and invites "beat the filter" games.
- Render names with `textContent`, never `innerHTML`. The existing page builds its lists with `innerHTML` template strings (lines 242–244 of [index.html](/home/user/ipo-tracker/yr-nu/index.html)), and copying that pattern for player names would create stored XSS.
- A hybrid is the safest proportionate model for teenagers: default to a generated Swedish name (adjective plus animal, for example "Yr Uggla 42"), with free text optional. Free-text names pass the filter, and the owner can delete them; a report button auto-hides an entry after a few reports, pending owner review.

### Gaps
- There is no authoritative, maintained Swedish profanity list. Both lists found are small or mixed-quality and undated in what I could verify; the GitHub API was not available to check commit dates or licences.
- My test covered default English settings only. I did not test obscenity with a custom Swedish dataset or measure false-positive rates on a real Swedish name corpus.
- The OWASP Input Validation and XSS Prevention cheat sheets could not be fetched, so the escaping and allowlist advice above rests on general practice and the code reading, not a fetched OWASP citation.
- I did not research ML or hosted moderation APIs (for example Perspective-style toxicity scoring). They are likely overkill and raise privacy issues for a hobby toy.

## 3. How casual web games handle public leaderboards and names, and what went wrong for others

### Takeaway
Documented failures fall into three patterns:
- hateful names slipping past or probing a word filter (Slither.io)
- leaderboards hijacked as advertising space (Warzone cheat sellers)
- impossible scores that make the board meaningless, sometimes leading to removal (Pac-Man CE DX+, MW2 ranked)

Platforms aimed at young users respond with generated names (Kahoot). I found no reliable case study of a small Swedish web toy specifically.

### Cited Findings
- **Slither.io:** the developer said he had a word filter, but users got around it by trial and error. An extension let people test names against the filter. He "fixed the glitch that enabled this extension to work" and blocked the reported antisemitic names "along with many other variations". — [JTA: Slither.io addressing antisemitism complaints](https://jta.org/?p=1876421)
- A Slither.io fan wiki says the profanity filter was at one point "removed entirely" (late April 2016), so the filter's history is unclear. — [Slither.io fandom wiki](https://slitherio.fandom.com/wiki/Slither.io?oldid=1503)
- The ADL describes offensive usernames in multiplayer games as a tool to "create a hateful and hostile gaming environment". — [ADL: Hateful usernames in online multiplayer games](https://www.adl.org/resources/article/hateful-usernames-online-multiplayer-games)
- **Agar.io:** offensive names and skins are a long-running player complaint. Players point to the option to turn names and skins off (anecdotal forum source). — [Scratch forum](https://scratch.mit.edu/discuss/post/8003903)
- **Call of Duty: Warzone:** hacked leaderboard entries were used to advertise cheat-selling sites in player names. This is an older report, about five years old. — [eloutput: Warzone hackers spam](https://en.eloutput.com/noticias/videojuegos/warzone-puntuacion-hack-spam/)
- **Pac-Man Championship Edition DX+ (Steam):** players complained of a #1 score of 50,000 when #2 had 13,712. — [Steam discussion](https://steamcommunity.com/app/236450/discussions/0/613937306642295502)
- **Modern Warfare 2:** the ranked leaderboard was removed without announcement, and players blamed cheaters. — [Sportskeeda](https://sportskeeda.com/esports/modern-warfare-2-players-blame-cheaters-removal-ranked-leaderboard)
- **Open Hexagon:** its replay-based leaderboard was still beaten by slow-motion cheats. — [GIGAZINE](https://gigazine.net/gsc_news/en/20211110-open-hexagon-against-cheet)
- **Indie FAQ norm:** nicknames with offensive or prohibited words are not allowed, and detected cheat scores are removed. — [itch.io Charge It FAQ](https://itch.io/devlog/867913/charge-it-faqs-leaderboard.amp)
- Several itch.io developers say a fully client-side web game cannot be made fool-proof. One suggests a local, session-based board as the practical alternative. — [Supercraft summary of itch.io threads](https://crux.supercraft.host/blog/leaderboard-cheating-public-leaderboard-server-validation-2026/); [itch.io post](https://itch.io/post/8995692)
- **Kahoot:** the generated-name option targets vulnerable audiences, backed by a deny-list, host removal and support-based list updates. — [Kahoot support](https://support.kahoot.com/hc/en-us/articles/115002201267)

### Inferences
- The Slither.io case teaches two things. Give no oracle (do not reveal why or which word was rejected, and rate-limit name attempts). Expect motivated users to probe for variants, so post-moderation (delete and report) is required even with a good filter.
- Leaderboard spam (URLs, "buy cheats") is prevented almost for free by disallowing "/", ":" and "." sequences or URL-like patterns, plus a 16-character limit.
- Visible impossible scores kill trust faster than a few hidden fakes. A hard game-side cap plus a server check prevents the "50,000 vs 13,712" look even if forgers exist.

### Gaps
- I found no specific documented incident of offensive leaderboard names going viral for a small casual web toy (as opposed to large multiplayer games). Search results were dominated by large titles and forum anecdotes.
- I found no official current documentation for how Agar.io or Slither.io filter names today.
- I did not find reports on how popular Swedish-language web games or toys handle names; none surfaced in English-language search.

## 4. Recommended minimal set for launch, and what to add if the site becomes popular

### Takeaway
Launch with cheap, high-leverage measures:
- a bounded "record round" score in the game itself
- a server range check
- a signed single-use round token with a minimum duration
- per-IP rate limiting
- an allowlist-based name filter with Swedish handling
- `textContent` rendering
- owner delete plus a report button
- an updated privacy text

Add CAPTCHA, input-log replay, anomaly review, time-boxed boards and pre-moderation only when abuse actually appears.

### Cited Findings
- Server-side range checks, per-player rate limits and hash/token deterrents are the standard baseline for small web games; tokens stop casual tampering only. — [Bugnet: Construct 3 leaderboards](https://bugnet.io/blog/how-to-add-leaderboards-to-construct-3-game)
- Statistical outlier flagging (top 100 in the last 30 days) with human review is a cheap scale-up step. — [Bugnet: leaderboard anomalies](https://bugnet.io/blog/debugging-leaderboard-anomalies)
- Single-use run IDs prevent resubmitting a captured request. — [dev.to: Don't trust the score](https://dev.to/gowtham_r_2002/dont-trust-the-score-building-server-authoritative-validation-for-a-prize-based-mobile-game-246i)
- Replay verification requires a deterministic fixed-timestep simulation and should be combined with wall-clock bounds. — [Bugnet: replay verification](https://bugnet.io/blog/how-to-fix-replay-verification-failing-from-nondeterministic-simulation); [GIGAZINE: Open Hexagon](https://gigazine.net/gsc_news/en/20211110-open-hexagon-against-cheet)
- Free bot-protection options:
  - Turnstile: free, unlimited challenges, 20 widgets, server-side Siteverify required. — [Cloudflare Turnstile plans](https://developers.cloudflare.com/turnstile/plans/)
  - ALTCHA: self-hosted, MIT, no cookies per vendor. — [ALTCHA](https://altcha.org/open-source-captcha/)
  - hCaptcha Basic: free, but tends to show visible challenges. — [hCaptcha](https://www.hcaptcha.com/get-started-pro)
- Cloudflare's Free plan includes one rate-limiting rule. — [Cloudflare blog](https://blog.cloudflare.com/unmetered-ratelimiting/)
- Generated names are the main protection Kahoot recommends for vulnerable audiences. — [Kahoot blog](https://kahoot.com/blog/2019/03/08/tips-keep-kahoot-nicknames-appropriate/)

### Inferences

**Launch set** (rough total effort: one to two evenings, beyond building the leaderboard itself)
1. **Game-side bounded score.** Have a "Rekordrunda" (record round, e.g. 10 s, drag only, or one global clamp on `vel`) be the only thing that submits. Keep button and keyboard kicks for fun, outside the list. (About 1 h.)
2. **Server check.** Accept only finite numbers with 0 < score ≤ cap (7.2 rev/s, or 72 revolutions per 10 s). Round to 0.1. Reject anything else silently. (Under 1 h.)
3. **Signed round token.** Issue an HMAC(secret, roundId|issuedAt) token at round start. On submit, require elapsed ≥ round length and ≤ about 2 min, and an unused roundId; store used IDs with a TTL. (2–4 h.) This blocks the naive "curl a POST" and console forgeries, but not someone who scripts the full flow.
4. **Rate limit per IP.** For example a few submissions per minute and a few dozen per day, plus a separate stricter limit on name attempts. Use Cloudflare's free rule if proxied, else in-app. (Under 1 h.)
5. **Names.** Apply the pipeline from section 2: allowlist characters and 2–16 length, NFKC, reject invisible/bidi characters, English (obscenity) plus a curated Swedish blocklist and allowlist, a neutral rejection message, and an optional "Slumpa ett namn" (random name) generator. (2–4 h, mostly curating the Swedish list.)
6. **Display.** Use `textContent` only. Show a short top list (e.g. top 10–20), ideally a weekly or daily board so old junk ages out.
7. **Moderation.** A secret-protected owner delete endpoint or page, and a "Rapportera" (report) button that hides an entry after N reports until reviewed. (1–2 h.)
8. **Privacy text.** Replace the footer line "Ditt snurrekord sparas bara i din egen webbläsare" ("your record is only stored in your own browser"), say what is stored (name, score, time, how long IP-based rate-limit data is kept), and advise players not to use their real name.

**If it becomes popular, or abuse appears**
- Add Turnstile (lowest friction) or self-hosted ALTCHA (best privacy story) to the submit step only.
- Add outlier flagging, and hold the top 3 for owner approval before they show.
- Add input-log capture with server replay of top scores only. This needs a fixed-timestep physics refactor.
- Make names generator-only for the public list, or pre-moderate free-text names before they appear.
- Add shadow-hiding: the submitter sees their own entry, others do not, which denies feedback to probers.
- Use time-boxed boards (daily or weekly) with automatic expiry.

**Skip** for a no-prize toy: code obfuscation, client-side "anti-tamper" hashing beyond a token, device fingerprinting, accounts or logins, and paid bot-management or ML moderation.

### Gaps
- I did not verify the legal specifics: whether names plus IP logs on a Swedish site with users under 18 trigger particular GDPR or IMY expectations, such as the Swedish age of digital consent, retention periods, or the need for a DPA with Cloudflare. This is likely covered by an adjacent research track and should be checked.
- The effort estimates are my own judgment; I found no sourced benchmarks.
- I did not establish real-world abuse rates for small hobby leaderboards, so there is no data to say how likely abuse is at launch versus at scale.
