# Game design and ideas for yr.nu ("Yr i bollen"): highscore, replay, sharing, accessibility

Method note: research done 6 December 2026 with web search. Direct page fetches of w3.org and developer.mozilla.org failed (hosts not reachable from this session), so every W3C/MDN claim below comes from search-engine summaries of those pages and should be checked against the live pages before it is quoted as exact wording. Findings marked "code" come from reading the toy itself, [/home/user/ipo-tracker/yr-nu/index.html](/home/user/ipo-tracker/yr-nu/index.html), with line numbers.

## 1. Scoring and highscore design: which score is fair, which boards, own rank, near-miss feedback, how casual web games present leaderboards

### Takeaway
The current record (top instantaneous speed) cannot carry a public list: button and keyboard input are unclamped, so anyone can mash "Snurra!" or hold an arrow key to an arbitrarily high "record". The fairest public score is total revolutions in a fixed 10-second round that counts only dragged rotation (or input-normalised rotation), shown on a daily board plus an all-time board, with the player's own rank and the neighbours just above. Any client-side score can be faked, so a hobby list should accept some cheating and limit damage with plausibility caps, server-side writes, and periodic resets.

### Cited Findings
**How the toy scores today (code)**
- The record is `Math.abs(vel)/360` (revolutions per second), saved to localStorage key `yr-rekord` whenever it beats the old record by 0.05 and the player is not dragging. — [index.html lines 311, 342](/home/user/ipo-tracker/yr-nu/index.html)
- Drag input is clamped to ±2600 °/s, which is 7.2 rev/s. — [index.html line 287](/home/user/ipo-tracker/yr-nu/index.html)
- But `kick()` (the "Snurra!" button adds 540 °/s per click, the "Upp och snurra" button 720, the six "Snurra så här" cards 250–900) and the arrow keys (±180 °/s per keydown, including auto-repeat) add speed with no clamp, so speed and the record are unbounded. — [index.html lines 293–304](/home/user/ipo-tracker/yr-nu/index.html)
- Free spin decays as `vel *= exp(-0.55·dt)` (about 42% lost per second). — [index.html line 309](/home/user/ipo-tracker/yr-nu/index.html)
- The dizziness meter `d` rises by `rps·22` per second and falls by 2 per second (9 below 0.3 rev/s). It caps at 100, so above about 0.41 rev/s the meter climbs and sits at 100 ("Helt yr" is 80 % and up). — [index.html line 312](/home/user/ipo-tracker/yr-nu/index.html)

**Leaderboard psychology (research)**
- Absolute leaderboards show everyone's exact position. Relative leaderboards show only a player's nearest neighbours. Studies compare the two, and the evidence on which works better is thin and mixed. — [HKU study (PDF)](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf); [Na & Han 2023, Internet Research](https://www.emerald.com/insight/content/doi/10.1108/intr-12-2021-0897/full/html)
- A recurring concern: high ranks raise motivation and low ranks hurt it. In Na & Han's absolute-board study the top third were more intrinsically motivated, but that did not mean more engagement. In the relative-board study, motivation and engagement were equal across ranks. — [Na & Han 2023](https://www.emerald.com/insight/content/doi/10.1108/intr-12-2021-0897/full/html)
- Gamification writers Zichermann and Lindner recommend relative leaderboards so that players near the bottom compare themselves with people close to them. A citizen-science study notes that relative boards take more work to build. — [Leaderboard Effects on Player Performance in a Citizen Science Game (arXiv)](https://arxiv.org/pdf/1707.03704)
- In a health-wearables study, leaderboard size mattered as well as rank. — [arXiv 2301.02767](https://arxiv.org/pdf/2301.02767)

**Near-miss feedback**
- Clark et al. (2009, *Neuron*): near-misses in a slots-like game raised the urge to keep playing more than ordinary losses did, and activated win-related reward circuitry. Players also rated near-misses as more unpleasant than plain losses. — [J Gambling Studies 2016 (citing Clark 2009)](https://link.springer.com/article/10.1007/s10899-016-9611-0); [PMC4510820](https://pmc.ncbi.nlm.nih.gov/articles/PMC4510820)
- A 2022 UBC replication reproduced the motivation effect but found the opposite direction for the "unpleasant" (valence) effect. — [UBC thesis, Palmer 2022](https://open.library.ubc.ca/cIRcle/collections/24/items/1.0417326)
- A Candy Crush study (Larche et al. 2017) found near-misses raised both the urge to continue and frustration. — [Review in Int J Mental Health & Addiction 2019](https://link.springer.com/article/10.1007/s11469-019-00070-9)

**Cheating on browser leaderboards**
- If the browser computes and sends the score, cheating cannot be fully stopped. Only a fully server-authoritative game is uncheatable. — [Construct forum](https://construct.net/en/forum/construct-3/general-discussion-7/protect-leaderboard-high-153867); [Unity Discussions](https://discussions.unity.com/t/preventing-fake-score-submissions/1528096)
- Mitigations in the sources:
  - Replay or recompute the run on the server from logged inputs and timing. — [Playgama guide](https://playgama.com/blog/business-faqs/how-to-prevent-cheating-on-client-side-leaderboards-in-html5/); [gamedev.net](https://www.gamedev.net/forums/topic/643789-how-to-prevent-cheating-in-html5-game/5073633/)
  - Reject scores above a plausible maximum, and reset boards periodically so exploiters don't stay on top forever. — [Roblox DevForum](https://devforum.roblox.com/t/prevention-on-remote-exploiting/312566)
- CrazyGames' SDK encrypts scores before submitting them. The server always answers "success" and validates in the back end, so cheaters get no feedback. — [CrazyGames leaderboard docs](https://docs.crazygames.com/sdk/leaderboards-client/)
- A Firebase post shows a leaderboard on a forked HTML5 game hacked in minutes because the client could write to the database directly. Only server/admin-only writes prevent this. — [firebase-talk](https://groups.google.com/g/firebase-talk/c/ATd7CaqF3E4)
- Consensus for casual indie games: accept some cheating, keep the write path off the client, and add plausibility checks. Full validation is only worth it when there are prizes. — [Playgama guide](https://playgama.com/blog/business-faqs/how-to-prevent-cheating-on-client-side-leaderboards-in-html5/)

**How popular casual games frame play and boards**
- Wordle has one puzzle per day, the same for everyone. Josh Wardle said this gave the game a social side, because people could talk about the same word on the same day. — [Game Developer, GDC 2022 coverage](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- .io games (Agar.io, Slither.io) are built around instant, no-signup, bite-sized play with simple controls. Their popularity was boosted on Twitch. — [GameSkinny](https://www.gameskinny.com/opinion/why-are-io-games-so-popular/); [PC Gamer](https://pcgamer.com/agario-the-dot-gobbling-browser-game-thats-a-hit-on-twitch)

### Inferences
**Comparing the three candidate scores**
- **Top speed (current record):** broken as a public score.
  - It is unbounded through buttons and keys (see code above).
  - Even with drag only, it rewards one hard flick, and every serious player soon hits the 7.2 rev/s clamp, so the board fills with ties.
  - It can stay as a fun personal stat.
- **Total revolutions in a fixed 10-second round** ("Snurrtestet"): best choice.
  - It rewards sustained effort over 10 seconds, like the popular clicks-per-second tests.
  - It has a natural start and end, which makes a clear moment to enter a name and share.
  - Rules: count only angle dragged by the pointer, or clamp each input source, and disable "Snurra!", the cards and the arrow keys during the round.
  - Show a visible 3-2-1 countdown and the 10-second timer.
  - A theoretical cap exists (7.2 rev/s × 10 s = 72 rev at the drag clamp), so the server can reject anything above about 72. Realistic human scores will be lower.
  - Mouse, touch and trackpad give different results. Option: either one board with an input icon next to each name, or separate "touch" and "mus" boards.
- **Time kept at maximum dizziness:** poor as a competitive score.
  - With the current meter, any speed over about 0.41 rev/s keeps `d` climbing to 100. One 2600 °/s flick decays to 0.3 rev/s only after about 5.8 s, and occasional clicks hold it indefinitely.
  - So it measures patience, not skill, and rounds have no natural end.
  - It could become a precision mode instead, for example "keep the meter inside the *Yr i bollen* band (60–79 %) as long as possible". That rewards control rather than mashing.
- **Keyboard players:** if the round counts only dragging, keyboard-only players are shut out. Offer a keyboard variant, for example alternating ← → presses with each pair worth a fixed angle, and either put it on its own board or label it.

**Boards to show**
- "Idag" (resets at midnight Europe/Stockholm), "Veckan", and "Alla tider". Daily and weekly boards give newcomers a realistic chance and quietly retire cheated scores.
- Show the top 10, then the player's own row with rank ("Du är nr 143 idag") and the 2–3 names just above (the relative-board idea).

**Near-miss feedback**
- Make it positive and concrete: "0,8 varv från plats 10 idag!" or "Bara 1,2 varv från ditt rekord".
- Avoid slot-machine-style manufactured near-misses. The research comes from gambling, and the toy will attract children.

**Name entry**
- Short nickname (for example 2–12 characters, or arcade-style 3 initials).
- No email or account. Remember the last name in localStorage.
- A simple word filter plus a way to report or remove names. Free-text names on a public list attract rude entries.

### Gaps
- No source found on how neal.fun or Wordle present leaderboards. Neither has a global public leaderboard as far as the search showed. Wordle shows personal stats and streaks, which I did not verify in this session.
- No primary data on realistic human drag speeds (rev/s) for setting plausibility caps. This needs playtesting.
- No source checked on GDPR treatment of nicknames on a public highscore list run by a private Swedish hobbyist. Worth a separate check with IMY guidance before collecting names.

## 2. Features that drive replay and sharing: daily challenge, share text/image, achievements, unlockables, sound, haptics, gyroscope, challenge-a-friend links

### Takeaway
The proven, cheap sharing mechanic is Wordle-style: a short, spoiler-free text with an emoji "picture" of the result, produced by one button, plus one shared daily challenge so everyone compares the same thing on the same day. Web Share (`navigator.share`) covers the phone share sheet, with clipboard copy as the fallback. Haptics only work on Android (iOS Safari has no Vibration API). Gyroscope control needs an iOS permission prompt and raises a real-world fall risk on a dizziness toy, so both are lower priority.

### Cited Findings
**Daily challenge and share text (Wordle)**
- Wordle's emoji grid came from players. A group in New Zealand typed out emoji grids by hand, and Wardle then built a copy-results button (December 2021). — [TechCrunch](https://techcrunch.com/?p=2256733); [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle); [The Spinoff](https://thespinoff.co.nz/media/13-01-2022/those-coloured-boxes-on-twitter-are-new-zealands-fault)
- The grid let people share how they did without spoiling the answer, which is widely credited for the spread on Twitter. — [NPR](https://www.npr.org/2022/01/14/1072980440/a-simple-word-game-is-the-newest-social-media-phenomenon); [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)
- One reported figure: players grew from about 90 to over 300,000 within about two months of the share feature. This is a secondary source, so treat it as approximate. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)
- One puzzle per day, the same for everyone, created the social side (talking about the same word on the same day). Wardle called this a huge part of the game and said it was not intentional. He said he is suspicious of apps that want endless attention. — [Game Developer](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- His GDC 2022 talk was titled "Wordle: Doing the Opposite of What You're Meant To". — [GDC news](https://gdconf.com/news/wordle-creator-heads-gdc-2022-talk-about-his-surprise-smash)
- Second-hand summary: one puzzle a day creates scarcity and limits play to about three minutes a day. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)

**Bragging rights from a unique result (Infinite Craft)**
- Infinite Craft labels a combination nobody has made before as a "First Discovery". Players treat it as a bragging right and post screenshots. — [Destructoid](https://www.destructoid.com/how-does-first-discovery-work-in-infinite-craft/); [Twinfinite](https://twinfinite.net/guides/what-does-first-discovery-mean-infinite-craft/); [Dot Esports](https://dotesports.com/general/news/how-to-get-a-first-discovery-in-infinite-craft)

**Web Share API**
- Web Share became a W3C Recommendation in 2023. It defines `navigator.share()` and `navigator.canShare()` for sharing text, links and files to a destination the user picks. — [W3C Web Share API](https://www.w3.org/TR/web-share/)
- `share()` requires a user gesture (transient activation). `canShare()` does not. — [W3C Web Share API](https://www.w3.org/TR/web-share/)
- Feature-detect it, and serve over HTTPS. — [web.dev: How to share files](https://web.dev/articles/files/share-files)
- Support for sharing *files* (for example a PNG result card) is less uniform than for text and URL sharing. The search summary was unclear on Safari and Firefox file support. — [web.dev: How to share files](https://web.dev/articles/files/share-files)

**Haptics (Vibration API)**
- Safari on iOS is listed as not supporting the Vibration API, through iOS 26.x. — [caniuse: Vibration](https://caniuse.com/vibration)
- The W3C implementation report says WebKit never shipped the API and formally opposes it. All tests failed on iOS 17.4.1. — [W3C Vibration implementation report](https://w3c.github.io/vibration/reports/implementation.html)
- Because every iOS browser runs on WebKit, Chrome and Firefox on iOS lack it too. — [web-haptics library docs](https://www.mintlify.com/lochie/web-haptics/advanced/browser-support)
- An MDN compat-data issue claims it now works on iOS. That claim is unverified and conflicts with the above. — [mdn/browser-compat-data #29166](https://github.com/mdn/browser-compat-data/issues/29166)
- Practice: feature-detect with `'vibrate' in navigator` and fall back silently. — [caniuse: navigator.vibrate](https://caniuse.com/mdn-api_navigator_vibrate)

**Gyroscope (DeviceOrientation)**
- On iOS, `DeviceOrientationEvent.requestPermission()` must be called directly from a user gesture. Developers report that `click` or `touchend` works but `touchstart` does not. — [Apple Developer Forums](https://developer.apple.com/forums/thread/128376); [MDN requestPermission](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static)
- From iOS 13, Safari needs HTTPS (a secure context) as well as the permission prompt. — [A-Frame docs](https://aframe.io/docs/1.2.0/components/device-orientation-permission-ui.html); [W3C public-geolocation list](https://lists.w3.org/Archives/Public/public-geolocation/2019Nov/0002.html); [WebKit bug 203287](https://bugs.webkit.org/show_bug.cgi?id=203287)
- caniuse lists iOS Safari support for `requestPermission` only from 14.5, which conflicts with the iOS 13 sources above. — [caniuse](https://caniuse.com/mdn-api_deviceorientationevent_requestpermission_static)
- Known quirks:
  - A permission request routed through a Web Worker `postMessage` round-trip is denied. — [WebKit bug 269706](https://bugs.webkit.org/show_bug.cgi?id=269706)
  - The method was missing inside cross-origin iframes on iOS 14. — [WebKit bug 221399](https://bugs.webkit.org/show_bug.cgi?id=221399)

**Analogous toy**
- Google Search hid a fidget spinner from June 2017: search "spinner", swipe to spin or tap "Spin", with a toggle to a number wheel. Coverage treated it as a novelty distraction, with no scoring. — [Search Engine Land](https://searchengineland.com/google-adds-fidget-spinner-basket-easter-eggs-277473); [9to5Google](https://9to5google.com/2017/06/20/google-search-virtual-fidget-spinner/); [The Next Web](https://thenextweb.com/news/google-virtual-fidget-spinner-search)

### Inferences
**Daily challenge, "Dagens snurr"**
- Everyone gets the same thing for the day:
  - a daily twist (a hat, a heavier or lighter head, the head "slipping"), or
  - a precision target such as "stanna exakt på 3,0 varv/s" or "håll dig i *Yr i bollen* i 5 sekunder".
- It resets at midnight Swedish time, with a daily board and a streak counter in localStorage.
- No server is needed for the challenge itself if the day number seeds the variant.

**Share text**
- Spoiler-free and short, in Swedish, with an emoji version of the dizziness meter. For example:
  `yr.nu 😵‍💫 6 dec · 31,4 varv på 10 s · 🟪🟪🟪🟪🟪 Helt yr! 🤪 Slå mig: yr.nu/?mot=31.4` (avoid 🌀, which Unicode names "cyclone", a weather symbol; see the theme guard in question 5)
- Use `navigator.share({text,url})` on phones and `navigator.clipboard.writeText` on desktop ("Kopierat!").
- A PNG "result card" of the spiral-eyed head is nicer, but file sharing support is patchier. It can wait.

**Challenge-a-friend link**
- Format: `yr.nu/?mot=31.4&av=Kim` (score and name in the URL; no server needed).
- It shows "Kim snurrade 31,4 varv – slå det!" and a ghost marker on the meter, and the result screen says whether you won.
- Server-free, so it works even before a global board exists. Cheating only fools a friend.

**Achievements and unlockables (localStorage)**
- Tie them to the toy's own vocabulary:
  - Reaching "Yr i mössan" for the first time unlocks a *mössa* (beanie).
  - The THINGS cards become badges ("Karusellen", "Kontorsstolen", "Piruetten").
  - "Yrvaken" for playing before 07:00, "Åt andra hållet" for 10 turns counter-clockwise, "Lugna ner" for calming from Helt yr to 0.
- Hats visible in the shared result add identity without accounts. Infinite Craft's "First Discovery" shows that a unique, displayable result gets posted.

**Sound**
- A rising "wheee" (a Web Audio oscillator whose pitch follows rev/s), a "boing" on release, a fanfare on a new record.
- Off by default or behind a mute toggle, since browsers generally block audio until a user gesture (not verified in this session).

**Haptics**
- An Android-only bonus: a short `navigator.vibrate(10)` tick per revolution, capped so it does not buzz continuously, plus a pattern on a new record. iOS players get nothing, so nothing important can depend on it.

**Gyroscope**
- "Snurra med mobilen" (turn the phone or yourself) is on-theme but risky:
  - The player physically spins, so they can fall or drop the phone.
  - It needs an iOS permission button.
  - It does not fit a fair drag-based board.
- If built, make it a separate, unranked party mode with a clear safety note ("Stå på mjukt underlag, håll i mobilen, sluta om du mår illa").

### Gaps
- No source found measuring the share-rate uplift from result images vs emoji text.
- Browser autoplay rules for Web Audio were not verified in this session (MDN unreachable).
- Whether the Vibration API needs "sticky" user activation could not be confirmed from MDN directly.
- Current Safari/Firefox support for `navigator.share` with files was not confirmed (caniuse not fetched).

## 3. Examples of viral single-page web toys and what made them spread, including Swedish or Nordic examples

### Takeaway
Recent web-toy hits spread through a one-sentence premise, zero-friction play (no signup), an escalating or absurd twist that is fun to watch (streamers), and a personal, screenshot-able result (Wordle's grid, Infinite Craft's "First Discovery"). No Swedish viral web toy case study was found. The nearest Swedish evidence is Wordle clones (ordlig.se, Ordel) whose daily results Swedish forum users posted to each other.

### Cited Findings
**neal.fun**
- Neal Agarwal's neal.fun hosts cult-favourite browser toys such as The Password Game and Infinite Craft. — [Working Theorys interview preview](https://www.workingtheorys.com/p/the-craft-neal-agarwal); [Wikipedia: Neal Agarwal](https://en.wikipedia.org/wiki/Neal_Agarwal)
- In 2019 Agarwal said "social media and mobile apps ate everything up, and the web became boring again". His aim was to explore what the modern web can do. — [It's Nice That](https://www.itsnicethat.com/articles/neal-agrawal-digital-151019)
- Many of his works parody internet conventions or are educational. — [Wikipedia: Neal Agarwal](https://en.wikipedia.org/wiki/Neal_Agarwal)
- A blogger argues they spread because they feel like toys rather than "real" games. The same post claims about 2 million players a month. Both are secondary and unverified. — [Gameplay Dev Substack](https://gameplaydev.substack.com/p/this-solo-web-game-dev-went-viral)

**The Password Game**
- Released 27 June 2023 with a 15-second teaser tweet that got over 11,500 retweets. — [Wikipedia: The Password Game](https://en.wikipedia.org/wiki/The_Password_Game); [Know Your Meme](https://knowyourmeme.com/memes/subcultures/the-password-game)
- Over one million visits on day one, according to the developer, and more than 10 million plays since. — [Wikipedia: The Password Game](https://en.wikipedia.org/wiki/The_Password_Game)
- Streamers spread it. Kitboga got phone scammers to play it, and one spent three hours on it. — [Know Your Meme](https://knowyourmeme.com/memes/subcultures/the-password-game)

**Infinite Craft**
- Released 31 January 2024. One Know Your Meme page gives a conflicting date. — [Know Your Meme: Infinite Craft](https://knowyourmeme.com/memes/sites/infinite-craft)
- By 2 February 2024 players were crafting nearly 1,000 items per second. — [Know Your Meme: Infinite Craft](https://knowyourmeme.com/memes/sites/infinite-craft)
- The "First Discovery" label drove screenshot sharing and bragging. — [Destructoid](https://www.destructoid.com/how-does-first-discovery-work-in-infinite-craft/); [Twinfinite](https://twinfinite.net/guides/what-does-first-discovery-mean-infinite-craft/)
- First Discoveries became rarer as more people played, so early players had the advantage. — [Dot Esports](https://dotesports.com/general/news/how-to-get-a-first-discovery-in-infinite-craft)

**Wordle**
- Built by Josh Wardle for his partner and released publicly in October 2021. It went viral after the copy-emoji-results feature in December 2021. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle); [TechCrunch](https://techcrunch.com/?p=2256733)
- It was designed with no thought to monetisation. — [Game Developer](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- BuzzFeed traced the viral spread to a New Zealand group chat. — [BuzzFeed News](https://www.buzzfeednews.com/article/stefficao/how-wordle-went-viral-strategy)

**Agar.io and other .io games**
- A simple core loop: the bigger you get, the bigger a target you become. Instant browser play. Hits on Twitch. — [PC Gamer](https://pcgamer.com/agario-the-dot-gobbling-browser-game-thats-a-hit-on-twitch); [GameSkinny](https://www.gameskinny.com/opinion/why-are-io-games-so-popular/)

**Google's spinner Easter egg (2017)**
- A spin-on-swipe toy hidden behind the search "spinner". Discovered by a Reddit user and widely reported as a time-waster during the fidget-spinner craze. — [9to5Google](https://9to5google.com/2017/06/20/google-search-virtual-fidget-spinner/); [Search Engine Land](https://searchengineland.com/google-adds-fidget-spinner-basket-easter-eggs-277473)

**Swedish examples**
- Swedish Wordle clones: ordlig.se, with Sweclockers forum users posting daily results, and the app/web game Ordel ("gissa dagens ord" in 6 tries). Swedish press covered Wordle as a browser game. — [Sweclockers forum](https://www.sweclockers.com/forum/post/19487015); [App Store: Ordel](https://apps.apple.com/app/id1614693887); [M3](https://www.m3.se/article/1844848/wordle.html)

### Inferences
**Common ingredients**
1. One-line premise (Yr i bollen already has this: "spin the head until it's dizzy").
2. Instant play, no login.
3. A result that is personal and screenshot-able.
4. Something absurd or escalating that is fun to watch or stream. The spiral eyes, tongue and stars already do this; a 10-second "Snurrtestet" with a dramatic final screen would amplify it.
5. A shared daily moment.

**Swedish angle**
- Swedes clearly adopted the daily-result-sharing ritual (Wordle clones).
- A Swedish-language share text with an untranslatable pun ("yr i mössan", "yr i bollen") is a hook in itself.
- The Google spinner shows that a spinning toy alone gets a burst of curiosity but no lasting return. Scoring and a daily hook are what turn novelty into habit.

### Gaps
- No Swedish or Nordic viral single-page web toy with a documented spread story was found in the searches made (only Wordle clones).
- No first-hand interview found in which Neal Agarwal explains what makes his toys spread. The fuller interviews appear paywalled or unindexed.
- No hard numbers found on share rates or return rates for neal.fun toys.

## 4. Accessibility and safety for a spinning, motion-heavy toy: vestibular disorders, WCAG 2.3.3, prefers-reduced-motion, flashing (2.3.1), warnings and a calm mode

### Takeaway
The toy already honours `prefers-reduced-motion` well: it starts still, and stops the background, body sway and letter wobble. Three gaps remain:
1. No on-page motion switch for people who have not set the OS preference.
2. A background that rotates forever on load (WCAG 2.2.2, Level A, needs a way to pause it).
3. In light mode, the rotating sunburst makes alternating light and dark stripes pass any point several times per second once the head spins (more than 3 per second from about 0.6 rev/s). By my own reading of the code, this may break the WCAG 2.3.1 general-flash threshold over a large area and should be tested.

The head's spin is essential (it is the toy), but the large-field background rotation is decorative and is exactly the kind of motion vestibular guidance warns about.

### Cited Findings
**WCAG on motion**
- WCAG 2.3.3 Animation from Interactions (Level AAA): motion animation triggered by interaction can be disabled unless the animation is essential to the function or information. — [W3C Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html); [w3c.github.io draft](https://w3c.github.io/wcag/understanding/animation-from-interactions.html)
- The intent names people with vestibular disorders and lists reactions to non-essential motion: distraction, dizziness, headaches and nausea. — [W3C Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- Sufficient technique C39: use the CSS `prefers-reduced-motion` query to prevent motion. — [W3C Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- Practitioner guidance adds:
  - Offer a manual on-page control, since many users never find the OS setting. — [Silktide](https://silktide.com/?p=39935); [Stark](https://getstark.co/wcag-explained/operable/seizures-and-physical-reactions/animation-from-interactions)
  - Keep everything working with animation turned off. — [Silktide](https://silktide.com/?p=39935); [Stark](https://getstark.co/wcag-explained/operable/seizures-and-physical-reactions/animation-from-interactions)
  - What counts as "animation" is debated among practitioners. — [WebAIM list](https://webaim.org/discussion/mail_message?id=45980)
- WCAG 2.2.2 Pause, Stop, Hide (Level A) covers motion the page starts by itself. 2.3.3 covers motion caused by the user's interaction. — [W3C Understanding 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide); [W3C Understanding 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions)
- The University of Michigan's vestibular guidance cites 2.2.2 and 2.3.3 as the relevant criteria. — [U-M: Accommodating Vertigo and Vestibular Disorders](https://teamdynamix.umich.edu/TDClient/30/Portal/KB/PrintArticle?ID=14019)

**Vestibular design guidance**
- Spiralling or spinning movement can make people with vestibular disorders lose balance or vertical orientation. WebKit's own example is a spinning starfield that stops spinning under `prefers-reduced-motion`. — [WebKit: Responsive Design for Motion](https://webkit.org/blog/7551/responsive-design-for-motion/)
- Large-scale movement, where an object moves across a large part of the screen, is the most likely to trigger symptoms. — [A List Apart: Designing Safer Web Animation for Motion Sensitivity](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity)
- Offer an on-page motion toggle, possibly with motion off by default. Give a way to pause, stop or hide non-essential motion, and ask whether each movement is essential. — [web.dev: Animation and motion](https://web.dev/learn/accessibility/motion)

**Large rotating fields (optokinetic research)**
- A rotating striped surround (optokinetic drum) produces circular vection, an illusion of self-rotation, and is a standard way to provoke motion sickness. — [Wikipedia: Optokinetic drum](https://en.wikipedia.org/wiki/Optokinetic_drum)
- Projected screens and computer-generated scenes give similar results to a physical drum. — [HKUST VIMS 2007 paper](https://www.ieda.ust.hk/dfaculty/so/pdf/Pages77-88-VIMS2007.pdf)
- Peripheral motion is reported as the main cause of circular vection. — [Perception paper (search summary; exact attribution not verified)](https://journals.sagepub.com/doi/abs/10.1068/p5062)
- Looking at a fixed stationary point reduced sickness, though not vection. — [Southampton eprints (search summary; exact attribution not verified)](https://eprints.soton.ac.uk/10610/)
- Whether vection itself causes the sickness is disputed. — [PLoS One 2017](https://doi.org/10.1371/journal.pone.0175305.g001)

**WCAG on flashing**
- WCAG 2.3.1 Three Flashes or Below Threshold (Level A): no more than three general flashes and/or three red flashes in any one-second period. Alternatively, the flashing area stays below the threshold. — [W3C Understanding 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)
- Area rule: the reference is a 341×256 px block (about 10° of the visual field on a 1024×768 screen). Under technique G176, a single flashing area smaller than 21,824 px² (25 % of that block) passes. — [W3C Technique G176](https://www.w3.org/WAI/WCAG21/Techniques/general/G176)
- How a general flash is defined:
  - WCAG 2.0: a pair of opposing relative-luminance changes of 10 % or more, where the darker state is below 0.80.
  - The WCAG 2.2 Understanding page instead cites ITU-R BT.1702: a change of 20 cd/m² or more, with the darker state below 160 cd/m².
  - A red flash is any transition to or from saturated red. — [W3C Understanding 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html); [WCAG 2.0 Understanding](https://www.w3.org/WAI/WCAG20/Understanding/three-flashes-or-below-threshold)
- 2.3.2 Three Flashes (Level AAA) bans more than 3 flashes per second whatever the size. — [W3C Understanding 2.3.2](https://www.w3.org/WAI/WCAG21/Understanding/three-flashes.html)

**What the toy does today (code)**
- With reduced motion on, the toy starts with speed 0 and dizziness 0. Otherwise it auto-starts at 220 °/s (about 0.6 rev/s) and 32 % dizziness on load. — [index.html line 274](/home/user/ipo-tracker/yr-nu/index.html)
- The sunburst rotates by `-ang·0.35 + t·6` degrees, so it turns 6°/s forever even when the head is still, and at 35 % of the head's speed while spinning. Reduced motion disables this, plus the body sway and letter wobble. — [index.html lines 317–318, 335](/home/user/ipo-tracker/yr-nu/index.html)
- When dizziness reaches 45 % or more, the spiral eyes rotate at 540°/s (1.5 rev/s) even under reduced motion, because the `still` flag is not applied to them. — [index.html line 322](/home/user/ipo-tracker/yr-nu/index.html)
- The orbiting stars and their spin also ignore reduced motion. — [index.html lines 331–333](/home/user/ipo-tracker/yr-nu/index.html)
- The sunburst has 28 wedges, 14 of them darker (`--b2` on `--b1`). In light mode these are #ffc21f on #ffdc5e. — [index.html lines 23–24, 252–255](/home/user/ipo-tracker/yr-nu/index.html)
- The "Lugna ner" button stops the head's rotation but not the background's time-based rotation. — [index.html lines 301, 317](/home/user/ipo-tracker/yr-nu/index.html)

### Inferences
**Possible flash problem in light mode (my own calculation; needs testing)**
- Relative luminance of the wedge colours: #ffdc5e is about 0.733 and #ffc21f about 0.599. The difference (0.133) is over 10 %, and the darker colour is under 0.80, so each light-to-dark-to-light pass counts as a "general flash" under the WCAG 2.0 definition.
- In dark mode (#24143d vs #301b52, about 0.012 vs 0.020) it does not count.
- One light-plus-dark wedge pair spans 25.7°, and the burst turns at 0.35 × 360° × rev/s. A fixed point therefore sees about 4.9 × (head rev/s) light/dark cycles per second:
  - about 3 per second at the on-load speed (0.6 rev/s),
  - about 15 per second at 3 rev/s,
  - about 35 per second at the 7.2 rev/s drag clamp.
- The area outside the centre's softening circle covers most of the stage, well above the 21,824 px² area limit on a laptop.
- At 60 fps the burst moves more than one wedge width per frame above about 6 rev/s, so it will also strobe (wagon-wheel effect).
- This is a plausible WCAG 2.3.1 (Level A) failure in light mode and should be checked with a flash-analysis tool (for example the free PEAT tool or a Harding-style test).
- Cheap fixes:
  - lower the wedge contrast,
  - cap the burst's rotation speed so a point sees fewer than 3 cycles per second (≤ about 0.6 rev/s-equivalent),
  - or freeze or blur the burst above a speed threshold.
- The head itself is small. An eye is roughly 60 px across, far below the area limit, so the eyes sweeping past are likely fine. Do not add full-screen "record!" flashes or background colour strobes.

**Vestibular risk ranking for this toy**
- The rotating sunburst (a large-field, peripheral rotation, like an optokinetic drum) is the riskiest element and the least essential.
- After it come the body sway and the wobbling title.
- The head spin is user-initiated and is the point of the toy, so it counts as "essential" under 2.3.3. It still deserves a gentle option.

**Calm mode ("Lugnt läge")**
- A visible toggle near the meter, remembered in localStorage, defaulting to on when `prefers-reduced-motion: reduce` is set.
- In calm mode:
  - background static,
  - no sway or letter wobble,
  - spiral eyes and stars static (drawn, not rotating),
  - the head still turns while dragged but with a lower speed cap,
  - the meter and the score still work.
- The current reduced-motion branch is most of this already, except the spiral eyes and the stars.

**Auto-start and WCAG 2.2.2**
- The page starts moving on load, and the background rotates forever. Under 2.2.2 this needs a pause/stop control; the calm-mode toggle can serve.
- Consider starting still for everyone and letting the first drag start the fun.

**Short, friendly warning**
- Before the 10-second round or any gyro mode, for example: "Snurrigt! Kan ge yrsel eller illamående. Känsliga för rörelse eller blinkande ljus: välj Lugnt läge."
- During a sustained "Helt yr" state, a suggestion to look at a fixed point and take a break. Fixation reduced sickness in optokinetic studies.

**Physical safety**
- Any mode where the player physically spins (gyro) needs explicit "sit down / clear space" advice. The toy's audience includes children.

**Accessibility beyond motion**
- Keep the keyboard path for the new round (see question 1).
- Announce results with an `aria-live` region ("Du snurrade 31,4 varv – plats 12 idag").
- Keep focus visible on the name-entry form.

### Gaps
- Live W3C and MDN pages could not be fetched (network restriction in this session). Exact quotations should be verified, and w3.org and developer.mozilla.org must be allowed in the session's network settings to fetch them.
- Whether a moving high-contrast pattern (as opposed to a whole-area flash) is judged a "flash" under 2.3.1 is not settled in the sources found. The ITU and Harding guidance on regular spatial patterns was not reviewed. The flash finding above is my calculation from the code and must be confirmed with a tool.
- No published data found on photosensitivity risk from rotating spirals specifically, for example the spiral eyes.

## 5. Which three to five additions give the most fun for the least work in a hobby project?

### Takeaway
Ranked by fun per hour of work:
1. A 10-second "Snurrtestet" round with a fair score (fixes the broken record and gives a clear start and finish).
2. A share button with Swedish emoji text plus a challenge-a-friend link (no server).
3. A calm-mode toggle with a flash-safe background (cheap, and lowers real risk).
4. A small online highscore with "Idag" and "Alla tider" boards, own rank and nearest rivals, written through a tiny server endpoint with a plausibility cap.
5. Hats and achievements in localStorage tied to the toy's own words.

Sound is a cheap optional sixth. Gyroscope and vibration are low value for the effort.

### Cited Findings
- **Share text:** the emoji-text share was the single feature that turned Wordle from about 90 to about 300,000 players in roughly two months. Players invented it by hand first. — [Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle); [TechCrunch](https://techcrunch.com/?p=2256733)
- **Same daily content for everyone:** this created the conversation around Wordle. — [Game Developer](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)
- **Online board security:**
  - A simple online board must keep score writes off the client, or it can be hacked in minutes. — [firebase-talk](https://groups.google.com/g/firebase-talk/c/ATd7CaqF3E4)
  - For casual games, plausibility limits and resets are considered enough. — [Playgama guide](https://playgama.com/blog/business-faqs/how-to-prevent-cheating-on-client-side-leaderboards-in-html5/); [Roblox DevForum](https://devforum.roblox.com/t/prevention-on-remote-exploiting/312566)
- **Relative boards:** showing nearby rivals rather than only the top avoids demotivating low-ranked players. — [Na & Han 2023](https://www.emerald.com/insight/content/doi/10.1108/intr-12-2021-0897/full/html); [arXiv 1707.03704](https://arxiv.org/pdf/1707.03704)
- **Haptics:** unavailable on every iOS browser. — [W3C Vibration implementation report](https://w3c.github.io/vibration/reports/implementation.html)
- **Gyroscope:** on iOS it needs a gesture-triggered permission prompt over HTTPS. — [Apple Developer Forums](https://developer.apple.com/forums/thread/128376); [A-Frame docs](https://aframe.io/docs/1.2.0/components/device-orientation-permission-ui.html)
- **Motion safety:** an on-page motion toggle plus `prefers-reduced-motion` is the recommended pattern. — [web.dev: Animation and motion](https://web.dev/learn/accessibility/motion); [W3C Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

### Inferences
**Suggested build order and rough effort (my estimates, not sourced)**
1. **Snurrtestet (about an evening)**
   - Start button, 3-2-1 countdown, 10-second timer.
   - Sum the absolute dragged angle per frame; disable or clamp the other inputs during the round.
   - Results screen: "31,4 varv – Helt yr!", your best, and the meter level reached.
   - Keep the existing free-play record as a personal stat, but clamp `kick()` and the arrow keys to the same ±2600 °/s.
2. **Dela + Utmana (an hour or two)**
   - Build the share text with the emoji meter.
   - `navigator.share` with a clipboard fallback.
   - Read `?mot=&av=` on load to show a challenge banner.
   - No backend.
3. **Lugnt läge + flash fix (an hour)**
   - The toggle reuses the existing `RM` branch, and also stills the spiral eyes and stars.
   - Lower the sunburst contrast in light mode, or cap its rotation.
   - Add the one-line warning before the round.
4. **Topplistan (a weekend)**
   - One serverless function plus a tiny database or key-value store.
   - POST {name, score, day, input type}, rejecting scores above about 72 revolutions (the theoretical clamp; tune it after playtesting) and rate-limiting by IP.
   - GET the top 10 for today and all time, plus the player's rank and the 2 names above.
   - Nickname filter and an owner-side delete. Daily reset at Europe/Stockholm midnight.
5. **Mössor och märken (an evening)**
   - 6–10 achievements named after the toy's words and the THINGS cards.
   - Unlocked hats drawn on the head (start with a *mössa* for reaching "Yr i mössan").
   - Shown in the share text with one emoji.

**Optional extras**
- Optional sound (rising pitch with speed, mute by default) is a cheap delight.
- A daily twist ("Dagens snurr") can come later, once the 10-second round and the board exist. The board's daily reset already gives a daily reason to return.

**Skip or postpone**
- Gyro mode (iOS permission friction, fall risk, unfair for the board).
- Vibration (Android only).
- PNG result cards (patchy file-share support).
- Two-player real-time play (needs a realtime server). The challenge link gives most of the "duel" feeling for free.

**Theme guard**
- None of these ideas touch weather.
- Keep copy away from "prognos/väder" jokes beyond the existing footer disclaimer, and avoid weather-related emoji (☀️🌧️) in share texts. Prefer 💫 / 😵‍💫 for dizziness over 🌀, which Unicode names "cyclone" even though it reads as a spiral.

### Gaps
- Effort estimates are my judgement, not sourced.
- No data found comparing the retention effect of achievements or unlockables in small web toys specifically.
- No source checked on which free serverless or database tiers suit a Swedish hobby site in December 2026 (hosting choice was out of scope).
