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

Epics 1–40 are done. Their specs and implementation notes are in [work-log.md](./work-log.md); anything they left unfinished is in [tech-debt.md](./tech-debt.md).

When an epic is finished, move it out of this file the same way (see "Finishing an epic" in `CLAUDE.md`).

---

## 3. Phase 3: Families and Rewards Content (Remaining Epics)

Phase 3's goal (Section 2) is to "make the app useful for real families and schools" and "improve retention across months, not just days."

**Status:** Epics 27–40 are done (Home cleanup, both game fixes, parent account and child profiles, per-child data, per-child reports, Bee Line touch on phones, the Exit crash and one-Back navigation, child setup feedback and adding more children, your word lists first and How to Play Bee Line, age-based grace days, the 50-sticker core catalog with collections, 20 holiday stickers, the one-time family unlock). All fixes from the first phone test are done. The app is on Expo SDK 58. See [work-log.md](./work-log.md). What remains:

- **UI redesign (highest priority, next):** apply the approved "Honey Pop" wireframes (2026-12-11, saved in [design/wireframes](./design/wireframes/README.md)). Epic 41 builds the new look and Home; Epic 42 restyles every other screen.
- **Rewards:** a celebration when a sticker is earned (Epic 43), then weekly special stickers (Epic 46, scope to confirm).
- **Purchases:** built (Epic 36). Still owed by the product owner: the store products and a development build to try a real purchase.
- **Audio:** wire in the Suno soundtrack and a parent music switch (Epic 44, the MP3s are in), then sound effects (Epic 45).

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
8. **Audio (product owner, 2026-12-08):** the Final Test stays silent. Sound effects get their own epic (Epic 45).
9. **UI redesign (product owner, 2026-12-11):** the "Honey Pop" wireframes are approved as the new look and come before all other remaining work (Epics 41–42). Future epics were renumbered to make room: music is now Epic 44 (was 41), sound effects Epic 45 (was 42), weekly stickers Epic 46 (was 44). The sticker celebration stays Epic 43 and uses the approved vivid design. Follow-up decisions the same day: the fourth challenge is labelled "Wild!!" (label only; the mode id stays `impossible`), and the Final Test ombre is Violet, Sky, Peach.

### Sequencing

| Order | Epic | Depends on | Notes |
|---|---|---|---|
| ✅ | 27–40 | — | Done. See work-log.md |
| 1 | **41 — UI restyle 1: Honey Pop look and Home** | Approved wireframes (2026-12-11) | **Next. Highest priority.** No blockers |
| 2 | **42 — UI restyle 2: every other screen** | 41 | Draws the 6 screens not designed yet, gets them approved, then builds |
| 3 | 43 — Sticker earned celebration | 34, 35 (done), 41 | Uses the approved vivid design. Silent until Epic 45 adds a sound |
| 4 | 44 — Music soundtrack, music button & parent switch | Suno tracks (in), 41 | Unblocked: 5 MP3s are in `src/assets/music/` (2026-12-08). Prompts in music-soundtrack-design.md |
| 5 | 45 — Sound effects | 44, sound files | **Blocked: needs the sound files** |
| 6 | 46 — Weekly special stickers (52) | 35 (done), 43 | **Scope to confirm** (see epic); likely after release |

---

### Phase 3b — Fixes from the First Phone Test (do these first)

The product owner's first real-phone test (2026-11-25, Expo Go on Android) found one broken game, one crash and several usability gaps. These epics come **before Epics 33–36**. Epics 37–40 are all done (Bee Line touch, Exit crash and navigation, child setup, word lists and Instructions polish). They're numbered 37–40 so references to Epics 33–36 elsewhere stay valid.

What worked well on the phone and needs no change: Honey Pot Flick plays well, word list add/edit/delete works, Parent View reports look great, and the Instructions screen looks good.

---

### Epic 41 — UI Restyle 1: The "Honey Pop" Look, Plus the New Home

**Highest priority (product owner, 2026-12-11).** The product owner found the current look dated ("2010 style") and approved a redesign after a full review round. The wireframes, style guide and screenshots are saved in [design/wireframes](./design/wireframes/README.md); the live canvas is linked there.

#### Objective

Replace the "Retro Arcade" theme with the approved "Honey Pop" design system, and rebuild Home to match the wireframe. Every later screen (Epic 42) builds on what this epic adds.

#### User Stories

- As a child, I want the app to look bright, soft and modern, with big friendly buttons and pictures that show me what each game is.
- As a child, I want my stickers one tap away at the top of Home.
- As a parent, I want the grown-up things tucked away so my child doesn't wander into them, but easy for me to find.

#### Acceptance Criteria

- **Theme:** `theme.ts` holds the style guide exactly (`screens/00-style-guide.png`):
  - **Core colours:** Honey, Sky, Leaf, Violet, Peach, each with its darker "press edge" shade.
  - **Light tones:** a soft and a light shade of each, plus the text colour to use on each light shade.
  - **Accents:** Ink, Slate, White, Line, Mist, Orchid.
  - **Ombres:** Sticker, Test and Meadow (spare).
  - **Screen washes:** one two-tone wash per screen.
  - **Sticker-tile rule:** Sky = everyday, Honey = holiday, Violet = mystery, Peach = Rare Mystery.

  The old Retro Arcade colours are gone. Old theme names used across the app are mapped to the new ones, so nothing breaks before Epic 42 restyles them.
- **No hard-coded colours:** a test fails if a file under `src/` uses a hex colour that isn't in `theme.ts`. Drawings in character art are the only exception.
- **Fonts:** Fredoka (headings) and Nunito (body) are bundled with the app (`expo-font` and the Google Fonts packages), so they work offline. The app waits for the fonts before hiding the splash screen.
- **Building blocks**, in `src/shared/ui/`:
  - a screen wash background (gradient, `expo-linear-gradient`);
  - pill buttons with the press edge, in each core colour and the two ombres;
  - cards;
  - chips;
  - the coloured challenge switch;
  - round icon buttons;
  - simple rounded line icons (`react-native-svg`).
- **Home matches `screens/01-home.png`:**
  - **Top bar:** player chip (switch player), a "?" How to play button, and a Stickers ombre pill showing the sticker count.
  - **Greeting:** Mama Bear, "Hi [name]!" and the streak chip. Never show a "0" streak.
  - **Game row:** "Choose a game" is a sideways swipe row of same-size picture cards with a "Swipe for more →" hint. The chosen game gets a violet ring and a tick. It only shows games the family can play (Epic 36 hides Bee Line while locked). The "Coming soon" card shows only when there's room for it to peek.
  - **Challenge switch:** each mode has its own colour (Easy leaf, Hard honey, Crazy! peach, Wild!! violet). **The fourth mode is labelled "Wild!!" everywhere a child sees it** (the switch, the game screen and How to play), instead of "Impossible!!". Only the label changes: the mode id stays `impossible`, so stored sessions and settings need no migration.
  - **Bottom of Home:** the big honey Play button, the word-list link, and the Final Test pill (Test ombre: Violet, Sky, Peach; title only; only when unlocked).
  - **No bottom tab bar.** A bright green **Grown-ups** tab at the bottom opens a pull-up drawer (`screens/02-home-grownups-drawer.png`). The drawer offers Progress, Word lists, Children and Family unlock; each goes through the existing parent PIN gate. Swiping up or tapping opens it; swiping down or tapping ✕ closes it.
- **Fits every size:** `npm run smoke:layout` passes at 320×568, 375×667 and 768×1024. At 320 wide the game cards, challenge switch and drawer still fit without clipping.
- **Accessible:** touch targets are at least 52px (44px for small round icon buttons). Every button has a label. The drawer and carousel respect reduced motion.
- **Verified against the design:** screenshots of the new Home and the open drawer are checked side by side with the wireframe PNGs, and any differences are listed in the notes.
- **Phone check:** the product owner tries Home and the drawer on a phone.

#### Tasks

- Add the font, gradient and SVG packages (Expo-compatible versions). Load fonts at startup.
- Rewrite `theme.ts` with the Honey Pop tokens. Map the old keys, and add the hex-colour check test.
- Build the shared building blocks.
- Rebuild `HomeScreen` and add the grown-ups drawer. Move How to play and Stickers into the top bar; remove any bottom navigation.
- Keep the game-choice and unlock rules in their pure, tested helpers (`playableGames`, `effectiveGame`).

#### Decided

- ~~The fourth challenge's name~~ **Decided (product owner, 2026-12-11): "Wild!!" on screen**, because "Impossible!!" didn't fit the switch. The internal id stays `impossible`. Renaming the id too would mean migrating every child's stored sessions for no visible gain, so it isn't planned.
- ~~The Final Test ombre~~ **Decided (product owner, 2026-12-11): Violet, Sky, Peach**, so it differs from the green Grown-ups tab and the spare Meadow ombre. The wireframes are updated to match.

#### Depends On

The approved wireframes (done, 2026-12-11). Epic 36's unlock rules (done).

---

### Epic 42 — UI Restyle 2: Game Screens, Sticker Album, Grown-up Screens and Everything Else

#### Objective

Bring every other screen onto the Honey Pop look from Epic 41, so no screen still looks like the old app.

#### User Stories

- As a child, I want the games and my sticker book to look as fun as Home.
- As a child, I want to see all my stickers and easily scroll through big collections.
- As a parent, I want the grown-up screens to match, while staying calm and clear.

#### Acceptance Criteria

- **Honey Pot Flick and Bee Line** match `screens/03-…` and `screens/04-…`:
  - each game has its own wash (honey to peach; leaf to sky);
  - top bar with Back, progress and the score chip;
  - the word panel with the "hear the word" button and letter slots;
  - chunky letter tiles with a press edge.

  The round music button's spot is kept free; Epic 44 adds the button with the music. The end-of-game screens are restyled to match.
- **Sticker Album** matches `screens/06-sticker-album.png`:
  - a Back button, with no bottom tab bar;
  - the streak card;
  - a collection tab row that scrolls sideways, with an arrow button and a fade at the edge, and **"All" first and selected by default**;
  - with "All", every collection is its own card, the current holiday first (the existing `orderSectionsForToday`);
  - stickers in a two-wide grid that **scrolls down**, with the next card peeking in and a "Scroll for more" hint;
  - tile colours follow the sticker rule (everyday sky, holiday honey, mystery violet, Rare Mystery peach), and each name uses the darker shade of its tile colour.
- **Parent View** and **Family unlock** match `screens/07-…` and `screens/08-…`, on their sky/honey washes.
- **The screens not drawn yet** are first added to the wireframe canvas in the same style and approved by the product owner, then built: Word Lists and the list editor, How to play, Who's playing, parent setup, child setup and edit, the parent PIN gate, the profile screen and the Final Test. The approved versions are copied into `docs/design/wireframes/` and committed.
- **Every screen** sits on a wash (no plain white or grey backgrounds) and uses only theme colours (Epic 41's check passes). Text stays readable: normal text meets WCAG AA contrast against its background.
- `npm run smoke:layout` passes at all three sizes. Screenshots of every changed screen are checked against the wireframes.
- **Phone check:** the product owner plays one round of each game and opens the album and the grown-up screens on a phone.

#### Tasks

- Restyle both game screens and their end screens with the shared building blocks.
- Rebuild the Sticker Album layout (the tab row, the "All" view, vertical scroll, tile colours). Keep the grouping and ordering logic pure and tested.
- Restyle Parent View, Family unlock and the remaining grown-up screens.
- Draw the six missing screens in the canvas, get approval, then build them.

#### Depends On

Epic 41.

---

### Epic 43 — Sticker Earned Celebration

#### Objective

Make earning a sticker feel like an event. Today a new sticker just appears in the album. Requested by the product owner on 2026-12-08: the sticker spins, grows big, then flies into the album. **Design approved 2026-12-11:** `docs/design/wireframes/screens/05-sticker-earned.png` (vivid Violet-to-Sky background, white sticker card, honey "Add to my album" button).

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
- **Sound:** plays the `sticker-earned` cue, which stays silent until Epic 45 adds the file.
- **Phone check:** the product owner checks the animation feels smooth on a phone.

#### Tasks

- Pure `newlyEarned(before, after)` helper with tests.
- A celebration overlay component (`react-native-reanimated`, which the character animations already use).
- Hook it to the moment the day's sticker is awarded; "New!" markers; milestone day hints.

#### Depends On

Epics 34 and 35 (done). Epic 41 (theme and building blocks).

---

### Epic 44 — Music: Wire In the Soundtrack, a Music Button and a Parent Music Switch

**Unblocked (2026-12-08):** the product owner added 5 MP3s to `src/assets/music/`: `Honey-Pot-loop`, `Honey-Fuze-loop`, `Mama-Bear-victory-fanfare`, `Cheeky-Monkey-Menace` and `Silly-Goose-Villain`. Match them to the tracks below first (there are 5 files for 4 slots).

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
- **Music button in the games** (approved wireframe, 2026-12-11): a round music-note button next to Back on both game screens (`screens/03-…` shows it on, `screens/04-…` off). Tapping it turns the music off or on for that child, and it shares the same saved setting as the parent switch. It never mutes the spoken word.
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
- ~~Sound effects?~~ **Decided (2026-12-08): yes, as their own epic (Epic 45)**, so the music isn't held up waiting for effect files.

#### Depends On

The product owner's MP3s (in). Epic 31's per-child settings (done). Epic 41 (the game screens' new top bar).

---

### Epic 45 — Sound Effects

**Blocked: needs the sound files.** Start after Epic 44, which builds the audio settings and the "keep speech clear" rules this reuses.

#### Objective

Fill the silent `SOUND_EFFECTS` registry so the games feel alive: a pop when a letter is collected, a friendly "oops" for a mistake, a cheer when a word is done, and a sparkle when a sticker is earned.

#### User Story

As a child, I want fun little sounds when I catch a letter or finish a word, so the game feels like a cartoon.

#### Acceptance Criteria

- **Cues registered** in `sound-effects-service.ts`. The 3 Bee Line cues are already wired (`bee-line-wrong-order`, `bee-line-wrong-letter`, `bee-line-timeout`). Add and wire: letter collected (both games), wrong letter (Honey Pot Flick), word complete, and sticker earned (Epic 43's celebration).
- **Silly, never punishing:** mistake sounds are a soft "boing" or "oops", never a buzzer.
- **Short and small:** each effect is under about 1 second and under about 50 KB.
- **Speech stays clear:** an effect never plays over the spoken word, or it is quiet enough not to mask it (check on a phone).
- **Parent control:** a "Sound effects" on/off switch per child next to Epic 44's "Music" switch, default on. A stored-shape change bumps `schemaVersion` with a migration and test.
- The cue-choice logic is pure and tested.
- **Phone check:** the product owner hears each effect on a phone speaker.

#### Tasks

- Source the files. Suno is built for songs, so short effects may be easier from a royalty-free effects library or a short Suno clip trimmed down. Trim, re-encode and register them.
- Wire the new cues into both game screens and the sticker celebration.
- Add the parent switch and migration.

#### Open Questions

- One switch for music and effects together, or two? **Recommendation:** two, since some parents want quiet music but keep the feedback sounds.

#### Depends On

Epic 44 (audio settings); the sound files.

---

### Epic 46 — Weekly Special Stickers (52 a Year)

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
