# Mama Bears' Spelling Bee — Tech Debt and Open Items

Everything a completed epic left unfinished, deferred, or flagged. It's grouped by type, and each item names the epic it came from. Full context is in [work-log.md](./work-log.md) under that epic.

**How to use this file**
- When an epic finishes, add its "not done / still owed / open" items here (see "Finishing an epic" in `CLAUDE.md`).
- When an item is resolved, move it to **Resolved** at the bottom with the epic or commit that fixed it. Don't just delete it.
- To schedule an item, turn it into an epic in the roadmap and note the epic number here.

Last full sweep: Epics 1–41, 2026-12-11.

---

## 1. Real-device testing (owed by the product owner)

None of this can be done in the web build. Batch it into one session on a phone (plus a tablet, if you have one). When a check is done, tick it and record the date, device and result here. Don't delete it.

### Done

**2026-11-25: Android phone, Expo Go (first phone test, plus the Epic 37 re-test)**

- [x] **Honey Pot Flick:** real-finger flicking works; "worked pretty good". *(Epic 28)*
- [x] **Bee Line touch:** found broken, fixed in Epic 37, re-tested. Easy taps collect letters and Hard drag steers the snake. *(Epics 29, 37)*
- [x] **Parent setup:** PIN pad and child form used with the phone keyboard. They work, but the form gave too little feedback and setup assumed one child, which led to **Epic 39**. *(Epic 30)*
- [x] **Word lists:** add, edit and delete lists and words all work. Request to show your own lists first led to **Epic 40**. *(Epic 31)*
- [x] **Parent View reports:** "looked great". *(Epic 32)*
- [x] **Instructions screen:** looks good. Request for a Bee Line section led to **Epic 40**.
- [x] **Exit button:** found an uncaught exception on the phone, which led to **Epic 38**.

**2026-11-26: Android phone, Expo Go, SDK 58 (Epic 38)**

- [x] **Home Exit:** works (asks, then closes the app). *(Epic 38)*
- [x] **One way back:** the other screens show only a Back button. *(Epic 38)*

### Still to check

Android only so far; nothing has been tried on an iPhone or a tablet yet.

- [ ] **iPhone pass:** repeat the core flows (setup, both games, word lists, Parent View) on iOS. Include Epic 38: no Exit on Home, one Back on every screen.
- [ ] **Android hardware back key, screen by screen:** goes where on-screen Back goes; on Home (and setup, and "Who's playing?" at launch) asks "Leave Mama Bear's Spelling Bee?"; steps back inside the PIN steps; cancels an open "clear words?" (Parent View) or "delete list?" (list editor) confirm; closes the Sticker Album. *(Epic 38)*
- [ ] **New child setup on a phone (Android and iPhone):** start from a fresh install (or clear Expo Go's app data). Check the form's grey "not ready" button and hint with the phone keyboard open, the button turning green, "Your family" with 2+ children, "+ Add another child" and Cancel, "Done" → "Who's playing?", and the Android back key on "Add another child" returning to "Your family". *(Epic 39)*
- [ ] **Full regression pass on SDK 58:** both games in every mode, audio/speech, setup, word lists and Parent View. Only the Epic 38 navigation was tried after the 54 → 58 upgrade (React Native 0.81 → 0.88). *(SDK 58 upgrade)*
- [ ] **Honey Pot Flick details:** the small 36–45px tiles in Crazy!/Impossible!!, safe-area padding on a notch phone, and the wrong-letter, miss, steal and villain paths replayed by hand. Also watch whether flicks landing just above or below the pot are judged wrongly (Android measurement offset; see section 4). *(Epics 28, 37)*
- [ ] **Bee Line details:** Crazy!/Impossible!! decoys, the wrong-letter scatter, the timeout firework, and villain and score-popup visuals. Can a 5-year-old's finger steer to a 40px tile? Does the lead distance feel right? Is the wrong-letter bump zone forgiving enough? *(Epics 29, 37)*
- [ ] **Bee Line at 320×568 (a small phone), Crazy!/Impossible!!:** tiles sit at the 40px minimum with 80px spacing. If that's too tight, the fallback is fewer decoys on small phones (one config change). *(Epic 29)*
- [ ] **Bee Line snake feel-tuning:** `HEAD_PICKUP_RADIUS_PX` (0.75 × tile) and `TRAIL_SEGMENT_SPACING_PX` (0.6 × tile) need a playtest with a child. *(Epic 19.5)*
- [ ] **Home on a tablet (768×1024):** the new Home keeps a centred 480px column; check it doesn't look lost. *(Epics 26, 27, 41)*
- [ ] **Tablet screenshots** of the parent and family screens. *(Epic 30)*
- [ ] **Grace-day "rest" colour:** compare the `rest` tone with `muted` on a real device. *(Epic 26)*
- [ ] **Sticker album on a phone (about 320pt wide):** scrolling the expanded 50-slot album, the "+ N more to discover" / "Show fewer" button, the gold shimmer on many earned milestones, and whether placeholder emoji (🥋 🛹 🧚 🤹) show on older Android. Also check whether the black bars on the hex slots' left and right edges (seen in the web render, pre-existing `Hexagon`) show on a device. Then the earn flow over several real days. *(Epic 34)*
- [ ] **Family unlock in Expo Go (skipped 2026-12-08):**
  - the app opens with expo-iap installed;
  - locked Home has no "Choose your game" row and no Final Test;
  - Parent View → ⭐ Family unlock shows grey buttons, the "Google Play version" note and the dashed developer box;
  - "Unlock without paying (test)" brings Bee Line, the Final Test and the holiday album sections back, and "Lock again (test)" hides them.
  The family's own install will be locked until the test switch is used. *(Epic 36)*
- [ ] **A real purchase** (needs the store products and a development build, Android and iPhone):
  - buy;
  - cancel on the store sheet;
  - Ask to Buy / a pending payment that's approved later;
  - Restore Purchases after a reinstall;
  - a second device on the same store account;
  - offline play after unlocking;
  - what a refund does (see section 4). *(Epic 36)*
- [ ] **Holiday stickers on a phone:** during Winter Holidays (1–30 Dec) the first play of the day gives a Winter sticker, and the album shows Winter first with its gold "Here now" note. Play on 31 Dec and 1 Jan to see New Year take over across the year change. Check the 🗓️/🎉 notes and the holiday emoji (⛄ ☕ 🔔 🎁 🎆 🥳 …) show on older Android. *(Epic 35)*
- [ ] **Age-based grace on a phone:** the "zzz" resting chip on Home and the nap banner in the Sticker Album during a long break, and the Parent View "Add … birth month and year" prompt for a child with no age. *(Epic 33)*
- [ ] **New Home and Grown-ups drawer on a phone (Android, then iPhone):**
  - fonts load (rounded Fredoka headings);
  - the game row swipes and snaps;
  - the challenge switch and Play are easy to hit;
  - Play shows above the green tab on a small phone;
  - swipe up on the tab opens the drawer, and drag or fling down closes it without a jump;
  - the Android back key closes the drawer, then asks to leave;
  - Exit is inside the drawer (Android);
  - Progress, Children and Family unlock ask for the PIN; Word lists doesn't;
  - TalkBack can't reach Home behind the open drawer. *(Epic 41)*
- [ ] **The interim colours on the screens not restyled yet** (game screens, album, parent and family screens) read OK until Epic 42, especially the grey not-ready button and the violet success feedback. *(Epic 41)*
- [ ] **Android frame-smoothness smoke test.** Blocked until at least one real sprite sheet exists. *(Epic 12)*
- [ ] **Audio on a real device:** music loop, rate ramp and stop behaviour. Blocked until real audio files exist. *(Epics 20, 22, 23)*

## 2. Tuning placeholders (need a playtest with a child)

These values work but were never ratified by product/UX.

- [ ] **Bee Line score values:** `perCorrect` / `wrongOrderPenalty` / `wrongLetterPenalty` = 10 / 5 / 15. *(Epic 20)*
- [ ] **Bee Line decoy counts:** `crazy: 3`, `impossible: 5`. *(Epic 21)*
- [ ] **Bee Line Impossible timer:** `secondsPerLetter` / `floorMs` / `ceilingMs` = 1.5 / 4000 / 15000, plus the music cue's `startRate` / `endRate`. *(Epic 23)*
- [ ] **Bee Line field layout:** 60% height, one-tile gap, 40px minimum tile are starting points. *(Epic 29)*
- [ ] **Bee Line wrong-order policy:** defaults to `'keep-chain'` (UX recommendation). Product hasn't ratified it. Switching to `'break-chain'` is a one-line change in `DEFAULT_BEE_LINE_TUNING`. *(Epic 18)*
- [ ] **Steal attempts at the `Taunting` tier (Hard mode):** the build follows architecture 25.11.4 (telegraph-only, always fails) rather than the epic text ("Interfering and up"). Product to confirm. One-line change in `STEAL_TUNING_BY_TIER`. *(Epic 10.5)*
- [ ] **Album icon 📒** is a placeholder. *(Epic 27)*
- [ ] **Family unlock product id:** `family_unlock` in `src/data/purchases/family-unlock.ts` is a placeholder. It must match the one-time (non-consumable) product created in App Store Connect and the Google Play Console. The price is set there, not in the app. *(Epic 36)*
- [ ] **Holiday windows:** New Year 31 Dec–7 Jan, Valentine's 7–14 Feb, Spring 20 Mar–30 Apr, Halloween 17–31 Oct, Winter 1–30 Dec are the roadmap's proposed dates, in `STICKER_COLLECTIONS` (`sticker-catalog.ts`). Tune if they feel too short or long. *(Epic 35)*
- [ ] **Grace days by age:** 14 days (5 and under) / 7 days (6 and over), and the band edge at 5/6, are the product owner's starting numbers. Edit `src/data/rewards/streak-tuning.ts`; changes apply from each child's next play. *(Epic 33)*

## 3. Missing assets (plumbing is built, waiting on art and audio)

Everything below is wired and fails silently until files are dropped in and registered.

- [ ] **Character sprite sheets:** `character-animations.ts` has no entries. *(Epics 8, 9)*
- [ ] **Character artwork and voice lines:** `character-images.ts` / `character-audio.ts` are only partly filled. Add one `require()` line per variant as files land. *(Epic 7)*
- [ ] **Sound effects:** `SOUND_EFFECTS` in `sound-effects-service.ts` is empty, including the `bee-line-timeout` cue. *(Epics 20, 23)*
- [ ] **Music tracks:** `MUSIC_TRACKS` is empty, including `bee-line-impossible-chase`. *(Epics 22, 23)*
- [ ] **Sticker artwork:** all 50 core stickers and the 20 holiday stickers use placeholder emoji *(Epic 35)*. Needs an art pipeline like the character assets (Epics 7/9). *(Epic 34)*
- [ ] **Music/effects data registry** (like `character-roster.ts`). Not built because no track/effect list exists yet. *(Epic 7)*
- [ ] **Open audio decision:** is "accelerating music" a `playbackRate` ramp on one track, or a crossfade between tracks recorded at different tempos? Both fit the existing `AcceleratingMusicCue` shape. *(Epic 22)*

## 4. Code and UX follow-ups

- [ ] **Android measurement offset (app-wide).** In Expo Go on Android (edge-to-edge), `measureInWindow` disagrees with touch coordinates by ~40–50pt (the container measured at `y = -37`). Bee Line no longer depends on it (Easy collects on touch-down; Hard+ steering uses finger movement only). But **Honey Pot Flick** converts the flick release point with `toContainerRelative(absoluteX/Y, containerBounds)` and compares it with pot bounds from `measureInWindow`, so its aim may be shifted. It played well on the phone, likely because the pot is big. Check whether flicks just above or below the pot are judged wrongly; if so, measure the offset once and correct it in one helper. *(Epic 37)*
- [ ] **Bee Line emoji and fuse get clipped at the top edge** when the snake head is on the top row (the field's `overflow: hidden`; the bee rider is at `top: -18`, the fuse at `-34px`). *(Epics 19, 23, 29)*
- [ ] **No caption when a voice clip plays:** when a recorded praise clip plays, the celebration card shows no text (TTS shows a caption). It can't happen today because no clips are registered. Fix: add a caption string per clip in `character-audio.ts`. *(Epic 11)*
- [ ] **Mama Bear doesn't react to a Honey Pot Flick miss**, despite what architecture 26.8 and Epic 24's text say (`rejectPot` only triggers the villain). Decide whether she should. *(Epic 24)*
- [ ] **`timeoutPenalty` on `BeeLineScoreTuning` is unused.** Give it a value and a call site only if product wants a timeout to cost points. *(Epic 23)*
- [ ] **`villain-capabilities.ts` isn't used by any screen.** It's descriptive metadata for future games. *(Epic 10.5)*
- [ ] **Animation budget is a dev-only warning.** It doesn't enforce anything at runtime, which is fine until more screens animate characters. *(Epic 12)*
- [ ] **PIN hash is in-repo SHA-256 + salt, not `expo-secure-store`.** Architecture to confirm; it can move later without changing the screens. *(Epic 30)*
- [ ] **No end-to-end check of the Clear/Tricky actions when the viewed child is also the loaded child.** It goes through existing store methods. *(Epic 32)*
- [ ] **List editor "List not found" state has no padding** (title jammed into the top-left corner). Pre-existing; seen in Epic 38's screenshots. *(Epic 38)*
- [ ] **`npm audit` reports 5 vulnerabilities (1 critical) after the SDK 58 upgrade.** Not reviewed; most are likely in dev tooling. *(SDK 58 upgrade)*
- [ ] **Blank screen if the saved family can't be read.** `loadFamily` in `family-store.ts` has no error handling, so if AsyncStorage or `JSON.parse` throws, `isHydrated` never becomes true. Launch already waited on it; since Epic 39 the parent gate and setup do too. Recovery means deciding what to do with unreadable data (keep a copy, start empty and warn the parent), so it wasn't changed here. *(Epic 39 review)*
- [ ] **"Your family" step is skipped if the app closes mid-setup.** After the first child is saved, a restart goes Home (normal launch routing). The parent can still add siblings via Parent View → Manage children → "+ Add another child". A "setup finished" flag set by "Done" would fix it if parents miss it. *(Epic 39 review)*
- [ ] **Hard-coded `#111111` borders** remain across older screens (`ParentSetupScreen`'s card, `ChildForm` and others). Home's are gone (Epic 41); the rest go in Epic 42's restyle, enforced by the hex-colour test. *(Epic 39 review, pre-existing)*
- [ ] **Age is worked out from birth month and year only** (birthday counted as the 1st of the month), so a child's grace allowance can switch up to a month early. Fine for streaks; revisit only if age is used for anything stricter. *(Epic 33)*
- [ ] **A refunded unlock is never taken away.** With no server, the app can't tell a refund from a parent signed into a different store account, so it never removes an unlock (locking a child out by mistake is worse). Doing it properly needs server-side receipt checks, which conflicts with offline-first. *(Epic 36)*
- [ ] **Developer test switch** on the Family unlock screen shows whenever `__DEV__` is true (Expo Go and development builds). Check it doesn't appear in a release build before submitting. *(Epic 36)*
- [ ] **Album open past midnight:** the album works out "today" when it opens, so if it's left open overnight its holiday notes and order update only when it's next opened. Minor. *(Epic 35 review)*
- [ ] **Album expanded state isn't reset** when the album closes, so "Show fewer" disappears once a section has 5 or fewer left. Minor. *(Epic 34 review)*
- [ ] **19 files still have hard-coded colours** and are listed in `NOT_RESTYLED_YET` in `src/shared/lib/theme-colors.test.ts`. Epic 42 moves each onto the theme and deletes it from the list. *(Epic 41)*
- [ ] **No native splash hold while fonts load:** the root layout draws nothing for a few frames instead. Add `expo-splash-screen` if the blank flash shows on a phone. *(Epic 41)*
- [ ] **Mama Bear on Home is still the emoji badge** (no character art yet); the wireframe draws a placeholder circle too. *(Epic 41)*
- [ ] **Time spent practising** in Parent View needs session end times, which aren't recorded yet. *(Epic 32)*

## 5. Open product/UX decisions

- [ ] **Long-nap copy:** should the "resting" message change for a long break (e.g. 7+ days: "Bee's been napping a while — come wake it up!")? Optional UX call left open by Epic 33. *(Epic 33)*
- [ ] **Assist toggle** that highlights the next correct letter after repeated wrong-letter mistakes in Bee Line: build it at all? Default on, opt-in, or parent-controlled? *(Epic 21)*
- [ ] **A dedicated `Heckling` animation state**, or is `Challenging` enough for Bee Line villains? Decide once real art exists. *(Epic 24)*
- [ ] **Do villains ever get an active mechanic in Bee Line?** Deferred until the mistake/timer tone is playtested with kids. *(Epic 24)*
- [ ] **Does the Bee Line running score persist anywhere?** If it ever does, it must be a new, separately named field, never `session-store`'s `score`. *(Epic 20)*
- [ ] **Sticker earn trigger:** first completed session of the day (built), or something else? Product to confirm. *(Epic 25)*
- [ ] **Data surviving a reinstall or a new device** needs cloud storage. It's out of scope for an offline-first app and listed under "Deferred" in the roadmap. *(Epic 25)*
- [ ] **Private word lists per child?** Shared only, for now. *(Epic 31)*
- [ ] **Picture PIN per child**, to stop siblings playing as each other? Not now; revisit if parents ask. *(Epic 30)*
- [ ] **Stakeholder review package** (before/after screenshots at 3 sizes) for Epic 27 was skipped; the product owner is producing it separately. *(Epic 27)*

- [ ] **Should Word lists be PIN-gated?** It isn't today, so the Grown-ups drawer shows no lock on it, though the wireframe says every tile asks for the PIN. *(Epic 41)*

## 6. Docs and housekeeping

- [ ] **Stale docs-private UX/architecture docs:** UX Steps 15 and 17 and architecture 26.4–26.5 still describe the old Bee Line "bee tows a trail to a dock" model, replaced by the head-steered snake in Epic 19.5. *(Epic 19.5)*
- [ ] **Move the project out of OneDrive (now blocking local builds).** Since the SDK 58 upgrade, Metro can't build from the OneDrive folder: OneDrive turns synced files (including `src/`) into cloud reparse points, Node reports them as symlinks, and Metro fails with `EINVAL: readlink`. `npx expo start` and `expo export` failed in place (on 2026-12-08, Epic 35, the web export built in place again; the native bundle wasn't tried). Epic 38's checks and phone test ran from a copy outside OneDrive, which worked. Recommended: move the repo to e.g. `C:\Dev\Mobile-Spelling-Game` and run `npm ci` there. Earlier, on 2026-11-25, a half-deleted stray `node_modules` copy also broke the phone build. Also: `node_modules` was pinned "always keep on this device" during the attempt, and the C: drive ran out of space during that session. *(SDK 58 upgrade, Epic 38)*
- [ ] **Store setup and a development build (product owner, outside the codebase):**
  - create the `family_unlock` one-time product in both store consoles, with its price;
  - sign the paid-apps agreements and fill in tax and banking;
  - make an EAS development build (purchases don't run in Expo Go);
  - add in-app purchases to the store privacy labels.
  *(Epic 36)*
- [ ] **Free disk space on C: is very low** (about 200 MB on 2026-12-08; it hit 0 during Epic 41's dev server run on 2026-12-11, and clearing the npm cache and scratch builds got back to ~250 MB). Builds and the dev server can fail. Empty the Recycle Bin and check OneDrive's local copies. *(Epic 36 session, Epic 41)*
- [ ] **Web-only checks miss native bugs.** Bee Line touch (Epic 37) and the Exit crash (Epic 38) both passed every web check. Consider a short phone check (or an Android emulator with Maestro/Detox) as part of "done" for any epic that changes gestures or navigation.

---

## Resolved

Items flagged by earlier epics and later fixed. Kept for traceability.

- ~~Professor Puffin vs. Professor Owl naming~~: resolved in Epic 9.
- ~~Stale `src/assets/images/characters/` folder~~: already gone (Epic 9 re-audit).
- ~~Architecture doc missing from the repo~~: it lives in `docs-private/mama-bears-spelling-bee-architecture.md`.
- ~~Bee Line has no Mama Bear/villain integration~~: built in Epic 24.
- ~~Bee Line field density/reachability on small screens~~: reworked in Epic 29 (real-device check still owed, see section 1).
- ~~Per-child vs. per-device streaks and stickers~~: per-child since Epics 30–31.
- ~~Grace-day policy is a placeholder~~: replaced by age-based grace (longest gap, resets each play), built in Epic 33.
- ~~Show streak status in Parent View~~: shown in the per-child report, Epic 32.
- ~~Final Test history UI~~: added to Parent View reports, Epic 32.
- ~~Day-one discouragement (1 earned sticker among many grey silhouettes)~~: the album starts collapsed (earned + 5 mystery + the next milestone goal, "+ N more to discover"). Epic 34.
- ~~Sticker pacing and the core set's name~~: 80/20, milestones at 3/7/14/30/60/100 days and 5 mystery slots approved by the product owner 2026-12-08; the core set renamed "The Buzz Bunch". Epic 35.
- ~~No "new sticker!" moment; milestone slots don't say which day unlocks them~~: scheduled as Epic 43 (sticker earned celebration), requested by the product owner 2026-12-08.
- ~~Should Easy Bee Line get a gentle snake?~~: no, for now. Easy stays tap-only and the snake starts at Hard while the game is trialled (product owner, 2026-12-08). *(Epics 37, 40)*
- ~~Epic 38 navigation wording and placement~~: confirmed by the product owner 2026-12-08 ("← Back" everywhere, Home's Android Exit, Word Lists shortcut, PIN back steps).
- ~~Epic 39 child setup wording~~: confirmed by the product owner 2026-12-08, including blocking duplicate child names with "Try a nickname!".
- ~~7-sticker placeholder catalog~~: 50 core stickers in collections, approved by the product owner 2026-12-04. Epic 34.
- ~~Own word lists buried under the built-in ones; no Bee Line how-to on Instructions~~: Epic 40.
- ~~Child form looks ready (green) while empty; setup assumes one child~~: grey "not ready" button with a hint, and a "Your family" step. Epic 39.
- ~~Parent gate could offer to create a new PIN on a cold open (before the saved family loaded)~~: gate and setup now wait for the family. Epic 39.
- ~~Exit button crashes on the phone~~: Exit removed from game screens; Android-only Exit with a confirm on Home. Epic 38 (phone-confirmed 2026-11-26).
- ~~`expo` and `expo-constants` a patch behind SDK 54~~: superseded by the SDK 58 upgrade, 2026-11-26.
- ~~`docs-private/LICENSE` was the Unlicense~~: replaced with the same proprietary notice as the main repo, 2026-11-25.
- ~~Home: Final Test and Sticker Album side by side or stacked?~~: replaced by the Honey Pop Home (Stickers in the top bar, Final Test below Play), Epic 41.
