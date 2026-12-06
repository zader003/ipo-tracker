# Phone sensors, haptics, sound, app features and safety limits for "Yr i bollen" (yr.nu)

Research method note: done 2026-12-06. Web search worked, but full-page fetching was blocked in this session (w3.org, developer.mozilla.org, webkit.org, heise.de, lists.w3.org and others did not resolve). Every finding below therefore comes from search-result summaries of the cited pages, not from reading the pages in full. Exact wording and version numbers should be checked on the primary page before anything is built on them. Facts older than 2025 are marked "(older)".

---

## 1. Motion sensors: spinning the physical phone (or yourself)

### Takeaway
A web page can read the gyroscope through `devicemotion` (`event.rotationRate`, in degrees per second) on both iOS Safari and Android Chrome. iOS needs an explicit `DeviceMotionEvent.requestPermission()` call from a tap, over HTTPS. Android Chrome grants access silently by default. The data is good enough to count spins. The real limit is physical safety: telling people, especially children, to spin their own bodies while dizzy, or to swing a phone hard, invites falls and dropped phones, and a global leaderboard would reward exactly that.

### Cited Findings
**API and units**
- `DeviceMotionEvent.requestPermission()` asks for access to accelerometer and gyroscope data and returns a Promise that resolves to "granted" or "denied". `rotationRate` is in degrees per second. — [MDN DeviceMotionEvent](https://developer.mozilla.org/docs/Web/API/DeviceMotionEvent); [MDN rotationRate](https://developer.mozilla.org/en/DOM/RotationRate)
- The W3C spec ("Device Orientation and Motion") now requires explicit user consent through `requestPermission()` before orientation data can be read. — [W3C Device Orientation and Motion](https://www.w3.org/TR/orientation-event/)
- (older, 2017) Chrome for Android used to report `rotationRate` in radians/s while Firefox and Safari used degrees/s, as the spec says. A Chromium intent-to-change moved Chrome to degrees/s around Chrome m66. — [blink-dev: Intent to Change devicemotion's rotationRate](https://groups.google.com/a/chromium.org/g/blink-dev/c/ple1o7bFqEs/m/cfX0oJ-fDQAJ)

**iOS Safari permission flow**
- Since iOS 13 the motion data stays null until `requestPermission` is granted. The working pattern is a button tap that triggers the permission request; after that `rotationRate` has values. — [Apple Developer Forums: rotationRate is null on iOS 13.4](https://developer.apple.com/forums/thread/131856)
- A secure context (HTTPS) is required; plain HTTP does not work. — [Defold forum: forcing Safari DeviceOrientation permission](https://forum.defold.com/t/how-to-force-safari-browser-to-allow-deviceorientation-permission-solved/75641)
- caniuse lists `DeviceMotionEvent.requestPermission()` on Safari iOS as supported from 14.5 (not supported through 14.4). This conflicts with the developer reports of the prompt existing on iOS 13, so the earlier versions may have had a different implementation. — [caniuse: requestPermission](https://caniuse.com/mdn-api_devicemotionevent_requestpermission_static)
- (older) WebKit does not allow device-motion data in third-party iframes at all. — [WebKit Bugzilla 221399](https://bugs.webkit.org/show_bug.cgi?id=221399)
- (older, iOS 13.4) A WebKit bug reported `rotationRate` and acceleration staying NULL even after permission was granted. — [WebKit Bugzilla 210261](https://auto-bugs.webkit.org/show_bug.cgi?id=210261)

**Android Chrome permission flow**
- Chromium implemented `requestPermission()` for DeviceOrientationEvent and DeviceMotionEvent, shipping on Android in Chrome 121. It does not prompt; it just reports "granted" or "denied" from the motion-sensor setting, and there is no "ask" state. Chromium treats all motion sensors as one permission, granted by default. — [blink-dev: Intent to Ship requestPermission()](https://groups.google.com/a/chromium.org/g/blink-dev/c/jy6QmMeV9gY)
- Users can block "Motion sensors" globally or per site at chrome://settings/content/sensors (older article, the UI may have changed). — [gHacks: Google adds Sensor permission controls to Chrome](https://www.ghacks.net/?p=150753)
- Chrome also has the separate Generic Sensor API (`new Gyroscope({frequency: 15})`) where the sample rate can be set; `devicemotion` has no such option. — [Chrome for Developers: Generic Sensor API](https://developer.chrome.com/docs/capabilities/web-apis/generic-sensor.md.txt)

**Physical safety precedents**
- Nintendo's Wii safety notice: wear the wrist strap so the remote does not fly across the room, and keep people and objects out of the player's range of motion. — [Nintendo Wii health & safety precautions](https://en-americas-support.nintendo.com/app/answers/detail/a_id/50335)
- Nintendo's health notice says games can cause motion sickness and that anyone who feels dizzy or nauseous should stop and rest. — [Nintendo Wii health & safety precautions](https://en-americas-support.nintendo.com/app/answers/detail/a_id/50335/~/health-%26-safety-precautions%3A-wii)
- (older) Nintendo had to replace early Wii straps whose cords broke when players swung hard and let go. — [Nintendo Wii safety page](https://www.nintendo.com/consumer/wiisafety.jsp)
- Before Nintendo Switch Sports launched (2022), Nintendo told players to attach and lock the Joy-Con strap and tighten the stopper, and asked parents to supervise children so they do not hit each other or the TV. — [Nintendo Life](https://www.nintendolife.com/news/2022/04/nintendo-issues-joy-con-safety-warning-ahead-of-switch-sports-release); [GameSpot](https://gamespot.com/articles/nintendo-issues-switch-sports-safety-warning-so-kids-dont-hurt-themselves/1100-6502902/)
- Even with those warnings, players threw Joy-Cons into their TVs soon after launch; reports blamed grip slipping during intense play. — [GameSpot: Switch Sports leading to smashed TVs](https://gamespot.com/articles/nintendo-switch-sports-is-predictably-leading-to-smashed-tvs/1100-6502991/); [TechRadar](https://www.techradar.com/news/nintendo-switch-sports-hasnt-escaped-its-predecessors-biggest-problem)
- Pokémon GO shows a startup screen telling players to be aware of their surroundings, and Niantic/The Pokémon Company repeated this after incidents. The exact current wording is only reported secondhand. — [Bulbapedia: Pokémon GO safety](https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_GO/Safety); [FanSided](https://fansided.com/2016/07/13/nypd-puts-pokemon-go-safety-advice)
- One report cites 696 video-game-related injuries over five years, 92 of them from motion-based gaming. The original study was not verified. — [WhatCulture](https://whatculture.com/gaming/10-video-games-that-caused-physical-injuries?page=10)

### Inferences
- **Technically doable on both platforms.** Pattern: show a "Snurra telefonen" button, then inside its click handler check `typeof DeviceMotionEvent.requestPermission === 'function'` (iOS) and await it; on Android just add the `devicemotion` listener. If permission is denied, fall back to touch play. A denial on iOS cannot be re-asked from the page, so the button text should explain the request before it is made.
- **Counting spins:** for a phone held upright in portrait while the player turns their body, rotation is mostly around the device's y-axis (`rotationRate.gamma`). For a phone turned like a steering wheel it is the z-axis (`rotationRate.alpha`). Integrating the vector magnitude `sqrt(alpha²+beta²+gamma²) * dt` is axis-agnostic and robust to how the phone is held. Use `event.interval` or `performance.now()` deltas, not a fixed assumed rate.
- **Safety ranking of sensor modes (my judgement, not sourced):**
  - Safest: "steering wheel" mode, with both hands on the phone, rotating it in front of you while seated.
  - Medium: turning slowly in a swivel chair. This is seated, and the warning should say so.
  - Risky: standing and spinning your own body. A dizzy child can fall, the phone can fly, and a dizziness meter that rewards this is a direct incentive.
  - Avoid entirely: swinging or flinging the phone (rewarding high rotation rates).
- **Do not put a sensor mode on the global leaderboard.** The Switch Sports experience shows that warnings do not stop people from over-exerting when a score is at stake. A capped "hur yr blev telefonen?" result with no ranking, or a cap on counted rotation rate (e.g. ignore anything above ~2 turns/s), removes the incentive to swing harder. Phone-spin scores also cannot be compared fairly with touch scores, and spoofing sensor data is trivial.
- **Warning and design pattern to copy:** a short pre-play screen (Swedish, child-friendly): "Sitt ner, håll i telefonen med båda händerna, se till att det är fritt runt dig. Blir du yr på riktigt – sluta och vila." Copy Nintendo's "stop if dizzy" line and Pokémon GO's awareness line. Auto-stop the round after a short time (the existing 10 s round already helps), and never require standing play.

### Gaps
- No 2025–2026 primary source (WebKit release notes, MDN compat table) was reachable to confirm that the iOS 26 permission flow is unchanged. The basic pattern has been stable since iOS 13/14.5, but this was not re-verified.
- I could not confirm the typical `devicemotion` sample rate (often reported as ~60 Hz) or gyroscope saturation limits on current iPhones and Android phones, nor whether Chrome Android now reports degrees on every device.
- I found no source on injuries or falls specifically from spinning one's own body for a phone game, and no official guidance (e.g. from Apple's HIG) on asking users to spin.

---

## 2. Haptics: Vibration API and the iOS situation

### Takeaway
Vibration on the web is effectively Android-Chrome-only in late 2026. `navigator.vibrate()` works in Chromium on Android after the user has touched the page. Firefox removed it in 2024. Safari never shipped it. The well-known iOS workaround (programmatically toggling `<input type="checkbox" switch>` to fire the Taptic Engine) reportedly stopped working in iOS 26.5. Haptics should be a small, optional extra, never something gameplay or feedback depends on.

### Cited Findings
- The Vibration API is implemented in only one engine (Blink). WebKit has never shipped it and formally opposes it. The W3C status page says the spec is not expected to advance to Recommendation in its current form. — [W3C Vibration API implementation report](https://w3c.github.io/vibration/reports/implementation.html); [W3C Vibration API (CRD 2026)](https://www.w3.org/TR/2026/CRD-vibration-20260521/)
- The spec requires sticky user activation: if the page has not had a user interaction, `vibrate()` returns false. — [W3C Vibration API editor's draft](https://w3c.github.io/vibration/); [MDN User activation](https://developer.mozilla.org/en-US/docs/Web/Security/User_activation)
- (older, 2016–2017) Chrome added the user-gesture gating first for cross-origin iframes, then for top-level pages; calls return false until the user has tapped the frame. — [blink-dev: Intent to Deprecate navigator.vibrate without user gesture](https://groups.google.com/a/chromium.org/g/blink-dev/c/QGcpjisxtik/m/reSqe_HgCgAJ)
- Firefox removed the Vibration API in version 129 (6 Aug 2024), including on Android. — [Mozilla Bugzilla 1900037](https://bugzilla.mozilla.org/show_bug.cgi?id=1900037); [Mozilla Bugzilla 1924685](https://bugzilla.mozilla.org/show_bug.cgi?id=1924685)
- Apple's Safari 18 release notes list "Added haptic feedback for `<input type=checkbox switch>` on iOS". A WebKit commit from December 2023 added the behavior, and some sources say the switch element arrived in Safari 17.4. — [Safari 18 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes.md); [webkit-changes Dec 2023](https://lists.webkit.org/pipermail/webkit-changes/2023-December/294748.html)
- The developer workaround is to call `click()` on a label tied to a hidden switch checkbox, which makes Safari emit a haptic tick. — [Ionic Framework issue 29942](https://github.com/ionic-team/ionic-framework/issues/29942); [ios-haptics README](https://unpkg.com/ios-haptics@3.1.1/README.md)
- A Japanese developer blog warns that this relies on non-standard behavior that Apple could remove at any time. — [azukiazusa.dev: WebHaptics on iOS Safari](https://azukiazusa.dev/blog/ios-safari-web-haptics.md)
- **iOS 26.5 break:** Flarum's maintainers report that haptics in Flarum 2.0 stopped working on iOS 26.5 because Apple closed off the mechanism the web-haptics library used. Earlier iOS versions and Android are unaffected, and there is no known programmatic workaround. — [Flarum issue 4694](https://github.com/flarum/framework/issues/4694); [Flarum discussion](https://discuss.flarum.org/d/39406/17)
- **Conflicting claim:** one library's site says it "works on iOS 26.5+". This was not verified and conflicts with the Flarum report. — [haptics-web.vercel.app](https://haptics-web.vercel.app/); [GitHub howdoiusekeyboard/haptics](https://github.com/howdoiusekeyboard/haptics)
- Chrome Platform Status lists a "Web haptics" API as Proposed; no stable browser ships it. — [il.ly: Web Vibration API guide 2026](https://il.ly/blog/vibrate-mobile-phone-web-vibration-api)
- Libraries recommend treating haptics as progressive enhancement, never a requirement. — [ios-haptics README](https://unpkg.com/ios-haptics@3.1.1/README.md)
- Research: vibrotactile feedback, in both a "low juicy" and a "high juicy" version, improved player-experience measures. — [University of Waterloo Haptic Experience Lab](https://uwaterloo.ca/haptic-experience-lab/node/48)

### Inferences
- **For yr.nu:** use `if ('vibrate' in navigator)` feature detection, and call vibrate only inside or after the drag (sticky activation is already given once the player touches the head).
- **Good tick patterns (my suggestions):**
  - 8–15 ms ticks once per completed revolution, so the tick rate rises with speed for a natural "ratchet" feel.
  - A slightly longer buzz (e.g. `[30, 40, 30]`) when the meter hits "YR!" or a hat unlocks.
  - Rate-limit to at most ~8–10 ticks per second, because continuous buzzing feels like an error and drains battery.
  - Stop all vibration (`navigator.vibrate(0)`) on `visibilitychange`.
- Offer a "Vibration på/av" toggle, persisted in localStorage. Default it on for Android and keep it off in calm mode.
- **Do not build on the iOS switch trick.** It now appears broken on current iOS (26.5+), and it was always a hack. iPhone players, probably a large share of a Swedish audience, will get no haptics, so sound and visuals must carry the feedback alone.

### Gaps
- I could not open the Flarum issue or Apple release notes to confirm exactly which 26.x build broke the switch trick, or whether iOS 26.6/27 changed it again.
- No source was found on whether Chrome on Android respects the system "vibration/haptics off" setting or Do Not Disturb for `navigator.vibrate`.
- There are no published guidelines on ideal web-haptic tick lengths. The durations above are design judgement, not sourced.

---

## 3. Sound: Web Audio autoplay, latency, procedural sound, mute and game feel

### Takeaway
Procedural Web Audio (oscillators, a noise buffer, filters, gain envelopes) can produce whooshes, wobbles and a pitch that rises with spin speed. It needs no audio files and works on both platforms. Platform rules to design around:
- The `AudioContext` starts suspended until a user gesture, so call `resume()` on the first touch.
- On iOS the default "ambient" audio session is silenced by the ringer/silent switch. That is arguably right for a toy, so keep it.

Research on "juicy" audio says sound strongly shapes perceived impact, but too much feedback can hurt the experience. That argues for a moderate default volume and a visible mute button.

### Cited Findings
**Autoplay and unlocking**
- (older, 2018) Chrome's autoplay policy has covered Web Audio since Chrome 71. An `AudioContext` created before any user gesture starts in the "suspended" state and must be resumed from a click or similar handler. — [Chrome for Developers: Web Audio, Autoplay Policy and Games](https://developer.chrome.com/blog/web-audio-autoplay); [Chrome autoplay policy](https://developer.chrome.com/blog/autoplay)
- (older, 2018) A blink-dev thread noted that Chrome Android and Safari iOS would then share a very similar autoplay policy for Web Audio. — [blink-dev: Intent to Ship Autoplay Policy for Web Audio](https://groups.google.com/a/chromium.org/g/blink-dev/c/5Y1BqbGauEs)
- A W3C Working Draft (Sept 2025) on Autoplay Policy Detection covers both media elements and Web Audio, and notes that blocking mechanisms are implementation-specific. — [W3C Autoplay Policy Detection WD 2025-09-04](https://www.w3.org/TR/2025/WD-autoplay-detection-20250904/)
- MDN's Web Audio best-practices page gives the same "resume in a user-gesture handler" pattern. — [MDN Web Audio API best practices](https://developer.mozilla.org/docs/Web/API/Web_Audio_API/Best_practices)

**iOS silent switch and audio session**
- On iOS the default audio session type is "ambient", so Web Audio is muted when the phone's ringer is muted. Since iOS 17, `navigator.audioSession.type = "playback"` makes audio play anyway. — [WebKit Bugzilla 237322](https://auto-bugs.webkit.org/show_bug.cgi?id=237322); [WebKit Bugzilla 261554](https://bugs.webkit.org/show_bug.cgi?id=261554)
- Web Audio and `<audio>` elements behave inconsistently in silent mode. — [WebKit Bugzilla 252746](https://bugs.webkit.org/show_bug.cgi?id=252746)
- An `AudioContext` can still be suspended when the page goes to the background even with "playback" set. A fix in iOS 17.1 broke again in 17.2–17.3. — [WebKit Bugzilla 264473](https://bugs.webkit.org/show_bug.cgi?id=264473)
- Other browsers do not implement `navigator.audioSession`, so on them setting it does nothing. — [GitHub gist (silvb)](https://gist.github.com/silvb/5a7504828b4e84afec867d9c7bbe1568)
- The iOS Simulator and desktop Safari do not model the silent switch, so testing has to be on a physical device. — [GitHub gist (silvb)](https://gist.github.com/silvb/5a7504828b4e84afec867d9c7bbe1568)
- Safari 26.2 release notes include a fix for an audio element failing to play when a Home Screen web app is re-opened. — [Safari 26.2 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_2-release-notes)
- A known bug: WebAudio goes silent when another tab that had audio is closed. — [WebKit Bugzilla 276687](https://bugs.webkit.org/show_bug.cgi?id=276687)

**Procedural sound building blocks**
- MDN's sequencing tutorial builds sounds without samples:
  - "Sweep" uses an `OscillatorNode` with a `PeriodicWave`.
  - "Pulse" combines multiple oscillators.
  - "Noise" is a random-noise `AudioBuffer` through a `BiquadFilterNode`.
  — [MDN Advanced techniques: creating and sequencing audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Advanced_techniques)
- Procedural audio means sound generated algorithmically from noise, oscillators, filters and envelopes rather than recordings. — [DEV: procedural audio effects with Web Audio](https://dev.to/hexshift/how-to-create-procedural-audio-effects-in-javascript-with-web-audio-api-199e)
- Web Audio's strength for games is precise, simultaneous playback from multiple timed sources, triggered by input or game state. — [web.dev: Developing game audio with the Web Audio API](https://web.dev/articles/webaudio-games)
- A production UI-sound example uses short bursts of filtered noise for click feedback, wrapped in try/catch because resuming the `AudioContext` can fail. — [userinterface-wiki: Web Audio API implementation](https://www.mintlify.com/raphaelsalaja/userinterface-wiki/technical/web-audio-api)

**Game feel**
- "That Sound's Juicy!" (TU/e, 2021) defines juiciness as exaggerated, redundant audio-visual feedback that improves player experience. It found sound an underused source of juiciness and noted the lack of a shared vocabulary for game sounds. — [TU/e research portal](https://research.tue.nl/en/publications/that-sounds-juicy-exploring-juicy-audio-effects-in-video-games/); [IFIP DL](https://dl.ifip.org/hal-04144377v1)
- A newer study interviewing professional sound designers says most juiciness research has focused on visuals. — [arXiv 2512.13695](https://arxiv.org/html/2512.13695)
- Kao (2020) reports that excessive juiciness can degrade player experience. — [Staffordshire eprints (juiciness study)](https://eprints.staffs.ac.uk/8527/1/3677084.pdf)
- Weak or quiet sound effects can make game objects feel weak and less impactful. — [Wikipedia: Game feel](https://Www.wikipedia.org/wiki/Game_feel)

### Inferences
- **Unlock pattern:** create the `AudioContext` lazily in the first `pointerdown` on the head, call `ctx.resume()`, and wrap it in try/catch. Do not set `navigator.audioSession.type = "playback"`. Leaving iOS on "ambient" means a phone on silent stays silent, which suits children playing in class or on a bus. Add an in-game mute icon (🔇/🔊 in the corner) as well, persisted in localStorage. Suspend the context on `visibilitychange` (hidden) to save battery.
- **Sound recipes for the toy (design suggestions, not sourced):**
  - Spin "whoosh": a looping noise buffer → band-pass `BiquadFilter` → gain. The filter frequency follows angular velocity (e.g. 300 Hz → 2.5 kHz) and the gain is roughly proportional to speed, so it is silent when the head is still.
  - Rising "dizzy" tone: an oscillator (triangle/sine) whose frequency tracks the dizziness meter (e.g. 200 → 800 Hz), smoothed with `setTargetAtTime` to avoid clicks. Add slight vibrato via an LFO (5–7 Hz) into `detune` as the meter rises; that is the "wobble".
  - Per-revolution "tick" or "boing": a short sine blip with a fast decay envelope (~60–100 ms), pitch stepping upward with each revolution.
  - "YR!" moment / hat unlock: a short arpeggio of 3–4 oscillator notes. For record rounds, a countdown beep in the last 3 seconds.
  - An endless-rise illusion (Shepard tone) could make the climb feel infinite. That is an idea only and should be tested for pleasantness, since it can feel uneasy.
- **Defaults:**
  - Set master gain to about 0.3–0.5 of full scale. Children use earphones, and sudden loud sound is an accessibility issue.
  - Make no sound before the first interaction, which the platform enforces anyway.
  - Use gentle fades instead of hard starts and stops.
  - In calm mode: softer, lower-pitched sounds, or sound off by default.
- **Latency:** procedurally generated sounds avoid decode and load time. Driving parameters continuously, rather than triggering samples, also hides any output latency of tens of milliseconds, because the sound tracks the motion instead of reacting to discrete events.

### Gaps
- I found no current (2025–2026) WebKit documentation on iOS 26 `AudioContext` autoplay and unlock behavior. The Chrome policy sources date from 2018.
- `latencyHint` ("interactive"/"balanced"/"playback") and `baseLatency`/`outputLatency` figures for iOS 26 and Android Chrome were not covered by any reachable source. No measured latency numbers are available.
- No research was found specifically on sound in short casual browser toys or on recommended default volumes for child audiences.

---

## 4. Installable app / PWA: what a manifest + service worker gives in 2026

### Takeaway
A manifest (name, icons, `display: standalone`, theme colour) is cheap and worth adding. On iOS 26, any site added to the Home Screen now opens as a web app by default. On Android, Chrome offers "Install" or "Add to Home screen" with a proper icon and splash screen. A small service worker gives offline play of the core toy and faster repeat loads. Leaderboards still need the network.

The iOS limits:
- There is no install prompt; users must go through Share → "Add to Home Screen".
- Storage can be evicted.
- Push and badges require installation plus permission and are overkill for a toy.

Verdict: a manifest plus a minimal cache-first service worker is worth an afternoon. Push and badges are not.

### Cited Findings
**iOS**
- From iOS/iPadOS 26, every website added to the Home Screen from Safari opens as a web app by default, even without a manifest. Previously that needed a manifest or meta tag. Users can turn off an "Open as Web App" toggle to get a plain bookmark. — [heise: iOS 26 changed web app behaviour on the home screen](https://heise.de/-10749652); [iDownloadBlog](https://www.idownloadblog.com/?p=1042117); [MacRumors: Safari changes in iOS 26](https://www.macrumors.com/2025/06/18/safari-changes-on-ios-26/)
- A MacRumors forum post claims iOS 26 only offers the web-app option for PWA-capable sites. This contradicts the reporting above and looks unreliable. — [MacRumors forums](https://forums.macrumors.com/threads/ios-26-add-web-app-or-bookmark-to-iphone-home-screen.2462753)
- Web Push and the Badging API arrived on iOS in 16.4 and only work for web apps added to the Home Screen, after the user grants permission from a tap. Every web push must show a visible notification, so there is no silent background refresh. — [MagicBell: PWA iOS limitations](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide); [MobiLoud: PWAs on iOS](https://www.mobiloud.com/blog/progressive-web-apps-ios)
- One guide claims push does not work for PWAs in the EU. This is single-source and unverified, and it relates to Apple's 2024 DMA changes, which were reportedly partly reversed. — [MagicBell](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide)
- **Storage (conflicting):**
  - One source says a 7-day cap on script-writable storage has applied in Safari since iOS 13.4, with home-screen (standalone) mode as the only reliable protection against eviction.
  - Others say Safari 17 raised per-origin quotas, to up to ~60% of disk for home-screen apps.
  - Persistent-storage requests are reportedly always denied on iOS.
  — [bswen: Safari PWA limitations iOS (2026-03-12)](https://docs.bswen.com/blog/2026-03-12-safari-pwa-limitations-ios); [MagicBell](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide)
- All browsers on iPhone use WebKit, so Chrome and Firefox on iOS share these limits. Background Sync is reported unsupported. — [MagicBell](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide)
- A MobiLoud timeline lists no new Home Screen web-app features for iOS 27. This is unverified. — [MobiLoud](https://www.mobiloud.com/blog/progressive-web-apps-ios)
- Apple's developer forums describe the iOS 26 change as a step back for some PWA use cases, because users must take extra steps to get a plain bookmark. — [Apple Developer Forums thread 801602](https://developer.apple.com/forums/thread/801602)

**Android**
- **Chrome install criteria:**
  - a manifest with `name` or `short_name`, 192 px and 512 px icons, a `start_url`, and `display` set to fullscreen, standalone, minimal-ui or window-controls-overlay
  - (older criteria) a service worker with a fetch handler, plus engagement heuristics
  - Chrome has been experimenting with dropping some of these requirements.
  — [web.dev: What does it take to be installable?](https://web.dev/articles/install-criteria); [Chrome blog: update install criteria](https://developer.chrome.com/blog/update-install-criteria.md.txt)
- Chrome on Android lets users install any site as an app, with or without a manifest. — [web.dev install criteria](https://web.dev/articles/install-criteria)
- The display-mode fallback chain is fullscreen → standalone → minimal-ui → browser, and `display_override` can change it. — [web.dev: Add a web app manifest](https://web.dev/articles/add-manifest.md.txt); [MDN: Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_Installable)

### Inferences
**What yr.nu gains, by priority**
1. Manifest with the pink head as icon (192/512 + maskable) and Swedish name/short_name ("Yr i bollen"), `display: "standalone"`, `background_color`/`theme_color` matching the sunburst. Effect: a nice home-screen icon on both platforms, no browser chrome, and more screen for spinning. On iOS 26 home-screen saves already open as web apps, so a manifest mainly makes the icon and name right.
2. A tiny service worker that caches the single HTML page plus assets (cache-first, versioned). Effects:
   - Offline play of the toy (car, plane, summer cabin).
   - Near-instant repeat loads.
   - Leaderboard submit and fetch must handle being offline, for example "Topplistan kräver nät"; a "submit later" queue is optional.
3. Use `orientation: "portrait"` in the manifest for Android. It cannot be relied on for iOS; this is unverified, see Gaps.

**What to skip**
- Push notifications: requires permission, is spammy for a children's toy, and raises privacy/GDPR issues for minors.
- Badges: they need permission on iOS and have no clear purpose for a toy.
- `display: fullscreen`: little benefit.
- A custom "install" prompt UI: avoid an aggressive banner. A small "Lägg till på hemskärmen" hint after a couple of plays is enough.

**Other notes**
- Storage eviction mainly threatens unlocked hats and the personal best saved in localStorage. If unlocks matter to players, keep a server-side copy or a recovery code, since iOS may wipe data for un-installed sites after inactivity.

### Gaps
- No primary WebKit or Apple documentation could be read to confirm iOS 26's handling of `display: fullscreen`, manifest `orientation`, or current storage quota and eviction rules. The secondary sources disagree on storage.
- I could not confirm whether Chrome's 2025–2026 install criteria still require a service worker fetch handler.
- No data was found on how many casual-game players actually add web toys to their home screen, so the value of the work is a judgement call.

---

## 5. Safety and accessibility: spinning visuals, simulated dizziness, flashing and patterns

### Takeaway
The spinning head is essential, interaction-driven motion, so it is allowed. What needs control is the decorative extra motion: background speed-ups, whole-screen wobble, blur, double vision and camera shake. WCAG 2.3.3 (AAA), XAG 117 and the Game Accessibility Guidelines all say to avoid such effects or make them switchable. Vestibular sources name rotating, full-field visual motion as a classic trigger.

Photosensitivity applies directly to this game's art:
- The sunburst and striped body are "regular patterns" in UK broadcast guidance.
- Patterns are most risky when they move, change direction or flash.
- A rotating sunburst produces periodic light/dark changes at every point on screen.

Default: keep dizzy effects local to the character. Make full-screen effects opt-in and always off in calm mode. Never reverse or oscillate the background with the player's input.

### Cited Findings
**WCAG**
- **SC 2.3.3 Animation from Interactions (AAA):** motion animation triggered by interaction can be disabled unless it is essential. Reasons: non-essential motion can cause distraction, dizziness, headaches and nausea, and people with vestibular disorders cannot anticipate it. Sufficient techniques include giving users a control to turn off non-essential interaction animations, and technique C39 (`prefers-reduced-motion`). — [W3C Understanding SC 2.3.3](https://w3c.github.io/wcag/understanding/animation-from-interactions.html); [W3C WCAG 2.1 Understanding 2.3.3](https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions)
- 2.2.2 Pause, Stop, Hide applies to animation the page starts itself; 2.3.3 applies to animation the user's interaction starts. — [W3C Understanding SC 2.3.3](https://w3c.github.io/wcag/understanding/animation-from-interactions)
- **SC 2.3.1 Three Flashes or Below Threshold (A):**
  - Nothing may flash more than 3 times in any one-second period unless it is below the general and red flash thresholds.
  - A general flash is a pair of opposing luminance changes of 20 cd/m² or more where the darker state is below 160 cd/m² (citing ITU-R BT.1702). Older WCAG 2.0 wording used a 10% relative-luminance change with the darker image below 0.80.
  - The area test uses any 341×256 px rectangle on a 1024×768 screen, about a 10° field of view.
  - 2.3.2 (AAA) disallows any flashing above 3/s regardless of size or brightness.
  — [W3C Understanding SC 2.3.1 (WCAG 2.2)](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html); [WCAG 2.0 Understanding 2.3.1](https://www.w3.org/WAI/WCAG20/Understanding/three-flashes-or-below-threshold)
- web.dev's accessibility course suggests making reduced motion the default where motion is not needed to understand content. — [web.dev Learn Accessibility: Animation and motion](https://web.dev/learn/accessibility/motion)

**Patterns and epilepsy**
- **Ofcom/ITC guidance note on flashing images and regular patterns** (revised 2001, legacy, still hosted by Ofcom):
  - A potentially harmful pattern has clearly discernible stripes: more than five light-dark pairs in any orientation, which can be parallel or radial, curved or straight, or made of rows of repeated elements.
  - Such a pattern is not permitted if the stripes change direction, oscillate, flash or reverse in contrast and cover more than 25% of the screen.
  - It is also not permitted if the stripes are stationary and cover more than 40% of the screen.
  - In each case it only counts if the contrast condition is also met: darker bars below 160 cd/m² and differing from lighter bars by 20 cd/m² or more.
  — [Ofcom/ITC guidance note on flashing images and regular patterns (PDF)](https://www.ofcom.org.uk/__data/assets/pdf_file/0021/16248/gn_flash.pdf); [hellocatfood: Potentially Harmful](https://www.hellocatfood.com/potentially-harmful/)
- Epilepsy Society: patterns are more likely to trigger seizures if they change direction or flash than if they are still or move slowly in one direction. It lists contrasting dark/light geometric patterns (black-and-white stripes, checks) as triggers. — [Epilepsy Society photosensitive epilepsy factsheet (PDF, 2016)](https://www.epilepsysociety.org.uk/sites/default/files/2020-08/PhotosensitiveepilepsyNovember2016.pdf)
- ASA guidance for advertisers lists flashing lights, rapid cuts and contrasting geometric patterns, "especially if moving", as PSE risks. — [ASA: Flashing images in advertising](https://www.asa.org.uk/news/flashing-images-in-advertising.html)
- The international standard ITU-R BT.1702 is at revision 3 (Nov 2023). — [ITU-R BT.1702-3](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1702-3-202311-I!!PDF-E.pdf)

**Game accessibility guidelines**
- **Game Accessibility Guidelines:**
  - "Avoid flickering images and repetitive patterns" is a basic-tier item. If it cannot be avoided without harming the game, give an obvious warning and consider an option to disable it. The page cites the 1997 Pokémon episode that sent 600+ children to hospital.
  - "Provide an option to turn off/hide background movement" is listed at intermediate tier.
  — [GAG: Avoid flickering images and repetitive patterns](https://gameaccessibilityguidelines.com/avoid-flickering-images-and-repetitive-patterns/); [gameaccessibilityguidelines.com](https://gameaccessibilityguidelines.com/?p=3102)
- **Xbox Accessibility Guideline 117 (Visual distractions and motion settings):**
  - Avoid camera shake, camera bobbing, motion blur and mouse blur, or provide an option to turn them off.
  - Avoid repetitive side-to-side or up-and-down on-screen movement outside core gameplay.
  - Halo Infinite is the example: 0–100% sliders for radial blur, screen shake, full-screen effects and speed lines.
  — [Microsoft Learn: XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)
- Xbox also has a separate guideline (XAG 118) for photosensitivity. — [Microsoft Learn: XAG 118](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/118)
- Steamworks asks developers to declare a "Camera Comfort" feature: screen shake, camera bob or motion blur can be adjusted or disabled, or the game lacks them. — [Steamworks: accessibility features](https://partner.steamgames.com/doc/accessibility_features)
- Unity's accessibility basics say removing risky effects is better than relying on a warning screen, because players cannot always know in advance that they are affected. — [Unity blog: accessibility basics](https://unity.com/blog/video-game-accessibility-basics)
- **Simulated drunkenness/dizziness in commercial games:**
  - Vintage Story players asked for a way to reduce its "drunk" filters, which were unaffected by the existing accessibility options.
  - Minecraft has separate toggles for view bobbing, distortion effects, FOV effects and damage tilt.
  - Elden Ring players complained that its blur could not be reduced.
  — [Vintage Story forum](https://www.vintagestory.at/forums/topic/13988-option-to-reduce-motion-when-consuming-alcohol); [TheGamer: motion-sickness options](https://www.thegamer.com/motion-sickness-accessibility-options-settings-menus/); [PiunikaWeb: Elden Ring blur](https://piunikaweb.com/2022/03/01/elden-ring-triggers-motion-sickness-players-request-option-to-turn-off-blur/)

**Vestibular**
- A vestibular physical-therapy fact sheet lists rotating optokinetic stimuli and large moving visual scenes as common triggers of visual vertigo and motion sensitivity. — [ANPT/neuropt.org fact sheet: Vestibular vertigo and motion sensitivity (PDF)](https://www.neuropt.org/docs/default-source/vsig-physician-fact-sheets/vestibular-vertigo_motion-sensitivity.pdf)
- VeDA describes vertigo as a spinning or whirling sensation. Its web guidance says dizziness, vertigo, visual motion sensitivity and light sensitivity can make websites hard to use. — [VeDA: Vestibular Disorders overview (PDF)](https://vestibular.org/sites/default/files/page_files/Documents/Vestibular%20Disorders%20an%20Overview_77.pdf); [vestibular.org](https://vestibular.org/?p=87805)
- Val Head's A List Apart article on safer web animation explains how scaling, spinning and parallax motion can trigger vestibular symptoms. — [A List Apart: Designing Safer Web Animation for Motion Sensitivity](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity)
- Nintendo's health notice: games can cause motion sickness; stop and rest if dizzy or nauseous. — [Nintendo health & safety](https://en-americas-support.nintendo.com/app/answers/detail/a_id/50335/~/health-%26-safety-precautions%3A-wii)

### Inferences
**Sunburst flash arithmetic (my calculation)**
- A sunburst with N light/dark ray pairs rotating at ω °/s gives any fixed screen point N·ω/360 light-dark cycles per second, i.e. about that many "flashes" in WCAG terms.
- With the current cap of 30 °/s: N = 12 gives 1 cycle/s and N = 24 gives 2/s. N = 36 reaches 3/s, the WCAG limit, if the contrast is above threshold.
- Rule to keep: N × ω ≤ ~720 (≤ 2 cycles/s) for margin, and keep the stripe contrast below the flash threshold anyway (already done).
- Any new effect that speeds up the background with spin speed must keep this cap. A "the world spins faster when you're dizzy" effect could easily push a 24-ray sunburst past 3 Hz.

**Pattern rules (Ofcom-style)**
- The sunburst is a radial stripe pattern covering more than 25% of the screen. It stays acceptable only because its contrast is low and it moves slowly in one direction.
- Do not make the background reverse direction, oscillate or pulse with player input. "Changing direction" is exactly what the Ofcom note and the Epilepsy Society flag.
- Keep the striped body low-contrast as well. When the body wobbles it effectively "oscillates", but it is a small area.

**Effect ranking for a "dizzy" look**
- *Safe as default (local to the character, small area):*
  - spiral or "X" eyes
  - orbiting stars or birds around the head
  - a gentle wobble or tilt of the character only
  - blushing or green cheeks
  - a "YR!" speech bubble
  - a meter animation
  - sound and haptics
- *Opt-in only (a "Extra yr-effekter" toggle, off by default, never in calm mode):*
  - whole-scene wobble or sway
  - camera tilt
  - background speed-up beyond 30 °/s, and only within the flash cap
- *Avoid entirely:*
  - full-screen blur or radial blur
  - double-vision / ghosting / chromatic split of the whole screen
  - screen shake
  - strobing colour pulses
  - inverting colours
  - zoom pulsing

  These are the effects XAG 117 and players flag. Ghosting of high-contrast edges can also create flicker, and on low-end phones SVG blur filters are expensive (see section 6).

**Calm mode and labelling**
- Calm mode should follow `prefers-reduced-motion` and also be available as a manual toggle on the start screen. Children rarely have the OS setting on, and parents or teachers need a visible switch.
- In calm mode:
  - The head spin itself stays, since it is essential.
  - Background rotation stops.
  - Dizzy effects become static icons.
- A one-line notice on the start screen is good practice and cheap: "Spelet innehåller snurrande rörelser. Känner du dig illamående – ta en paus. Lugnt läge finns." It must not replace removing risky effects (Unity's point).

**The theme itself**
- "Simulated dizziness" is the whole joke. The safe way to do it is to show the character being dizzy rather than make the player's view dizzy. That is both accessible and cheaper to render.

### Gaps
- The Ofcom pattern thresholds come from a 2001 legacy document; I found no newer Ofcom version of the pattern rule. Absolute cd/m² thresholds are hard to apply to phones with very different brightness. WCAG's relative-luminance tools are the practical check.
- I could not read VeDA's own page in full to see whether it addresses spinning animations or "simulated dizziness" specifically.
- I found no standard or study on whether whole-screen wobble or double-vision effects in short (10 s) web toys measurably cause motion sickness. The guidance is extrapolated from console and PC games.
- No Swedish-specific guidance (e.g. from Myndigheten för digital förvaltning/DIGG or Epilepsiförbundet) was searched. Swedish public-sector web rules (DOS-lagen) refer to EN 301 549 / WCAG 2.1 AA but do not apply to a private hobby site.

---

## 6. Rendering performance on low-end phones: SVG vs Canvas vs WebGL, battery and thermals

### Takeaway
For one character with a few dozen moving parts, SVG with transforms is fine and keeps the art crisp. Canvas pulls ahead when there are hundreds of elements, such as a particle storm. WebGL is overkill for this toy. The biggest real-world risks on phones:
- iOS Low Power Mode caps `requestAnimationFrame` at about 30 fps, and pages cannot detect or override it.
- Expensive SVG filters such as blur.
- Running the loop when nothing is happening.

Because frame rates differ between devices, all spin and dizziness physics must be time-based. Otherwise the 10-second record round and the global leaderboard are unfair.

### Cited Findings
- (older) Benchmarks found canvas consistently faster than SVG for many objects. One reported ~10 ms per frame for SVG vs ~1 ms for canvas at about 1,000 objects. A classic particle benchmark scored SVG worst because each particle is a DOM node. — [LogRocket: when to use canvas](https://blog.logrocket.com/when-to-use-html5s-canvas-ce992b100ee8/); [LogRocket](https://blog.logrocket.com/?p=219); [codedread](https://www.codedread.com/blog/?p=757)
- A recent single-author benchmark argues that much of SVG's cost comes from framework re-render cycles. Imperative SVG narrows the gap, but canvas holds up better as element counts rise and CPU budget shrinks (tested under 6× CPU throttling to mimic mid-tier phones). — [DEV: SVG renders telemetry at 60fps, we use Canvas anyway](https://dev.to/jaya_chapparam/svg-renders-telemetry-at-60fps-we-use-canvas-anyway-and-here-is-the-measured-reason-15gc)
- A January 2026 peer-reviewed cross-device, cross-OS benchmark of eight web animation technologies (SVG, Canvas, WebGL and others) stresses that results depend on browser, OS, GPU acceleration and device. Its workload is an upper-bound stress test, not typical UI animation. — [Journal of Imaging (MDPI) 2026, via PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12843483/)
- D3/SVG scaled poorly beyond ~5,000 animated points in a scatter-plot benchmark. — [arXiv 2410.05645 (Counterpoint)](https://arxiv.org/pdf/2410.05645)
- MDN: animating `transform` on GPU-promoted layers is more efficient, especially on mobile. — [MDN: CSS and JavaScript animation performance](https://developer.mozilla.org/en-US/docs/Web/Performance/CSS_JavaScript_animation_performance)
- **iOS Low Power Mode:**
  - WebKit throttles `requestAnimationFrame` to 30 fps in Low Power Mode to save battery. This was intentional, introduced in 2017, briefly broken in iOS 13 and restored in iOS 14.
  - A 2024 WebKit report says CSS transitions and WAAPI animations using `linear()` easing are also capped at 30 fps in low-power mode, and at 60 fps on 120 Hz devices.
  - There is no reliable way for a page to override the cap.
  — [WebKit Bugzilla 168837](https://bugs.webkit.org/show_bug.cgi?id=168837); [WebKit Bugzilla 215745](https://bugs.webkit.org/show_bug.cgi?id=215745); [WebKit Bugzilla 281429](https://www2.webkit.org/show_bug.cgi?id=281429); [Motion magazine: when browsers throttle rAF](https://motion.dev/magazine/when-browsers-throttle-requestanimationframe)
- WebKit does not implement the Battery Status API, so pages cannot detect Low Power Mode directly. — [Motion magazine](https://motion.dev/magazine/when-browsers-throttle-requestanimationframe); [GreenSock forum](https://greensock.com/forums/topic/26826-any-way-to-keep-gsap-running-at-60fps-while-mobile-device-is-in-low-power-mode/)
- Safari has historically throttled rAF in cross-origin iframes until the user interacts with them. This is relevant if the toy is ever embedded on another site. — [Motion magazine](https://motion.dev/blog/when-browsers-throttle-requestanimationframe)

### Inferences
**Keep SVG for the character.** Animate via a single `transform` attribute or CSS transform on a group (`<g>`), not by rewriting path data each frame. Avoid SVG filters (`feGaussianBlur`, `feTurbulence`, `feDisplacementMap`) on animated elements; that is another reason to avoid blur-based dizzy effects.

**Particles** (stars, sweat drops, hat confetti):
- Up to ~30–50 simple SVG elements is likely fine.
- For more, use a single `<canvas>` overlay positioned behind or in front of the SVG, with object pooling and capped particle counts. On low-end devices, or when frame time exceeds ~20 ms, scale the count down.
- WebGL adds complexity and context-loss handling for no benefit at this scale.

**Fairness (important for the leaderboard)**
- Compute the angle, angular velocity and dizziness meter from real time deltas (`performance.now()`), not per frame. Then a player in iOS Low Power Mode (30 fps) or on a 120 Hz Android phone gets the same score for the same physical spinning.
- Sample the pointer from `pointermove` events, not from rAF ticks, so fast circles are not undercounted at 30 fps.
- Optionally clamp the maximum counted angular speed to block auto-clickers and scripts.

**Battery and thermals**
- When idle (no drag, meter empty), drop to a slow idle animation or stop rAF and use CSS for the gentle sunburst rotation.
- Pause everything on `visibilitychange`.
- Stop the AudioContext and vibration when hidden.
- These steps also prevent the phone from heating up during long kid sessions.

### Gaps
- I could not read the 2026 MDPI benchmark's actual SVG/Canvas/WebGL numbers for mobile devices.
- I found no measurements of battery drain or thermal throttling specific to small SVG web toys on low-end Android phones. Recommendations are extrapolated.
- I could not confirm whether iOS 26 Safari now runs rAF at 120 Hz on ProMotion iPhones (historically capped at 60 Hz), or support for `PointerEvent.getCoalescedEvents()` on iOS 26.
