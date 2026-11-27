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

Epics 1–32 are done. Their specs and implementation notes are in [work-log.md](./work-log.md); anything they left unfinished is in [tech-debt.md](./tech-debt.md).

When an epic is finished, move it out of this file the same way (see "Finishing an epic" in `CLAUDE.md`).

---

## 3. Phase 3: Families and Rewards Content (Remaining Epics)

Phase 3's goal (Section 2) is to "make the app useful for real families and schools" and "improve retention across months, not just days."

**Status:** Epics 27–32 and 37 are done (Home cleanup, both game fixes, parent account and child profiles, per-child data, per-child reports, Bee Line touch on phones). See [work-log.md](./work-log.md). What remains:

- **Fixes from the first phone test (top priority):** the Exit crash and navigation (Epic 38), child setup feedback and adding more children (Epic 39), and small polish (Epic 40).
- **Rewards content:** age-based grace days (Epic 33), a 50-sticker core catalog (Epic 34), and 20 holiday stickers in a collection model that can grow (Epic 35).
- **Purchases:** parent purchases and unlocks through the app stores (Epic 36).
- **Music:** wire in the Suno soundtrack and add a parent music switch (Epic 41, waiting on tracks).

Each epic carries **acceptance criteria** (what "done" means to product) as well as tasks, so engineering and QA share one definition of done.

### Product Decisions Taken in This Breakdown (Confirm or Override)

These shape several epics, so they are stated once here rather than buried:

1. **The parent account is local to the device, not a cloud login.** The architecture requires the app to work fully offline with no backend (architecture Section 3). So "parent login" means a parent area on the device protected by a parent PIN, which owns the child profiles, settings, and purchases. A cloud account with email sign-in that syncs across devices would need a backend, a privacy policy, and child-data compliance work (COPPA in the US, GDPR-K in the EU/UK). That is a separate decision, listed under "Deferred" below and not broken down here.
2. **Children don't have passwords.** For ages 5–9, "logging in" is a "Who's playing?" screen: tap your avatar. Children can't reach parent areas or purchases without the parent PIN.
3. **The app never collects or stores card details.** "The parent has the payment information" is met by having all purchases go through the Apple App Store / Google Play, made from behind the parent gate. The store holds the payment method; the app only records what has been unlocked. Kids' apps must use store in-app purchase for digital content, and Apple's Kids Category requires a parental gate in front of purchases.
4. **Age is stored as birth month + birth year, not a full date of birth.** That's enough to work out age (Epic 33) and keeps the child data we hold to a minimum.
5. **"Grace period" means the longest gap a child can miss and keep their streak, and it resets each time they play.** Ages 5 and under: up to 14 missed days in a row. Ages 6+: up to 7. This **replaces** Epic 25's placeholder rule (one grace day per streak, never refilled). A 2-week allowance that could only be used once per streak would surprise parents. See Epic 33.

### Sequencing

| Order | Epic | Depends on | Notes |
|---|---|---|---|
| ✅ | 27–32, 37 | — | Done. See work-log.md |
| 1 | **38 — Fix Exit crash, simplify navigation (P0)** | — | Exit throws on phone |
| 2 | 39 — Child setup feedback & adding more children | — | |
| 3 | 40 — Your lists first, How to Play Bee Line | — | Small |
| 4 | 33 — Age-based grace days | 30 (done) | |
| 5 | 34 — 50-sticker core catalog & collections | — | Content-heavy (50 names and captions); independent of 33, can run in parallel |
| 6 | 35 — Holiday sticker collections | 34 | |
| 7 | 36 — Parent purchases & unlocks | 30 (done) | **Blocked on a product decision:** what is sold (see epic) |
| — | 41 — Music soundtrack & parent music switch | Suno tracks | **Blocked: waiting on the product owner's MP3s** (a few days). Prompts in music-soundtrack-design.md |

---

### Phase 3b — Fixes from the First Phone Test (do these first)

The product owner's first real-phone test (2026-11-25, Expo Go on Android) found one broken game, one crash and several usability gaps. These epics come **before Epics 33–36**. Epic 37 (Bee Line touch) is done. They're numbered 37–40 so references to Epics 33–36 elsewhere stay valid.

What worked well on the phone and needs no change: Honey Pot Flick plays well, word list add/edit/delete works, Parent View reports look great, and the Instructions screen looks good.

---

### Epic 38 — Fix the Exit Crash and Simplify Navigation Buttons (P0)

#### Objective

Tapping **Exit** in a game crashes on a phone with an uncaught exception. Fix it and make navigation consistent: one clear way back on every screen, and Exit only where it makes sense.

#### What's Wrong (Reported, Then Traced)

- `handleExitApp` in `PlayScreen.tsx` and `BeeLineScreen.tsx` sets `window.location.href = 'about:blank'`. That's a web-only trick. On a phone, `window.location` exists (Expo's metro runtime defines it) but setting `href` throws `NotSupportedError: Cannot set "location.href"`. This is confirmed in the dev-server log.
- Game screens show **Home (←), Word Lists (📚) and Exit** in the top bar. The product owner isn't sure every page needs both Exit and Back, and noted Home has no Exit.
- Platform facts: **iOS doesn't allow an app to close itself** (Apple rejects apps that do; users swipe up to leave). Android allows it (`BackHandler.exitApp()`). On web, "exit" can't close the tab either.

#### User Story

As a parent or child, I want one obvious way to go back from any screen, and I never want a button to crash the app.

#### Acceptance Criteria

- No button anywhere throws an error on phone or web.
- **Every screen except Home has exactly one way back** (a consistent "← Back" or "← Home" in the same top-left spot), going to the screen you'd expect.
- **Game screens have no Exit button.** Back returns to Home, where the child can pick a game again.
- **Home:** an **Exit** button appears on Android only and closes the app (`BackHandler.exitApp()`). It's hidden on iOS and web, where apps can't close themselves.
- The Android hardware back button behaves like the on-screen Back on every screen, and on Home it asks before closing ("Leave Mama Bear's Spelling Bee?"), so a child doesn't quit by accident.
- An audit table in the notes lists every screen with its back target and whether it has Exit.

#### Tasks

- Remove `handleExitApp` and the Exit button from both game screens.
- Add a shared top-bar Back component and use it on every non-Home screen (game screens, Word Lists, list editor, Instructions, Sticker Album, Parent View, family screens), replacing one-off back buttons.
- Add the Android-only Exit to Home with a confirm step, and handle the hardware back button.
- Test pure navigation helpers (back target per route, whether Exit shows per platform) where practical.

#### Open Questions

- Should Home's Android Exit be visible to children, or sit behind the parent area? **Recommendation:** visible but small, with the confirm step. Children are used to closing apps themselves.

#### Depends On

Nothing. It can run alongside Epic 37.

---

### Epic 39 — Child Setup: Clear Form Feedback and Adding More Children

#### Objective

Make the "Add your child" form obviously not ready until it's complete, and let a parent add every child during first-time setup, instead of the app assuming one child and jumping to Home.

#### What's Wrong (Reported)

- The submit button on the child form (`ChildForm.tsx`, used by first-time setup and Add/Edit Child) is **bright green, as if ready, even when required fields are empty**. Nothing up front says what's missing; an error only appears after tapping.
- First-time setup (`ParentSetupScreen.tsx`) goes straight to Home after the first child is saved. There's no prompt to add a brother or sister, and the way to add more later (Parent View → Manage children) isn't discoverable during setup.

#### User Stories

- As a parent, I want to see at a glance what I still need to fill in, and a button that only looks ready when it is.
- As a parent with more than one child, I want to add all my children while I'm setting up.

#### Acceptance Criteria

- **Form feedback:**
  - Required fields (name and birth month) are marked as required.
  - Until all required fields are valid, the submit button looks clearly inactive: grey, not green, and announced as disabled to screen readers. Under it, a short line says what's missing, e.g. "Add a name and birth month to continue."
  - When everything is valid, the button turns green and the hint disappears.
  - Errors from the store (e.g. a duplicate name) still show inline after submitting.
  - The same behaviour applies to the setup form and the Add/Edit Child screen.
  - The ready/missing logic is a pure, tested function (`getChildFormStatus(input)` → `{ ready, missing[] }`).
- **Adding more children during setup:**
  - After the first child is saved, setup shows a "Your family" step: the children added so far (avatar and name), a big **"+ Add another child"** button, and a **"Done, let's play!"** button.
  - "+ Add another child" opens the same form, then returns to "Your family". It respects `MAX_CHILDREN` (6) and hides the add button at the limit with a short note.
  - "Done" goes to Home with the first child active (or to "Who's playing?" if there are 2 or more children; follow the existing launch routing).
  - Parent View's Manage children shows the same "+ Add another child" wording, so the action is recognisable later.
- Verified with headless Chrome screenshots: empty form, partly filled, ready, and the family step with 1 and 2 children.

#### Tasks

- Add `getChildFormStatus` and its tests. Wire it into `ChildForm` for the disabled style, accessibility state and hint line.
- Add the "Your family" step to `ParentSetupScreen`.
- Align the wording on `ManageChildrenScreen`.

#### Open Questions

- After "Done" with several children, go to Home with the first child, or to "Who's playing?"? **Recommendation:** "Who's playing?", so the right child starts.

#### Depends On

Nothing.

---

### Epic 40 — Small Polish: Your Word Lists First, and How to Play Bee Line

#### Objective

Two small fixes from the phone test: show the parent's own word lists before the built-in ones, and explain Bee Line on the Instructions screen.

#### User Stories

- As a parent, I want my own word lists at the top so I don't have to scroll past the built-in lists every time.
- As a child, I want to learn how to play Bee Line before I try it.

#### Acceptance Criteria

- **Word Lists:**
  - "Your lists" (with its create-a-list control and empty-state text) comes **above** "Built-in lists" on `WordListsScreen`.
  - With no custom lists, the empty state and the create control still sit at the top, as an invitation.
  - Selection, edit and delete behaviour is unchanged.
- **Instructions:**
  - A new card, **"🐝 How to Play: Bee Line"**, sits directly under the Honey Pot Flick card, in the same style and short emoji-led lines. It covers:
    - listening for the word, and the megaphone to hear it again;
    - **Easy:** tap the letters in spelling order;
    - **Hard and up:** drag the first letter (the bee's head) and steer it into the next letters in order, so the snake grows;
    - a wrong letter or wrong order means a silly oops and try again;
    - **Crazy!:** watch out for extra letters that aren't in the word;
    - **Impossible!!:** beat the fuse before it runs out.
  - The wording matches the real mechanics in `bee-line.ts` and `BeeLineScreen.tsx`. Check each line against the code.
  - The "Game Modes" card stays as is.
- Screenshots of both screens at 375×667.

#### Tasks

- Reorder the sections in `WordListsScreen.tsx` and update any test or smoke check that relies on the order (`built-in-section-label`).
- Add the Bee Line card to `InstructionsScreen.tsx`.

#### Open Questions

- None.

#### Depends On

Nothing. If Epic 37 changes how Bee Line is controlled, update the card's wording to match.

---


### Epic 33 — Age-Based Grace Days (Editable Config)

#### Objective

Make missed-day forgiveness depend on the child's age: **5 and under get 2 weeks (14 days), 6 and over get 1 week (7 days)**. The rule lives in one small config file, so changing it later is a one-line edit.

#### User Story

As a parent of a 5-year-old, I want my child's streak to survive a week away (holidays, illness), so they come back to a "sleeping bee", not a broken streak.

#### Acceptance Criteria

- **One config file** (proposed: `src/data/rewards/streak-tuning.ts`) holds the rule as data. For example:

  ```ts
  export const GRACE_DAYS_BY_AGE = [
    { maxAge: 5, graceDays: 14 },        // 5 and under: 2 weeks
    { maxAge: Infinity, graceDays: 7 },  // 6 and over: 1 week
  ];
  export const DEFAULT_GRACE_DAYS = 14;  // used when a child's age is unknown
  ```

  Changing a number, or adding a new age band, needs **no other code changes**, and the file comment explains how to edit it.
- **Rule:** a child can miss up to their grace-day count **in a row** and keep their streak. Missing one more day than that lapses it. Each time the child plays, the allowance **resets** (this replaces Epic 25's one-grace-day-per-streak placeholder).
  - Age 5: last played Monday, misses 14 days, plays on day 15 → streak continues. Misses 15 days → fresh streak ("Let's start a fresh streak together!").
  - Age 7: same, with 7.
- **Birthdays mid-gap:** the allowance is based on the child's age **on the day they last played**. Turning 6 during a break never shortens the break they're already on.
- **Unknown age** (e.g. a migrated profile with no birth month/year yet) uses `DEFAULT_GRACE_DAYS`. The parent is prompted to add the age in the parent area.
- The Home badge and album show "resting" for the whole grace window, and it lapses only after it (Epic 26's display logic stays consistent with the recording logic).
- Unit tests read the expected numbers **from the config**, so editing the config doesn't break tests that don't depend on the specific numbers; a separate test pins today's 14/7 values deliberately.

#### Tasks

- Add `streak-tuning.ts` and a pure `graceDaysForAge(age)` lookup.
- Update `applyCompletedSession` and `getStreakStatus` to use "maximum gap" grace (computed from age at `lastPlayedDay`) instead of the spent-down `graceRemaining` pool. Store the computed allowance (or the age) with the streak so status can be worked out without the profile. Bump `schemaVersion` and migrate.
- Update the Epic 25/26 tests to the new rule, plus the age-band, birthday, and unknown-age cases.

#### Open Questions

- Should the "resting" copy change for a long nap (e.g. after 7+ days: "Bee's been napping a while — come wake it up!")? A UX call; optional.
- Should the parent be able to override grace per child in settings? **Recommendation:** not now. The config file is the single source.

#### Depends On

Epic 30 (birth month/year on the child profile). The config file and the new rule can land first using `DEFAULT_GRACE_DAYS` for everyone.

---

### Epic 34 — Core Sticker Catalog (50 Stickers) and Collections Framework

#### Objective

Grow the 7-sticker placeholder into a **50-sticker core collection** with real pacing (rarity mix, streak milestones), and restructure the catalog into **collections** so new sets (holidays in Epic 35, and future packs) can be added as data only.

#### User Story

As a child, I want lots of different silly bees to collect, with special ones for long streaks, so there's always a new sticker to look forward to.

#### Acceptance Criteria

- **50 core stickers**: 30 common, 14 rare, 6 milestone (proposed mix; editable in data).
- **Each sticker has:** a stable id, name, caption, rarity, collection, and placeholder emoji (until artwork exists). Content is age-appropriate (5–9), with no real people, brands, or scary content, and captions a parent can read aloud in one breath.
- **The 7 existing sticker ids are kept** within the 50, so stickers already earned are never lost. Sticker ids are never renamed or reused (saved albums reference them), and the file comment says so.
- **Daily earning:** a child's first completed play each day earns one sticker: a random **not-yet-earned** core sticker, weighted 80% common / 20% rare (weights editable in data). Once all non-milestone core stickers are earned, the child gets duplicates (the "twin bees" ×2 badge).
- **Milestone stickers** are earned on reaching streak lengths of **3, 7, 14, 30, 60, and 100 days** (thresholds editable in data), on top of that day's sticker. Once earned they're kept forever, even if the streak later lapses.
- **Collections:** the catalog is organised into collections (`core` now; holiday collections in Epic 35). Adding a new collection or sticker means **adding data only** — no screen or store code changes. A test proves a new collection appears in the album without code changes.
- **Album UI** (Epic 26's screen) shows one section per collection with its own "N of M collected" count. Rarity order within a section stays as in the catalog. It's still usable at 320pt wide with 50+ slots (sections scroll; no lag).
- **Day-one check** (UX Step 21): the empty-album first impression is reviewed with 50 silhouettes. A collapsed "more to discover" treatment is acceptable if the wall of gray feels discouraging.

#### Tasks

- Restructure `sticker-catalog.ts` into collections plus a sticker list. Write the 50 names, captions, and emojis (content task, with product review of the list before it's merged).
- Replace the store's placeholder `awardSticker` with a pure, unit-tested `pickDailySticker(catalog, album, random)` and `milestonesReached(streak, album)`, with an injectable random source so tests are repeatable.
- Update the album screen to group by collection.
- Migrate the album `schemaVersion` if the stored shape changes.

#### Open Questions

- Should a duplicate show the ×N badge or just be skipped quietly? Epic 26 shows ×N. Keep it unless UX objects.
- Real sticker artwork: an art-pipeline follow-up, like the character asset system (Epics 7/9).

#### Depends On

Nothing hard. Best after Epic 31 so stickers are already per child, but it doesn't have to be.

---

### Epic 35 — Holiday Sticker Collections (20 Stickers, Easy to Extend)

#### Objective

Add **20 holiday-themed stickers** that can be earned only during each holiday's window, using Epic 34's collections so future holidays are a data-only addition.

#### User Story

As a child, I want special stickers that only show up around holidays, so playing on Halloween or Valentine's Day feels extra exciting.

#### Acceptance Criteria

- **5 holiday collections × 4 stickers = 20** (proposed set, regional review below):

  | Collection | Earn window (local date, inclusive) |
  |---|---|
  | New Year | 31 Dec – 7 Jan (crosses the year boundary) |
  | Valentine's | 7 – 14 Feb |
  | Spring (Easter-time) | 20 Mar – 30 Apr |
  | Halloween | 17 – 31 Oct |
  | Winter Holidays | 1 – 30 Dec |

  "Spring" has a fixed window, so the app doesn't need to calculate Easter's moving date.
- **Earning:** during a holiday window, the day's sticker comes from that holiday's unearned stickers first. Once all 4 are earned, it falls back to the core collection. Milestones still apply.
- **Outside the window:** that holiday's section shows its silhouettes with a friendly "Comes back in October!" note. Holiday stickers already earned are kept forever.
- **A window that crosses the year** (New Year) works correctly, and a unit test covers 31 Dec and 1 Jan.
- **Adding a new holiday** (e.g. a birthday sticker or a regional festival) means adding one collection entry with its window and stickers. No code changes, and a test proves it.
- Windows use the device's local date (the same `localDayKey` as streaks), so a child playing at 9pm on 31 Oct still gets Halloween.

#### Tasks

- Add an optional `window: { start: 'MM-DD', end: 'MM-DD' }` to the collection data, plus a pure, unit-tested `activeCollections(today)`.
- Write the 20 holiday names, captions, and emojis.
- Extend `pickDailySticker` to prefer active holiday collections.
- Album: holiday sections and the "comes back in…" note.

#### Open Questions

- **Regional and cultural fit:** the proposed holidays fit the UK/US/Canada/Australia. Product should confirm the target markets, and whether to add e.g. Diwali or Lunar New Year (data-only once this epic exists).
- Should a child who missed a holiday be able to earn its stickers later? **Recommendation:** no. Waiting for next year is part of the charm.

#### Depends On

Epic 34.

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

#### Open Questions (blocking)

- **What is sold?** Spec Section 10 lists: a one-time full-app purchase, word-list expansion packs, or a family subscription. **Product must pick the launch model before this epic starts.** Recommendation for Phase 3: a one-time "full app" unlock, with packs or a subscription in Phase 4.
- Which content is free vs. paid (e.g. Bee Line, holiday collections, extra word lists)?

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

- Should the Final Test have its own calmer track, or stay silent so it feels like a real test? **Recommendation:** silent for now. It's a "serious challenge" and children concentrate better without music.
- Sound effects (letter collected "pop", mistake "oops") could also come from Suno. **Recommendation:** a separate small epic once these tracks land, since `SOUND_EFFECTS` is also wired and waiting.

#### Depends On

The product owner's four MP3s (blocking). Epic 31's per-child settings (done).

---

### Deferred / Not Broken Down Yet

- **Cloud parent sign-in and family sync** (email login, the same family on several devices, data surviving a reinstall). Conflicts with the offline-first architecture and needs a backend plus child-privacy compliance work. A deliberate product/architecture decision, not a quiet add-on. Restore Purchases (Epic 36) already covers paid content surviving a reinstall; progress and stickers would not.
- **Other Phase 3 gaps from Section 2** still to be broken down: custom word-list import/upload, deeper mastery tracking ("words mastered"), and an expanded word-list library and themes.
