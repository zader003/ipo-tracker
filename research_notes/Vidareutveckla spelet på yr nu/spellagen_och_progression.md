# Game modes, progression and retention for "Yr i bollen" (yr.nu)

Research notes, 2026-12-06. Scope: which modes, mechanics and progression systems work in small single-mechanic web and mobile games, and which could be added to a "spin the head until dizzy" toy without accounts or weather themes, built by one person as a static page plus a small serverless API.

Method note: the only research tool that worked was web search. Page fetches were blocked by the session's network allowlist: ico.org.uk and gamedeveloper.com failed to resolve, so no other sites were tried. Every finding below therefore rests on search-result summaries of the cited pages, not on reading the full text. Where a summary did not make clear which outlet said what, I say so.

---

## 1. What makes one-mechanic web toys and hyper-casual games replayable? (daily challenges, streaks, collections, short sessions)

### Takeaway
The best-documented replay drivers for tiny games are (a) one shared daily challenge that is the same for everyone and deliberately scarce (Wordle, Spelunky Daily), (b) a spoiler-free result format that is easy to share, (c) very short sessions with instant restart, and (d) a long tail of optional goals such as achievements (Cookie Clicker). The cautionary tale is Flappy Bird: its creator pulled it because a "few minutes when you are relaxed" game became compulsive. Restraint is part of what made Wordle popular, not a cost of it.

### Cited Findings
**Wordle (daily puzzle, scarcity, sharing)**
- Wardle took the once-a-day limit from the New York Times word games he was playing. He said that one puzzle a day creates scarcity and leaves players wanting more, and that the game encourages about three minutes of play a day. — [NYT story syndicated on Boston.com, 2022-01-04](https://www.boston.com/news/national-news/2022/01/04/he-made-wordle-for-his-partner-now-its-an-online-hit/); [NPR, 2022-01-14](https://www.npr.org/2022/01/14/1072980440/a-simple-word-game-is-the-newest-social-media-phenomenon)
- Wardle did not invent the emoji share grid. An early player in New Zealand ("Elizabeth S") started posting it, and he then built it into the game. Because everyone plays the same word, the grid gives nothing away. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle); [Game Developer, GDC 2022 coverage](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- At GDC 2022 Wardle said he had considered an auto-share tool for social media but rejected it as looking too "trashy" and spoiling the grid's mystery. He also said the social spread "wasn't intentional", though he had expected the daily limit to encourage sharing. — [Game Developer, GDC 2022 coverage](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- The original Wordle word list held far more obscure words, such as ZIZEL and GOLPS, and was cut down to make the game fairer and friendlier. — [Axios on Wardle's GDC talk](https://www.axios.com/wordle-wordlist-josh-wardle-gdc-43d4b137-81b7-4313-9b51-66bd33e63e46.html); [PC Gamer](https://pcgamer.com/wordles-original-word-list-included-zizel-and-golps)
- Wardle has said he is pleased that players have a "non-intensive relationship" with the game (from the headline; body not read). — [NME](https://www.nme.com/news/wordle-creator-pleased-with-games-non-intensive-relationship-3129495)

**Flappy Bird (short sessions that turned compulsive)**
- Dong Nguyen to Forbes: "Flappy Bird was designed to play in a few minutes when you are relaxed. But it happened to become an addictive product… To solve that problem, it's best to take down Flappy Bird." — [MacRumors, 2014-02-11](https://www.macrumors.com/2014/02/11/flappy-bird-pulled-addictive-product/); [Kotaku](https://kotaku.com/flappy-bird-creator-says-he-pulled-game-because-it-was-1520577790)
- Nguyen later told Rolling Stone that parents and players sent him messages about addiction, and one woman accused him of "distracting the children of the world". His first public statement gave unwanted attention as the reason, so outlets framed the removal differently. — [MacRumors, 2014-03-11](https://www.macrumors.com/2014/03/11/flappy-bird-dong-nguyen-interview); [The Escapist](https://www.escapistmagazine.com/flappy-bird-creator-pulled-game-because-it-was-too-addictive/)

**Hyper-casual retention benchmarks (dated, 2018–2019)**
- In GameAnalytics' hyper-casual report, timing games had the best day-1 retention of any sub-genre at 44 %, with most others around 40 %. — [GameDev Reports: GameAnalytics hypercasual metrics snapshot](https://gamedevreports.substack.com/p/gameanalytics-hypercasual-games-metrics); [GameAnalytics](https://gameanalytics.com/?p=16441)
- Hyper-casual publishers reportedly want at least 35–40 % D1 retention. The industry-wide D1 median was about 25 % and D7 just under 6 % in 2019. Median session length was 4–5 minutes, rising to 7–8 minutes for the top 25 %. — [GameAnalytics](https://gameanalytics.com/?p=10091); [PocketGamer.biz on the GameAnalytics H1 2019 benchmarks](https://www.pocketgamer.biz/five-key-takeaways-gameanalytics-h1-2019-mobile-benchmark-report/)

**Cookie Clicker (idle games, achievements as a long tail)**
- Cookie Clicker has no ending but hundreds of achievements. The wiki counts 622 normal and 17 "shadow" achievements; a Steam-based count gives 637, so totals vary by version. Shadow achievements do not count toward the game's "milk" progress and are absurdly hard, tedious or luck-based. Some players treat collecting every achievement as "finishing the game". — [Cookie Clicker wiki: Achievement](https://cookieclicker.wiki.gg/wiki/Achievement); [Wikipedia: Cookie Clicker](https://wikipedia.com/wiki/Cookie_Clicker)
- Some rare achievements are deliberately extreme, for example clicking 27,777 golden cookies, or a golden sugar lump with a 0.03 % daily chance that would take about five years on average. — [KeenGamer](https://www.keengamer.com/articles/guides/cookie-clicker-10-rarest-achievements-and-how-to-get-them)
- Humour in achievement names and descriptions is part of the reward. — [TV Tropes: Cookie Clicker](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/CookieClicker)
- Academic work treats idle and incremental games as a set of reusable engagement patterns that turn "clicking" itself into a gamified loop. — [Deterding, "Progress Wars" chapter draft](https://eprints.whiterose.ac.uk/146788/1/25_Deterding_draft_final_180515_SDE.pdf)

**neal.fun (web toys)**
- Neal Agarwal calls his works "web toys". He has said he prefers the open web partly because app stores would not allow some of his satirical projects. — [Working Theorys interview](https://www.workingtheorys.com/p/the-craft-neal-agarwal)
- One essay credits neal.fun with understanding the difference between "low-friction and low-effort": pages open straight into the toy, with no signup or questions. — [Webiano](https://webiano.digital/neal-fun-is-the-web-that-still-rewards-curiosity/)
- Agarwal was able to live off neal.fun's ad revenue after graduating. — [Wikipedia: Neal Agarwal](https://en.wikipedia.org/wiki/Neal_Agarwal)

### Inferences
- **Yr i bollen already has the "toy" layer** (immediate play, no signup). The cheapest proven addition is a **Wordle-style daily layer**: one shared challenge a day, the same for everyone, with a spoiler-free result string to paste, such as `Yr i bollen #312 🌀🌀🌀🌀⚪ 73 %`. This builds on the existing challenge link rather than replacing it.
- **Timing games had the best D1 retention in the benchmark data.** That suggests a precision or timing variant (see Q2) is likely the strongest skill mode to add beside raw speed, though the data is old mobile data, not web.
- **The current record round may be close to a skill ceiling.** Max speed is capped, so cap × 10 s sets a theoretical maximum, and top leaderboard scores may bunch up there and tie. Modes that reward control rather than speed add depth without raising that ceiling. (This is an inference from the description in the brief; I have not looked at real score distributions.)
- **Restraint fits a children's audience and is also a Wordle design lesson:** one counted daily attempt, no auto-share buttons that look "trashy", and no push or nag mechanics. Flappy Bird shows that a 10-second loop with instant restart can become compulsive on its own, so session-ending cues are worth adding (see Q3).
- **Cookie Clicker's shadow-achievement idea suits yr.nu's hats:** a few absurd, optional, humorous unlocks (for example "spin 1,000 rotations in total" or "exactly 0 % after a full minute") give dedicated players a long tail without pressuring casual ones.

### Gaps
- I found no primary sources on **Ketchapp's Stack**, **fidget-spinner apps**, **Human Benchmark** or **Google Doodle games** (such as Pac-Man or Champion Island). Their design and retention lessons are not covered here, and a follow-up search would be needed.
- No current (2024–2026) hyper-casual retention benchmarks turned up. All the numbers above are from 2018–2019 GameAnalytics reports, which are also self-published by a vendor.
- No direct designer statement from Orteil on how deliberately Cookie Clicker was made addictive was found.
- The neal.fun Embedded interview is paywalled, so Agarwal's own design philosophy is only lightly sourced.

---

## 2. Which alternative modes fit a spinning mechanic? (precision, balance, rhythm, reversal, endurance, daily seed, ghost, boss/levels)

### Takeaway
There is direct evidence for two of the proposed mode patterns. **Shared daily seeded challenges** with a single counted attempt are behind Spelunky's Daily Challenge and Wordle, and **personal-best ghosts** are the asynchronous competition core of Trackmania and Mario Kart time trials. Timing and precision games also have strong benchmark retention. Balance, rhythm, reversal and boss structures are plausible and cheap to build, but I found no game-specific evidence for them in this session.

### Cited Findings
**Daily seeded challenge (Spelunky, Dead Cells)**
- Spelunky's Daily Challenge hosts one new level a day, shared by every player. Each player gets one run, dying means waiting until tomorrow, and each day has its own leaderboard. — [Spelunky Wiki: Daily Challenge Mode (HD)](https://spelunky.fandom.com/wiki/Daily_Challenge_Mode_(HD)); [PC Gamer](https://pcgamer.com/spelunky-gets-competitive-with-the-steam-exclusive-daily-challenge)
- A Game Developer feature on daily runs quotes Dead Cells developers on the one-shot rule: it "drastically raises the stakes as well as removing any advantage that people with a lot of time on their hands have", and "the practices meant nothing, it was all down to doing it live on that one attempt." — [Game Developer: "The 24-hour ticket: examining daily runs"](https://gamedeveloper.com/design/the-24-hour-ticket-examining-daily-runs-)
- Players spent time after their own run watching YouTube videos of friends tackling the same daily. Commentators said the single attempt makes a familiar game feel like "a very different experience". — [PC Gamer: Now playing: the Spelunky daily challenge](https://pcgamer.com/now-playing-the-spelunky-daily-challenge)
- One critic argued the shared daily loses some discovery, because watching others' runs spoils the level. I could not confirm which outlet this was. It came from the set of Spelunky daily articles returned, which includes [Game Developer: "Spelunky's new Daily Challenge destined to infuriate, engage players"](https://gamedeveloper.com/business/-i-spelunky-i-s-new-daily-challenge-destined-to-infuriate-engage-players) and [Kotaku: "More games need daily challenge modes"](https://kotaku.com/more-games-need-daily-challenge-modes-1740109783).
- Fans built a custom-seed utility (Frozlunky) that let players regenerate and repeat a given set of Spelunky levels, so a known seed can be practised. — [PC Gamer: Spelunky custom seed utility](https://pcgamer.com/spelunky-custom-seed-utility-lets-you-generate-and-repeat-your-own-set-of-levels); [GitHub: Frozlunky](https://github.com/tetl/Frozlunky)

**Ghost runs against your own best**
- A racing ghost is a translucent recording of an earlier run that you race in time-trial mode. In TrackMania every opponent is an intangible ghost, so "the track itself is the only real enemy". — [TV Tropes: Racing Ghost](https://TVTropes.org/pmwiki/pmwiki.php/Main/RacingGhost); [Giant Bomb: Ghost Racer](https://giantbomb.com/wiki/Concepts/Ghost_Racer); [Mario Wiki: Ghost Data](https://www.mariowiki.com/Ghost_Data)
- The usual implementation stores the player's input every frame and saves the replay whenever the player beats their personal record. — [Arawn Ghost Racer demo docs](https://arawn-software-publishing.gitbook.io/arawn/modules/time-crystal/ghost-racer-demo)
- Players value control over ghosts. Gran Turismo 7 lets players turn the personal-best ghost on or off, F1 22 lets them reset the personal-best ghost and lap time, and Zwift users asked for a personal-best ghost visible only to themselves. — [Gran Turismo 7 manual: Ghost settings](https://gran-turismo.com/us/gt7/manual/drivingoption/06); [EA: F1 22 time trial](https://ea.com/able/resources/f1-22/pc/time-trial); [Zwift forum](https://forums.zwift.com/t/personal-best-bot/13120/79)
- Small-indie player feedback praised a personal-best plus ghost-racing mechanic as making replays more enjoyable. This is anecdotal, not controlled evidence. — [itch.io comment](https://itch.io/post/13616978)

**Timing and precision**
- Timing games had the highest D1 retention (44 %) of the hyper-casual sub-genres GameAnalytics measured. — [GameDev Reports / GameAnalytics](https://gamedevreports.substack.com/p/gameanalytics-hypercasual-games-metrics)

### Inferences
Mode ideas ranked roughly by evidence and fit, with build cost for one person (static page plus a small API) and the main risks.

1. **"Dagens snurr", a daily seeded challenge.** Evidence: Wordle and Spelunky Daily (above).
   - **Design:** derive the day's conditions (a target %, a target band, a time limit, a required direction) from a PRNG seeded on the date, the same for everyone. Practice is unlimited; the first submitted attempt counts on the day's leaderboard. Add a spoiler-free emoji result string, and the existing challenge link can carry the day number.
   - **Build:** low to medium. A client-side seeded PRNG, plus a leaderboard keyed by date on the existing API.
   - **Risks:** a "first attempt only" rule cannot be enforced without accounts, because clearing localStorage or switching browsers resets it. Either call it an honour system, or accept best-of-N and make the leaderboard "best today". Streak pressure is covered in Q3. Unlike Spelunky, there is nothing to spoil or memorise in a known seed beyond the target value, so seed leakage matters little.
2. **"Pricka", a precision mode: stop the meter at exactly X %.** Evidence: the timing sub-genre's retention edge.
   - **Design:** the meter rises with spin speed and falls on release, so the player must ease off and let go at the right moment. Score is the distance from the target, perhaps best of 3 attempts or a cumulative error over 5 targets.
   - **Build:** low, since it reuses the existing meter.
   - **Risks:** the meter's recovery curve must behave the same on every device. Use a fixed timestep, not one tied to frame rate, or results will differ between 60 Hz and 120 Hz screens. On a leaderboard it is easy to fake without server-side replay checks (Q5).
3. **"Lagom yr", a balance mode: keep the dizziness inside a moving band for N seconds.** This is "lagom" (just right) as a mechanic and fits the Swedish theme. Score is the time in band or the number of seconds outside it.
   - **Evidence:** no game-specific evidence found. It follows the same "control, not speed" logic as precision.
   - **Build:** low to medium (band animation, scoring).
   - **Risk:** keep the band movement gentle and respect calm mode.
4. **Ghost of your own best.** Store the angle trace of your personal-best record round locally and draw it as a translucent "ghost head", or a second meter needle, during the next run. Let the player turn it off. Evidence: Trackmania, Mario Kart and the toggle conventions above.
   - **Build:** low to medium. A 10-second trace at 60 samples a second is about 600 numbers and fits easily in localStorage.
   - **Privacy:** local-only, so no personal data leaves the device.
   - **Extension:** the challenge link could later carry a compressed ghost (the sharing researcher covers links).
5. **"Vänd!", a reversal mode: spin the other way on a visual or audio cue.** It tests reaction time and control.
   - **Build:** low.
   - **Risks:** cues must not rely on colour alone. Audio cues need autoplay handling on mobile.
   - **Evidence:** none found (Human Benchmark-style reaction tests were not researched).
6. **Rhythm or tempo mode: spin at a target tempo, such as one rotation per beat.**
   - **Build:** medium. Audio timing and latency on mobile web make fair scoring harder.
   - **Evidence:** none gathered.
   - **Risk:** it may be unfair across devices on a public leaderboard, so it may suit local-only play.
7. **Endurance mode: keep the meter above a threshold as long as possible.**
   - **Build:** low.
   - **Risks:** for children, very long sessions and repetitive finger or wrist strain. Cap it, for example at 60 seconds, and make reaching the cap a "win" rather than open-ended.
8. **Level or "boss" ladder ("Yrselstegen").** Ten fixed stages that mix the modes above, such as "Pricka 50 %", "Lagom for 8 s" or "Vänd! three times", ending in a "boss" stage with a tricky moving band. Clearing stages unlocks hats and backgrounds (Q3).
   - **Build:** medium (a stage definition table and UI).
   - **Risk:** keep it purely local with no leaderboard, which avoids cheating concerns entirely.
- **Not recommended:** anything weather-themed (hard constraint), and modes that need live multiplayer (cost and moderation; covered by another researcher).

### Gaps
- No evidence or analogues were found for balance, band-keeping, rhythm-spin or reversal mechanics in specific casual games.
- No controlled study of ghosts' motivational effect was found, only designer and player testimony.
- There is no data on daily-challenge retention for web toys other than Wordle's widely reported popularity. I found no numbers on Wordle's daily returning players.

---

## 3. Which progression and collection systems fit, and how do designers avoid dark patterns (streaks, FOMO) when children play?

### Takeaway
Streaks are effective mainly because of loss aversion. Duolingo says so openly, and a 2025–2026 study of 859 streak designs found they mostly count "did you open the app?" rather than any real progress. For a children's audience the safer pattern is **collection and achievement without loss**: hats, backgrounds and badges that are kept forever, plus "days played" counts that never reset. Avoid countdowns, "only today" offers and nagging. The UK Children's Code and EU consumer authorities' activity on games in 2025–2026 both point the same way.

### Cited Findings
**Streaks**
- Duolingo's own blog says its streak is designed to use loss aversion and that Streak Freezes keep learners going after a missed day. It claims learners who reach a 7-day streak are 3.6 times more likely to complete their course. This is a self-reported correlation, not proof that streaks cause completion. — [Duolingo blog: How the streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- Mobbin's study of 859 streak designs found that streaks "almost always" count days, not sessions, minutes or learning ("Just: did you open the app?"). It names four patterns that make a streak feel personal: hope, pattern completion, anthropomorphism and fear. It concludes that streaks "are very good at getting you to open the app. Whether you're progressing is a separate question", and notes that streak freezes exist because missing a day was designed in. The page's metadata and dates are somewhat inconsistent. — [Mobbin: Streaks are about losing](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs)
- Yu-kai Chou (gamification consultant) argues that past about 30 days a streak "becomes less about gaining something and more about not losing what they've built", and that "the fear of losing it is stronger than the joy of extending it." — [Yu-kai Chou: streak design and burnout](https://yukaichou.com/gamification-analysis/streak-design-gamification-motivation-burnout/); [Yu-kai Chou: art of streak design](https://yukaichou.com/gamification-study/master-the-art-of-streak-design-for-short-term-engagement-and-long-term-success/)
- UX critiques argue that streak freezes are only a partial fix for users who need longer breaks, and that a lost streak often becomes an exit point where users quit altogether. — [UX Collective: Reframing streaks on Duolingo](https://uxdesign.cc/3-reframing-streaks-on-duolingo-5-ideas-for-a-more-healthy-and-flexible-approach-to-language-8fd89545771e); [DEV Community: Why Duolingo's gamification works and when it doesn't](https://dev.to/pocket_linguist/why-duolingos-gamification-works-and-when-it-doesnt-1d4)
- Mind the Product has a piece on designing streaks for long-term growth (not read in detail). — [Mind the Product](https://www.mindtheproduct.com/designing-streaks-for-long-term-user-growth/)

**UK Age Appropriate Design Code (Children's Code), standard 13 "Nudge techniques"**
- Services should not use nudge techniques to lead children into giving extra personal data or weakening or switching off privacy protections. Nudges are defined as design features that steer users toward the designer's preferred path. — [ICO: 13 Nudge techniques](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)
- The code encourages "positive" nudges toward wellbeing, such as taking breaks, and tools like mid-level pause and save features. — [ICO: 13 Nudge techniques](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)
- The ICO's audit toolkit says organisations should weigh the impact of "dark" nudges that drive commercial benefit, such as in-game purchases, and that badges, notifications and recommendations should suit the child's age and not be overused. — [ICO audit toolkit: Nudge techniques](https://ico.org.uk/for-organisations/advice-and-services/audits/data-protection-audit-framework/toolkits/age-appropriate-design/nudge-techniques/)
- The ICO page says the guidance is under review because of the Data (Use and Access) Act, so its wording may change. — [ICO: 13 Nudge techniques](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)

**EU consumer authorities and NGOs on games**
- In a March 2025 field study, the German consumer organisation vzbv tested five games and platforms and found dark patterns in all five, including **countdowns and daily-play incentives**. vzbv took part in BEUC's "Game Over" action, which included a complaint to the European Commission in September 2024 against leading gaming providers. — [vzbv: Game over – how gaming providers manipulate users](https://www.vzbv.de/en/game-over-how-gaming-providers-manipulate-users); [vzbv paper PDF](https://www.vzbv.de/sites/default/files/2025-04/25-03-11_Paper_vzbv_Manipulative_design_unfair_practices_online_games.pdf)
- BEUC's February 2025 paper on children's online protection calls for the Digital Fairness Act (DFA) to include an open list of banned practices aimed at preventing digital addiction. Its December 2025 DFA position paper calls for widely used dark patterns to be added to Annex I of the Unfair Commercial Practices Directive, plus a general ban on dark patterns. — [BEUC X-2025-014](https://beuc.eu/sites/default/files/publications/BEUC-X-2025-014_Children_protection_online_in_the_EU.pdf); [BEUC X-2025-110](https://www.beuc.eu/sites/default/files/publications/BEUC-X-2025-110_Towards_the_Digital_Fairness_Act.pdf)
- The EU CPC Network published Key Principles on In-game Virtual Currencies on 21 March 2025, led by the Dutch ACM and the Norwegian Consumer Authority. They cover currencies bought with real money only; currencies earned through play are excluded. They are non-binding minimum requirements, with special attention to children. — [Reed Smith Q&A](https://www.reedsmith.com/articles/qas-on-the-eu-consumer-protection-authorities-joint-guidance-paper/); [European Commission news, 2025-06-03](https://commission.europa.eu/news-and-media/news/european-commission-hosts-stakeholders-talks-application-cpc-networks-key-principles-games-virtual-2025-06-03_en); [Gleiss Lutz](https://www.gleisslutz.com/en/know-how/new-guidelines-game-currencies-digital-consumer-protection-and-expanding-taboo-dark-patterns)
- A Lewis Silkin summary dated October 2026 reports a CPC action involving nine video-game companies, focused on loot boxes reachable by children, dark patterns and direct exhortations to children. — [Lewis Silkin, 2026-10-15](https://www.lewissilkin.com/insights/2026/10/15/eu-consumer-protection-network-launches-action-involving-nine-video-games-compani-102o5do)
- **Whether the DFA proposal has been formally tabled is unclear from the sources.** The European Parliament's legislative train lists it for Q4 2026. TheNextWeb reports "the European Commission proposed today the Digital Fairness Act", including a ban on loot boxes for minors and limits on manipulative interface design. A Council document references a DFA impact assessment from November 2026. The Cool Down reports adults would be able to switch off addictive features, and that EDRi criticised this as putting the burden on individuals. — [European Parliament legislative train](https://www.europarl.europa.eu/legislative-train/theme-protecting-our-democracy-upholding-our-values/file-digital-fairness-act); [TheNextWeb](https://thenextweb.com/news/eu-digital-fairness-act-loot-boxes-dark-patterns); [Council doc ST-15798-2026 ADD 4](https://data.consilium.europa.eu/doc/document/ST-15798-2026-ADD-4/en/pdf); [The Cool Down](https://www.thecooldown.com/?p=831104)
- Child-protection groups have asked for addictive features to be **off by default for children**. — [Child Helpline International letter to Commissioner McGrath, May 2026](https://childhelplineinternational.org/wp-content/uploads/2026/05/A-childhood-free-of-exploitation-digital-fairness-for-all-children-online_Letter-to-Commissioner-McGrath_DFA.pdf)

**Collections and achievements**
- Cookie Clicker shows that large achievement collections, optional "shadow" achievements and humorous descriptions keep dedicated players going without a fixed end. — [Cookie Clicker wiki](https://cookieclicker.wiki.gg/wiki/Achievement); [KeenGamer](https://www.keengamer.com/articles/guides/cookie-clicker-10-rarest-achievements-and-how-to-get-them)

### Inferences
- **Yr i bollen has a structural advantage:** it has no money, no virtual currency, no accounts and no push notifications. Most of the regulatory focus (paid currencies, loot boxes, commercial nudges) simply does not apply. The remaining risk is engagement pressure: streaks, countdowns, "only today" items and nagging.
- **Recommended progression systems, in priority order:**
  1. **More collectibles that are never lost.** Add more hats, plus faces or expressions, striped body patterns, sunburst background colour sets and "dizzy effects" such as stars or birds circling the head. Unlock them by skill or variety ("hit 50 % exactly", "play all modes once", "spin 100 counter-clockwise") rather than by time spent. Build cost is low: extend the existing hat system in localStorage. Show a collection screen ("Hattsamling 7/20") with silhouettes of locked items.
  2. **Badges or achievements ("Märken"), including a few humorous secret ones** in the spirit of Cookie Clicker's shadow achievements, such as the "Snurrig som en karusell" badge. Keep them local only. Low build cost.
  3. **A loss-free "days played" counter instead of a streak**, for example "Du har snurrat 12 dagar" or a calendar that fills in. It never resets and never warns. If a streak is wanted at all, use a weekly cadence ("played at least once this week") with automatic forgiveness, and never show "your streak is about to break". This follows the Mobbin and Chou analysis that streak pull comes from fear of loss, and vzbv's finding that daily-play incentives are a dark pattern.
  4. **Calendar events without FOMO.** Swedish calendar moments such as midsommar (a flower wreath hat), lucia (a candle crown), jul (a tomte hat), semla day or Halloween can be fun. To avoid FOMO, either (a) bring the item back every year on the same date, or (b) let it be unlocked at any time through a secret action, with the calendar date only a "free hint". Do not use countdown timers, since vzbv flagged countdowns. Low to medium build cost (date checks plus SVG art). No weather themes, so avoid snow, sun or rain motifs that read as weather.
  5. **Wellbeing nudges, as the ICO encourages.** After several rounds in a row, or a long session, show a gentle "Dags att landa? 🌀 Ta en paus" with the face recovering. This also fits the game's fiction: the head needs to stop spinning.
- **Avoid:** any purchase or currency, timed exclusives, notification permission prompts, loss messaging ("you'll lose…"), "variable reward" mystery boxes that resemble loot boxes (even free ones; a random hat drop from a box could look like a loot-box pattern to parents or regulators), and leaderboards that show children's full names (first names only is already a rule).

### Gaps
- I could not read the ICO code itself; the fetch was blocked. I believe the code's standard 5 ("detrimental use of data") also addresses features that use personal data to extend engagement, such as reward loops or personalised in-game advantages for longer play, but **this was not verified in this session** and should be checked in the [ICO code PDF](https://ico.org.uk/media/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services-2-1.pdf).
- None of the retrieved EU or DFA sources names **streaks** specifically. Whether streaks would count as "addictive design" under the DFA is unknown, and the DFA's formal status is unresolved, as noted above.
- I found no peer-reviewed causal evidence on streak freezes or on streaks' effect on children specifically. Most streak sources are company blogs or consultants.
- Swedish-specific guidance (for example from Konsumentverket or the Swedish Media Council) was not searched; the children and limits researcher may cover it.

---

## 4. What do game-design sources say about "juice" and game feel for small toys, and the risk of overdoing it?

### Takeaway
Juice means extra, redundant feedback: particles, screen shake, squash and stretch, sound and animation. It was popularised by Jonasson and Purho's 2012 talk "Juice it or lose it" and Jan Willem Nijman's "The Art of Screenshake". Some empirical support comes from CHI PLAY and CHI studies, including one where vibration (haptic) feedback improved player experience. Designers and researchers also warn that too much juice hides which feedback matters mechanically and can hurt clarity or immersion. That matters for a game that already rotates and wobbles.

### Cited Findings
- In "Juice it or lose it" (2012), Martin Jonasson and Petri Purho took a plain block-breaker and added juice step by step: particles, screen shake, sound, animations, ball trails, "anthropomorphisation" (giving objects faces and expressions) and screen colour. — [Uni Bayreuth lecture slides "Game Feel"](https://medienwissenschaft.uni-bayreuth.de/wp-content/uploads/GxD-10-Game-Feel.pdf); [Wikipedia: Game feel](https://Www.wikipedia.org/wiki/Game_feel)
- Jan Willem Nijman's (Vlambeer) "The Art of Screenshake" is the other canonical talk on the subject. — [Wikipedia: Game feel](https://Www.wikipedia.org/wiki/Game_feel)
- Hicks et al., "Juicy Game Design: Understanding the Impact of Visual Embellishments on Player Experience" (CHI PLAY 2019, pp. 185–197), define juiciness as "the provision of superfluous feedback". They studied it in a 40-participant study across two research games (Cuber, a Frogger clone, and Dungeon Descent, an FPS) and a follow-up study in a commercial game. — [CORE record](https://core.ac.uk/works/8641643); [Unpaywall DOI 10.1145/3311350.3347171](https://unpaywall.org/10.1145%2F3311350.3347171)
- Singhal and Schneider (CHI 2021) found that juicy vibrotactile (haptic) embellishments improved player-experience measures in a 38-participant Breakout study. — [University of Waterloo Haptic Experience Lab](https://uwaterloo.ca/haptic-experience-lab/projects/juicy-haptic-design-vibrotactile-embellishments-can-improve)
- A 2025 CHI PLAY-series paper, "Lushness in Game Design" (Meiners, Reich, Hicks et al.), studies non-interactive decorative embellishments and tests hypotheses on visual appeal and cognitive load. Results were not visible in the excerpts. — [KIT repository](https://publikationen.bibliothek.kit.edu/1000180225/158028424)
- An arXiv paper on interactivity argues that when effects fill the screen it becomes harder for players to tell which parts of the system matter mechanically. — [arXiv 2011.09201](https://arxiv.org/pdf/2011.09201)
- A GDC Europe talk by Folmer Kelly reportedly pushed back on "Juice it or lose it", arguing that heavy polish may cost immersion. Attribution comes from search snippets of Game Developer coverage, and I could not confirm which article. — [Game Developer: "Is your game juicy enough?"](https://gamedeveloper.com/design/video-is-your-game-juicy-enough-); [Game Developer: "Squeezing more juice out of your game design"](https://gamedeveloper.com/design/squeezing-more-juice-out-of-your-game-design-)
- Game Developer commentary argues that screen shake and similar effects are only relevant in specific situations. — [Game Developer: "6 mistakes that'll drain the juice out of your game"](https://gamedeveloper.com/design/6-mistakes-that-ll-drain-the-juice-out-of-your-game)

### Inferences
- **Yr i bollen already has "anthropomorphisation"** (a face that changes with dizziness), which was one of the juice steps in the 2012 talk. The cheapest high-value additions are:
  - **Squash and stretch** on the head at high angular speed (stretch along the direction of motion), with a small bounce when it is released.
  - **Milestone feedback** at the named levels: a short pop of particles such as stars or swirls, and a sound "boing".
  - **Feedback that carries information**, which matters most in the new modes: in precision mode, a "ping" when the meter enters ±2 % of the target; in balance mode, a soft colour edge when leaving the band. This follows the arXiv warning that feedback must keep the mechanically important signal readable.
- **Screen shake should be rare or absent here.** The whole character already rotates, so whole-screen shake adds motion-sickness risk and may hide the meter. Use it at most on a record or a "max dizzy" moment, and never in calm mode or under `prefers-reduced-motion`.
- **Haptics:** the CHI 2021 result supports short vibration pulses at milestones on devices that support it, as optional progressive enhancement. The sensors, sound and feel researcher covers browser support.
- **Rule of thumb for one person:** add one juice layer per mode, test it on a phone, and keep a single "effects: full / reduced / off" setting tied to the existing calm mode.

### Gaps
- I could not see the actual results of Hicks et al. (2019) or of the 2025 "Lushness" paper, so I cannot state the measured effect sizes or whether "too much" juice hurt outcomes.
- I found no controlled study showing that excessive juice or screen shake harms player experience. The overdoing-it argument rests on designer commentary and one theoretical paper.
- No sources were gathered on motion-sickness or photosensitivity thresholds (for example WCAG guidance on animation and flashes). This matters for a spinning visual aimed at children and should be checked.

---

## 5. What simple anti-cheat and fairness measures apply when the new modes put scores on a public leaderboard?

### Takeaway
For browser games the consensus is to **never trust a score the client submits**. The practical one-person approach is to (1) have the server issue a session token with a server-side start time, (2) have the client send an input trace rather than a score, so the server can recompute the result, (3) run plausibility checks against the game's physical limits, and (4) rate-limit and reject duplicate submissions. This raises the cost of cheating; it does not eliminate it, and bots that produce legal inputs remain possible.

### Cited Findings
- The core rule is that the client should never be the final authority on a score that matters. In a browser, the game logic, the current score and the network request that submits it are all visible and editable in developer tools, and obfuscation only slows casual tampering. — [DEV Community: Don't trust the score](https://dev.to/gowtham_r_2002/dont-trust-the-score-building-server-authoritative-validation-for-a-prize-based-mobile-game-246i); [Supercraft: Leaderboard cheating – validate scores server-side](https://crux.supercraft.host/blog/leaderboard-cheating-public-leaderboard-server-validation-2026/); [Playgama: Preventing cheating on HTML5 leaderboards](https://playgama.com/blog/business-faqs/how-to-prevent-cheating-on-client-side-leaderboards-in-html5/)
- Open Hexagon's anti-cheat has the client send its input sequence and RNG seed rather than a score. The server receives a start-of-game packet and an end-of-game replay packet, timed by the server clock, and re-simulates the run. Tampering with randomness or rules produces a mismatch, and the replay is rejected. — [GIGAZINE on Open Hexagon](https://gigazine.net/gsc_news/en/20211110-open-hexagon-against-cheet)
- One arcade-engine write-up has the backend re-simulate seed-generated obstacles and check that the claimed count and survival time fall within mathematical bounds. Bounds checks are described as defence in depth. — [HackerNoon: Building a tamper-proof 60 fps arcade engine](https://hackernoon.com/building-a-tamper-proof-60-fps-real-time-arcade-engine)
- A replay is only as trustworthy as the rule checks applied to it, because replaying a client-written event log without validating it just moves the trust problem. Resending a captured winning request should be rejected as a duplicate. — [DEV Community: Don't trust the score](https://dev.to/gowtham_r_2002/dont-trust-the-score-building-server-authoritative-validation-for-a-prize-based-mobile-game-246i)
- Replay validation does not stop bots that generate legal inputs. Server-side statistical analysis of input logs is a mitigation, and research applies machine learning to replay-based detection of fraudulent speedruns. — [arXiv: Tracer – forensic framework for detecting fraudulent speedruns from replays (2025)](https://arxiv.org/html/2509.10848v1)
- The goal is "not perfect prevention but raising the cost of cheating enough that it's not worth it". — [Supercraft](https://crux.supercraft.host/blog/leaderboard-cheating-public-leaderboard-server-validation-2026/)
- Classic and indie postmortems on leaderboard hacking exist. — [InformIT: Score list hacking](https://informit.com/articles/article.aspx?p=377318); [Unipop devlog: Re: Hacking the leaderboards](https://javacakegames.itch.io/unipop/devlog/306546/re-hacking-the-leaderboards)
- Known seeds can be practised: Spelunky players built a tool to regenerate the same levels from a seed. — [PC Gamer](https://pcgamer.com/spelunky-custom-seed-utility-lets-you-generate-and-repeat-your-own-set-of-levels)

### Inferences
These are concrete measures for yr.nu that fit a small serverless API with no accounts.
- **Session token:** `POST /start` returns `{runId, serverStart, seed, mode}`, signed with an HMAC. `POST /submit` must include the runId and is rejected if the elapsed server time is implausible (for example under 10 s or over 60 s for a 10-second round) or if that runId was already used.
- **Send a compact angle trace, not a score:** for example angle deltas at 30–60 Hz, about 300–600 small integers for 10 s. The server recomputes rotations from the trace and checks that:
  - no sample exceeds the existing max-speed cap;
  - there are no physically impossible jumps;
  - the trace covers the expected duration.
- **Precision, balance and daily modes are well suited to replay checking,** because the meter is a deterministic function of the angle trace when the client uses a fixed-timestep simulation. The server can reuse the same JavaScript function, for example by sharing one module between page and API.
- **Plausibility and bot heuristics:** perfectly constant angular speed, perfect circles or zero jitter suggest a script. Flag such runs for hiding rather than rejecting them outright, to avoid false positives on children.
- **Fairness across devices:** use a fixed timestep (not one tied to frame rate) and the same speed cap on mouse, trackpad and touch. Consider separate "touch" and "mouse" boards if touch players turn out to be systematically faster or slower. That is unverified and would need real data.
- **Daily challenge:** the seed can safely be public. There is little to memorise beyond the target, unlike in Spelunky. Without accounts, "one attempt" cannot be enforced, so either use honour-system wording or make the board "best of the day".
- **Rate limiting** per IP and per runId at the API, plus a cap on submissions per minute. How to store or hash IPs under GDPR belongs to the children, costs and limits researcher.
- **Moderation stays relevant** for first names on new leaderboards. A name filter already exists or is covered elsewhere.
- **Keep some modes local-only,** such as the boss or level ladder, rhythm and endurance. They need no anti-cheat at all, and local-only play also removes competitive pressure for younger children.

### Gaps
- No source specific to validating **drag or gesture traces**, as opposed to keypress replays, was found. The heuristics for spin traces above are my own inference.
- No data on how common leaderboard cheating is on small hobby web games, so the effort is hard to size.
- How browser and device differences (touch sampling rate, 60 vs 120 Hz) affect drag-based scores in practice was not researched.
