# Mama Bears' Spelling Bee — Roadmap and Lean MVP Backlog

## 1. Product Strategy Summary

The product should be positioned as a playful, character-led spelling adventure for children aged 5–10. The experience should feel like a fun cartoon challenge first and a spelling tool second.

The strongest opportunity is to create a product that feels tactile, humorous, and rewarding while still helping children spell better over time.

### Product Principles
- Make the child feel like they are playing a game, not doing homework.
- Keep each session short, fast, and satisfying.
- Build a strong emotional world around Mama Bear and the silly villains.
- Make parent setup simple and progress visible.
- Prioritise one great core loop over many half-finished features.

---

## 2. Product Roadmap

### Phase 1 — Foundation and Validation (Weeks 1–2)
Focus: prove the core experience works and feels fun.

#### Goals
- Create a polished first-play experience
- Validate one core gameplay mode
- Support simple word lists
- Add basic profile and progress tracking

#### Deliverables
- Child profile creation
- Home screen and simple navigation
- One primary gameplay mode
- Basic word list selection
- Simple reward feedback
- Parent basic progress view

### Phase 2 — Engagement and Retention (Weeks 3–4)
Focus: make the game more replayable and emotionally sticky.

#### Goals
- Add variety and replay value
- Improve progression and rewards
- Create more character-driven moments
- Support repeated practice without boredom

#### Deliverables
- Second gameplay mode
- Daily streaks or rewards
- More character reactions and comedy moments
- More word list categories and seasonal lists
- Better progress analytics for parents

### Phase 3 — Content and Growth (Weeks 5–8)
Focus: make the app useful for real families and schools.

#### Goals
- Support long-term use
- Make word list management practical
- Build stronger habit and mastery loops
- Improve retention across months, not just days

#### Deliverables
- Custom word list import or simple upload
- Final test mode
- Better mastery tracking
- Expanded content library and themes
- Parent controls and purchase flow readiness

### Phase 4 — Monetisation and Scale (Later)
Focus: turn the product into a sustainable family app.

#### Goals
- Support safe purchase flow
- Add premium content and expansion packs
- Prepare for wider distribution and localisation

#### Deliverables
- Store-ready purchase flow
- Premium content packs
- Optional subscriptions or expansions
- Expanded content for multiple school years

---

## Completed Work

Epics 1–35 and 37–40 are done. Their specs and implementation notes are in [work-log.md](./work-log.md); anything they left unfinished is in [tech-debt.md](./tech-debt.md).

When an epic is finished, move it out of this file the same way (see "Finishing an epic" in `CLAUDE.md`).

---

## 3. Phase 3: Families and Rewards Content (Remaining Epics)

Phase 3's goal (Section 2) is to "make the app useful for real families and schools" and "improve retention across months, not just days."

**Status:** Epics 27–35 and 37–40 are done (Home cleanup, both game fixes, parent account and child profiles, per-child data, per-child reports, Bee Line touch on phones, the Exit crash and one-Back navigation, child setup feedback and adding more children, your word lists first and How to Play Bee Line, age-based grace days, the 50-sticker core catalog with collections, 20 holiday stickers). All fixes from the first phone test are done. The app is on Expo SDK 58. See [work-log.md](./work-log.md). What remains:

- **Rewards:** a celebration when a sticker is earned (Epic 43), then weekly special stickers (Epic 44, scope to confirm).
- **Purchases:** a one-time family unlock through the app stores (Epic 36).
- **Audio:** wire in the Suno soundtrack and a parent music switch (Epic 41, waiting on the MP3s), then sound effects (Epic 42).

Each epic carries **acceptance criteria** (what "done" means to product) as well as tasks, so engineering and QA share one definition of done.

### Product Decisions Taken in This Breakdown (Confirm or Override)

These shape several epics, so they are stated once here rather than buried:

1. **The parent account is local to the device, not a cloud login.** The architecture requires the app to work fully offline with no backend (architecture Section 3). So "parent login" means a parent area on the device protected by a parent PIN, which owns the child profiles, settings, and purchases. A cloud account with email sign-in that syncs across devices would need a backend, a privacy policy, and child-data compliance work (COPPA in the US, GDPR-K in the EU/UK). That is a separate decision, listed under "Deferred" below and not broken down here.
2. **Children don't have passwords.** For ages 5–9, "logging in" is a "Who's playing?" screen: tap your avatar. Children can't reach parent areas or purchases without the parent PIN.
3. **The app never collects or stores card details.** "The parent has the payment information" is met by having all purchases go through the Apple App Store / Google Play, made from behind the parent gate. The store holds the payment method; the app only records what has been unlocked. Kids' apps must use store in-app purchase for digital content, and Apple's Kids Category requires a parental gate in front of purchases.
4. **Age is stored as birth month + birth year, not a full date of birth.** That's enough to work out age (Epic 33) and keeps the child data we hold to a minimum.
5. **"Grace period" means the longest gap a child can miss and keep their streak, and it resets each time they play.** Ages 5 and under: up to 14 missed days in a row. Ages 6+: up to 7. This **replaces** Epic 25's placeholder rule (one grace day per streak, never refilled). A 2-week allowance that could only be used once per streak would surprise parents. See Epic 33.
6. **Launch model: a one-time unlock for the whole family** (product owner, 2026-12-08). No subscription or packs at launch. Still to decide before Epic 36 starts: what's free and what's paid (see Epic 36).
7. **Stickers (product owner, 2026-12-08):** holiday stickers can't be earned after their window closes; the core set is "The Buzz Bunch"; sticker pacing (80/20 common/rare, milestones at 3, 7, 14, 30, 60 and 100 days, 5 mystery slots) is approved. Holidays for other countries (by region, time zone or public holidays) come after release as content updates.
8. **Audio (product owner, 2026-12-08):** the Final Test stays silent. Sound effects get their own epic (Epic 42).

### Sequencing

| Order | Epic | Depends on | Notes |
|---|---|---|---|
| ✅ | 27–35, 37–40 | — | Done. See work-log.md |
| 1 | **43 — Sticker earned celebration** | 34, 35 (done) | Next. No blockers. Silent until Epic 42 adds a sound |
| 2 | 36 — Parent purchases & unlocks | 30 (done) | Launch model decided (one-time family unlock). **Needs:** what's free vs paid. Needs a development build |
| 3 | 41 — Music soundtrack & parent music switch | Suno tracks | **Blocked: waiting on the product owner's MP3s** (downloading from Suno). Prompts in music-soundtrack-design.md |
| 4 | 42 — Sound effects | 41, sound files | **Blocked: needs the sound files** |
| 5 | 44 — Weekly special stickers (52) | 35 (done), 43 | **Scope to confirm** (see epic); likely after release |

---

### Phase 3b — Fixes from the First Phone Test (do these first)

The product owner's first real-phone test (2026-11-25, Expo Go on Android) found one broken game, one crash and several usability gaps. These epics come **before Epics 33–36**. Epics 37–40 are all done (Bee Line touch, Exit crash and navigation, child setup, word lists and Instructions polish). They're numbered 37–40 so references to Epics 33–36 elsewhere stay valid.

What worked well on the phone and needs no change: Honey Pot Flick plays well, word list add/edit/delete works, Parent View reports look great, and the Instructions screen looks good.

---

### Epic 36 — Parent Purchases and Unlocks (App Store / Google Play)

#### Objective

Let the parent buy the app's paid content safely, from behind the parent gate, using the app stores' in-app purchase. The purchase belongs to the family (the parent account), not to one child.

#### User Story

As a parent, I want to buy the full app from the parent area using my App Store / Google Play account, so my children get access without ever seeing a payment screen or my card details.

#### Acceptance Criteria

- Purchases are offered **only inside the parent area** (behind the PIN). No purchase prompt or upsell is ever shown on a child-facing screen.
- Payment uses the store's own purchase sheet. **The app never asks for, sees, or stores card details**; the store account holds the payment method.
- An unlock applies to the **whole family** (every child profile on the device).
- **Restore Purchases** works on a reinstall or new device signed into the same store account.
- Unlocks are saved on the device, so **paid content keeps working offline**. No purchase check ever blocks play.
- Cancelled, failed, pending ("Ask to Buy"), and refunded purchases are handled with clear messages for the parent.
- Meets App Store Kids Category and Google Play Families rules (parental gate before purchase; no ads).

#### Tasks

- A purchases module (e.g. `expo-iap` or RevenueCat). This needs an Expo **development build**, since in-app purchase doesn't run in Expo Go.
- An unlocks store with an offline cache, plus restore.
- A purchase / restore screen in the parent area.
- Store-console setup (products, pricing, tax and agreements) — an owner task outside the codebase.

#### Open Questions

- ~~**What is sold?**~~ **Decided (product owner, 2026-12-08): a one-time unlock for the whole family.** No subscription or packs at launch; they can come later.
- **Still blocking: which content is free vs. paid?** For example Bee Line, the harder modes, holiday stickers, extra word lists. **Recommendation:** free = Honey Pot Flick in every mode, the built-in starter lists, custom word lists, streaks and the core stickers; paid = Bee Line, the Final Test and holiday stickers. Product to confirm before this epic starts.

#### Depends On

Epic 30 (parent account and gate).

---

### Epic 41 — Music: Wire In the Soundtrack, Plus a Parent Music Switch

**Blocked: waiting on the product owner's Suno tracks** (expected in a few days). Don't start until the MP3s are in `src/assets/music/`.

#### Objective

Give the game its soundtrack. Four instrumental tracks are being made in Suno from the prompts in [music-soundtrack-design.md](./music-soundtrack-design.md). Wire them in at the right moments, keep them quieter than the spoken word, and let parents turn music off.

#### User Stories

- As a child, I want cheerful music that makes the game feel like a cartoon world.
- As a parent, I want to turn the music off without turning off the spoken words.

#### Acceptance Criteria

- **Tracks registered** in `MUSIC_TRACKS` (`src/shared/lib/music/game-music-service.ts`). Today it's empty and everything is silent.
  - `home-theme`: loops on Home.
  - `gameplay-loop`: loops under Honey Pot Flick and Bee Line (Easy, Hard and Crazy!).
  - `bee-line-impossible-chase`: Bee Line Impossible!! only, with the existing 1.0× → 1.4× rate ramp (Epic 23). It replaces `gameplay-loop` there; the two never play together.
  - `victory-fanfare`: plays once when a word is completed. Gameplay music ducks (lowers) or pauses under it, then resumes.
- **Loops are seamless:** Suno's intros and outros are trimmed (with `ffmpeg` if available, otherwise documented for the product owner to do in Audacity). The loop point has no audible gap or click.
- **The spoken word is always clear:** music plays at a set level below speech (start at about 30–40% volume, tuned on a phone), and ducks further while a word is being spoken, if `expo-audio` allows it cleanly.
- **Exactly one music track plays at a time.** Music stops when leaving a screen, when the app goes to the background, and on unmount (no music leaking between screens).
- **Parent switch:** a "Music" on/off toggle in the parent area, saved **per child** (per-child settings, Epic 31), **default on**. It turns off music only, not the spoken words or sound effects. A stored-shape change bumps `schemaVersion` with a migration and test.
- **File size:** each track is roughly 2 MB or less (re-encoded if needed), and the web export size change is noted in the notes.
- The track-choice logic (which track for which screen and mode, and when the fanfare ducks) is pure and tested.
- **Phone check:** the product owner hears each track on a phone speaker with the spoken word over it and confirms the word is clear.

#### Tasks

- Check the files the product owner dropped in, trim the loops, re-encode if large, and register them.
- Add the pure `resolveMusicTrack(screen, game, mode)` helper and its tests. Wire it into Home, both game screens and the word-complete moment.
- Add app-background handling (`AppState`) and screen-leave stop.
- Add the per-child music setting, the migration and the parent toggle.

#### Open Questions

- ~~Should the Final Test have its own track?~~ **Decided (product owner, 2026-12-08): the Final Test stays silent.**
- ~~Sound effects?~~ **Decided (2026-12-08): yes, as their own epic (Epic 42)**, so the music isn't held up waiting for effect files.

#### Depends On

The product owner's four MP3s (blocking). Epic 31's per-child settings (done).

---

### Epic 42 — Sound Effects

**Blocked: needs the sound files.** Start after Epic 41, which builds the audio settings and the "keep speech clear" rules this reuses.

#### Objective

Fill the silent `SOUND_EFFECTS` registry so the games feel alive: a pop when a letter is collected, a friendly "oops" for a mistake, a cheer when a word is done, and a sparkle when a sticker is earned.

#### User Story

As a child, I want fun little sounds when I catch a letter or finish a word, so the game feels like a cartoon.

#### Acceptance Criteria

- **Cues registered** in `sound-effects-service.ts`. The 3 Bee Line cues are already wired (`bee-line-wrong-order`, `bee-line-wrong-letter`, `bee-line-timeout`). Add and wire: letter collected (both games), wrong letter (Honey Pot Flick), word complete, and sticker earned (Epic 43's celebration).
- **Silly, never punishing:** mistake sounds are a soft "boing" or "oops", never a buzzer.
- **Short and small:** each effect is under about 1 second and under about 50 KB.
- **Speech stays clear:** an effect never plays over the spoken word, or it is quiet enough not to mask it (check on a phone).
- **Parent control:** a "Sound effects" on/off switch per child next to Epic 41's "Music" switch, default on. A stored-shape change bumps `schemaVersion` with a migration and test.
- The cue-choice logic is pure and tested.
- **Phone check:** the product owner hears each effect on a phone speaker.

#### Tasks

- Source the files. Suno is built for songs, so short effects may be easier from a royalty-free effects library or a short Suno clip trimmed down. Trim, re-encode and register them.
- Wire the new cues into both game screens and the sticker celebration.
- Add the parent switch and migration.

#### Open Questions

- One switch for music and effects together, or two? **Recommendation:** two, since some parents want quiet music but keep the feedback sounds.

#### Depends On

Epic 41 (audio settings); the sound files.

---

### Epic 43 — Sticker Earned Celebration

#### Objective

Make earning a sticker feel like an event. Today a new sticker just appears in the album. Requested by the product owner on 2026-12-08: the sticker spins, grows big, then flies into the album.

#### User Story

As a child, when I earn a sticker I want to see it pop up, spin and zoom into my sticker book, so I know I got something special.

#### Acceptance Criteria

- After the first completed play of the day (the moment a sticker is earned today), a **celebration** shows over the game's end screen: the new sticker appears small, **spins and grows big** in the middle of the screen with its name and caption, then **shrinks and flies into the Sticker Album button**.
- **Several at once** (a daily sticker plus milestones, or the long-streak catch-up) play one after another, with the milestone ones extra sparkly. No more than about 2 seconds each.
- **A holiday sticker** says which holiday it's from ("A Halloween sticker!").
- **A duplicate** shows the "×2" badge growing on.
- **Tap to skip:** a tap finishes the animation straight away; it never blocks the child.
- **Reduced motion:** if the device asks for reduced motion, the sticker fades in and out with no spin or fly.
- **Album hints:** a newly earned sticker has a small "New!" marker in the album until the album is opened; milestone mystery slots say which streak day unlocks them ("7-day streak").
- Which stickers are new is worked out by a pure, tested function (comparing the album before and after the play).
- **Sound:** plays the `sticker-earned` cue, which stays silent until Epic 42 adds the file.
- **Phone check:** the product owner checks the animation feels smooth on a phone.

#### Tasks

- Pure `newlyEarned(before, after)` helper with tests.
- A celebration overlay component (`react-native-reanimated`, which the character animations already use).
- Hook it to the moment the day's sticker is awarded; "New!" markers; milestone day hints.

#### Depends On

Epics 34 and 35 (done).

---

### Epic 44 — Weekly Special Stickers (52 a Year)

**Scope to confirm with the product owner before starting.**

#### Objective

The product owner's idea (2026-12-08): one special sticker each week of the year, so there are at least 52 to find, and a reason to play every week.

#### Acceptance Criteria (draft)

- 52 "sticker of the week" stickers, each earnable only during its own week, like holiday stickers. A child who misses a week waits until next year.
- Built as data on Epic 35's window framework (a collection, or 52 one-week windows), with no new code paths if possible.
- The album shows this week's sticker, and the rest stay mystery slots.

#### Open Questions

- **Before or after release?** **Recommendation:** after release, as a content update. It's 52 names, captions and (later) artworks.
- **Holiday weeks:** during a holiday, does the child get the holiday sticker, the weekly one, or both? **Recommendation:** both are possible, but the weekly sticker counts as the day's sticker only once per week, so normal days still give core stickers. Today a test checks that no two windows overlap; this would need a rule for weekly windows.
- **How is a "week" counted** (Monday to Sunday, local date)?

#### Depends On

Epic 35 (done), Epic 43 (the celebration makes a weekly sticker land).

---

### Deferred / Not Broken Down Yet

- **Cloud parent sign-in and family sync** (email login, the same family on several devices, data surviving a reinstall). Conflicts with the offline-first architecture and needs a backend plus child-privacy compliance work. A deliberate product/architecture decision, not a quiet add-on. Restore Purchases (Epic 36) already covers paid content surviving a reinstall; progress and stickers would not.
- **Holidays for other countries** (product owner, 2026-12-08: after release, as upgrades). Pick holidays by the device's region, time zone or public holidays, e.g. Diwali, Lunar New Year, Thanksgiving, national days. Epic 35 made a new holiday a data-only change; choosing which ones apply to a family is the new part.
- **Other Phase 3 gaps from Section 2** still to be broken down: custom word-list import/upload, deeper mastery tracking ("words mastered"), and an expanded word-list library and themes.
