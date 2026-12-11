# Mama Bears' Spelling Bee — Work Log (Completed Epics)

Archive of every completed epic, moved here from the roadmap so the roadmap only holds future work.
Each entry keeps its original spec and its "Revised: Implemented" notes exactly as written at the time. Newest epics are at the bottom.

Anything an epic left unfinished is also copied to [tech-debt.md](./tech-debt.md), which is the place to look for open items. Notes here are history and may be out of date (later epics sometimes resolved them).

---

## 3. Lean MVP Definition

The lean MVP should be intentionally narrow and high-impact. It should prove three things:
1. Children enjoy the core gameplay loop.
2. Parents see clear value in progression and word practice.
3. The concept feels distinctive and memorable.

### MVP Scope
The MVP should include:
- One polished core gameplay mode
- A simple child profile flow
- A short list of sample words
- A basic parent dashboard
- A clear reward loop
- A simple “final test” experience

---

## 4. Lean MVP Backlog for a Single Weekend

This backlog assumes a very focused prototype or demo build, not a full production app. The goal is to ship an experience that feels real enough to test with children and parents.

### Epic 1 — Start Experience
#### User Story
As a child, I want to choose my profile and start playing quickly.

#### Tasks
- Create a simple home screen with a large “Play” button
- Add a basic profile setup screen with name and avatar choice
- Add a “Start” flow that moves into the first game
- Add a simple welcome message from Mama Bear

### Epic 2 — Core Gameplay Loop
#### User Story
As a child, I want to play one fun spelling challenge that feels active and rewarding.

#### Tasks
- Implement one primary gameplay mode: Honey Pot Flick
- Display a target word clearly on screen
- Show letter tiles or letters that can be dragged or flicked
- Validate the word as the child places letters in order
- Add immediate success and failure feedback
- Add a reward animation when the child completes the word

### Epic 3 — Word Lists
#### User Story
As a parent or child, I want to choose a small list of words to practice.

#### Tasks
- Create a small built-in list of sample words
- Add a word selection screen with large cards
- Support choosing one list and starting a round
- Add a simple “next word” flow

### Epic 4 — Progress and Motivation
#### User Story
As a child, I want to feel rewarded for practicing.

#### Tasks
- Add a simple score counter
- Add a success badge or honey jar reward after each completed round
- Add a streak counter for repeated play
- Add celebratory sound or animation

### Epic 5 — Parent View
#### User Story
As a parent, I want to see whether my child is improving.

#### Tasks
- Add a simple parent screen with basic stats
- Show completed words, correct answers, and missed words
- Display session count or recent play activity
- Keep the interface simple and uncluttered

### Epic 6 — Final Test Experience
#### User Story
As a parent, I want my child to complete a more serious challenge at the end of a session to be ready for a spelling test at school.

#### Tasks
- Add a short final test screen
- Present 3–5 words from the current list
- Show a simple pass/fail outcome
- Give a celebratory reward if the child succeeds

---

## 5. Recommended Weekend Scope

### Build this first
- Home screen
- Profile setup
- One full gameplay mode
- Sample word list selection
- Reward feedback
- Basic parent stats
- Final test flow

### Keep intentionally simple
- No multiplayer
- No full teacher portal
- No complex analytics dashboard
- No advanced content import
- No store purchase flow

This keeps the weekend build realistic and focused on validation.

---

## 6. Suggested User Stories for the Weekend Build

### Child Experience
- I want to start the game quickly.
- I want to see a word and interact with it in a fun way.
- I want to feel rewarded when I spell correctly.
- I want the game to feel silly and exciting.

### Parent Experience
- I want to understand whether my child is practicing.
- I want to see what words they are struggling with.
- I want the setup to be easy.

---

## 7. Definition of Done for the Weekend MVP

The weekend build is successful if:
- A child can launch the app and play a full round
- The gameplay feels understandable within seconds
- The game provides clear success feedback
- A parent can see basic progress data
- The app feels like a fun experience rather than a worksheet

---

## 8. Final Recommendation

The best path is to build a very small but highly polished prototype that proves the emotional hook and core interaction. The goal is not to build everything at once; it is to validate that children enjoy the experience and parents see value.

If this weekend build works, the next step should be to expand the gameplay modes and the content system in a more deliberate product phase.

---

## 9. Epic 7 — Character Asset System

Added after the original weekend backlog (Epics 1–6 above) to capture new scope: the UI design and art team is starting to produce character artwork and audio, and the codebase needs a clean, scalable place for it to land.

*Revised: the asset structure was expanded from a single `images/` folder into four top-level categories — `artwork`, `audio`, `music`, `effects` — to also cover character voice lines, background music, and gameplay sound effects, not just character art.*

*Revised: the character roster was extended with a `relativeSize`, `accentColor`, and `emoji` fallback per character, and the `require()` wiring called out in the original Steps below was built — `src/data/characters/character-images.ts` and `character-audio.ts` are now the static lookup maps (empty until real files land), and a shared `<Character>` component (`src/shared/ui/Character.tsx`) renders any character by id, using its accent-colored badge and emoji glyph until real artwork is registered for that variant. `HomeScreen` and `InstructionsScreen` were switched over from hardcoded emoji `<Text>` elements to `<Character>` as the first two call sites.*

### Objective

Give the design and art team a predictable, self-documenting home for every kind of game media (character art, character voice lines, music, sound effects), and give engineering a typed data source describing which characters exist — without hardcoding `require()` calls to files that don't exist yet, and without needing to restructure anything when new characters, poses, or sounds are added later.

### Steps

1. Create four top-level asset categories under `src/assets/`: `artwork/`, `audio/`, `music/`, `effects/`.
2. Under `artwork/` and `audio/`, organize by character in a `characters/<slug>/` subfolder — one subfolder per confirmed character, named with a lowercase kebab-case slug. `music/` and `effects/` are not character-scoped, so they stay flat.
3. Document a consistent naming convention per category (`<character-slug>-<variant>.png` for artwork, `<character-slug>-<variant>.mp3` for audio, event-named files for music/effects) and a starting variant set per character category (artwork: `idle`, `happy`, `icon`, + `defeated` for villains; audio: `greeting`, `praise` for heroes, `taunt`, `defeated` for villains) so the art team knows exactly what to deliver and engineers know exactly what to expect.
4. Add a typed character registry (`src/data/characters/character-roster.ts`) — id, display name, hero/villain role, tagline, expected artwork variants, and expected audio variants — as the single source of truth for "which characters exist," decoupled from whether the assets have actually landed yet.
5. Leave clearly marked extension points (`TODO`s in the registry, and in the `music`/`effects` READMEs) for wiring real `require()`-based lookups once files actually arrive, so adding assets later is additive, not a refactor.
6. Record this work in the roadmap (this section) so the docs stay current with what's been built.
7. Build the static `require()` lookup maps (`character-images.ts`, `character-audio.ts`) that the extension points in Step 5 called for, keyed by character id and variant, returning `null` for anything not yet registered rather than throwing.
8. Build a shared `<Character>` component that takes a character id (plus optional variant, size, and style overrides), reads the character's data from the roster, and renders its artwork if registered or its accent-colored emoji badge as a graceful fallback if not — so screens request characters "by name" instead of importing image files directly.
9. Replace the hardcoded character emoji `<Text>` elements on `HomeScreen` and `InstructionsScreen` with `<Character>` as the first proof points, confirming the fallback badges render correctly end-to-end.

### User Story

As the UI design and art team, I want a clean, scalable folder structure for character artwork, character voice lines, music, and sound effects so that new assets can be dropped in and picked up by the game without restructuring code.

### Tasks

- Create `src/assets/artwork/characters/`, `src/assets/audio/characters/`, `src/assets/music/`, and `src/assets/effects/`, with one subfolder per character under `artwork/` and `audio/`: `mama-bear/`, `professor-owl/`, `silly-goose/`, `cheeky-monkey/`
- Write a naming-convention README in each of the four categories (plus a top-level `src/assets/README.md` overview linking to all four)
- Add `src/data/characters/character-roster.ts`: a typed roster (id, name, role, tagline, relative size, accent color, emoji fallback, expected artwork variants, expected audio variants) with helper lookups (`getCharacterById`, `getCharactersByRole`), and `TODO`s marking where `require()` wiring goes once art and audio land
- Add `src/data/characters/character-images.ts` and `character-audio.ts`: static, hand-filled lookup maps from character id + variant to a `require()`d asset (empty today, filled in one line at a time as real files land), each returning `null` for unregistered lookups instead of throwing
- Add `src/shared/ui/Character.tsx`: a reusable component that renders a character by id — looking up its data and artwork through the registry rather than the caller importing an image — with a `size` preset/pixel override, a `style` prop for layout overrides, and an accent-colored emoji badge fallback when no artwork is registered for the requested variant yet
- Wire `<Character>` into `HomeScreen` (`mama-bear`) and `InstructionsScreen` (`silly-goose`, `cheeky-monkey`), replacing hardcoded emoji `<Text>` elements
- Confirm the project still type-checks and bundles cleanly with the new (currently asset-free) folders in place, and verify the fallback badges render correctly in the browser

### Known Follow-Up

~~The character sheet doc currently names this hero **"Professor Puffin"**, not **"Professor Owl"** as used here.~~ **Resolved in Epic 9**: the character sheet doc has been renamed to "Professor Owl" throughout, matching the asset folders and registry.

A data registry for `music/` and `effects/` (mirroring `character-roster.ts`) hasn't been built yet since no track/effect list exists to enumerate — add one following the same pattern once that list is known.

`character-images.ts` and `character-audio.ts` are now built and wired into `<Character>`, but every lookup map entry is still empty — no real artwork or audio has been delivered yet. As files land, add one `require()` line per variant to the relevant character's entry; no other code changes are needed since `<Character>` already falls back gracefully to the emoji badge for anything unregistered.

---

## 10. Epics 8–12 — Character Animation System

Added to turn the UI architecture decision in [Section 25 of the architecture doc](./mama-bears-spelling-bee-architecture.md#25-user-interface--character-animation-and-interactivity-architecture) (sprite sheet animation on Reanimated, event-driven character state, graceful fallback) into a concrete, orderable backlog. This is new scope beyond Epic 7: Epic 7 built the character *data and static rendering* system; these epics build *movement and reaction* on top of it.

### Gap Analysis — Architecture (Section 25) vs. Current Code

A source-level audit against the current `main` branch found:

- **No animation data model exists.** `CharacterDefinition` (`src/data/characters/character-roster.ts`) has no animation fields, and there is no `character-animations.ts` sibling to `character-images.ts`/`character-audio.ts`. No `CharacterAnimationState` type exists anywhere in the codebase.
- **`<Character>` cannot animate.** `src/shared/ui/Character.tsx` renders exactly one static `<Image>` or one static emoji `<Text>` per render — no `Animated.View`, no reanimated hooks, no frame-stepping logic of any kind.
- **`react-native-reanimated` is installed but completely unused.** It's in `package.json` (`~4.1.1`, plus `react-native-worklets`), but a full-source search for `useSharedValue`, `useAnimatedStyle`, `withTiming`, `withRepeat`, or any import from `'react-native-reanimated'` returns zero hits in `src/`. All animation today (honey-pot drift, letter-throw ghost, banner fade, celebration/confetti) runs on React Native's legacy `Animated` API, entirely inside `src/features/play/screens/PlayScreen.tsx` and `src/shared/ui/Confetti.tsx`.
- **`react-native-gesture-handler` is only wired for the flick mechanic.** It's used in exactly two places: the app-wide `GestureHandlerRootView` setup in `app/_layout.tsx`, and a `Gesture.Pan()` per letter tile in `PlayScreen.tsx`. There is no tap gesture anywhere, so a "poke a character" interaction does not exist.
- **Characters are invisible during actual gameplay.** `PlayScreen.tsx` never imports or renders `<Character>` — Mama Bear and the villains only appear on the Home and Instructions screens today. There is no villain-defeated moment, no character reaction to a correct/incorrect flick — only text feedback, a pot-blink timer, and a confetti burst that isn't tied to any character.
- **The character-audio registry has zero callers.** `getCharacterAudio()` (`character-audio.ts`) is fully built per Epic 7 but is never invoked anywhere in `src/`. The only voice audio in the game today is dynamic TTS via `expo-speech`, wrapped by `src/shared/lib/speech/speech-service.ts` (used for word pronunciation and a generic praise phrase) — it has no awareness of the character-audio registry, and `expo-av`/`expo-audio` (needed to actually play a pre-recorded clip) is not a dependency yet.
- **No reduce-motion support exists.** A full-source search for `AccessibilityInfo`, `isReduceMotionEnabled`, or `useReducedMotion` returns zero hits in `src/` or `app/` — the accessibility criterion in architecture doc Section 25.1 is currently unmet.
- **No sprite sheet asset convention is documented yet.** `src/assets/artwork/characters/README.md` documents the static `<slug>-<variant>.png` convention only; there is no equivalent convention for a sprite sheet + frame metadata pair, and the character folders currently contain nothing but a `README.md` and a `.gitkeep` each.
- **No test framework exists in the repo at all.** `package.json` has no `jest`, `vitest`, or `@testing-library/react-native`, no test script, and there are zero `*.test.ts*`/`*.spec.ts*` files anywhere. Architecture Section 25.1's "testable and decoupled" criterion currently has no infrastructure to run against.

The five epics below close these gaps in dependency order.

### Epic 8 — Character Animation Data Model and Playback Component

#### Objective

Build the foundational, art-agnostic layer that the rest of the animation system depends on: the animation-state vocabulary, the sprite sheet data registry, and a Reanimated-driven playback component with the same graceful-fallback contract `<Character>` already guarantees today. This is the first real usage of `react-native-reanimated` in the codebase.

#### User Story

As an engineer, I want a typed animation state and a sprite-sheet-capable character component so that gameplay code can say "this character is celebrating" without knowing or caring whether real animated artwork has been delivered yet.

#### Tasks

- Define `CharacterAnimationState` (`Idle`, `Talking`, `Poked`, `Celebrating`, `Defeated`, `BeingNaughty`, `Challenging`) as a new type, matching architecture doc Section 25.5.
- Add `src/data/characters/character-animations.ts`, mirroring the existing `character-images.ts` pattern: a map of `characterId` + `CharacterAnimationState` to sprite sheet metadata (asset reference, frame count, frame width/height, playback fps, loop vs. one-shot), with a `getCharacterAnimation()` lookup that returns `null` for anything unregistered — start with all entries empty, exactly like `character-images.ts`/`character-audio.ts` did on day one.
- Build the sprite-sheet playback primitive: a `useSpriteAnimation`-style hook or small internal component using `useSharedValue` + `withRepeat`/`withTiming` to drive a frame index on the UI thread, cropping/offsetting a source image accordingly.
- Extend `<Character>` with an optional `animationState` prop (or add a sibling `AnimatedCharacter` component) implementing the fallback chain from architecture Section 25.6: **animated sprite → static pose image → emoji badge**. Do not change the existing `<Character>` call signature in a way that breaks `HomeScreen`/`InstructionsScreen`.
- Regression-check `HomeScreen.tsx` and `InstructionsScreen.tsx` render unchanged (still fall through to the emoji badge) now that zero animation entries are registered — same discipline used when `character-images.ts` first shipped empty.
- Stand up minimal unit-test coverage for the state-machine/lookup logic (`getCharacterAnimation`, frame-index math) using the project's existing pattern of standalone, dependency-free verification scripts (as used to verify `character-roster.ts` in Epic 7), or introduce a lightweight test runner if the team decides the animation logic has grown complex enough to warrant one — either way, close the "no test framework" gap enough to make Section 25.1's "testable and decoupled" criterion actually checkable.

#### Depends On

Nothing — this is the foundational epic and can start immediately.

#### Revised: Implemented

All six tasks above are built and verified. What actually landed:

- `CharacterAnimationState` lives in `character-roster.ts` (alongside `CharacterImageVariant`/`CharacterAudioVariant`) as `'Idle' | 'Talking' | 'Poked' | 'Celebrating' | 'Defeated' | 'BeingNaughty' | 'Challenging'`. `CharacterDefinition` gained an `animationStates` field, mirroring the existing `variants`/`audioVariants` split: heroes get the four shared states, villains additionally get `Defeated`, `BeingNaughty`, and `Challenging` — the same role-based split already used for image/audio variants.
- `src/data/characters/character-animations.ts` mirrors `character-images.ts` exactly: a `SpriteSheetAnimation` metadata shape (sheet asset, frame count, frame width/height, fps, loop flag) and a `getCharacterAnimation(characterId, state)` lookup returning `null` for anything unregistered. All four characters currently have empty entries — no sprite sheets exist yet. The sheet layout convention (a single horizontal frame strip) is documented directly on `SpriteSheetAnimation` since Epic 9 (asset pipeline conventions) will need to follow it.
- The frame-index/crop math is split out as pure, RN-independent functions in `src/shared/ui/sprite-animation.ts` (`resolveSpriteFrameIndex`, `resolveSpriteFrameOffsetX`, `resolveSpriteAnimationDurationMs`), consumed by the actual Reanimated playback hook in `src/shared/ui/useSpriteAnimation.ts` — the first real usage of `react-native-reanimated` in this codebase. The hook ramps a shared value from 0 to `frameCount` via `withTiming`/`withRepeat` and floors it each frame to resolve the current sprite frame.
- `<Character>` (`src/shared/ui/Character.tsx`) gained an optional `animationState` prop and now renders the full fallback chain: animated sprite (via a small private `AnimatedSprite` sub-component) → static pose image → emoji badge. The existing call signature is unchanged and additive only.
- **Regression-verified**: `HomeScreen` and `InstructionsScreen` render pixel-identical to before (confirmed via `tsc --noEmit`, `expo export --platform web`, and a live Playwright check against the running dev server, screenshots reviewed) — since `character-animations.ts` starts empty, every character currently falls straight through to the pre-existing static/emoji rendering, exactly as required.
- **Test framework stood up**: this repo had zero test infrastructure before this epic. Rather than pulling in Jest (heavyweight React Native preset, not needed for testing plain data/logic modules), added `tsx` as a devDependency and wired `npm test` to Node's own built-in test runner (`node --import tsx --test`) — zero new test-framework dependency, just a TypeScript execution shim. `@types/node` was also added explicitly as a devDependency (it was already present transitively, but the test files now depend on it directly). 12 tests across `sprite-animation.test.ts` and `character-animations.test.ts` cover the frame-index math and the state/lookup logic; all pass.

---

### Epic 9 — Sprite Sheet Asset Pipeline and Conventions

#### Objective

Give the art/animation contractor a documented, predictable place and file format to deliver sprite sheets, the same way Epic 7 documented the static-artwork convention, so asset delivery and Epic 8's data model line up without renegotiation.

#### User Story

As the animation contractor, I want a clear folder structure, naming convention, and metadata format for sprite sheets so I know exactly what to export and where it goes, without needing to read engineering code first.

#### Tasks

- Decide and document the sprite sheet folder/file convention under `src/assets/artwork/characters/<slug>/` (for example a `sprites/` subfolder, `<slug>-<state>-sheet.png` plus a companion `<slug>-<state>.json` frame atlas) — update `src/assets/artwork/characters/README.md` with a new section alongside the existing static-pose convention, not replacing it.
- Document the expected frame count, frame size, and fps guidance per animation state (`Idle`, `Talking`, `Poked`, `Celebrating`, `Defeated`, `BeingNaughty`, `Challenging`) so the contractor delivers assets Epic 8's data model can consume directly.
- Add a short note on sprite sheet sizing (match actual render size, avoid oversized textures) and compression expectations, consistent with architecture Section 25.8.
- Resolve the outstanding "Professor Owl" vs. "Professor Puffin" naming discrepancy (flagged since Epic 7's Known Follow-Up) before sprite delivery begins for that character, so the contractor doesn't build assets under the wrong name.

#### Depends On

Nothing — this is documentation and convention work and can run in parallel with Epic 8.

#### Revised: Implemented

All four tasks above are done:

- `src/assets/artwork/characters/README.md` gained a new "Sprite sheet convention (animated states)" section: a `sprites/` subfolder per character (kept separate from the existing static `<slug>-<variant>.png` poses), a `<slug>-<state>-sheet.png` + `<slug>-<state>.json` file pair per animation state, and a single-horizontal-strip sheet layout (matching what `character-animations.ts`'s `SpriteSheetAnimation` type already assumes per its Epic 8 doc comment). The companion `.json` is explicitly documented as a hand-off spec for engineering to transcribe into `character-animations.ts` — the app doesn't load it at runtime, consistent with this project's hand-filled `require()` map pattern rather than adding a JSON-loading pipeline nobody asked for.
- Added a frame-count/fps guidance table covering all seven animation states (including the two added since this epic was first scoped, `BeingNaughty` and `Challenging`), and a sizing table mapping each `relativeSize` preset to target frame dimensions, so the contractor has concrete numbers instead of "reasonable size."
- Added a sizing/compression note pointing back to architecture Section 25.8.
- **Naming discrepancy resolved**: per product direction, the character sheet doc has been renamed from "Professor Puffin" to "Professor Owl" throughout (Section 4.7 and the character list), matching the `professor-owl` id already used everywhere else. The old "Known naming gap" callouts in the artwork README and Epic 7's Known Follow-Up have been updated to note this is resolved.
- `sprites/` placeholder subfolders (with `.gitkeep`) were added under all four character artwork folders so the documented convention has somewhere to actually receive files.
- In passing, fixed two stale doc references left over from Epic 7/8 that pointed at a `TODO` comment in `character-roster.ts` that no longer exists — both the artwork and audio character READMEs now correctly point at `character-images.ts`/`character-audio.ts` as where `require()` wiring actually goes.

#### Known Follow-Up

A stale, untracked `src/assets/images/characters/` folder (leftover from before the artwork/audio/music/effects restructure) still exists on disk with placeholder `.gitkeep` files and its own README carrying the old "Professor Puffin" naming gap note. It was deliberately left alone rather than deleted without confirmation — it's harmless (nothing references it) but should be removed once confirmed safe.

#### Re-audit note (pre-Epic 10)

Before starting Epic 10, all four "Revised: Implemented" claims above were re-verified against the actual repo state (not just re-read from this doc) — all four hold up: the sprite sheet convention section, the frame-count/fps and sizing tables, the Section 25.8 sizing/compression note, and the Professor Owl naming resolution (no remaining "Professor Puffin" references anywhere in the repo outside this doc's own historical mentions of the old name). `sprites/.gitkeep` placeholders exist under all four character folders, and the artwork/audio READMEs correctly point at `character-images.ts`/`character-audio.ts`.

Two things surfaced during this re-audit that don't affect Epic 9's own tasks but are worth flagging:

- The "Known Follow-Up" above describes a stale `src/assets/images/characters/` folder as still existing on disk. It does not — `src/assets/images/` doesn't exist anywhere in the working tree (confirmed both via a direct listing and via git history, which shows this path was never tracked). Either it was removed after this note was written, or the note was inaccurate when written. No action needed since the folder is already gone; this line item can be considered resolved.
- **`docs/mama-bears-spelling-bee-architecture.md` does not exist in this repository** (confirmed via file search and full git history — it has never been committed). Every "architecture Section 25.x" citation in Epics 8, 9, and 10 above refers to a document that isn't actually in the repo to check claims against. Epic 10 below was therefore built using this roadmap doc's own detailed descriptions of the intended behavior (which are specific enough to work from) plus the existing code's own conventions, rather than the architecture doc itself. This should be treated as an open flag for the user: either the architecture doc needs to be added to the repo (if it exists elsewhere, e.g. a private docs repo, the same way the "character sheet doc" is called out as living in a private planning-docs repo), or these Section 25.x references should be reconciled/removed if no such doc is coming.

---

### Epic 10 — Gameplay Event Wiring for Character Reactions

#### Objective

Make characters actually appear and react during real gameplay by connecting the animation state machine (Epic 8) to the gameplay events that already exist in `PlayScreen.tsx`, and add the tap-to-react interaction called for in architecture Section 25.7.

#### User Story

As a child playing Honey Pot Flick, I want Mama Bear and the villain to visibly react when I get a letter right or wrong, and to react if I just tap on them for fun, so the game feels alive instead of just showing text feedback.

#### Tasks

- Render the relevant `<Character>`/`AnimatedCharacter` instances inside `PlayScreen.tsx` — currently no character is rendered there at all, only the honey pot, letter tiles, and text feedback.
- Wire the correct-letter branch in `resolveFlick` (`PlayScreen.tsx`, the `nextGuess = guess + letter` path) to set `Celebrating`/`Talking` state on the relevant character.
- Wire the miss branches in `resolveFlick` (the off-target-flick path and the wrong-letter path, both of which currently call `rejectPot()`) to trigger a villain reaction state.
- Wire the word-complete branch (the `nextGuess.length === currentWord.length` path, which already calls `triggerCelebration()`) to set `Celebrating` state, and decide how the existing `Animated`-based confetti celebration in `Confetti.tsx` composes with the new sprite-based character celebration rather than fighting it for visual attention.
- Add a tap gesture on rendered characters (via the `react-native-gesture-handler` primitives already used for the letter-flick mechanic) that sets `Poked` state — purely playful, no scoring impact, per architecture Section 25.7.
- Introduce a small hook (for example `useCharacterAnimationState`) that owns state transitions and the auto-return-to-`Idle` timer, so `PlayScreen.tsx` doesn't hand-roll animation timing logic alongside its existing gameplay timers.

#### Depends On

Epic 8 (needs the animation state type and the animated component to render).

#### Revised: Implemented

All six tasks above are built and verified. What actually landed:

- `PlayScreen.tsx` now renders two `<Character>` instances in a new `characterRow`, just under the mode/score line: Mama Bear (`size="medium"`) and one villain (`size="small"`). Which villain appears is chosen per game mode by a small `VILLAIN_ID_BY_MODE` lookup (`silly-goose` for `easy`/`crazy`, `cheeky-monkey` for `hard`/`impossible`), mirroring the per-mode villain flavor text already shown on `InstructionsScreen`. Both characters are wrapped in a `GestureDetector` with `Gesture.Tap()` that sets `Poked` — purely cosmetic, no scoring/state interaction.
- Added `src/shared/ui/useCharacterAnimationState.ts`: a hook that owns one character's current `CharacterAnimationState` plus the return-to-`Idle` timer. `trigger(state, holdMs?)` switches state immediately and (re)schedules the auto-return, cancelling any pending return from a previous trigger so the most recent reaction always wins — this is what keeps `PlayScreen.tsx` from hand-rolling more `setTimeout`s alongside its existing gameplay timers. The default hold duration per state is pure, table-driven data in a sibling module, `src/shared/ui/character-animation-state.ts` (`resolveAnimationHoldMs`), split out the same way Epic 8 split `sprite-animation.ts` from `useSpriteAnimation.ts` — dependency-free and unit-tested, while the hook itself (React state/timers) is exercised via typecheck, the test suite passing, and a manual dev-server/build check, consistent with how `useSpriteAnimation.ts` was verified in Epic 8.
- `PlayScreen.tsx` holds two independent `useCharacterAnimationState()` instances, one for Mama Bear and one for the on-screen villain, and wires them into the existing gameplay branches:
  - The correct-letter branch in `resolveFlick` calls `mamaBear.trigger('Talking')` on every correct flick.
  - The shared `rejectPot()` — called from both of `resolveFlick`'s miss branches (off-target flick, wrong letter) — calls `villain.trigger('Challenging')` once, at the shared handler, rather than duplicating the call at both call sites.
  - `triggerCelebration()` (called from the word-complete branch) calls `mamaBear.trigger('Celebrating', CELEBRATION_TOTAL_MS)` and `villain.trigger('Defeated', CELEBRATION_TOTAL_MS)`, passing the confetti overlay's own duration explicitly so both character reactions return to `Idle` right as the overlay finishes, instead of drifting out of sync on their own default hold durations.
- **Confetti composition decision**: the full-screen `Confetti`/celebration-card overlay stays the "big" reward moment exactly as it was — the new Mama Bear/villain reactions play out in the persistent character row instead of inside the overlay, so the two don't compete for the child's attention at the same moment. A code comment at the `triggerCelebration()` call site records this reasoning for future maintainers.
- `<Character>` (`src/shared/ui/Character.tsx`) gained one small additive fix needed to make the fallback chain actually meaningful for reactions: when `animationState` is passed without an explicit `variant`, the static-pose fallback now resolves a state-appropriate pose (`'happy'` for `Celebrating`, `'defeated'` for `Defeated`, `'idle'` otherwise) instead of always defaulting to `'idle'` regardless of what state was requested. This only changes behavior when `animationState` is passed and `variant` isn't — `HomeScreen`/`InstructionsScreen` pass neither or just `variant`, so they're unaffected.
- **Regression-verified**: `tsc --noEmit` is clean, `npm test` passes all 14 tests (the 4 new ones covering `resolveAnimationHoldMs`, plus the 10 pre-existing ones), and `npx expo export --platform web` builds successfully. The dev server (`expo start --web`) was started and both `/` and `/play` were confirmed to respond with the bundled app shell. A live browser/screenshot check (as was done for Epic 8) wasn't available in this session — no browser-automation tool was on hand — so the PlayScreen visual check is code-review-level plus a successful bundle/serve, not a rendered screenshot. Since no sprite sheets are registered yet (Epic 9's asset pipeline is ready but no art has landed), both characters currently render via their emoji-badge fallback exactly as before on Home/Instructions — the new reactions are state changes with no visible frame animation yet, which is the expected, correct behavior until real sprite sheets land.

---

### Epic 10.5 — Villain Pool, Behavior Escalation, and Honey-Pot Protection (Revision to Epic 10)

#### Why This Is a Revision, Not a New Epic

Epic 10 shipped real character reactions during gameplay, but took a deliberate shortcut for villain selection to keep that epic scoped: a hardcoded `VILLAIN_ID_BY_MODE` map, one fixed villain per mode, animation-only reactions. After Epic 10 shipped, the product direction for villains was fleshed out in the architecture doc (Sections 25.10 and 25.11, in the private `docs-private/mama-bears-spelling-bee-architecture.md` planning repo): a randomized villain pool (never the same villain twice in a row) shared across all modes, a per-mode behavior-tier ladder tied to a deliberate age-targeting curve, and a concrete honey-pot-protection mechanic that gives villains a real gameplay interaction at higher tiers instead of just cosmetic animation. Rather than rewriting Epic 10's own record of what was built and verified, this gap and the follow-on work are recorded here as Epic 10.5 — Epic 10 stands as delivered history, this epic supersedes its villain-selection tasks and adds new ones.

#### Objective

Replace Epic 10's placeholder villain selection with the pool/tier model from architecture Section 25.10, and implement the honey-larder steal/defend/recover mechanic from Section 25.11, so villain presence and behavior scale with difficulty mode instead of being fixed and animation-only.

#### User Story

As a child playing Honey Pot Flick, I want a different villain to show up each time I play (never the same one twice in a row), and I want that villain to act more mischievously the harder I play — from just teasing me on easy, up to actually trying to steal Mama Bear's honey on the hardest mode — so the game keeps feeling fresh and the challenge escalates with more than just harder words.

#### Tasks

**Supersedes Epic 10's fixed villain lookup:**
- Add `src/data/characters/villain-pool.ts`: the `VillainPoolConfig` (a single shared `defaultPool` across all modes, per architecture 25.10.2 — modes do not narrow the pool) and the pure `pickNextVillain(eligible, lastVillainId, random)` selector (25.10.3): uniform random pick, excluding the immediately previous villain, with a single-villain-pool fallback that allows the repeat.
- Track `lastVillainId` for the session and call the selector once per new game/round, replacing `VILLAIN_ID_BY_MODE` in `PlayScreen.tsx`.
- Add the `mode -> tier` ladder and `tier -> capabilities` per-game data (25.10.4): `Passive`/`Taunting`/`Interfering`/`Relentless` mapped from `easy`/`hard`/`crazy`/`impossible`, with Honey Pot Flick's capability set per tier.

**New — the honey-pot-protection mechanic (architecture Section 25.11):**
- Add `honeyStash` (plus a never-below-floor guard and earn-on-word-complete) to `session-store.ts`, kept fully separate from `score`/mastery records so a steal can never distort the progress data parents see.
- Add a small persistent honey-larder UI to `PlayScreen.tsx` (the row of collected pots the villain can menace), within the existing Section 25.8 on-screen animation budget.
- Implement the pure `StealAttempt` state machine (`Safe -> Telegraphing -> {Defended | Stolen} -> Safe`) and a per-tier `StealTuning` table, unit-tested with injected timing.
- Wire the Honey Pot Flick `StealAttemptHost`: open attempts from the existing `rejectPot()` miss handler at `Interfering`+, resolve via the next correct flick or a villain shoo-tap, apply consequences/recovery, drive `BeingNaughty` state and larder visuals.
- Gate steal machinery behind tier (no steal machinery instantiated at `Passive`) and behind reduce-motion (soft pose-swap instead of a travel/scamper animation when enabled).

#### Depends On

Epic 10 (the character rendering, tap gesture, and `useCharacterAnimationState` hook this builds on) and Epic 8 (the animation-state plumbing). Architecture doc Sections 25.10–25.11 (`docs-private/mama-bears-spelling-bee-architecture.md`) are the full design reference — read those before implementing; they specify the exact algorithms, per-tier tuning tables, and trade-off rationale that this epic's tasks only summarize.

#### Product Decisions Locked In (architecture Section 25.10, confirmed)

- The same villain pool applies to every difficulty mode — all escalation comes from behavior tier, never from which villains are eligible to appear.
- The four-tier ladder (`easy`/`hard`/`crazy`/`impossible`) is a deliberate, portfolio-wide age-targeting curve (~6/7/8/9-year-olds respectively, with most 10-year-olds expected to age out of the product), shared across all planned future games — the tier names and order are a stable cross-game contract, not per-game/per-mode tuning knobs.

#### Revised: Implemented

All five tasks above are built and verified. What actually landed:

- **`src/data/characters/villain-pool.ts`** (+ `.test.ts`): `VillainPoolConfig`, `getEligibleVillains`, and the pure `pickNextVillain(eligible, lastVillainId, random)` selector exactly per 25.10.3 — empty pool returns `null`, a single-villain pool always returns that villain (repeat allowed), no `lastVillainId` picks uniformly over the full pool, otherwise picks uniformly excluding the last. `VILLAIN_POOL_CONFIG`'s `defaultPool` is derived from `CHARACTER_ROSTER`'s `role === 'villain'` entries rather than hardcoded a second time, so a new villain added to the roster is automatically eligible with no second edit.
- **`src/data/characters/villain-behavior.ts`** (+ `.test.ts`): the `VillainBehaviorTier` enum (`Passive`/`Taunting`/`Interfering`/`Relentless`), `VillainCapability` union, `VillainBehaviorProfile` type, and the shared `MODE_TIER` ladder (`easy→Passive, hard→Taunting, crazy→Interfering, impossible→Relentless`), game-agnostic as specified.
- **`src/features/play/logic/villain-capabilities.ts`** (+ `.test.ts`): Honey Pot Flick's per-tier `tier -> capabilities` data (`Passive/Taunting → ['Taunt']`, `Interfering/Relentless → ['Taunt', 'StealResource']`). This module is tested but not yet consumed by `PlayScreen.tsx` — the actual steal-machinery gate ended up being "does this tier have non-null `StealTuning`" (see below), with `villain-capabilities.ts` kept as descriptive metadata for future games per 25.10.6's abstract-capability boundary.
- **`src/data/characters/steal-attempt.ts`** (+ `.test.ts`): the pure, RN-independent `StealAttempt` state machine (`Safe → Telegraphing → {Defended | Stolen} → Safe`) with injected timing, plus `StealTuning` (`windUpMs`, `canComplete`, `allowTapDefense`, `triggerOnStall`, `maxConcurrentInterferences`) and `STEAL_TUNING_BY_TIER` matching the 25.11.4 launch table: `Passive → null` (no machinery instantiated at all), `Taunting → 4000ms, canComplete: false` (telegraph-only tutorial tier), `Interfering → 3000ms, canComplete: true`, `Relentless → 1800ms, canComplete: true, triggerOnStall: true`.
- **`session-store.ts`** gained `honeyStash` (starts above the floor), `HONEY_LARDER_FLOOR`, `stolenOutstanding`, `earnHoneyPot()` (recovers one outstanding stolen pot before adding a fresh one, per the 25.11.3 mermaid diagram), `stealHoneyPot()` (refuses below the floor), `resetHoneyStash()`, and the villain-selection slice (`villainId`, `lastVillainId`, `pickSessionVillain(mode)`). None of this touches `score` or `progress-store.ts` — verified with a dedicated `session-store.test.ts` covering the earn/steal/floor/recovery loop.
- **`PlayScreen.tsx`** wiring: `VILLAIN_ID_BY_MODE` is gone, replaced by `pickSessionVillain(gameMode)` called once on mount (selection persists for the whole screen session, per 25.10.3's "once per new game" guidance). A steal attempt opens from `rejectPot()` (both miss branches) whenever the current tier has non-null `StealTuning` — i.e. `Taunting` and up, matching 25.11.4's table rather than the "`Interfering`+" shorthand in this epic's own task list above (see discrepancy note below). Primary defense is the next correct flick (`resolveFlick`'s hit branch); secondary defense is a tap/flick on the villain (`villainTap`, previously `Poked`-only, now also resolves an open attempt). A stolen pot decrements `honeyStash` and plays a `BeingNaughty` scamper; `Relentless` additionally opens an attempt on stall, reusing the existing `potPlacedAtRef`/`modeConfig.potDriftEscalationMs` drift-escalation clock rather than a new timer. Word completion calls `earnHoneyPot()`. A small honey-larder row (capped at 6 visible pot icons + a `+N` overflow label) sits under the existing `characterRow`; the villain's interference is a transient lunge animation from its stable home position in that row (not a relocation onto the play field), gated by a local `AccessibilityInfo.isReduceMotionEnabled` check scoped only to the new lunge/pulse animation — general reduce-motion support is still Epic 12's job.
- **Known discrepancy, flagged rather than silently resolved:** this epic's own task list (above) says steal attempts trigger "at `Interfering`+", but architecture 25.11.4's tuning table has `Taunting` also opening telegraph-only attempts (`canComplete: false`) as a deliberate zero-stakes tutorial tier. The implementation followed 25.11.4 (the more authoritative, detailed source) — `Taunting` villains now telegraph a reach that always fails/retreats, teaching the wind-up visual before `crazy` makes it real. If that reading is wrong, the fix is a one-line change to `STEAL_TUNING_BY_TIER`'s `Taunting` entry.
- **Regression-verified**: `npm test` passes 43/43 (11 new tests across `villain-pool`, `villain-behavior`, `steal-attempt`, `villain-capabilities`, and `session-store`), `tsc --noEmit` is clean, and `npx expo export --platform web` builds successfully. `expo start --web` was started and `/` and `/play` both returned HTTP 200 with no console errors; no browser-automation tool was available in this session, so this is a bundle/serve-level check plus code review, not a rendered screenshot — the same limitation noted in Epic 10's own write-up above.

---

### Epic 11 — Character Voice Line Playback

#### Objective

Finish wiring the character-audio registry that Epic 7 built but nothing calls today, so pre-recorded character voice lines can actually play once audio is delivered, and define how they coexist with the existing TTS-based `speech-service.ts`.

#### User Story

As a child, I want Mama Bear and the villains to sound like themselves — not just the same generic narrator voice — so the game feels more like a cartoon and less like a screen reader.

#### Tasks

- Add an audio-playback dependency capable of playing bundled clips (`expo-av`, or `expo-audio` if that's the currently-recommended Expo SDK API by the time this is built) — not currently a project dependency.
- Build a small character-audio playback service, mirroring the structure of `speech-service.ts`, that takes a `characterId` + `CharacterAudioVariant`, calls the existing `getCharacterAudio()`, and plays the clip if registered, silently no-ops if not (matching the fallback discipline used everywhere else in the character system).
- Wire character-audio playback into the same trigger points introduced in Epic 10 (`Celebrating` → `praise` clip, `Defeated` → `defeated`/`taunt` clip) so voice and animation fire together, per architecture Section 25.5's "audio and animation stay in sync" guidance.
- Document the policy for when to use pre-recorded character clips versus the existing dynamic TTS in `speech-service.ts` (for example: word pronunciation and on-demand hints stay TTS since word content is data-driven and unbounded; fixed character personality lines — greetings, praise, taunts — use pre-recorded clips for personality and quality).

#### Depends On

Epic 8 (for the state values that drive playback) and Epic 10 (for the trigger points to hook into) — can be built in parallel with Epic 10's animation wiring once Epic 8 lands, since audio and sprite playback are independent side effects of the same state change.

#### Policy: Pre-Recorded Character Clips vs. Dynamic TTS

The app now has two independent playback paths that both produce spoken audio, and each moment in the game should use exactly one of them:

- **`speech-service.ts` (TTS, `expo-speech`) — for anything data-driven or unbounded.** Word pronunciation (`speakWord`, used by the reveal banner and the megaphone button) has to stay TTS because the word list is arbitrary, user-editable content — there is no way to pre-record a clip for every word a parent might ever add. The same reasoning applies to any future on-demand hint text.
- **`character-audio-service.ts` (pre-recorded clips, `expo-audio`) — for fixed character personality lines.** Greetings, praise, and taunts are a small, closed set of lines per character, known in advance — exactly the case where recording a real voice actor (or a distinct synthesized personality) for quality and character consistency is worth it. `CharacterAudioVariant` (`greeting` | `praise` | `taunt` | `defeated`) enumerates this closed set; if a future line doesn't fit one of those variants, that's a sign it belongs in the TTS path instead, not a reason to grow the enum ad hoc.
- **When both could apply to the same moment, the clip wins and TTS is the fallback**, not both firing together — see `triggerCelebration()`'s `playCharacterLine('mama-bear', 'praise')` call in `PlayScreen.tsx`, which only falls through to `speechService.speakPraise()` when no clip is registered for Mama Bear's `praise` variant. This keeps the two paths from talking over each other once real clips are delivered; today, with no clips registered anywhere, every praise moment still resolves to the pre-existing TTS behavior unchanged.

#### Revised: Implemented

All four tasks above are built and verified. What actually landed:

- **`expo-audio` (`~1.1.1`)** is the audio-playback dependency, added via `npx expo install expo-audio` (SDK-54-compatible version resolved automatically, not hand-typed) and registered as a config plugin in `app.json`. `expo-av` was not used — it's deprecated as of the SDK this project is on, and `expo-audio`'s hooks-based API also ships a non-hook `createAudioPlayer(source, options)` escape hatch for exactly this "play a clip from a plain service class, not a component" use case, which is what the new service uses.
- **`src/shared/lib/character-audio/character-audio-service.ts`** (+ `index.ts` barrel, mirroring `src/shared/lib/speech/`'s shape): a `CharacterAudioService` class exposing `playCharacterLine(characterId, variant): boolean`, which calls the existing `getCharacterAudio()`, no-ops (returns `false`) if it's `null` — the case for every character today — and otherwise creates a one-shot `AudioPlayer` via `createAudioPlayer()`, plays it, and releases it automatically on the `playbackStatusUpdate` event's `didJustFinish` flag. The whole call is wrapped in try/catch, exactly like `speech-service.ts`'s `speak()`, since `expo-audio`'s native module isn't guaranteed to be available in every environment (notably headless/sandboxed web). Unlike `speechService`, which serializes all TTS through one queue, `CharacterAudioService` tracks a `Set` of concurrently-active players rather than one slot — two different characters' voice lines (e.g. Mama Bear's praise and a villain's defeated line, both firing off the same word-complete event) can legitimately overlap, so one clip starting shouldn't cut another one off. A single shared instance, `characterAudioService`, is exported, matching `speechService`'s pattern. No `.test.ts` was added for this file — same precedent as `speech-service.ts` itself, which also has no direct test — since it's a thin wrapper around a native module rather than pure logic; it's exercised via `tsc --noEmit`, the full test suite passing, and the build/serve check below.
- **No pure "animation state → audio variant" mapping module was introduced.** The roadmap task suggested one only conditionally ("if you introduce one"); with just three call sites total (two mandatory, one optional extension — see below), each already stating its own variant literally at the point of use (`playCharacterLine('mama-bear', 'praise')`, `playCharacterLine(villainId, 'defeated')`, `playCharacterLine(villainId, 'taunt')`), an indirection layer would have had no independent logic left to unit-test and would have diverged from how `rejectPot()`/`triggerCelebration()` already call `.trigger()` directly inline rather than through a lookup table.
- **`PlayScreen.tsx` wiring**, matching Epic 10's own trigger points:
  - `triggerCelebration()` (word-complete) calls `characterAudioService.playCharacterLine('mama-bear', 'praise')` and, if `villainId` is set, `characterAudioService.playCharacterLine(villainId, 'defeated')`, alongside the existing `mamaBear.trigger('Celebrating', ...)` / `villain.trigger('Defeated', ...)` animation calls, so animation and voice fire together per architecture 25.5.
  - `rejectPot()` (the shared miss handler) calls `characterAudioService.playCharacterLine(villainId, 'taunt')` alongside `villain.trigger('Challenging')`.
  - The screen's unmount cleanup effect now also calls `characterAudioService.stopAll()`, alongside the pre-existing `speechService.stop()`.
- **Known judgment call, flagged rather than silently resolved — the `Challenging` → `taunt` hookup.** The roadmap task's literal wording only mandates two hookups (`Celebrating` → `praise`, `Defeated` → `defeated`). `Defeated` → `defeated`/`taunt` in the task's own phrasing reads as anticipating this ambiguity rather than mandating a third. `Challenging` → `taunt` was added as the low-risk extension the task text itself calls out as reasonable: it's an existing Epic 10 trigger point, on a villain, with no TTS currently tied to that moment (so no coexistence question), and `taunt` is otherwise an audio variant villains have (`VILLAIN_AUDIO_VARIANTS`) with no trigger point wired to it at all without this. `BeingNaughty` (the Epic 10.5 steal-attempt state) was deliberately **not** wired to `taunt` or any other variant — it wasn't introduced until Epic 10.5, so it's outside "the same trigger points introduced in Epic 10" that this task scopes to; if a villain "mischief" line is wanted for the steal mechanic later, that's a one-line addition at `openStealAttempt()`/`resolveStealTimeout()`, not something this pass silently added.
- **TTS/clip coexistence decision (the constraint this epic calls out explicitly): the clip wins, TTS is the fallback, never both.** `triggerCelebration()` now calls `characterAudioService.playCharacterLine('mama-bear', 'praise')` first; only when that returns `false` (no clip registered for Mama Bear's `praise` variant) does it fall through to `speechService.speakPraise()` and populate the on-card `celebrationPhrase` caption text. The alternative — always firing both — was rejected because a spoken TTS phrase layered under Mama Bear's own recorded voice line would be exactly the "sounds like a screen reader, not a cartoon" problem this epic exists to fix. **Trade-off flagged for a future pass:** when a clip does play, `celebrationPhrase` is set to `''` and the celebration card shows no caption text for that line (the clip is audible but has no on-screen text equivalent), which is a minor accessibility regression versus today's always-captioned TTS phrase. This is unreachable today (no clips are registered for any character), so it's a documented trade-off rather than a bug — Epic 12's accessibility pass is the natural place to add a per-clip caption string to `character-audio.ts` if that's wanted. `Defeated` and `Challenging` had no pre-existing TTS tied to them, so no equivalent decision was needed for those two.
- **`character-audio.ts` and `character-roster.ts` are unchanged** — no placeholder `require()` entries were added, and `getCharacterAudio()` still returns `null` for every character/variant, which remains the correct, expected state until real clips are recorded and registered. Nothing at any of the three `PlayScreen.tsx` call sites will need to change when that happens.
- **Regression-verified**: `npm test` passes all 43/43 (no count change — no new pure logic was introduced to test, per the "no mapping module" call above), `tsc --noEmit` is clean, and `npx expo export --platform web` builds successfully (2.13 MB web bundle, no errors). `expo start --web` was started and both `/` and `/play` returned HTTP 200 with no bundling or console errors in the Metro log; as in Epics 10 and 10.5's own write-ups, no browser-automation tool was available in this session, so this is a bundle/serve-level check plus code review, not a rendered/audible screenshot — and since no clips are registered, there is nothing to audibly verify yet regardless.

---

### Epic 12 — Accessibility, Performance, and Reduced Motion

#### Objective

Close the accessibility and performance gaps called out in architecture Section 25.1 (criteria 2 and 9) before animated characters roll out broadly, since neither reduce-motion support nor an enforced on-screen animation budget exist in the codebase today.

#### User Story

As a parent of a sensory-sensitive child, I want the game to remain fully playable with calmer visuals when my device's reduce-motion setting is on, and as a player on an older tablet, I want the game to stay smooth even with characters animating.

#### Tasks

- Add reduce-motion detection using `AccessibilityInfo.isReduceMotionEnabled()` (or the current Expo/React Native equivalent) — currently unused anywhere in the codebase.
- When reduce-motion is enabled, force the playback component built in Epic 8 down its static-pose-image fallback path (still switching poses on state change) instead of playing sprite loops, per architecture Section 25.8.
- Enforce the on-screen animation budget from architecture Section 25.8 (roughly one to two large actively-animating characters plus a couple of small looping villains at once) at the `PlayScreen` level once Epic 10's rendering is in place.
- Smoke-test frame smoothness on a mid-range/lower-spec Android profile (physical device or emulator) once real sprite sheets exist, confirming the plain Reanimated crop-offset approach is smooth enough before architecture Section 25.3's pre-approved Skia escalation path is ever needed.

#### Depends On

Epic 8 (the playback component needs to exist before its fallback behavior can be gated), and benefits from Epic 10 being in place to test against real on-screen character counts.

#### Revised: Implemented

Three of the four tasks above are built and verified; the fourth is genuinely blocked on missing prerequisites. What actually landed:

- **Consolidation, not just addition — the stale first task.** By the time this epic was picked up, Epic 10.5 had already added an ad-hoc `AccessibilityInfo.isReduceMotionEnabled()` + `'reduceMotionChanged'` listener directly inside `PlayScreen.tsx`, scoped narrowly to gating the villain steal-attempt's lunge/pulse animation — it never touched the Epic 8 sprite-playback component this epic's task 1 and 2 are actually about. Rather than adding a second, independent `AccessibilityInfo` wiring next to it (which the roadmap task's literal "currently unused anywhere in the codebase" wording would have implied), the existing logic was extracted into one shared hook and `PlayScreen.tsx`'s own wiring was refactored to consume it, so the codebase ends this epic with exactly one place that talks to `AccessibilityInfo` for reduce-motion. This wasn't spelled out verbatim in the task list — it's a judgment call flagged explicitly here per this epic's own instructions.
- **`src/shared/lib/accessibility/useReduceMotion.ts`** (+ `index.ts` barrel, mirroring `src/shared/lib/speech/` and `src/shared/lib/character-audio/`'s shape): a `useReduceMotion()` hook that reads the initial value via `AccessibilityInfo.isReduceMotionEnabled?.()`, subscribes to `'reduceMotionChanged'` for the rest of the component's lifetime, and cleans up the subscription (plus an `isMounted` guard around the initial async resolve, a small hardening the ad-hoc version didn't have) on unmount. Behavior otherwise matches what Epic 10.5 already had working, just relocated so more than one call site can use it. No `.test.ts` was added — same precedent as `useCharacterAnimationState.ts` and `useSpriteAnimation.ts`, which also have no direct tests, since this is a thin RN-API wrapper with no independent pure logic to isolate, not a gap in the "pure logic gets a sibling test" convention.
- **`src/shared/ui/Character.tsx`** now calls `useReduceMotion()` and only resolves `getCharacterAnimation()` (the animated-sprite tier) when reduce-motion is off: `const animation = animationState && !reduceMotionEnabled ? getCharacterAnimation(characterId, animationState) : null;`. `resolvedVariant` (which drives the static-pose fallback) is computed exactly as before, still tracking `animationState` via `defaultVariantForAnimationState` regardless of `reduceMotionEnabled` — so under reduce-motion, `<Character>` falls straight to its static pose image (still switching poses on state changes, per 25.8's literal requirement) rather than a fourth, redesigned tier. The three-tier fallback chain (animated sprite → static pose → emoji badge) is unchanged in shape; reduce-motion just forces the first tier's precondition to include "and motion isn't reduced." Since no real sprite sheets are registered anywhere in the codebase yet (`getCharacterAnimation` still returns `null` for everything — confirmed via `character-animations.test.ts`, unchanged by this epic), this gating is correctness-now/effective-later plumbing exactly like Epic 11's audio wiring: nothing visibly changes today, but the branch is exercised and correct once real sprite sheets land.
- **`src/features/play/screens/PlayScreen.tsx`** no longer imports `AccessibilityInfo` or holds its own `reduceMotionEnabled` state/effect — it calls `const reduceMotionEnabled = useReduceMotion();` and the rest of the steal-lunge gating (`runStealTravel`'s early return) is untouched, preserving that behavior exactly.
- **On-screen animation budget (task 3) — scope deliberately kept small.** `src/shared/ui/animation-budget.ts` (+ `.test.ts`) adds a pure, RN-independent `checkAnimationBudget(entries, limits?)` following the same "pure logic in a sibling file" convention as `sprite-animation.ts`/`character-animation-state.ts`: `AnimationBudgetEntry` is just `{ relativeSize: CharacterRelativeSize, isAnimating: boolean }`, and `DEFAULT_ANIMATION_BUDGET` encodes 25.8's literal numbers (`maxLargeAnimating: 2`, `maxSmallVillainsAnimating: 2`). `'medium'` is folded into the "large" bucket rather than treated as a third tier, since 25.8's prose only names two buckets and a medium-scale character (Professor Owl, or the Silly Goose villain) reads as the "large actively-animating character" case, not the "couple of small looping villains" case — flagged here as a judgment call since the architecture doc doesn't spell out where `'medium'` falls. `PlayScreen.tsx` wires this in as a dev-only (`__DEV__`-gated) `console.warn` check, recomputed whenever `mamaBear.animationState`, `villain.animationState`, or `villainId` changes, built from the screen's actual two character slots (`characterRow` is mama-bear plus at most one villain — there is no dynamic or unbounded character list on this screen today). This is deliberately **not** a runtime-blocking gate, a global animation-budget registry, or a context provider consumed by future screens — `PlayScreen` is the only screen with animating characters today, so there is nothing yet to register against, consistent with how Epic 10.5's `villain-capabilities.ts` was kept as "descriptive metadata, not yet consumed" rather than over-built for hypothetical future games. `animation-budget.test.ts` also asserts, directly against `CHARACTER_ROSTER`, that mama-bear plus *any* villain in the pool (both actively animating at once, the worst case `PlayScreen` can currently produce — see `triggerCelebration()`'s simultaneous `Celebrating`/`Defeated` triggers) stays within budget, and that the full four-character roster animating at once would not — a sanity check that the utility actually bites rather than trivially passing everything.
- **Task 4 (Android smoke-test) — not done, explicitly blocked, not silently skipped or faked.** This task requires a physical or emulated Android device and real sprite-sheet artwork to measure frame smoothness against; neither exists yet. `character-animations.ts` still registers zero sprite sheets for any character (confirmed above), so there is no animation to actually play and profile — any "smoke test" performed today would only be measuring an idle/empty scene, which would not answer the question the task asks ("is the plain Reanimated crop-offset approach smooth enough") and would misrepresent this task as complete. No emulator/device session was fabricated and no placeholder sprite sheet was created to manufacture a result. This mirrors how earlier epics (e.g. Epic 9) flagged sub-tasks blocked on missing prerequisites rather than quietly omitting them — this task should stay open and be picked back up once an artist delivers at least one real sprite sheet and an Android device/emulator is available in the working environment.
- **Regression-verified**: `npm test` passes 51/51 (8 new tests: 6 for `checkAnimationBudget`'s own logic, 2 asserting `PlayScreen`'s actual character composition against the budget — no count regression from the pre-existing 43), `tsc --noEmit` is clean, and `npx expo export --platform web` builds successfully (2.13 MB web bundle, unchanged size, no errors). `expo start --web` was started and both `/` and `/play` returned HTTP 200 with no bundling or console errors in the Metro log; as in Epics 10, 10.5, and 11's own write-ups, no browser-automation tool was available in this session, so this is a bundle/serve-level check plus code review, not a rendered screenshot — and since reduce-motion's effect is only observable with a real sprite sheet registered (there are none), there is nothing to visually diff yet regardless.

---

### Epic 13 — Proprietary Licensing Correction

#### Objective

Replace the GNU GPLv3 license currently at the repository root with an explicit proprietary "All Rights Reserved" license, since this software is not intended to be open-source, and correct any other packaging metadata that currently implies otherwise.

#### User Story

As the product owner, I want the codebase to carry an explicit proprietary license instead of the GPLv3 text it currently has, so that no one can assume rights to copy, modify, or redistribute this software under GPL's copyleft terms.

#### Tasks

- Replace the full text of the root `LICENSE` file with a proprietary "All Rights Reserved" notice, copyright holder Robyn Skaling, 2026.
- Add/correct the `license` field in `package.json` (currently absent) to reflect the proprietary status — the npm convention for closed-source packages is `"UNLICENSED"`, which also causes `npm publish` to refuse to publish the package by default, a meaningful safety property worth having.
- Audit the rest of the repo (README, any other manifest files) for other GPL/open-source license references or badges that would now be inconsistent with the corrected LICENSE file, and correct them.
- Confirm this change only concerns the license under which this codebase itself is distributed — third-party dependencies (`react`, `expo`, etc.) remain under their own separate open-source licenses as installed packages, unaffected and requiring no action.

#### Depends On

None — standalone licensing/legal-correctness housekeeping, independent of the animation/gameplay epics.

#### Revised: Implemented

All four tasks above are done; one adjacent finding is flagged rather than silently fixed. What actually landed:

- **`LICENSE`** (repo root): the full GNU GPLv3 text is replaced end-to-end with a standard proprietary "All Rights Reserved" notice — copyright holder Robyn Skaling, year 2026 — including the standard "AS IS" warranty disclaimer and liability limitation paragraph (kept intact per this epic's own instruction not to leave the copyright holder with less liability protection than before).
- **`package.json`**: a `"license": "UNLICENSED"` field was added directly under `"private": true` (there was no pre-existing `"license"` key to conflict with, confirmed by reading the file before editing). `"UNLICENSED"` is the correct npm-convention value here rather than a real SPDX identifier like `"MIT"` or `"Apache-2.0"` — it's the standard way to mark a package closed-source, and it also makes `npm publish` refuse to publish by default, which is a meaningful accidental-publish safeguard for a private app that will never be an npm package.
- **Audit of README.md, `docs/`, and other manifests**: grepped the repo root and `docs/` (excluding `node_modules`) for `GPL`, `GNU`, `MIT`, `Apache`, `open source`/`open-source`, and generic `license` references. The only matches outside `LICENSE` and this epic's own spec text were unrelated hits on the literal substring "license" inside code/prose with no license-status meaning (e.g. `AnimationBudgetLimits`, a "custom limits override" test name, a `handleSubmit` handler, an `onSubmitEditing` prop) — no GPL/MIT/Apache badge, header, or reference exists anywhere in README.md or `package-lock.json`. No change was needed beyond the two files above.
- **`docs-private/` submodule audit — a real finding, flagged, not silently fixed.** `docs-private/LICENSE` (checked out at commit `0752a89`, remote `github.com/RobynSkaling/Private-Game-Planning-Documentation`) is the MIT-style **Unlicense** (public-domain dedication) — a separate, more permissive-than-GPL open-source license, and equally inconsistent with the proprietary status this epic establishes for the main repo. Nothing else in `docs-private/` (its five other `.md` docs) contains any GPL/MIT/Apache reference beyond that `LICENSE` file. This file was **not modified**: `docs-private` is a separate git repository with its own remote and commit history, and changing/committing its `LICENSE` is a distinct git operation from anything in this repo's own commit — outside what this epic's task list authorized. This is called out here for the product owner to action as a follow-up (likely a one-line swap to the same proprietary notice, committed and pushed within that submodule's own repo, then the submodule pointer bumped in this repo the same way Epic 10.5's `docs-private` bump was done).
- **Third-party dependency licenses** (`react`, `expo`, `zustand`, etc. in `node_modules`): confirmed untouched and out of scope, as instructed — this epic only concerns the license under which this repository's own code is distributed, not the separate open-source licenses those installed packages carry.
- **Regression-verified**: `npm test` passes 51/51 (no count change — this epic touches no test-covered logic), `tsc --noEmit` is clean, and `npx expo export --platform web` builds successfully (2.13 MB web bundle, unchanged size, no errors) — confirming the `package.json` edit didn't break JSON parsing or the build pipeline. No UI/runtime behavior changes are expected or were made, so there was nothing to smoke-test in the running app, per this epic's own scope.

---

## 11. Epics 14–17 — Phase 2: Second Gameplay Mode and Daily Rewards

These epics flesh out the two headline deliverables of **Phase 2 — Engagement and Retention** (Section 2, ~line 47), which until now existed only as one-line bullets ("Second gameplay mode" / "Daily streaks or rewards"). This is not new roadmap scope — it is the detailed definition of scope Phase 2 already anticipated. Epics 14–16 are the second gameplay mode; Epic 17 is the daily-rewards loop.

These are written at the product/UX-intent level for a UX designer and architect to review next. They deliberately stop short of data models, file locations, and algorithms — that is the architect's layer to add underneath these stories, in this same document, the same way Epics 8–12 added technical task breakdowns under product-defined objectives. Where a decision belongs to UX or architecture rather than product, it is flagged inline as an open question rather than pre-decided here.

### Terminology note the architect must read first — "medium" vs. `hard`

The founder's brief for the new mode described its four difficulty steps as **easy / medium / crazy / impossible**. That is the same four-tier ladder every game in this portfolio already shares — it is described colloquially, with "medium" standing in for the tier this codebase and the architecture doc already call **`hard`**. Throughout Epics 14–16, the founder's "medium" is written as **`hard`** to stay consistent with:

- `src/features/play/logic/game-modes.ts`, where the four modes are already `easy` / `hard` / `crazy` / `impossible` with a `GAME_MODE_CONFIG` per mode; and
- the private architecture doc's **cross-game tier contract** (`docs-private/mama-bears-spelling-bee-architecture.md`, Section 25.10.4): `easy → Passive`, `hard → Taunting`, `crazy → Interfering`, `impossible → Relentless`, tied to a deliberate age-targeting curve (≈6/7/8/9-year-olds) and explicitly declared a stable, portfolio-wide constant that must **not** be renamed, renumbered, or re-tiered per game or per mode.

**No fifth tier and no new tier names are introduced by the new mode.** The new game is a *sibling* of Honey Pot Flick built on the same four-mode selector already on the Home screen — the child picks the same `easy` / `hard` / `crazy` / `impossible` mode, and it means the same age-band thing it already means; only the gameplay behind the selection differs. Architect: if any implementation detail below seems to imply a new difficulty axis, treat that as a wording slip on our part and reconcile it back to the existing four-mode contract, not as a request to fork the ladder.

### Working name for the new mode — a suggestion, not a locked decision

The founder described this informally as a "centipede-style" mode where collected letters form a growing "snake" or "train." For an in-fiction, honey/bee-themed name consistent with the Mama Bear world, the product suggestion is **"Bee Line"** — a bee makes a *beeline* for each correct letter, and the collected letters trail behind it in a growing line, which fits the chain/train mechanic and the bee theme without needing the child to know the word "centipede." Alternatives worth putting in front of the UX designer: **"Honey Trail," "Nectar Run," "Busy Bee,"** or **"Buzz Train."**

**This is a naming suggestion for the UX designer to react to, not a locked decision.** "Bee Line" is used as a placeholder label throughout Epics 14–16 purely so the epics read cleanly; the final in-fiction name (and how it appears on the mode selector) is UX's call. Flagged here so nobody downstream treats "Bee Line" as a shipped, signed-off name.

### How the character/villain system connects to Bee Line — a question for UX/architecture, not decided here

Honey Pot Flick already drives the shared `CharacterAnimationState` contract (Epics 8–10) and the villain pool / behavior-tier / honey-steal machinery (Epic 10.5): Mama Bear reacts to correct letters and word completion, and a tier-scaled villain taunts, interferes, and at higher tiers tries to steal honey. Bee Line raises the obvious question of **how much of that reuse carries over** — e.g. does Mama Bear celebrate a completed word the same way, does a villain react to a wrong-order pickup or a wrong-letter scatter, and does the `impossible`-tier timeout explosion (Epic 16) get a villain reaction the way a Honey Pot Flick miss does? This is deliberately **not** decided in these epics: it touches the existing `CharacterAnimationState` contract and the villain-behavior/tier model, which are the architect's to extend, and the emotional staging of those reactions is UX's to design. See "Open Questions for UX/Architecture Review" at the end of Epic 15 and Epic 16.

---

### Epic 14 — Bee Line: Core Collect-in-Order Mechanic (All Four Tiers)

#### Objective

Deliver the second gameplay mode as a sibling of Honey Pot Flick: a 2D screen of scattered letters that the child collects **in the correct spelling order**, with the interaction escalating across the same four difficulty modes already on the Home screen (`easy` / `hard` / `crazy` / `impossible`). This epic owns the core collect-in-order interaction and its per-tier behavior. The running-score/penalty model is Epic 15; the `impossible`-tier time pressure and explosion moment is Epic 16 — this epic delivers everything up to but not including those two.

#### User Story

As a child aged 6–9, I want to hunt for the letters of my word around the screen and collect them one by one in the right order — with a bee that gathers them into a growing trail as I go — so that spelling feels like an active treasure hunt instead of typing.

#### Tasks

- Add Bee Line as a second gameplay mode reachable from the **existing four-mode selector on the Home screen** — the child picks `easy` / `hard` / `crazy` / `impossible` exactly as they do for Honey Pot Flick, and it maps to the same age-band tiers. The mode should feel like a sibling built on the same mode selection, not a separate difficulty system (see the terminology note above).
- Present the target word to the child (reveal/pronunciation consistent with how Honey Pot Flick already introduces a word) and scatter its letters across a 2D play field, with the collection target being "select the letters in correct spelling order to build the word."
- Implement the per-tier interaction escalation defined in the acceptance criteria below (`easy` = tap-in-order, `hard`+ = drag-and-chain, `crazy`+ = decoys mixed in, `impossible` = randomized positions each attempt).
- Give clear immediate feedback on each correct pickup (the letter joins the trail; sound/visual confirmation), consistent with the product's "silly, satisfying, fast" tone.
- Advance to the next word on completion and support a "next word" flow, matching the round/session shape Honey Pot Flick already uses so a session can mix or repeat words the same way.
- Leave the running-score behavior and the wrong-order / wrong-letter mistake handling to Epic 15, and the `impossible` timer/explosion to Epic 16 — this epic should treat a fully-collected word as "complete" and hand off to those epics for what happens on mistakes and under time pressure.

#### Acceptance Criteria by Tier

Each tier is independently testable — "done" for the mode means all four of these are demonstrably true. The tiers are additive: each higher tier keeps the prior tier's behavior and layers one new demand on top.

- **`easy` (Passive tier, ≈6-year-olds) — tap-to-collect, no chain.**
  - Letters are scattered on the field; the child collects them by **tapping/selecting** them one at a time.
  - No dragging and no chain/trail-forming is required at this tier — it is the simplest possible expression of the mechanic.
  - Tapping the correct next letter registers it as collected with positive feedback; the word builds up in order as correct letters are tapped.
  - Only the word's own letters are present (no decoys) — consistent with `easy`'s existing `decoyLetterCount: 0` in `GAME_MODE_CONFIG`.
  - *Note flagged for UX/architecture:* whether `easy`'s tap mode still shows a light version of the growing-trail visual (for consistency with higher tiers) or stays deliberately trail-free is a UX call — the founder specified "no chain-forming yet" for the mechanic, but the visual affordance is open.

- **`hard` (Taunting tier, ≈7-year-olds) — drag-to-collect, growing trail.**
  - The child **drags** to pick letters up in the correct order (rather than tapping).
  - Each correctly collected letter **joins a visibly growing trail/train** that now travels together — the "snake gets longer with each correct pickup," led by the bee.
  - The trail's letters move together as a single connected chain as the child continues collecting.
  - Still no decoys at this tier (consistent with `hard`'s current `decoyLetterCount: 3` being a *Honey Pot Flick* tuning value — see open question below on whether Bee Line reuses or overrides per-mode decoy counts).

- **`crazy` (Interfering tier, ≈8-year-olds) — decoys mixed in.**
  - Same drag-and-chain mechanic as `hard`.
  - **Decoy letters** (letters not in the target word, and/or incorrect/repeated letters) are scattered among the correct ones. The child must visually pick out and collect **only** the correct letters, in the correct order, ignoring the decoys.
  - Decoys are present on the field but collecting one is a *mistake* — the consequence of touching a decoy is defined in Epic 15 (wrong-letter scatter), not here.

- **`impossible` (Relentless tier, ≈9-year-olds) — decoys + randomized positions (timer/explosion is Epic 16).**
  - Builds on `crazy`: correct and incorrect letters on the field, **and the positions are re-randomized each attempt** rather than fixed, so the child can't memorize a spatial pattern across retries.
  - This epic delivers the decoy + position-randomization base only. The hard time-pressure mechanic (speeding music, word-length-scaled timer) and the letter-trail explosion on timeout are **Epic 16** and are not in scope here.

#### Open Questions for UX/Architecture Review

- **Decoy counts per tier for Bee Line.** `GAME_MODE_CONFIG` already carries a `decoyLetterCount` per mode, but those numbers were tuned for Honey Pot Flick's flick field. Does Bee Line reuse the same per-mode decoy counts, or does the drag-and-hunt field want its own tuning? Product's steer: Bee Line should honor the same *tier intent* (none at `easy`/`hard`, "lots" at `crazy`, "tons" at `impossible`) but the exact counts are tuning work for the architect/UX, not something to hard-code here.
- **Field layout, letter density, and reachability on small screens.** Scattering many letters (plus decoys at `crazy`/`impossible`) on a phone-sized field, with a draggable growing trail, raises real ergonomics and hit-target questions for 6–9-year-old hands. This is UX's to design and the architect's to sanity-check for feasibility on the target devices.
- **Does the trail's own body become an obstacle?** As the trail grows, can it overlap or block access to yet-uncollected letters, and is that intended difficulty or an annoyance to avoid? Flagged for UX.

#### Depends On

The existing Home-screen four-mode selector and `game-modes.ts` (`easy`/`hard`/`crazy`/`impossible` + `GAME_MODE_CONFIG`), and the word-reveal/session flow Honey Pot Flick already uses. Independent of Epics 15 and 16 in the sense that this epic can be built and reviewed first, but the mode is not shippable to children until Epic 15's scoring/mistake handling lands (a collect-in-order game with no consequence for a wrong pickup is incomplete).

---

### Epic 15 — Bee Line: Running Score and Mistake-Handling Model

#### Objective

Define how Bee Line scores a word attempt and how it responds to the two kinds of mistake the collect-in-order mechanic makes possible. This is a **deliberate departure from Honey Pot Flick's scoring model** and product wants that difference made explicit for the architect, because it changes an assumption baked into game #1.

#### User Story

As a child, I want every letter I collect to count, and I want a clear, fair, silly consequence when I grab the wrong letter or grab a letter out of order — so the game feels responsive and stakes-y without feeling punishing.

#### Tasks

- Make score a **running total that can go both up and down within a single word attempt** — every letter the child collects contributes to the score, so the score is an additive/subtractive running value per word attempt, not a monotonic counter.
- Handle **right letter, wrong order** (the child collects a letter genuinely in the word but not the next one needed): trigger a warning — a sound cue plus visual feedback — and **drop the score**.
- Handle **wrong letter entirely** (a decoy/non-word letter, at `crazy`/`impossible` where decoys exist): **scatter all collected letters** (destroy the in-progress trail), require the child to **restart the word from the beginning**, and **drop the score**.
- Keep the score-and-mistake behavior consistent with the product's "silly, recoverable, not punitive" tone — a mistake should read as a fun setback the child immediately understands, not a scary failure (match the tone precedent set by Epic 10.5's honey-steal mechanic).

#### Scoring Model — Explicit Difference From Honey Pot Flick (architect, read this)

- **Honey Pot Flick's score is monotonically increasing** — it only ever goes up as the child succeeds.
- **Bee Line's score must be able to drop mid-word.** The founder specifically wants "every letter they add" to contribute to score *so that* the score is capable of dropping when a later mistake happens. This is a real product/architecture difference worth the architect's attention — Bee Line needs an additive/subtractive running score per word attempt, which may not fit whatever assumption game #1's scoring code makes about scores only rising. Product is flagging the *requirement* (score goes up and down within an attempt); the architect owns how that reconciles with the shared score/mastery data model.
- **Mastery/progress data is a separate concern from this running score.** Product's steer (for the architect to confirm): the up-and-down running score is an in-game feel mechanic; it should not corrupt the spelling-accuracy/mastery data parents see, the same separation Epic 10.5 kept between the cosmetic `honeyStash` and real progress data. Whether the running score is purely cosmetic or also feeds a per-session total is a question for the architect — but it must not distort mastery truth.

#### Open Questions for UX/Architecture Review

- **On a right-letter-wrong-order pickup, does the in-progress trail break/reset, or does it stay intact while that pickup simply doesn't count toward progress?** The founder did **not** specify this and it is a genuine design fork. Do **not** assume an answer. Two readings are both plausible: (a) the wrong-order letter is rejected, the trail continues, only the score dips; or (b) the wrong-order pickup partially or fully breaks the chain like a wrong letter does. This needs a UX/architecture decision — it materially changes how forgiving the mid-tier feels for a 7–8-year-old.
- **Relative size of the two penalties.** The founder did not specify whether the "wrong letter entirely" penalty should be larger than the "right letter, wrong order" penalty. Product's *suggested* assumption (not a locked number): the wrong-letter penalty should be the larger of the two, because it's the more disruptive/costly mistake (it scatters the whole trail and forces a restart), whereas a wrong-order pickup is a smaller slip. But the actual numbers are tuning work for later — do not hard-code a value here; this is flagged for UX/architecture to set once the mechanic is playable.
- **How does `easy`'s tap-in-order mode score, given it has no chain and no decoys?** `easy` has no decoys (so no "wrong letter entirely" case) and no trail to scatter, but it should still track correctness/score sensibly. Exactly how `easy` participates in this running-score model — e.g. does a wrong-order tap still dip the score and cue a warning, with no scatter since there's no chain — is for the architect/UX designer to confirm. Product's steer: `easy` should feel consistent with the higher tiers' fairness, just gentler.
- **Do villains/Mama Bear react to these mistakes (and to a completed word)?** Bee Line mistakes are the natural analog of a Honey Pot Flick miss, which already drives villain `Challenging`/`BeingNaughty` reactions and, at higher tiers, a honey-steal attempt (Epic 10.5). Whether a wrong-order or wrong-letter mistake in Bee Line should trigger the same villain reactions — and whether a completed word triggers Mama Bear's celebration the same way — touches the shared `CharacterAnimationState` contract and the villain-behavior/tier model, so it is the architect's to extend and UX's to stage. Flagged, not decided here.

#### Depends On

Epic 14 (the collect-in-order mechanic and its per-tier decoy/trail behavior must exist before there's anything to score or penalize).

---

### Epic 16 — Bee Line: `impossible`-Tier Time Pressure and Explosion Moment

#### Objective

Deliver the `impossible`-tier (Relentless, ≈9-year-olds) escalation for Bee Line: a hard, word-length-scaled time limit with accelerating music, and a deliberately fun, visceral letter-trail explosion when the timer runs out. This is the top of Bee Line's age curve and must read as exciting, never punishing.

#### User Story

As a confident 9-year-old, I want a real race-against-the-clock version where the music speeds up and my letter trail dramatically explodes if I run out of time — so the hardest mode feels thrilling and re-playable, not stressful or discouraging.

#### Tasks

- Layer a **hard time limit** onto the `impossible`-tier Bee Line attempt (which already has decoys + randomized positions from Epic 14): the child must fully spell the word before time runs out.
- Scale the time budget to **word length** — longer words get proportionally more time, not a flat timer for every word.
- Play **fast-tempo music that progressively speeds up** over the course of the attempt, building tension toward the deadline.
- On timeout (word not completed in time), trigger the **letter-trail explosion**: the collected trail bursts apart in a "really fun, visceral" way, and the child **restarts that word from scratch**.
- Keep the explosion/failure moment squarely in the product's "silly, recoverable, not punitive" tone — see the Tone Requirement below.

#### Acceptance Criteria

- At `impossible`, an on-screen time budget is visible/felt and counts down over the attempt.
- The time budget is a function of the number of letters in the target word (a 3-letter word gets less time than an 8-letter word), not a fixed constant.
- Background music is fast-tempo and audibly accelerates as the deadline approaches.
- Completing the word before the timer expires resolves the word successfully (handing off to the normal completion flow).
- Failing to complete before the timer expires triggers the letter-trail explosion and restarts the same word from the beginning.
- The explosion reads as a fun, exciting "boom," not a scary or shaming failure state (verified against the tone precedent below).

#### Tone Requirement (stated explicitly by the founder — do not soften into "punishing")

The timeout explosion (the trail bursting apart) must read as **fun and visceral/exciting**, not punishing, scary, or discouraging for a 6–9-year-old. This is consistent with the product's established "silly, recoverable, not punitive" failure tone — match the house style precedent set by Epic 10.5's honey-pot-steal mechanic (`docs-private/mama-bears-spelling-bee-architecture.md`, Section 25.11.5, "Consequences and Comeback / Tone Safeguards"): failure is a comedic beat with an immediate, obvious path to try again, and Mama Bear reacts with playful exasperation rather than distress. UX owns the exact art/audio staging of the explosion; product's non-negotiable is only the *emotional read* — the child should want to hit "try again," not feel told off.

#### Open Questions for UX/Architecture Review

- **Exact time-per-letter formula and floor/ceiling.** "Proportional to word length" sets the shape; the actual seconds-per-letter, any minimum time for very short words, and any cap for very long words are tuning work for the architect/UX once the mode is playable — not hard-coded here.
- **Music acceleration curve and its relationship to the audio system.** How fast the music ramps, and how the accelerating-music requirement fits the existing audio architecture (TTS via `speech-service.ts` and the pre-recorded clip path from Epic 11), is the architect's to design. Product only specifies "fast and progressively speeding up."
- **Does a villain react to the timeout explosion?** A Honey Pot Flick miss already drives villain reactions and steal attempts (Epic 10.5). Whether the `impossible` timeout explosion should get a gleeful villain reaction (and whether that would over-punish the tone, i.e. the child both loses the word *and* gets taunted) is a UX/architecture question touching the `CharacterAnimationState` contract — flagged, not decided. Product's lean: if a villain reacts, keep it in the "silly rivalry" register (a cheeky cackle), never a "you failed" register.
- **Is the timer purely `impossible`-tier, or does any lighter time pressure exist below it?** The founder scoped the hard timer to `impossible` only. Confirming no timer leaks into `crazy` (which stays challenging via decoys + randomized-ish layout but not a clock) keeps the age-band contract intact — flagged for confirmation.

#### Depends On

Epic 14 (the `impossible`-tier decoy + randomized-position base) and Epic 15 (the mistake/restart model the explosion's "restart the word from scratch" outcome plugs into). Benefits from the audio work in Epic 11 being in place for the accelerating-music requirement.

---

### Epic 17 — Daily Streaks and the Silly Sticker Album

#### Objective

Deliver Phase 2's daily-engagement reward loop: a persistent, cross-session **sticker album** the child fills by playing on consecutive days, themed around collecting honey pots and bees as silly digital stickers. The loop must give a 6–9-year-old a warm reason to come back tomorrow, in a tone that is funny and non-punishing about missed days.

#### User Story

As a child aged 6–9, I want to earn a new silly sticker for my album each day I play and keep a streak going — so I have a fun reason to come back, and a growing collection I'm proud of.

#### Tasks

- Define the **earn trigger** for a sticker: product's recommended default (open to UX) is that a sticker is awarded on the child's **first completed play session of a calendar day** — completing at least one word/round, not merely opening the app — so the reward rewards *playing*, not just launching. See the open question on trigger choice.
- Track a **daily streak** (consecutive days with a completed session) and surface it to the child in an encouraging, low-pressure way.
- Make missed-day handling **non-punishing**, consistent with this product's "recoverable, not punitive" tone (see the streak-mechanics section below) — a missed day should not feel like a harsh reset that discourages a 7-year-old from coming back.
- Build the **sticker album** as a persistent, cross-session/day-over-day collection the child can browse — stickers earned accumulate and stay collected across sessions and app restarts.
- Add **streak-milestone moments** (e.g. a special/rarer sticker at a few-day streak) so the loop has small peaks to aim for, not just a flat daily drip.
- Keep the whole loop in a **silly, funny** register — the stickers, the streak celebration, and the milestone moments should all read as playful, matching the Mama Bear world.

#### Streak Mechanics — Product Steer (age-appropriate, non-punitive)

Consistent with the product's established "recoverable, not punitive" tone, product's recommendation (for UX to confirm/adjust) is **not** a hard reset-to-zero on a single missed day:

- Prefer a gentle model — for example a **streak-freeze / grace day** (one missed day is forgiven, perhaps themed as a bee "having a nap" or Mama Bear "keeping your honey warm"), or a streak that decays gently rather than snapping to zero.
- The emotional goal: a child who misses a day should feel invited back, not penalized. A punishing reset that makes a 7-year-old feel they "lost everything" is exactly the tone this product avoids.
- The exact grace-period length and decay behavior are tuning/UX decisions, not locked here — the locked product requirement is only "non-punishing about missed days."

#### Relationship to Epic 10.5's `honeyStash` — a distinction the architect must keep (do not conflate)

The sticker album is a **different system** from Epic 10.5's `honeyStash`, and product is flagging this explicitly so the two are not merged:

- **`honeyStash` (Epic 10.5, in `session-store.ts`)** is a **single-session, in-fiction currency** — "honey pots collected this session" — already fully scoped to the villain steal/defend/recover mechanic, and deliberately kept separate from `score`/mastery data. It resets each session and is owned entirely by the steal mechanic.
- **The sticker album (this epic)** is a **cross-session/day-over-day persistent collection** driven by daily engagement, not by in-session honey-steal events.

These are two different concerns — a session-local villain-mechanic currency vs. a persistent daily-reward collection — and must not be conflated or made to share state just because both are honey/bee-themed. Do not touch `honeyStash` for this work. The architect owns where the persistent album/streak state actually lives (it is clearly *not* session-store), but product is drawing the boundary here so the two systems don't get merged by accident.

#### Illustrative Silly Sticker Ideas (suggestions for the UX designer, not locked)

These are illustrative to give the UX designer something concrete to react to — **not** locked content decisions:

- **Named silly bee characters** with funny personalities — e.g. "Sir Buzzworth," "Queen Bee-atrice," "Bumble the Clumsy," "Nervous Nigel the Wasp-Who-Insists-He's-A-Bee."
- **Rarity/variety tiers** — common everyday bees/pots, plus rarer "golden honey pot" or "royal bee" stickers reserved for streak milestones, so a longer streak yields a more special sticker.
- **Silly honey-pot stickers** — a honey pot wearing sunglasses, an over-full pot dripping everywhere, a tiny pot labeled "extra sticky."
- **Seasonal/occasional stickers** — a holiday bee, a rainy-day bee with a tiny umbrella — as an optional way to keep the collection feeling fresh over months (which also supports Phase 3's longer-term retention goals).
- **Duplicate handling** as a silly beat rather than a dead end — e.g. a duplicate becomes a "twin bees" gag — is a UX call worth considering, flagged rather than specified.

#### Open Questions for UX/Architecture Review

- **Exact earn trigger.** Product recommends "first completed session of the day." Alternatives the UX designer should weigh: pure daily login (rewards showing up, not playing — weaker for a learning product), or gating some stickers behind longer streaks only. The choice affects how much the loop rewards genuine practice vs. mere app-opens.
- **Streak grace/freeze specifics.** Grace-day length, decay behavior, and how the streak is themed/visualized are UX's to design within the "non-punishing" constraint above.
- **Album size, pacing, and "completion."** How many stickers exist, how fast they're earned, and whether the album is ever "finished" (or refreshes seasonally) affects long-term retention and is a UX/content decision, with an eye toward Phase 3's longer-term-use goals.
- **Where the persistent album/streak state lives and how it survives reinstalls.** Explicitly the architect's call — flagged only to reinforce that it is *not* `session-store.ts`/`honeyStash`, and to raise whether a missed-day calculation needs to be robust to device clock changes / timezone travel for a kids' app (a real edge case worth the architect's attention, not a product decision).
- **Per-child vs. per-device.** With multiple child profiles (Epic 1), is the album per-child? Product's lean is yes (each child owns their own collection and streak), but flagged for confirmation since it affects the data model.

#### Depends On

The completed-session signal from the core gameplay loop (Honey Pot Flick today, plus Bee Line once Epics 14–16 land) to know a day's play counts, and the child-profile flow (Epic 1) if the album is per-child. Independent of Epics 14–16 in that it can be built against Honey Pot Flick alone and automatically extends to Bee Line once that mode exists.

---

## 12. Epics 18–26 — Engineering Breakdown of Phase 2 (Bee Line and Daily Rewards)

Epics 14–17 (Section 11) captured product intent for Phase 2 and were reviewed and answered by UX (`docs-private/mama-bears-spelling-bee-ux.md`, Section 13, Steps 13–22) and architecture (`docs-private/mama-bears-spelling-bee-architecture.md`, Sections 26–27). This section is the third and final layer: the buildable, sequenced engineering epics underneath that product+UX+architecture stack, at the same file-level task granularity Epics 8–12 used to turn Section 25's animation architecture into real work. Nothing here re-opens a product or UX decision — where product/UX/architecture left a question genuinely open (a tuning number, an unratified fork), it is carried forward explicitly on the relevant epic below rather than quietly resolved.

**A judgment call on epic boundaries, flagged up front rather than buried in one epic's own notes:** Architecture Section 26.10's own "Suggested Engineering Next Steps" lists six ordered steps for Bee Line, and Section 27.9 lists six more for daily rewards. Rather than mirroring those step lists 1:1 into exactly six-plus-six epics, or collapsing all of Section 26 into one "build Bee Line" epic, this breakdown does two things differently, both judgment calls:

1. **26.10's step 1 (pure module) is split into two epics here, not one.** The architecture doc's own step 1 bundles the field/collection model *and* the running-score model (`applyScore`) into a single suggested step. This breakdown keeps them as two separate epics (18 and 20) instead, because the roadmap's own product-level epics (14 vs. 15) already drew that exact line — the running score is called out in Epic 15 as "a deliberate departure from Honey Pot Flick's scoring model" with its own dedicated open questions (the wrong-order chain fork, penalty ratios). Splitting them lets each stay independently reviewable at the size Epic 8/Epic 10 set as this project's precedent, and mirrors the sequencing note in Section 11: "the running-score epic in principle [is independent] but the mode is not shippable without scoring."
2. **26.10's step 2 (the screen) is its own epic (19), not folded into step 1's epic (18).** This repeats the exact Epic 8 → Epic 10 precedent from the animation system: Epic 8 shipped a pure, art/screen-agnostic data model first and Epic 10 wired it into a real screen second. Doing the same for Bee Line's second gameplay mode keeps the first deliverable pure-logic, unit-testable off-React, and reviewable without needing a running app — the same reason Epic 8 was scoped that way.

The result is nine epics: six for Bee Line (18–19 core mechanic and screen, 20 scoring/mistakes, 21 decoys, 22 the standalone `GameMusicService`, 23 the `impossible` timer/explosion, 24 character staging) and two for daily rewards (25 persistence foundation, 26 badge/album UI) — plus 22 and 25 are independent infrastructure buildable in parallel with the rest. Every epic below cites the specific architecture subsection(s) and UX step(s) it is built from; read those alongside each epic rather than re-deriving intent from this summary.

---

### Epic 18 — Bee Line: Field/Letter Data Model and the Collect-in-Order State Machine

#### Objective

Build the pure, RN-independent foundation the rest of Bee Line depends on: the per-mode config scaffold, the scattered-field/letter data model (with decoy and position-randomization support built into the shape from day one, even though no tier turns decoys on yet), and the `resolvePickup` collect-in-order state machine. This is the Bee Line analog of Epic 8 — art/screen-agnostic, testable off-React, built before anything renders — and follows the same "pure logic in a sibling module, unit-tested with an injectable RNG" convention `honey-pot-flick.ts` and `steal-attempt.ts` already established (architecture Sections 26.2–26.5).

#### User Story

As an engineer, I want a typed, pure Bee Line field/letter/collection model so that screen code (Epic 19) can ask "was this pickup correct, wrong-order, or wrong-letter?" and "what does the field look like right now?" without any of that logic living inside a React component.

#### Tasks

- Add `src/features/play/logic/bee-line.ts` (sibling to `honey-pot-flick.ts` and `game-modes.ts`, per architecture 26.2/26.10 step 1):
  - `BeeLineInput` (`'tap' | 'drag'`) and `BeeLineModeConfig` / `BEE_LINE_MODE_CONFIG: Record<GameMode, BeeLineModeConfig>`, extending the `GAME_MODE_CONFIG` pattern as its **own** config object (architecture 26.3) rather than adding fields onto `GameModeConfig`. Populate `input`/`showTowedTrail` for all four tiers now (`tap` + no towed trail at `easy`; `drag` + towed trail at `hard`+, per roadmap Epic 14's acceptance criteria). Leave `decoyLetterCount: 0` and `randomizePositionsPerAttempt: false` at every tier, and `timer`/`music` `undefined` everywhere — those fields exist on the type so Epics 21/23 need zero redesign, but this epic does not populate them.
  - `LetterTileKind`, `ScatteredLetter`, `BeeLineField`, and the pure `buildBeeLineField(word, decoyCount, field, options?)` builder (architecture 26.4), reusing `Point`/`Bounds`/`shuffleLetters` from `honey-pot-flick.ts` and a `DECOY_LETTER_POOL`-style pool for decoy letters. Repeated letters (e.g. "bee") get one tile per occurrence via `orderIndex`. Accepts an injectable `random` function (mirroring `villain-pool.ts`'s injected-RNG convention) so placement is deterministic and testable.
  - `CollectionOutcome`, `ChainPolicy`, `BeeLineTuning`, `CollectionState`, and the pure reducer `resolvePickup(state, tile, tuning)` (architecture 26.5) — no score math inside it; scoring is Epic 20's concern, kept deliberately separate per 26.5's own instruction.
  - `DEFAULT_BEE_LINE_TUNING` following UX Step 18's *recommendation* (`wrongOrderPolicy: 'keep-chain'`, `wrongLetterPolicy: 'break-chain'`) as the launch default — implemented as the tunable parameter architecture 26.5 designed for, not hard-coded as if product had ratified it (see Open Questions).
- Add `src/features/play/logic/bee-line.test.ts` under the existing `node --import tsx --test` setup: field tiles never overlap within `minTileSpacingPx`; decoy tiles are structurally indistinguishable from correct tiles except `kind`/`orderIndex`; a repeated-letter word produces one tile per occurrence with the right `orderIndex`s; `resolvePickup` correctly classifies `correct`/`wrong-order`/`wrong-letter`; both `ChainPolicy` values behave as documented; and `easy` (no decoys, `keep-chain`) never produces a `chainBroke: true` outcome.
- Add a short module-level doc comment on `bee-line.ts` cross-referencing `docs-private/mama-bears-spelling-bee-architecture.md` Section 26, the way `steal-attempt.ts` cross-references Section 25.11.

#### Open Questions / Tuning Carried Forward (Not Resolved by This Epic)

- **Wrong-order chain-break fork** (roadmap Epic 15; architecture 26.11). `wrongOrderPolicy` defaults to `'keep-chain'` per UX Step 18's recommendation; product has not ratified it. Flipping `DEFAULT_BEE_LINE_TUNING.wrongOrderPolicy` to `'break-chain'` is a one-line, no-redesign change if product decides otherwise — that is the entire point of it being a tuning value here rather than a structural choice.
- **Decoy counts per tier and field density/reachability on small screens** (roadmap Epic 14; architecture 26.11). `decoyLetterCount` is `0` everywhere in this epic's config; real numbers are Epic 21's tuning work, not this epic's.
- **Whether `easy` shows the faint static trail-preview dotted line in the "word so far" strip** (UX Step 14) is a screen-layer (Epic 19) concern, not this epic's.

#### Depends On

Nothing — foundational, can start immediately, the same way Epic 8 was the animation system's foundation. Reads `GameMode` from the existing `game-modes.ts` and `Point`/`Bounds`/`shuffleLetters` from the existing `honey-pot-flick.ts`, both read-only.

#### Revised: Implemented

All three tasks above are built and verified. What actually landed:

- **`src/features/play/logic/bee-line.ts`**: `BeeLineInput`, `BeeLineModeConfig` (including the `timer`/`music` fields that stay `undefined` until Epics 21/23 populate them), `BEE_LINE_MODE_CONFIG` (tap/no-trail at `easy`, drag/trail at `hard`+, `decoyLetterCount: 0` and `randomizePositionsPerAttempt: false` everywhere per this epic's own scope); `LetterTileKind`, `ScatteredLetter`, `BeeLineField`, and `buildBeeLineField(word, decoyCount, field, options?)`; `CollectionOutcome`, `ChainPolicy`, `BeeLineTuning`, `DEFAULT_BEE_LINE_TUNING`, `CollectionState`, `createCollectionState`, and the pure reducer `resolvePickup(state, tile, tuning)`. A module-level doc comment cross-references architecture Section 26, matching `steal-attempt.ts`'s citation style.
- **Field placement algorithm**: `buildBeeLineField` places each tile (word letters first, then decoys) via rejection sampling — up to 200 random-position attempts per tile against a `minTileSpacingPx` (default 64px, matching the default tile size) exclusion radius from every already-placed tile, falling back to the last attempted position rather than looping forever if the field is too crowded. This satisfies architecture 26.4's "no tile overlaps or hides another" requirement without needing a full Poisson-disc implementation, which would have been more machinery than a phone-sized field with a handful of tiles warrants.
- **Repeated letters**: each occurrence of a letter (e.g. "bee") gets its own tile with its own `orderIndex`, exactly per architecture 26.4 — verified directly in `bee-line.test.ts`.
- **`resolvePickup` contract**: classifies a pickup as `correct` (tile's `orderIndex` matches `nextExpectedIndex`), `wrong-order` (a `correct`-kind tile whose `orderIndex` doesn't match), or `wrong-letter` (any `decoy`-kind tile), then applies the relevant `ChainPolicy` (`keep-chain` leaves `next` untouched aside from the outcome; `break-chain` empties `collected`/resets `nextExpectedIndex` to 0 and sets `chainIntact: false`). No score math lives in this function, per architecture 26.5's explicit instruction that classification and scoring be tunable independently (Epic 20's job).
- **`easy`'s participation** is enforced by construction, not a special case: because `BEE_LINE_MODE_CONFIG.easy.decoyLetterCount` is `0`, a real `easy` field never contains a `decoy`-kind tile, so `resolvePickup` can only ever be called with `correct`-kind tiles there and can only return `correct`/`wrong-order` — never `wrong-letter`, never `chainBroke: true`. `bee-line.test.ts` verifies this directly by driving a full `easy`-shaped word (no decoy tiles constructed at all) through both an out-of-order pickup and a full correct completion.
- **One addition beyond the architecture doc's literal type sketch, flagged as a judgment call**: architecture 26.5 documents `chainIntact: false` as "the frame a chain break is being animated," which implies something has to flip it back once that animation finishes, but doesn't specify what. Rather than leaving that undefined or silently deciding the reducer resets `chainIntact` to `true` immediately (which would make the field meaningless), a small additional pure function, `acknowledgeChainBreak(state)`, was added: a no-op when the chain is already intact, otherwise flips `chainIntact` back to `true`. This mirrors the "host owns real timing, pure module exposes a resolve step" pattern `steal-attempt.ts` already established for `resolveStealWindUp`, and gives Epic 19's screen code an explicit hook to call once its scatter animation completes, rather than inventing that lifecycle ad hoc when the screen gets built.
- **`shuffleLetters` in `honey-pot-flick.ts` gained an injectable `random` parameter** (defaulting to `Math.random`, so every existing call site is unaffected): it was previously hard-wired to `Math.random()` internally, which made `buildBeeLineField`'s decoy-selection step non-deterministic even when a `random` function was passed in for tile placement. This is a minimal, additive, non-breaking change to existing behavior, made because architecture 26.4 explicitly calls for reusing `shuffleLetters` for decoy selection and 26.2 calls for the whole module to be "unit-testable with an injectable RNG" — without this fix, that requirement couldn't actually be met for the decoy-selection path. `DECOY_LETTER_POOL` was also changed from a private `const` to an `export const` in the same file, per architecture 26.2's explicit instruction to reuse it rather than duplicate a second decoy-letter list.
- **Regression-verified**: `npm test` passes 72/72 (21 new tests in `bee-line.test.ts` covering `BEE_LINE_MODE_CONFIG`'s shape, field generation — correct-letter ordering, repeated-letter handling, decoy count/exclusion, minimum spacing, field-bounds containment, RNG determinism — `resolvePickup`'s three-way classification, both `ChainPolicy` values, `easy`'s scatter-proof guarantee, and `acknowledgeChainBreak`; no regressions in the pre-existing 51), `tsc --noEmit` is clean, and `npx expo export --platform web` builds successfully (2.13 MB web bundle, unchanged — expected, since this epic touches no screen/UI code and adds no new assets). `expo start --web` was started and both `/` and `/play` returned HTTP 200 with no console errors in the Metro log; there is nothing to visually check for this epic specifically, since it adds zero rendered UI — `bee-line.ts` is not imported from any screen yet (that wiring starts in Epic 19).

---

### Epic 19 — Bee Line: Screen and Input — Tap-to-Collect (`easy`) and Drag-to-Collect with a Growing Trail (`hard`)

#### Objective

Build the actual playable Bee Line screen consuming Epic 18's pure module: the Home-screen game-picker row (UX Step 13), and the `easy` tap and `hard` drag-and-tow interactions (roadmap Epic 14's `easy`/`hard` acceptance criteria; UX Steps 14–15). This is the Bee Line analog of Epic 10 — wiring a data model that already exists into a real, playable screen.

#### User Story

As a child aged 6–7, I want to see Bee Line as a second game I can pick from Home, and to collect its letters by tapping (or, once I'm a bit older, dragging them into a growing trail behind a little bee) in the right spelling order.

#### Tasks

- Add the "Choose your game" pill row to `HomeScreen.tsx`, above the existing mode row (UX Step 13): one pill per game (`🍯 Honey Pot Flick`, `🐝 Bee Line`), using `secondary` (Blue Violet) as the selected-game color so it reads as visually distinct from the `primary`-colored mode row below it. Persist the selected game the same way `game-mode-store.ts` persists mode (a small sibling store, or an added field on that store — implementer's call at build time, flagged as a small open decision rather than prescribed here).
- Add `src/features/play/screens/BeeLineScreen.tsx` (sibling to `PlayScreen.tsx`) and a new Expo Router route (e.g. `app/bee-line.tsx`) that Home's Play button routes to when Bee Line is the selected game.
- Reuse the existing word-reveal/pronunciation flow (`speech-service.ts`) and the `getNextWord` round-advance helper from `honey-pot-flick.ts`, so a Bee Line session shapes up the same way an HPF session does.
- Render the scattered field built by `buildBeeLineField` as honeycomb-hex letter tiles (the shared tile art called for across UX Steps 14–16).
- `easy`: tap-to-collect input calling `resolvePickup` on each tap; a static "word so far" strip at the top of the screen with a faint dotted connector previewing the trail visual (UX Step 14) — no towed-trail motion at this tier.
- `hard`+: drag-to-collect input with a small bee mascot at the head of a jointed, honeycomb-connector trail that tows collected tiles (UX Step 15). Per architecture 26.4's confirmed feasibility note, implement the trail as a **render-only** layer: collected tiles are removed from the field's hit-testable/gesture-responder set and redrawn as the trail, so the trail is provably never an obstacle to remaining tiles by construction, not by careful z-index tuning alone.
- Word completion hands off to the same "next word" flow HPF uses. Leave the running score, mistake feedback, decoys, `impossible` timer, and character reactions to Epics 20–24 — this epic treats a fully-collected word as simply "complete," matching how roadmap Epic 14 scoped itself.

#### Open Questions / Tuning Carried Forward

- **Game-pill icon + label vs. icon-only, and total Home-screen scroll height on the smallest supported device** once the new pill row is added (UX Step 13's own flagged assumptions) — needs a real-device check, not assumed here.
- **Whether the trail's rendering needs a dedicated animation library primitive** (Reanimated shared values driving each trailing tile's position) or can be done with simpler layout animation is an implementation detail to resolve while building, not a product/UX open question — noted here only so it isn't silently assumed trivial.

#### Depends On

Epic 18 (the pure field/collection model this screen consumes). Existing `HomeScreen.tsx`/`game-mode-store.ts` (mode selection) and `speech-service.ts` (word reveal). Not shippable to children alone — there is no mistake consequence yet, mirroring roadmap Epic 14's own "Depends On" framing for Honey Pot Flick's sibling epics.

#### Revised: Implemented

All tasks above are built and verified. What actually landed:

- **`src/features/play/logic/games.ts`** (new, sibling to `game-modes.ts`): `GameId` (`'honey-pot-flick' | 'bee-line'`), `GAMES`, `GAME_CONFIG` (icon + label per game), and `isGameId`, following the exact `GameMode`/`GAME_MODES`/`GAME_MODE_CONFIG`/`isGameMode` shape already established — deliberately a parallel top-level "which game" axis, not a fork of the existing tier contract, per UX Step 13's explicit instruction that "easy/hard/crazy/impossible still means the same age-band thing for whichever game is selected."
- **`src/stores/game-selection-store.ts`** (new): persists `selectedGame` via `AsyncStorage`, mirroring `game-mode-store.ts` field-for-field (`setSelectedGame`/`loadSelectedGame`/`isHydrated`), rather than adding a field onto the existing mode store — kept as its own sibling store so the mode store's contract doesn't change for existing Honey Pot Flick code. Wired into `app/_layout.tsx`'s startup `loadSelectedGame()` call alongside the other stores' hydration.
- **`HomeScreen.tsx`**: added the "Choose your game" pill row above "Choose your challenge," using `theme.colors.secondary` (Blue Violet) for the selected game pill vs. the mode row's existing `theme.colors.primary` (Tomato) — exactly UX Step 13's color differentiation. `Play` routes to `/bee-line` when `selectedGame === 'bee-line'`, `/play` otherwise (or `/profile` first if no profile exists yet, preserving the existing pre-play guard). The mode row's own selection is untouched by a game switch, per Step 13's "nothing silently resets" requirement — the two stores are fully independent.
- **`src/shared/ui/HexTile.tsx`** (new): a reusable honeycomb-hex letter tile built from the same border-triangle silhouette technique `HomeScreen.tsx`'s Play button already uses for its triangle (RN has no `clip-path`, and adding an SVG dependency for one tile shape was judged more machinery than this warranted). Renders purely off `letter`/`size`/`backgroundColor` — never a tile's `kind` — so a decoy can never accidentally read differently once Epic 21 turns decoys on, per architecture 26.4's "no color-tell" data-shape guarantee. **Flagged visual-polish gap**: the black outline wraps the tile's rectangular body but not its two triangular caps (no stroke-around-a-triangle primitive without SVG), so the hex reads as a bold color shape with a partial outline rather than a fully outlined one like every other button in the app — a real but minor gap from the "same visual language" bar, not a functional one.
- **`src/features/play/screens/BeeLineScreen.tsx`** (new, sibling to `PlayScreen.tsx`) and **`app/bee-line.tsx`** (new route): a full Bee Line session — word reveal banner and `speechService.speakWord`/`speakPraise` reused exactly as `PlayScreen.tsx` uses them, `getNextWord` reused from `honey-pot-flick.ts` for round advance, `startSession`/`recordWordCompleted` from `progress-store.ts` reused for mastery tracking (word-level progress data is game-agnostic). `BEE_LINE_MODE_CONFIG[gameMode]` drives `easy` (`input: 'tap'`) vs. `hard`+ (`input: 'drag'`, `showTowedTrail: true`) at the actual input-handling level, not just as a config value sitting unused.
  - **`easy`**: tapping a hex tile calls `resolvePickup` directly. A static "word so far" strip renders across the top of the screen (reusing the same answer-row-of-tiles visual language `PlayScreen.tsx` already uses for the honey-pot-flick guess), with a faint "·" dotted connector between collected letters per UX Step 14's specific recommendation — no towed-trail motion at this tier.
  - **`hard`+ (and `crazy`/`impossible` — see fallback note below)**: each tile is wrapped in its own `Gesture.Pan()`, following the exact safe pattern the P0 fix established for this codebase — every handler a Pan callback closes over (`handleDragStart`/`handleDragUpdate`/`handleDragEnd`/`attemptPickup`) is declared earlier in the component body, before any `Gesture.Pan()` is ever constructed, so the same eager-closure-capture TDZ crash that hit `PlayScreen.tsx` cannot recur here. A bee-emoji "dock" sits at a fixed anchor point in the field; dragging a tile within `DOCK_HIT_RADIUS` (64px, generous per UX Step 15's "drag needs real margin for a 7-year-old") of the dock on release calls `resolvePickup`, and on success the tile is filtered out of the rendered/hit-testable field array entirely and instead rendered as a small hex chip in a `trailRow` next to the dock — this is the **render-only trail** architecture 26.4 called for: a collected tile is structurally removed from the interactive field, not just visually layered under the trail, so the trail cannot be an obstacle to remaining tiles *by construction*, exactly as 26.4's feasibility note confirmed. The trail itself is a simple growing row of chips rather than a physics-simulated jointed path — Epic 19's own Open Questions explicitly left "does the trail need a dedicated animation primitive" as an implementation detail to resolve while building, not a locked requirement, and this is that resolution: simplest thing that satisfies the render-only/never-an-obstacle guarantee.
  - **`crazy`/`impossible` interim fallback (explicit known gap, not a silent decision)**: `BEE_LINE_MODE_CONFIG` (Epic 18) already gives `crazy` and `impossible` the identical `input: 'drag'`/`showTowedTrail: true`/`decoyLetterCount: 0` shape as `hard`, so `BeeLineScreen.tsx` needed zero tier-specific branching to make this safe — picking Bee Line at `crazy` or `impossible` today plays exactly like `hard` (drag-and-tow, no decoys, no timer), by construction rather than a special-cased fallback. This is intentional and correct for Epic 19's scope (Epic 21 gives `crazy`/`impossible` their own decoy/re-randomization behavior; Epic 23 gives `impossible` its timer), but is flagged here explicitly per this epic's instructions, since a child selecting those tiers today gets no age-appropriate escalation from Bee Line yet — only from Honey Pot Flick.
  - **Mistake feedback stays deliberately minimal**: a wrong-order (or, once Epic 21 lands, wrong-letter) pickup only updates a plain feedback text string, matching `PlayScreen.tsx`'s own baseline text-feedback pattern — no wobble/sound/score-dip treatment, since that full treatment is explicitly Epic 20's scope. A `chainBroke: true` result (currently unreachable, since every tier ships with `decoyLetterCount: 0` until Epic 21) is still handled correctly rather than left undefined: the field is rebuilt in new positions and `acknowledgeChainBreak` is called after a short hold, satisfying architecture 26.5's state-machine contract even though no tier can exercise it yet.
  - **Deliberately excluded per this epic's explicit scope**: running score, mistake penalties/wobble-and-dip feedback, decoys, the `impossible` timer, and Mama Bear/villain character reactions — a fully-collected word simply advances to the next word via `getNextWord`, exactly matching how roadmap Epic 14 scoped Honey Pot Flick's own first pass.
  - **One deliberate architectural choice beyond the epic's literal task list, flagged as a judgment call**: `BeeLineScreen.tsx` keeps its own local `currentWord`/`CollectionState`, and does **not** read or write `session-store.ts`'s `currentWord`/`score`/`honeyStash`/villain fields. `session-store.ts`'s own comments describe `honeyStash` as "session-local gameplay currency" tied specifically to the honey larder and villain-steal mechanic (architecture 25.11) — concepts that don't exist in Bee Line's fiction at all. Routing Bee Line through that store would have coupled an HPF-specific economy into a screen that has no honey pot, no larder, and no villain yet (that's Epic 24, if ever). `progress-store.ts`'s `startSession`/`recordWordCompleted` are reused as-is, since those are genuinely game-agnostic mastery tracking, not HPF's own economy.
- **Regression-verified**: `npm test` still passes 72/72 (Epic 19 added no new pure-logic module of its own — `bee-line.ts`'s tests already covered `resolvePickup`/`buildBeeLineField`/`BEE_LINE_MODE_CONFIG` in Epic 18; this epic is screen/wiring work on top of that, consistent with Epic 8 → Epic 10's own precedent of "the screen epic doesn't usually need new pure-logic tests of its own"). `tsc --noEmit` is clean. `npx expo export --platform web` builds successfully. `expo start --web` was run and both `/home` and `/bee-line` were loaded in a headless Edge instance with full console capture (`--enable-logging=stderr`, the same repro technique used to confirm the P0 crash fix): no `ReferenceError`s, no uncaught errors, only the same benign framework warnings (`useNativeDriver` web fallback, deprecated `shadow*`/`textShadow*`/`pointerEvents` style props) already present on the pre-existing `/play` screen. The rendered DOM was inspected directly and confirmed to contain the "Choose your game" row with both game pills and a still-present Parent View button on `/home`, and the target-word banner plus scattered `bee-line-tile-*` hex tiles on `/bee-line` at the default `easy` tier. The `hard`+ drag-and-tow path was verified by static/type-level review (gesture wiring, hit-testable-set removal, closure-declaration-order safety) and a full `tsc`/bundle pass, but not exercised via a live drag gesture in this environment, since no browser-automation tool capable of synthesizing a pointer drag was available here — flagged explicitly rather than claimed as fully interactively verified.

---

### Epic 19.5 — Bee Line `hard`+ Interaction Rework: Head-Steered Snake/Centipede Mechanic (Revision to Epic 19)

#### Why This Is a Revision, Not a New Epic

Epic 19 shipped a real `hard`+ interaction — drag a scattered tile to a fixed bee-dock anchored at the top of the field, on release within `DOCK_HIT_RADIUS` it's collected and redrawn as a chip in a `trailRow` next to the dock — and it was fully verified (regression, `tsc`, bundle, static/type review of the gesture wiring). After a founder playtest, product feedback was that this "drag each correct letter to a fixed target" mechanic reads as too similar to Honey Pot Flick's flick-to-a-target mechanic, and asked for a classic Snake/Centipede mechanic instead: the growing chain of collected letters is itself steered around the field by the child — there is no separate delivery point and no separate bee mascot doing the collecting; the first collected letter *is* the head, and subsequent letters join by the head passing over them. Rather than rewriting Epic 19's own record of what was built and verified, that gap is recorded here as Epic 19.5 — Epic 19 stands as delivered history (including its now-superseded bee-dock/`trailRow` design and its "drag needs real margin" `DOCK_HIT_RADIUS` reasoning), this epic supersedes its `hard`+ interaction implementation only. Epic 19's `easy` tap-to-collect work, and everything Epic 18 built (`resolvePickup`, `CollectionState`, `ChainPolicy`, `BEE_LINE_MODE_CONFIG`, `buildBeeLineField`), are untouched and still exactly as delivered.

#### Objective

Replace `hard`+'s fixed-dock drag-and-drop with a head-steered Snake/Centipede mechanic: the child grabs the first letter of the word, drags it around the field, and each subsequent correct letter joins the tail the instant the steered head's position reaches it — with trailing segments visually following the head's traveled path rather than snapping to a static connector row.

#### User Story

As a child aged 7–9 playing `hard`+, I want to grab the first letter and steer it around the field like a little snake, picking up the next letters by driving over them in order, with the letters I've already collected trailing behind wherever I've steered — not dragging each new letter to a fixed spot.

#### What Changed From Epic 19's `hard`+ Design

- **No fixed dock.** `beeDock`/`DOCK_HIT_RADIUS`/`dockCenter` are gone. There is no delivery point on the field at all.
- **The first collected letter is the head — not a separate bee mascot.** `BeeLineScreen.tsx` always renders the tile for the word's first letter (`orderIndex === 0`) as one dedicated, persistent element: at its own scattered field position before it's ever touched, and at the live steered position afterward. It is never unmounted across that transition (same `View`/`GestureDetector` throughout), which is what makes an in-flight drag gesture survive the "just a scattered tile" → "now steering the whole chain" moment.
- **Pickup is continuous/proximity-based, not a discrete drop-target check.** While a head exists, every `onUpdate` of its `Gesture.Pan()` records the new position, appends it to a recorded path, and checks distance from the head to every still-uncollected tile (`HEAD_PICKUP_RADIUS_PX = TILE_SIZE * 0.75`); crossing within that radius immediately calls the exact same `attemptPickup` → `resolvePickup` path Epic 18 built, unchanged. This checks *every* remaining tile, not only the next-expected one, so a steered head that grazes an out-of-order (or, once Epic 21 turns decoys on, wrong-letter) tile along the way still triggers the existing mistake classification — `resolvePickup`'s contract and `ChainPolicy` handling are exercised exactly as before; only the trigger mechanism changed.
- **Trailing segments follow the head's recorded path (real Snake/Centipede body-follows-head), not a static `trailRow`.** New pure module `src/features/play/logic/snake-trail.ts` (see below) answers "given the head's recorded path, where do N trailing segments sit," walking backward along recorded arc length rather than each segment chasing the previous segment's live position (which bunches up / cuts corners on turns).
- **Gesture can end and resume.** Lifting the finger simply stops `onUpdate` calls; the head and trail sit exactly where they were (state, not derived from an active gesture). Re-touching the head's own persistent element resumes the same `Gesture.Pan()` flow — `handleHeadPanStart` recognizes "a head already exists" (`collectedIdsRef.current.size > 0`) and treats a fresh touch on it as a no-op resume rather than a new pickup attempt.
- **Chain-break reset extended to the new state.** A `chainBroke: true` result already rebuilt the field after `CHAIN_BREAK_HOLD_MS` (Epic 18/19); this revision additionally clears `collectedIdsRef`, the recorded head path, and `headPosition` in that same reset, so a scattered chain doesn't leave a stale head/trail behind. This wasn't a concern in the old dock model (the dock itself was static, nothing to reset) — a genuine new integration detail this rework had to account for, not a `bee-line.ts` change.
- **Bee mascot decision**: kept, but purely cosmetic — a small 🐝 riding just above the head tile (`styles.beeRider`, `pointerEvents="none"`), for visual continuity with the game's name. It is not a second interactive element and has no collection role of its own, per this epic's explicit constraint.

#### Judgment Calls Made Where the Rework Brief Left Something Open

- **Which tiles are draggable before any letter is collected**: the brief posed this as an open question with a stated lean, and that lean was implemented as-is — **any `'correct'`-kind tile is grabbable** (each gets its own `Gesture.Pan()`), never a decoy (dragging a decoy makes no narrative sense once it's just a passive obstacle — matches the wider principle that decoys are collision-only, never an interactive element). Touching the actual next-expected tile immediately collects it via `attemptPickup` and it becomes the head on the spot; touching any other `'correct'`-kind tile immediately runs the exact same `attemptPickup`/`resolvePickup` call, which — since `nextExpectedIndex` is always 0 before the first pickup — can only ever classify as the existing `wrong-order` mistake. This keeps one invariant simple everywhere in the screen: *draggable tiles are always `'correct'`-kind tiles; a touch always resolves through `resolvePickup`, whether that touch starts a head or bounces as a mistake.* Once any letter is collected, this invariant flips: only the head's own element is draggable, and every other remaining tile — `'correct'`-kind or decoy — becomes a passive collision-only obstacle, consistent with "the child steers the head; it does not keep dragging individual letters."
- **A real integration bug avoided, flagged for visibility**: proximity pickup fires on every `onUpdate`, multiple times before a React commit reflects a just-collected tile's removal from `collectionState.collected`. Reading `collectionState` itself for the "already collected?" check would have risked calling `attemptPickup` on the same tile more than once inside that window. `collectedIdsRef` (a `Set<string>` mirrored synchronously inside `attemptPickup`, alongside `setCollectionState`) exists specifically to make that check correct regardless of React's commit timing — this is a `BeeLineScreen.tsx` integration concern, not a `bee-line.ts` bug; `resolvePickup` itself was never at risk since it's still only ever called once per genuinely-new pickup.
- **Trailing-segment size and color**: kept at full `TILE_SIZE` (not shrunk) so a spelling app never sacrifices letter legibility for a body-segment visual flourish, and reused `theme.colors.gold` (the same color the old `trailRow` chips used) so a collected letter still reads as "banked" the same way it did before this rework.
- **A small, explicitly-flagged polish gap carried over from the same "Epic 20 owns the real break animation" precedent Epic 19 already established**: on a chain-break mistake, the trailing segments vanish instantly (`collectionState.nextExpectedIndex` resets to 0 immediately, so `trailPositions` becomes `[]` synchronously), while the head visually freezes in its last dragged position until the delayed field rebuild lands (`CHAIN_BREAK_HOLD_MS` later) and snaps to the tile's new scattered position. This two-stage look (trail gone, head lingers, then head jumps) is minor and will be superseded by whatever real "sproing apart" animation Epic 20 designs — not attempted here, matching Epic 19's own original scope boundary.

#### New Pure Module: `src/features/play/logic/snake-trail.ts`

Following this codebase's established "pure logic gets a sibling `.test.ts`, RN/gesture code stays a thin host" convention (`bee-line.ts`, `honey-pot-flick.ts`, `sprite-animation.ts`):

- **`resolveTrailSegmentPositions(path, segmentCount, spacingPx)`**: given a recorded head-path history (oldest sample first, current head position last) and a desired number of trailing segments spaced `spacingPx` apart, returns each segment's position by walking backward along the path's real arc length — the standard body-follows-head technique, so segments trace the head's actual path through a turn rather than cutting the corner. Degenerate inputs (`segmentCount <= 0`, an empty path, a path shorter than the requested distance) are handled without throwing.
- **`appendTrailPathPoint(path, point, { minSpacingPx, maxLength })`**: the pure "append one sample" step — dedupes a near-identical consecutive point (a finger holding nearly still) and caps history length, oldest-first. `BeeLineScreen.tsx` owns *storing* the growing path (in a ref, every drag frame) — that growth-over-time is inherently stateful/RN-ish — but the append rule itself has no RN dependency and is tested in isolation.
- **Test coverage** (`snake-trail.test.ts`, 12 tests via `node:test`): zero/negative segment counts, an empty path, a single-point path (segments clamp to it), straight-line arc-length placement, walking backward through a right-angle corner (the corner-cutting case the whole technique exists to avoid), clamping to the oldest sample when the requested distance exceeds the recorded path, `spacingPx === 0` degenerate behavior, purity (same inputs → same outputs), and `appendTrailPathPoint`'s append/dedupe/cap behavior including FIFO eviction order.

#### What Changed in `BeeLineScreen.tsx`

`ghostAnim`/`activeTileId`/`activeTile`/`GHOST_HALF`/`dragGhost`/`tileWrapperHidden`/`handleDragStart`/`handleDragUpdate`/`handleDragEnd`/`beeDock`/`beeDockEmoji`/`trailRow`/`DOCK_HIT_RADIUS`/`dockCenter` are all removed — none of that machinery exists in the new model (the head tile itself is what's shown moving; there's no separate ghost overlay). Added: `headPosition` state, `headPathRef`/`collectedIdsRef` refs, `checkHeadProximityPickup`/`handleHeadPanStart`/`handleHeadPanUpdate` handlers, and the `headFieldTile`/`dragRemainingTiles`/`trailPositions`/`headPan` render-time derivations described above. `attemptPickup` now returns its `ResolvePickupResult` (previously `void`) so `handleHeadPanStart` can synchronously tell whether a touch just became a head, without waiting for a re-render. `easy`'s entire tap-to-collect branch (`handleTilePress`, the `Pressable`-per-tile render path) is untouched — the `modeConfig.input === 'tap'` branch is byte-for-byte the same logic as before, just re-indented into the new top-level `input === 'tap' ? … : …` split. **Gesture-ordering discipline verified**: `attemptPickup` → `checkHeadProximityPickup` → `handleHeadPanStart` → `handleHeadPanUpdate` are all declared, in that dependency order, before either `Gesture.Pan()` builder call site (the per-tile one inside `dragRemainingTiles.map()`, and the head's own `headPan` construction) — the same eager-closure-capture TDZ crash class the `PlayScreen.tsx` P0 fix addressed cannot recur here, since nothing a builder closes over is referenced before its own `const` declaration executes.

**Bug found and fixed while integrating (flagged per this epic's convention, same as past epics)**: none in `bee-line.ts` — `resolvePickup`/`CollectionState`/`ChainPolicy`/`buildBeeLineField` needed zero changes and are called exactly as Epic 18/19 left them. The one real gap found was in the *screen's own* prior chain-break handling, described above under Judgment Calls (the new head/path/collected-ids state needed its own reset alongside the existing field rebuild) — not a pre-existing bug, since that state didn't exist before this epic.

#### Regression-Verified

`npm test` passes 84/84 (12 new tests in `snake-trail.test.ts`; no regressions in the pre-existing 72 — `bee-line.ts` itself was not modified). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds successfully (2.16 MB web bundle, up marginally from 2.13 MB — expected, from the new `snake-trail.ts` module). As in Epic 19, no browser-automation/gesture-simulation tool is available in this environment to synthesize a live pointer drag, so the new head-steering interaction was **not** exercised end-to-end in a running app — `snake-trail.ts`'s pure path-following math is the part covered by real, thorough unit tests; `BeeLineScreen.tsx`'s gesture wiring, state resets, and render logic were verified by careful static/type review and the clean `tsc`/bundle pass, and that distinction is stated explicitly rather than claiming a live playtest that didn't happen.

#### Flagged Documentation Staleness (Not Fixed Here — Outside This Epic's Role Scope)

Two `docs-private/` documents now describe the superseded bee-dock/tow model and need UX/architecture reconciliation, not an engineering rewrite:

- **`docs-private/mama-bears-spelling-bee-ux.md`, Steps 15 and 17** — describe the bee-towing-a-trail visual (a bee mascot delivering letters to a dock), which this epic replaced with the head-steered model.
- **`docs-private/mama-bears-spelling-bee-architecture.md`, Sections 26.4 and 26.5** — reference the dock/tow model's render-only-trail guarantee in terms of "the dock" and "towing," which should be re-expressed in terms of the head-steered path-following model this epic actually implements (the underlying *guarantee* — a collected tile is structurally removed from the interactive field, never just visually layered under the trail — still holds exactly as before; only the delivery mechanism the prose describes has changed).

#### Open Questions / Tuning Carried Forward

- **`HEAD_PICKUP_RADIUS_PX` (`TILE_SIZE * 0.75`) and `TRAIL_SEGMENT_SPACING_PX` (`TILE_SIZE * 0.6`)** are this epic's own reasonable starting values, not yet playtested at these exact numbers — real-device feel-tuning (same category as Epic 19's original `DOCK_HIT_RADIUS` being "generous per UX Step 15," never literally playtested either) is a natural follow-up once this is in front of a child again.
- **Whether the trailing-segment "vanishes instantly on mistake, head lingers until rebuild" gap (noted above) needs its own polish pass**, or is fully superseded once Epic 20's real mistake-consequence animation lands — left to Epic 20 to decide, not resolved here.

#### Depends On

Epic 18 (unchanged — `resolvePickup`/`CollectionState`/`ChainPolicy`/`buildBeeLineField`/`BEE_LINE_MODE_CONFIG`) and Epic 19 (the screen this epic reworks in place, and the game-selection/route wiring Epic 19 built, both otherwise untouched).

---

### Epic 20 — Bee Line: Running Score and Mistake-Handling Model

#### Objective

Deliver roadmap Epic 15: an additive/subtractive running score per word attempt (able to dip, including below zero, mid-attempt) that is representationally separate from `session-store.ts`'s monotonic `score` and never touches `progress-store.ts` mastery data, plus the two mistake-feedback treatments UX Step 18 designed (a small wobble+dip for wrong-order, a bigger scatter+restart for wrong-letter).

#### User Story

As a child, I want every letter I collect to count toward a score that can go up or down, and a clear, fair, silly consequence when I grab the wrong letter or grab one out of order — so the game feels responsive and stakes-y without ever feeling punishing.

#### Tasks

- Add `BeeLineScoreTuning`, `BeeLineScoreState`, and the pure `applyScore(state, outcome, tuning)` to `bee-line.ts` (architecture 26.6), keyed off `CollectionOutcome`. Unit test in `bee-line.test.ts`: score rises on `correct`, dips (including going negative) on `wrong-order`/`wrong-letter`, and `wrongLetterPenalty` > `wrongOrderPenalty` under the placeholder tuning below.
- Add `DEFAULT_BEE_LINE_SCORE_TUNING` with placeholder values (`wrongLetterPenalty` set larger than `wrongOrderPenalty`, per product's stated lean) — explicitly flagged as tuning, not a locked number (see Open Questions).
- Keep the running score entirely out of the two existing score/mastery contracts: it lives in `BeeLineScreen.tsx`'s own component/logic state (or a small Bee-Line-only slice if a persisted per-session total is later wanted — a **new**, separately-named field, never `session-store.ts`'s `incrementScore`). Word completion still calls `progress-store.ts`'s existing `recordWordCompleted` exactly as Honey Pot Flick does, regardless of what the running score did during the attempt.
- Wire `resolvePickup`'s `wrong-order` outcome (on `BeeLineScreen.tsx`) to: `applyScore`'s dip, a small floating "-N" near the score, a quick tile wobble + warm-orange outline flash, a short "uh-uh!" sound (not a buzzer), and — per `DEFAULT_BEE_LINE_TUNING.wrongOrderPolicy: 'keep-chain'` from Epic 18 — the trail staying fully intact; the mis-tapped tile just bounces back to its field position, uncollected.
- Wire `resolvePickup`'s `wrong-letter` outcome to: the bigger score dip, the whole in-progress trail bursting apart in a comedic "sproing/poof" (tiles tumbling back onto the field in new positions), a startled bee "whoa!" headshake reaction (never a sad/scolding animation), and the target word re-displaying so the child can immediately restart the word — no separate confirmation tap.
- Add a test asserting `easy`'s participation matches architecture 26.5's stated read: since `BEE_LINE_MODE_CONFIG.easy.decoyLetterCount` is 0 (Epic 18), `resolvePickup` can only ever return `correct`/`wrong-order` at `easy` and never `wrong-letter`/`chainBroke: true` — i.e. `easy` only ever sees the gentle wobble+dip, never a scatter.

#### Open Questions / Tuning Carried Forward

- **Exact `perCorrect` / `wrongOrderPenalty` / `wrongLetterPenalty` values** (roadmap Epic 15; architecture 26.11) — placeholder values only; product/UX to set real numbers once the mechanic is playable.
- **Whether the running score persists as a per-session total anywhere, or is purely cosmetic feel** (architecture 26.6) — not decided here. If it's ever persisted, it must land in a new, separately-named field — never `session-store.ts`'s `score`.

#### Depends On

Epic 18 (`resolvePickup`'s outcome classification and `ChainPolicy`) and Epic 19 (a real screen to wire the score/feedback animations into).

#### Revised: Implemented

All tasks above are built and verified. What actually landed:

- **`src/features/play/logic/bee-line.ts`**: `BeeLineScoreTuning` (`perCorrect`/`wrongOrderPenalty`/`wrongLetterPenalty`/`timeoutPenalty?`), `BeeLineScoreState` (`{ running: number }`), and the pure `applyScore(state, outcome, tuning)` — exactly the shape architecture 26.6 specified, appended to `bee-line.ts` alongside `resolvePickup` rather than in a separate file (the module's own header comment, previously stale — it claimed `applyScore` "does not live here" — was corrected in the same change). `applyScore` credits `perCorrect` on `'correct'`, subtracts `wrongOrderPenalty` on `'wrong-order'`, subtracts `wrongLetterPenalty` on `'wrong-letter'`, and never clamps at zero — the running total can and does go negative mid-attempt, exactly as 26.6 calls for.
- **`DEFAULT_BEE_LINE_SCORE_TUNING`** ships as `{ perCorrect: 10, wrongOrderPenalty: 5, wrongLetterPenalty: 15 }` — explicitly commented as a launch **placeholder only, not yet ratified by product**, mirroring how `DEFAULT_BEE_LINE_TUNING` is already flagged. The one locked constraint (`wrongLetterPenalty > wrongOrderPenalty`, since a wrong-letter mistake also scatters the trail) is satisfied and directly unit-tested; the exact magnitudes are free to change with zero other code changes.
- **`bee-line.test.ts`**: 10 new tests (`DEFAULT_BEE_LINE_SCORE_TUNING` weighting + a 9-test `applyScore` `describe` block) covering: crediting on `correct`; dipping on `wrong-order`/`wrong-letter`; `wrong-letter` dipping more than `wrong-order` from the same starting score; dipping below zero; purity (no mutation of the input state); and — per this epic's explicit task — a full simulated `easy`-tier attempt driven through the real `resolvePickup`, confirming the resulting score only ever moves by `perCorrect`/`wrongOrderPenalty` and never touches `wrongLetterPenalty`, since `easy`'s `decoyLetterCount: 0` makes `wrong-letter` structurally unreachable there (matching the identical guarantee `resolvePickup` itself already had a test for in Epic 18).
- **`BeeLineScreen.tsx` — running score UI**: a new `scoreState` (`useState<BeeLineScoreState>`), reset to `{ running: 0 }` in the same per-word `useEffect` that already resets `collectionState`/`headPathRef`/etc., fed by `applyScore` inside `attemptPickup` on every outcome. A plain `Score: N` readout now renders below the target-word card (there was previously no visible score UI at all in this screen) — entirely local component state, never touching `session-store.ts`'s `incrementScore`/`score` and never feeding `progress-store.ts`; `handleWordComplete`'s existing `recordWordCompleted(word)` call is completely unchanged and fires regardless of what the running score did during the attempt.
- **Floating "-N" popup**: a small local `Animated.Text` (no new reusable component — this repo's stated no-premature-abstraction convention, and `Confetti.tsx` was reviewed but didn't fit a single floating number), anchored via `position: 'relative'` on the score row, rising and fading over 700ms. Fires on both `wrong-order` and `wrong-letter` dips (the roadmap's task list named the "-N" popup explicitly for `wrong-order` and implied the same "bigger dip" treatment for `wrong-letter`; showing it for both was the natural reading) — not on `correct` pickups, which the task list never asked for.
- **`wrong-order` treatment**: `applyScore`'s dip, the floating popup, a quick tile wobble (rotate oscillation, `Animated.sequence`, ~320ms) plus a warm-orange (`#FF8C00`) outline flash held for ~380ms on the specific mis-tapped tile (tracked by id, applied identically across the tap-mode, drag-mode-passive, and drag-mode-draggable tile render paths so it works regardless of input tier), and the `bee-line-wrong-order` sound cue. `DEFAULT_BEE_LINE_TUNING.wrongOrderPolicy: 'keep-chain'` (Epic 18, untouched) already leaves the trail/collected state fully intact — the tile "bounces back" simply by never having moved.
- **`wrong-letter` treatment**: the bigger `applyScore` dip, the floating popup, a comedic "sproing/poof" scatter burst, a startled bee headshake (rotate oscillation on the 🐝 emoji — never a sad/scolding animation), the `bee-line-wrong-letter` sound cue, and the target word re-displaying via the existing `revealWord` banner (replayed TTS + the same auto-dismissing overlay a fresh word already uses) once the field rebuild lands — reusing an existing, precedented mechanism rather than inventing a new "try again" confirmation UI, and satisfying "no separate confirmation tap" since the banner still auto-dismisses on its own.
- **Fixed an explicitly-flagged Epic 19.5 gap while building the scatter burst**: Epic 19.5's own notes (and architecture 26.11) flagged that on a chain break, the trailing segments vanished *instantly* (they derive synchronously from `collectionState.nextExpectedIndex` resetting to 0) while the head visually froze until the delayed rebuild — a "trail gone, head lingers, then head jumps" look, explicitly deferred to this epic. Fixed via a `ScatterSnapshot`: the in-progress trail's positions/letters are captured into local state the instant a `wrong-letter` outcome is detected, *before* the pre-existing `setCollectionState(result.next)` call empties the live trail, and rendered as its own overlay (with the scatter transform) for the `CHAIN_BREAK_HOLD_MS` window; the live head element is hidden for that same window so the two don't double up.
- **`src/shared/lib/sound-effects/sound-effects-service.ts`** (new, `index.ts` barrel matching `character-audio`'s): `soundEffectsService.playCue(cue: SoundEffectCue)` with `SoundEffectCue = 'bee-line-wrong-order' | 'bee-line-wrong-letter'`, built by mirroring `characterAudioService` field-for-field (`createAudioPlayer`, try/catch around playback, `didJustFinish`-triggered cleanup, a shared `activePlayers` set, `stopAll()` called from `BeeLineScreen`'s existing unmount cleanup effect alongside `speechService.stop()`). **Judgment call, flagged explicitly**: the asset registry (`SOUND_EFFECTS`) ships **empty** — there are zero `.mp3`/`.wav`/`.m4a` files anywhere in this repo today, the same state Epic 7/9/11 shipped character voice lines in. `playCue()` fails silently (no-op, returns `false`) when a cue has no registered asset, so the wiring is fully in place and "just works" the moment real clips are dropped in and `require()`'d into the registry — zero further code changes needed. This is a new, narrower sibling to `characterAudioService` (game SFX, not per-character voice lines) rather than forcing "uh-uh!"/"whoa!" into `CharacterAudioVariant`, which has no generic "mistake" slot and is semantically about character identity, not game feedback.
- **Not touched, per this epic's explicit boundaries**: `session-store.ts`'s `score`/`incrementScore` (Bee Line's running score never calls it), `progress-store.ts`'s `recordCorrectFlick`/`recordMissedFlick`/`wordStats` (untouched; only the existing `recordWordCompleted` call fires, unchanged), and `resolvePickup`/`CollectionState`/`ChainPolicy`/`BeeLineTuning` (Epic 18's classifier survives a second epic untouched, extending its Epic 19.5 record).
- **A documentation gap surfaced, not silently resolved**: architecture 26.8 describes Mama Bear as "reused unchanged" for Bee Line, reacting to a wrong-order slip via the existing `useCharacterAnimationState`/`<Character>` path "the same way she responds to an HPF miss today." In the actual repo, `BeeLineScreen.tsx` has never imported or rendered `<Character>` at all — Epic 20's own task list doesn't ask for it either. This epic did not wire Mama Bear in (out of scope per the task list above), but the discrepancy between 26.8's "reused unchanged" framing and the screen's actual zero-Character-integration state is flagged here rather than quietly left implied-done.
- **Regression-verified**: `npm test` passes 94/94 (10 new tests in `bee-line.test.ts`; no regressions in the pre-existing 84). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds successfully (2.16 MB web bundle, unchanged from Epic 19.5 — expected, no new dependencies). As with every prior Bee Line epic, no browser-automation/gesture-simulation tool is available in this environment, so the new score UI, popup, wobble/flash, scatter burst, and bee-headshake animations were verified by careful static/type review and the clean `tsc`/bundle pass, **not** a live playtest — stated plainly rather than claimed. The `wrong-letter` scatter/headshake path in particular remains unreachable in a live game today (every tier still ships `decoyLetterCount: 0` until Epic 21), same as `resolvePickup`'s `chainBroke: true` branch has been since Epic 18 — implemented and reviewed for correctness, not exercised end-to-end.

#### Open Items Carried Forward

- **Exact `perCorrect`/`wrongOrderPenalty`/`wrongLetterPenalty` values** remain placeholders (`10`/`5`/`15`) — product/UX to set real numbers once the mechanic is playable in front of a child, as the roadmap always intended.
- **Whether the running score persists as a per-session total anywhere** is still undecided — nothing here persists it; if that changes, it must land in a new, separately-named field/slice, never `session-store.ts`'s `score`.
- **Sound cue assets are not yet delivered** — `SOUND_EFFECTS` in `sound-effects-service.ts` is empty by design; wiring is complete and silent-safe until real `.mp3` files land.
- **No live-device/gesture playtest** of the `hard`+ scatter/wobble/headshake animations — same stated limitation as Epic 19/19.5, carried forward rather than re-litigated.
- **Mama Bear/villain reactive wiring for Bee Line (architecture 26.8)** remains entirely unbuilt — `BeeLineScreen.tsx` has no `<Character>` integration at all yet, contrary to 26.8's "reused unchanged" framing. Flagged for whichever future epic actually wires it in (not scoped to Epic 20's task list).

---

### Epic 21 — Bee Line: `crazy`/`impossible` Decoys and Position Randomization

#### Objective

Deliver roadmap Epic 14's `crazy`/`impossible` acceptance criteria — decoy letters mixed onto the field, and, at `impossible` only, tile positions re-randomized on every attempt — per UX Step 16's "decoys are a fair trick, not a visual trap" design intent.

#### User Story

As a child aged 8–9, I want the field to include letters that aren't part of my word, so the challenge comes from knowing how to spell it, not just from finding letters — and at the hardest level, I want the letters to land somewhere new every time I try, so I can't just memorize where they were.

#### Tasks

- Set real `decoyLetterCount` values for `crazy` and `impossible` in `BEE_LINE_MODE_CONFIG` (placeholder tuning numbers, flagged not locked — see Open Questions) and `randomizePositionsPerAttempt: true` at `impossible` only, leaving it `false` everywhere else (keeping `crazy` clock-and-pattern-free per UX Step 17's own "don't let anything leak below `impossible`" concern, applied here to layout memorization rather than the timer).
- Wire `BeeLineScreen.tsx` to call `buildBeeLineField` once per word at `easy`/`hard`/`crazy` (so a retry reuses the same field) and once per **attempt** at `impossible` (per architecture 26.4: "position randomization is just *when* you call the builder," one code path either way).
- Render decoy tiles with identical art, size, and color to correct tiles (UX Step 16 — deliberately no color-tell). Confirm the render layer never reads `tile.kind` for styling decisions, only `resolvePickup`'s classification logic does.
- Add a replayable word-pronunciation control (a small speaker icon, re-triggerable throughout the attempt) at `crazy`+ (UX Step 16), reusing the existing `speech-service.ts` playback.
- Confirm (via a screen-level check, not a new algorithm) that decoys never spawn overlapping or hiding a correct tile — this is already enforced by `buildBeeLineField`'s `minTileSpacingPx` from Epic 18.

#### Open Questions / Tuning Carried Forward

- **Exact decoy counts per tier** (roadmap Epic 14; architecture 26.11) — UX needs a rough number to wireframe field density; not locked here. Whether Bee Line reuses Honey Pot Flick's `decoyLetterCount` numbers from `game-modes.ts` or takes its own tuning is explicitly still open per the roadmap.
- **Optional accessibility/assist toggle** highlighting the next correct letter after repeated wrong-letter mistakes on the same word (UX Step 16) — not required for launch; whether it exists at all, and if so default-on/opt-in/parent-controlled, is undecided.
- **Field density, letter-tile size, and reachability on the smallest supported device** (architecture 26.11) — UX to design, needs a real-device check before this tier ships broadly.

#### Depends On

Epic 18 (the decoy-capable field model) and Epic 20 (the wrong-letter scatter consequence that gives decoys a reason to matter — a decoy with no consequence for touching it is incomplete, mirroring how roadmap Epic 14 itself deferred mistake consequences to Epic 15).

#### Revised: Implemented

All tasks above are built and verified. What actually landed:

- **`src/features/play/logic/bee-line.ts` — `BEE_LINE_MODE_CONFIG`**: `crazy.decoyLetterCount` is `3`, `impossible.decoyLetterCount` is `5`, both explicitly commented as launch **placeholders, not yet ratified by product/UX** (mirroring how `DEFAULT_BEE_LINE_TUNING`/`DEFAULT_BEE_LINE_SCORE_TUNING` are already flagged). `easy`/`hard` stay at `0`, per this epic's own scope. Reasoning for the numbers: Honey Pot Flick's own `GAME_MODE_CONFIG.decoyLetterCount` ladder (`game-modes.ts`) is `0/3/6/8`, and this epic's instructions explicitly authorized Bee Line taking its own, smaller numbers rather than copying HPF's — `BeeLineScreen.tsx`'s field (`styles.field`, ~340×340px) is noticeably smaller than HPF's catching field, and `buildBeeLineField`'s `DEFAULT_MIN_TILE_SPACING_PX` (64px) between every tile pair, correct or decoy, eats into that space fast. Empirical probing done while picking these numbers (see the crowding note below) confirmed 3/5 keeps the field usable at the app's typical word lengths while still escalating crazy→impossible the same shape HPF uses. `impossible.randomizePositionsPerAttempt` is now `true`; the other three tiers stay `false` — the one non-placeholder, fully-specified part of this epic's task list.
- **Bug found and fixed — the chain-break rebuild silently violated "a retry reuses the same field" for `crazy`**: `BeeLineScreen.tsx`'s `attemptPickup`, in its `result.chainBroke` branch, unconditionally called `buildBeeLineField(field.word, modeConfig.decoyLetterCount, fieldBounds!)` with the default `Math.random()` after every chain break, regardless of tier. Because every tier shipped `decoyLetterCount: 0` before this epic, a `wrong-letter` outcome (the only outcome that can set `chainBroke: true` under the default `break-chain` policy — see `resolvePickup`) was structurally unreachable, so this branch was dead code — Epic 20's own doc addendum flagged it as "implemented for correctness... not exercised end-to-end." This epic is what makes `crazy`/`impossible` capable of ever producing a real decoy pickup, so the branch is reachable in a live game for the first time, and its actual behavior turned out to be wrong for every tier except `impossible`: calling `buildBeeLineField` again always re-rolls fresh random tile positions, which directly contradicts this epic's own task list ("a retry reuses the same field") for `crazy` (and `hard`, if it ever gets decoys — it doesn't in this epic). **Fix**: the rebuild is now gated on `modeConfig.randomizePositionsPerAttempt`. When `true` (`impossible` only), `buildBeeLineField` is called again, generating a fresh layout for the next attempt — exactly the "once per attempt" behavior architecture 26.4 calls for. When `false` (`easy`/`hard`/`crazy`), the existing `field` object is reused as-is with no rebuild call at all; a tile's on-field position and its "collected" status were already tracked separately (`collectionState.collected`, filtered against in `remainingTiles`), so calling the pre-existing `acknowledgeChainBreak(state)` against the unchanged `field` is sufficient to make every tile reappear at its original position — no new mechanism needed, just removing the incorrect unconditional rebuild call. Before the fix, a child retrying a `crazy`-tier word after a decoy mistake would have seen the whole field silently reshuffle, contradicting the "memorize the layout across retries" design intent UX Step 16 (and this epic's own task list) explicitly wanted preserved below `impossible`.
- **`BeeLineScreen.tsx` — field-build call sites**: the existing per-word effect (`useEffect` keyed on `[currentWord, fieldBounds]`) is untouched and already satisfied "once per word at easy/hard/crazy" for every tier, including `impossible`'s first attempt at a new word — no change was needed there. The chain-break handler above is the second, and only other, call site; together they satisfy "once per word at easy/hard/crazy, once per attempt at impossible" through the single `buildBeeLineField` function, exactly as architecture 26.4 specifies ("position randomization is just *when* you call the builder... one code path either way") — no second algorithm, no `impossible`-only branch inside `buildBeeLineField` itself.
- **Decoy rendering confirmed kind-agnostic, no code changes needed**: reviewed every tile render path in `BeeLineScreen.tsx` (tap-mode, drag-mode passive tiles, drag-mode draggable tiles, the head, the trailing segments) — none of them read `tile.kind` for any styling decision; every path renders through `<HexTile letter={tile.letter} size={TILE_SIZE} />` (trailing segments additionally pass a `backgroundColor`, but that's driven by trail-segment-vs-not, never by `kind`). UX Step 16's "no color-tell" requirement was already satisfied by the render layer's data shape before this epic (per Epic 19's own doc note) and remains true now that decoys are actually reachable in play — confirmed explicitly rather than assumed.
- **Replayable pronunciation control confirmed pre-existing, no second control built**: `handleMegaphonePress` (calls `speechService.speakWord(currentWord)`) and its `Pressable testID="megaphone-button"` inside `targetCard` already existed before this epic and render unconditionally at every tier, not just `crazy`+. This is a superset of the roadmap task's "at `crazy`+" ask, so it already satisfies the requirement as-is; nothing was added or duplicated.
- **A real field-density finding surfaced while writing this epic's spacing test, flagged rather than silently absorbed**: `buildBeeLineField`'s rejection-sampler (Epic 18) is documented as a graceful, non-throwing *best-effort* — it falls back to its last-attempted candidate if it can't clear `minTileSpacingPx` within `MAX_PLACEMENT_ATTEMPTS`, rather than guaranteeing the spacing invariant unconditionally. Empirical probing done while picking this epic's decoy counts found that on the real ~340×340px field at the real 64px default spacing, the sampler reliably (0 misses in 500 trials) seats up to ~9-10 tiles, but the miss rate climbs sharply from there (roughly 28% of trials missed the spacing target at 11 tiles, ~90%+ by 13-14) — independent of decoys specifically, just total tile count. The app's own built-in word lists (`src/data/word-lists/built-in-word-lists.ts`) include words up to 13 letters (e.g. `questionnaire`, `perseverance` at the age-10 tier) which, combined with even a modest decoy count, can push total tile count into that unreliable range. This is **not a new problem this epic introduces** — it's the already-flagged, still-open "field density/letter-tile size/reachability on the smallest device" item (architecture 26.11; also this epic's own Open Questions above, both explicitly carried as out-of-scope real-device work) — but decoys make it easier to hit in practice, since they add tiles on top of an already-tight budget for long words. Flagged here rather than picked a decoy number that papers over it without saying so. `bee-line.test.ts`'s new spacing test therefore deliberately uses a median-length word (`garden`, 6 letters, representative of the built-in lists' typical length) rather than a worst-case long word, so it verifies the real, common-case guarantee without being a flaky assertion of something the builder never actually promised for every possible word.
- **`bee-line.test.ts`**: 4 new tests added replacing the one stale Epic-18-era test that asserted every tier's `decoyLetterCount`/`randomizePositionsPerAttempt` was `0`/`false` (no longer true) — split into: timer/music still unset everywhere (unaffected by this epic); `easy`/`hard` still `0`; `crazy`/`impossible` both `> 0` with `impossible >= crazy`; and `randomizePositionsPerAttempt` `true` only at `impossible`. One further new test (using a small seeded `mulberry32` PRNG for reproducibility, since a constant-value RNG stub would place every tile at the same point) confirms the minimum-spacing invariant holds at the real `crazy`/`impossible` decoy counts, on the real field size, for a representative median-length word — see the crowding finding above for why a worst-case-length word was deliberately not used.
- **Regression-verified**: `npm test` passes 98/98 (4 new tests in `bee-line.test.ts`; no regressions in the pre-existing 94). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds successfully (2.16 MB web bundle, unchanged from Epic 20 — expected, no new dependencies). As with every prior Bee Line epic, no browser-automation/gesture-simulation tool is available in this environment, so the on-screen decoy rendering, the megaphone control under real decoys, and — most importantly — the fixed per-attempt-vs-per-word field-rebuild logic were verified by static/type review, the unit tests above (including the chain-break fix's underlying `modeConfig.randomizePositionsPerAttempt` branch, exercised indirectly via the `BEE_LINE_MODE_CONFIG` tests and directly via code review of `attemptPickup`, since `attemptPickup` itself is component-internal and not separately unit-testable without a rendering harness this repo doesn't have), and the clean `tsc`/bundle pass — **not** a live playtest. Stated plainly rather than claimed, matching Epic 19.5's and Epic 20's own convention.

#### Open Items Carried Forward

- **Exact decoy-count values (`crazy: 3`, `impossible: 5`) remain placeholders**, unratified by product/UX — picked from the roadmap's own suggested "3-4"/"5-6" range with reasoning documented above, but a real playtest could move them either direction.
- **No live-device/gesture playtest** of decoys, the pronunciation control under decoys, or the fixed chain-break rebuild logic — same stated limitation as every prior Bee Line epic, carried forward rather than re-litigated.
- **Field density/reachability on the smallest supported device remains unresolved** (architecture 26.11) — this epic surfaced concrete numbers for how it manifests (see the crowding finding above) but did not change `buildBeeLineField`, tile size, or field dimensions to address it; that remains explicitly out of scope per this epic's own Open Questions.
- **Optional accessibility/assist toggle** highlighting the next correct letter after repeated wrong-letter mistakes — still undecided, not built.

---

### Epic 22 — `GameMusicService`: Looping, Rate-Ramped Background Music Infrastructure

#### Objective

Add the standalone audio infrastructure architecture 26.7 calls for: a persistent, looping background-music player whose playback rate ramps over time — a genuinely different lifecycle from the two existing one-shot audio services (`speech-service.ts`'s single TTS queue, `character-audio-service.ts`'s fire-and-dispose SFX players), neither of which models a long-lived, rate-animated loop.

#### User Story

As an engineer, I want a small, dedicated music service with the same fail-silent, single-shared-instance discipline the existing audio services already follow, so the `impossible`-tier accelerating music (Epic 23) has somewhere correct to live instead of being bolted onto a service built for something else.

#### Tasks

- Add `src/shared/lib/music/game-music-service.ts` (+ `index.ts` barrel, mirroring the shape of `src/shared/lib/character-audio/` and `src/shared/lib/speech/`): a single shared instance owning one looping `expo-audio` `AudioPlayer` (`player.loop = true`) and an animated playback-rate ramp.
- Define `AcceleratingMusicCue` (`trackId`, `loop: true`, `startRate`, `endRate`, `rampMs`) per architecture 26.7.
- Expose a small API — `playLoop(cue: AcceleratingMusicCue)`, `stop()`, `stopAll()` — following the existing services' fail-silent discipline (never throws on a missing/failed-to-load track) and explicit `stopAll()`-on-unmount convention.
- Split the rate-ramp math out as a pure, testable helper (e.g. `resolvePlaybackRateAtElapsedMs(cue, elapsedMs)`) the same way `sprite-animation.ts` keeps frame-index math independent of the Reanimated player — add `game-music-service.test.ts` covering the ramp's start/mid/end values and clamping past `rampMs`.
- Ship with **zero tracks registered** — same "plumbing before art" precedent as `character-images.ts`/`character-animations.ts` on day one; `playLoop` with an unregistered `trackId` fails silently rather than throwing.

#### Open Questions / Tuning Carried Forward

- **Music acceleration curve, and whether "accelerating" is a `playbackRate` ramp on one stem vs. a crossfade between pre-rendered tempo stems** (architecture 26.7/26.11) — an asset-pipeline call for UX/audio, expressible either way behind the `AcceleratingMusicCue` shape; not decided here.

#### Depends On

Nothing — standalone infrastructure, buildable in parallel with any Bee Line epic, the same way Epic 9's asset-pipeline documentation ran in parallel with Epic 8.

#### Revised: Implemented

All tasks above are built and verified. What actually landed:

- **`src/shared/lib/music/game-music-service.ts`** (new): a `GameMusicService` singleton, `gameMusicService`, mirroring `characterAudioService`/`soundEffectsService`/`speechService`'s single-shared-instance shape. `playLoop(cue: AcceleratingMusicCue): boolean` looks up `cue.trackId` in a track registry; if unregistered it returns `false` and no-ops (never throws). If registered, it first calls `stop()` (only one background loop ever plays at once — a deliberate difference from `characterAudioService`/`soundEffectsService`'s one-player-per-call SFX design, where overlapping playback is intentional), then creates an `expo-audio` `AudioPlayer` with `loop = true`, starts playback, and starts a `setInterval` that recomputes elapsed time since the loop started and calls `player.setPlaybackRate(resolvePlaybackRateAtElapsedMs(cue, elapsedMs))` on every tick. `stop()` clears that timer and pauses/removes the player; `stopAll()` is kept as a distinct method name — per this epic's own instructions — purely for call-site consistency with the other two services' unmount convention (`BeeLineScreen.tsx`'s existing unmount effect already calls `characterAudioService.stopAll()`/`speechService.stop()` side by side, and a future epic wiring music in will want the same shape to reach for), but its body is just `this.stop()`: this service only ever has one active loop, so there's no distinct "stop everything vs. stop the current thing" behavior to justify separate logic, only separate names for call-site symmetry. `createAudioPlayer`/`player.play()`/`player.setPlaybackRate()`/`player.pause()`/`player.remove()` are all wrapped in `try`/`catch`, matching `character-audio-service.ts`'s exact fail-silent discipline.
- **`AcceleratingMusicCue` reused, not redefined**: `game-music-service.ts` imports the type directly from `src/features/play/logic/bee-line.ts` (`import type { AcceleratingMusicCue } from '@/features/play/logic/bee-line';`) rather than declaring a second copy, the same cross-module reuse pattern `snake-trail.ts` already uses for `Point` (imported from `honey-pot-flick.ts`). One source of truth for the shape both the gameplay-tuning side (`bee-line.ts`'s `BEE_LINE_MODE_CONFIG.impossible.music`, Epic 23's job to populate) and the playback side (`game-music-service.ts`) agree on.
- **Rate-ramp math split into its own pure module**: `src/shared/lib/music/playback-rate-ramp.ts` exports `resolvePlaybackRateAtElapsedMs(cue, elapsedMs)` with zero `expo-audio`/timer imports, mirroring `sprite-animation.ts`'s pure-module-with-sibling-test pattern more literally than folding the math into `game-music-service.ts` itself and testing it from there — `sprite-animation.ts` is a standalone pure sibling of the Reanimated-dependent `useSpriteAnimation.ts`, not code embedded inside the RN-consuming file, so `playback-rate-ramp.ts` follows that same file boundary rather than the alternative (also-permitted) option of a single `game-music-service.test.ts` testing exported logic out of the service file. Linear interpolation from `startRate` to `endRate` over `rampMs`, clamped: `elapsedMs <= 0` → `startRate`; `elapsedMs >= rampMs` → `endRate` (pinned, never overshoots or wraps past the ramp's end); `rampMs <= 0` → an instant jump to `endRate` with no divide-by-zero. `playback-rate-ramp.test.ts` (6 new tests) covers all of these: start, a midpoint interpolation, exactly-at-`rampMs`, past-`rampMs`, a negative `elapsedMs`, and `rampMs <= 0`.
- **Rate-ramp timer interval: a plain 100ms `setInterval`**, not a Reanimated/`requestAnimationFrame`-style per-frame driver. Background music's perceptible "smoothness" bar is much coarser than a visual animation's — a rate step every 100ms is inaudible as a discrete jump — and this service has no rendering to synchronize with, so a plain timer avoids pulling any animation-driver machinery into an audio-only service. Documented inline as `RATE_TICK_INTERVAL_MS`.
- **Track registry: inlined directly in `game-music-service.ts`** as `const MUSIC_TRACKS: Partial<Record<string, number>> = {}`, rather than split into a sibling lookup file the way `character-audio.ts` is split from `character-audio-service.ts`. Reasoning: `character-audio.ts`'s split exists because it's a two-level lookup (per-character, then per-variant) worth naming and documenting on its own; this service's registry is a flat `trackId -> asset` map with no such grouping, the same shape `sound-effects-service.ts`'s inline `SOUND_EFFECTS` already uses in this exact codebase for the same reason — followed that closer precedent rather than the character one. Ships with zero entries registered, confirmed: `playLoop('any-unregistered-id', ...)` finds `undefined` in the empty map, returns `false`, and never calls `createAudioPlayer` — no throw, no bundler `require()` of a nonexistent asset file.
- **`index.ts` barrel**: `export { gameMusicService } from './game-music-service'; export { resolvePlaybackRateAtElapsedMs } from './playback-rate-ramp'; export type { AcceleratingMusicCue } from '@/features/play/logic/bee-line';` — re-exports the cue type from its actual source (`bee-line.ts`) rather than re-declaring it, keeping the "don't redefine it" decision visible at the barrel too.
- **`BeeLineScreen.tsx` untouched, by design**: this epic is standalone infrastructure per its own "Depends On: Nothing" — no screen wiring, no `BEE_LINE_MODE_CONFIG` changes. Epic 23 is what will call `gameMusicService.playLoop(...)` from the `impossible`-tier timer flow.
- **Regression-verified**: `npm test` passes 104/104 (6 new tests in `playback-rate-ramp.test.ts`; no regressions in the pre-existing 98). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds successfully at 2.16 MB — byte-identical to Epic 21's bundle, confirming the "zero tracks registered, nothing wired into any screen" scope actually holds: since no screen imports `game-music-service.ts` yet, Metro doesn't even pull the new module into the web bundle graph. As with every prior audio-touching epic in this codebase, no live-device audio playtest is possible in this environment — stated plainly rather than claimed; verification here is `tsc`/test/bundle only.

#### Open Items Carried Forward

- **The music acceleration curve, and whether "accelerating" is a `playbackRate` ramp on one stem vs. a crossfade between pre-rendered tempo stems**, remains an open asset-pipeline call for UX/audio (architecture 26.7/26.11) — not decided by this epic, and both are expressible behind the unchanged `AcceleratingMusicCue` shape without further code changes to this service.
- **No real music track assets exist yet** — `MUSIC_TRACKS` ships empty, matching `character-audio.ts`/`sound-effects-service.ts`'s exact "plumbing before art" precedent. `playLoop` is fully wired and ready the moment a real `.mp3` is dropped in and registered.
- **No live-device audio playtest** of the loop, the rate ramp, or `stop()`/`stopAll()`'s actual audible behavior — same stated limitation every prior audio-touching epic in this codebase has disclosed (Epic 7/9/11's character voice lines, Epic 20's SFX cues), carried forward rather than re-litigated; this environment has no audio-capable device or emulator to verify against.

---

### Epic 23 — Bee Line: `impossible`-Tier Timer and the Firework Trail-Explosion

#### Objective

Deliver roadmap Epic 16 and UX Step 17: a word-length-scaled hard time limit at `impossible` only, fast-tempo accelerating music, a fuse/sparkler burn-down visualization (never a numeral-primary countdown), and a firework-style timeout explosion that reads as fun and visceral rather than punishing.

#### User Story

As a confident 9-year-old, I want a real race-against-the-clock version of Bee Line where the music speeds up and my letter trail dramatically explodes like a firework if I run out of time — so the hardest mode feels thrilling and replayable, never stressful.

#### Tasks

- Add `BeeLineTimerConfig` and the pure `computeTimeBudgetMs(wordLength, cfg)` to `bee-line.ts` (architecture 26.7); unit test the floor/ceiling clamping and the proportional-to-word-length shape in `bee-line.test.ts`.
- Populate `BEE_LINE_MODE_CONFIG.impossible.timer` and `.music` (placeholder tuning values only — see Open Questions); leave both `undefined` at every other tier, keeping `crazy` clock-free per UX Step 17's explicit instruction not to let any lighter timer leak below `impossible`.
- Render the fuse/sparkler burn-down at the front of the trail on `BeeLineScreen.tsx` (UX Step 17), with an optional small secondary numeral readout — the fuse is the primary read, not the numeral.
- Wire `GameMusicService.playLoop()` (Epic 22) with the computed time budget driving `rampMs`, so the music's acceleration peaks right at the deadline.
- On timeout: fire the same trail-scatter transition `resolvePickup`'s `wrong-letter`/`break-chain` path already produces (Epic 20), staged as the bigger, firework-scale burst UX Step 17 calls for — a bright gold/hot-pink particle burst with a "pop-pop-fizzz" sound, deliberately visually distinct from the win-celebration's confetti-shower-from-above (a single big upward "whoosh" from the fuse's origin point vs. confetti falling from above) so a child can tell success from timeout within a second.
- On timeout, restart the same word from the beginning and stop the music loop; on success before timeout, resolve into the existing word-complete celebration flow (the fuse simply resolves into that same celebration, per UX Step 17 — no separate success language to invent).

#### Open Questions / Tuning Carried Forward

- **Exact `secondsPerLetter` / `floorMs` / `ceilingMs`** (roadmap Epic 16; architecture 26.11) — tuning work once the mode is playable, not hard-coded here.
- **Whether a villain reacts to the timeout explosion** — deferred to Epic 24; product's lean (if a villain reacts at all) is a gleeful, harmless laugh, never framed as villain-caused.

#### Depends On

Epic 21 (`impossible`'s decoy + randomized-position base must exist first), Epic 20 (the `break-chain` scatter path the explosion reuses, and the restart-from-scratch model), and Epic 22 (`GameMusicService`).

#### Revised: Implemented

All tasks above are built and verified. What actually landed:

- **`src/features/play/logic/bee-line.ts` — `computeTimeBudgetMs`**: `computeTimeBudgetMs(wordLength, cfg)` implements the exact shape the brief confirmed: `clamp(wordLength * cfg.secondsPerLetter * 1000, cfg.floorMs, cfg.ceilingMs)`, written as `Math.min(Math.max(Math.max(wordLength, 0) * cfg.secondsPerLetter * 1000, cfg.floorMs), cfg.ceilingMs)`. The inner `Math.max(wordLength, 0)` is the only departure from the bare formula — defensive against a zero/negative `wordLength` (never produced by a real word from a word list, but the roadmap's own task explicitly asked for the clamp to be unit-tested against it), and it composes cleanly with the floor/ceiling clamp already there rather than needing a separate branch. Pure, no RN/timer imports, sits directly beside the two type definitions it operates on, exactly where architecture 26.7's own code sketch places it.
- **`BEE_LINE_MODE_CONFIG.impossible.timer`**: `{ secondsPerLetter: 1.5, floorMs: 4000, ceilingMs: 15000 }`, flagged explicitly as an unratified launch placeholder, same convention as `DEFAULT_BEE_LINE_TUNING`/`DEFAULT_BEE_LINE_SCORE_TUNING`/Epic 21's decoy counts. Reasoning documented inline: `1.5s`/letter puts the built-in lists' median word length (6 letters, per Epic 21's own crowding-note finding) at 7.5-9s — a real race for the "confident 9-year-old" this tier's user story targets, without being unwinnable; `floorMs: 4000` keeps a very short word from being an instant-fail; `ceilingMs: 15000` caps the longest built-in words (up to 13 letters, which the bare formula would otherwise put at ~19.5s) at a number that keeps the "race against the clock" feel intact rather than drifting into an untimed-feeling long budget. `easy`/`hard`/`crazy` all keep `timer: undefined` — nothing changed there, `crazy` stays clock-free per UX Step 17's explicit instruction, now directly asserted in `bee-line.test.ts`.
- **`BEE_LINE_MODE_CONFIG.impossible.music`**: `{ trackId: 'bee-line-impossible-chase', loop: true, startRate: 1.0, endRate: 1.4, rampMs: 15000 }`. `startRate`/`endRate` mirror architecture 26.7's own "e.g. 1.0 -> ~1.4" example directly. The static `rampMs` here (set to `ceilingMs`, the longest a real ramp could ever run) is a required-by-type filler only — documented inline in the config and restated here per the brief's explicit ask — because every `gameMusicService.playLoop(...)` call site in `BeeLineScreen.tsx` spreads this cue and overrides `rampMs` with that attempt's real `computeTimeBudgetMs(...)` result, so the actual acceleration curve always peaks exactly at that word's real deadline, never at this placeholder value.
- **`bee-line.test.ts`**: 7 new tests. A `computeTimeBudgetMs` `describe` block covers: a short word (`wordLength: 2`) clamping to `floorMs`; a long word (`13`, the built-in lists' longest) clamping to `ceilingMs`; a mid-length word (`6`) landing exactly at the formula's unclamped output (`9000`), verifying the concrete number rather than just "in range"; a longer word producing a strictly larger budget than a shorter one; zero and negative `wordLength` both clamping to `floorMs` with no `NaN`; and purity (repeated calls, same output). The existing `BEE_LINE_MODE_CONFIG` `timer`/`music` test was split into two: one confirming every tier except `impossible` still has both `undefined`, and a new one confirming `impossible` has both defined while `crazy` stays `undefined` on both — restating UX Step 17's "don't let anything leak below impossible" guarantee directly, the same way Epic 21 restated it for decoys/position-randomization.
- **Fuse/sparkler UI (`BeeLineScreen.tsx`)**: a small horizontal bar (`FUSE_BAR_WIDTH_PX`/`FUSE_BAR_HEIGHT_PX` = 84x10px) rendered above the steered head's current position, gated on `modeConfig.timer` being defined (so it only ever exists at `impossible`) and on no scatter/firework burst being in progress. The burn-down is a native-driver-compatible transform, not an animated `width`: the fill's left edge is pinned via a `scaleX`+compensating `translateX` pair driven by a single `fuseAnim` (`Animated.Value`, `1 -> 0` linearly over the attempt's computed budget), so the bar visibly shrinks from a fixed left edge rather than shrinking toward its center. A small "✨" spark rides the tip of the shrinking fill via its own `translateX` interpolation, giving it the "sparkler" read the roadmap named, not just a plain progress bar. A small numeral (`{secondsRemaining}s`, ~11px, `fuseSecondsText`) renders below the bar — confirmed secondary both visually (smaller, plain text, no border/background) and in code (the fuse bar is the unconditional element; the numeral is a further-nested conditional inside it) — satisfying "the fuse is the primary read, not the numeral" exactly as the brief locked in.
- **"Start a fresh timed attempt" consolidation — built, as suggested**: `startTimedAttempt(word)` is the single function all three trigger sites call. It clears any stale timer/interval/fuse-animation via a small `clearImpossibleTimer()` helper, then (only if `modeConfig.timer` is defined) computes the budget, resets and restarts the fuse animation, arms the `setTimeout` that calls `handleTimeout`, starts the seconds-tick `setInterval`, and — only if `modeConfig.music` is defined — calls `gameMusicService.playLoop({ ...modeConfig.music, rampMs: budgetMs })`. The three call sites: (1) the existing per-word field-build `useEffect` (`[currentWord, fieldBounds]`), right after `buildBeeLineField`; (2) `attemptPickup`'s `chainBroke` branch's existing rebuild `setTimeout`, right after its existing `revealWord(nextField.word)` call; (3) `handleTimeout`'s own rebuild `setTimeout`, in the same position. This exactly mirrors how `buildBeeLineField` already has two call sites sharing one function (Epic 21) — this is a third call site for a second per-attempt concern (timer+music) getting the same treatment, per the brief's own suggestion.
- **Cancellation**: `handleWordComplete` now calls `clearImpossibleTimer()` and `gameMusicService.stop()` as its first two lines (both harmless no-ops below `impossible`, since nothing was ever armed there), so a completed word can never let a stale timeout fire afterward — satisfying the task's explicit cancellation requirement. The screen's existing unmount cleanup `useEffect` (which already calls `speechService.stop()`/`soundEffectsService.stopAll()`) now also calls `clearImpossibleTimer()` and `gameMusicService.stopAll()`.
- **Music wiring**: confirmed exactly as specified — `playLoop`'s `rampMs` argument is always the per-attempt `computeTimeBudgetMs(...)` result, never `modeConfig.music`'s static placeholder, at all three `startTimedAttempt` call sites. `gameMusicService.stop()` is called at the two documented moments (immediately when a timeout fires, and in `handleWordComplete` for both a win and — implicitly, since `stop()` is a safe no-op — every tier). Since `MUSIC_TRACKS` in `game-music-service.ts` ships empty (Epic 22), every `playLoop` call here silently no-ops today, exactly as expected — "plumbing before art," the same precedent every prior audio-touching epic in this codebase has followed.
- **Timeout handling — `handleTimeout(word)`**: guarded identically to every other mutation path in this screen (`resolvingRef.current` / `collectionState.status !== 'in-progress'`), so a timeout that happens to land during another in-flight resolution (e.g. the ~450ms `CHAIN_BREAK_HOLD_MS` window right after a decoy mistake) safely no-ops rather than double-firing — the pending `setTimeout` that scheduled it is simply "spent," and the chain-break retry's own `startTimedAttempt` call arms a completely fresh timer for the next attempt regardless. On a real fire: captures a `ScatterSnapshot`-shaped `fireworkSnapshot` from the live trail (same capture-before-reset technique the wrong-letter path already uses — reused directly rather than duplicated, per the brief's explicit steer), calls `gameMusicService.stop()`, plays the new `bee-line-timeout` sound cue, and triggers a new, distinct burst animation (below). After `TIMEOUT_HOLD_MS` (`FIREWORK_BURST_DURATION_MS` + a 150ms buffer — deliberately longer than the wrong-letter scatter's `CHAIN_BREAK_HOLD_MS`, since the roadmap calls for this to read as "the bigger, firework-scale burst" on the shared comedic ladder), the word restarts fully from scratch: `buildBeeLineField` (unconditional here, since this path is impossible-only by construction and impossible always randomizes anyway), a full `createCollectionState(word)` reset (not the chain-break path's partial `acknowledgeChainBreak`, per the task's explicit "restart the same word from the beginning"), the usual ref/state clears, `revealWord(word)` (the same "try again" cue the chain-break retry already uses — judgment call: replay it for consistency between the two retry paths, rather than inventing a second confirmation treatment, since the brief left this an explicit "your call"), and a fresh `startTimedAttempt(word)` to arm the next attempt's timer/fuse/music.
- **The firework burst — new, distinct from `triggerScatterBurst`**: a new `triggerFireworkBurst()` drives a single new `fireworkAnim` (`0 -> 1` over `FIREWORK_BURST_DURATION_MS`, 650ms — longer than the scatter's 450ms). Two visually separate things happen under it: (1) the caught-mid-attempt trail/head tiles simply fade+shrink in place (opacity + scale only, no fling/rotate/translate) — deliberately the opposite treatment from the scatter's per-tile outward fling-and-spin, so the two consequences don't share a silhouette; (2) a fixed `FIREWORK_PARTICLES` table (10 small colored dots, computed once at module scope from a simple trig fan, not a reusable particle-system abstraction — this codebase's stated no-premature-abstraction convention, matching how the existing scatter is itself just a handful of `Animated.View`s) launches from the pre-timeout head position in a fan spanning roughly +/-75deg around straight up, alternating `theme.colors.gold`/`theme.colors.accent` (`#FF1493`, the closest "hot pink" token, reused rather than inventing a third one-off hex), fading and scaling as they travel. The net read is a single upward "whoosh" of bright particles from a fixed point, which is the opposite silhouette from `Confetti.tsx`'s falling-from-above shower and from the scatter's outward/downward fling — satisfying the roadmap's explicit "so a child can tell success from timeout within a second" requirement by construction, not just by color.
- **New `'bee-line-timeout'` sound cue**: added to `SoundEffectCue`'s union in `src/shared/lib/sound-effects/sound-effects-service.ts` (now `'bee-line-wrong-order' | 'bee-line-wrong-letter' | 'bee-line-timeout'`), a small additive edit exactly as scoped — no other change to that file's structure, registry, or fail-silent `playCue`/`stopAll` logic. `SOUND_EFFECTS` stays empty (no `.mp3` assets exist anywhere in this repo), so `playCue('bee-line-timeout')` silently no-ops today, matching the other two cues' exact state since Epic 20.
- **Score on timeout — judgment call, option (a) chosen**: **no score change on timeout.** `timeoutPenalty` (already present on `BeeLineScoreTuning` since Epic 20, explicitly commented `// impossible-tier timeout, if it dips score`) is left completely unwired — `handleTimeout` never calls `applyScore` and never touches `scoreState` directly. Reasoning: the field is optional (`?`) and was only ever "if it dips score," never a committed decision; the firework explosion itself, plus the full word restart, is already a real, visible, felt consequence — UX Step 18's comedic ladder treats it as the biggest *staging* beat, not necessarily the biggest *scoring* penalty, and the roadmap's own task list for this epic never explicitly asks for a score dip (unlike Epic 20's wrong-order/wrong-letter tasks, which named the score dip outright). Adding an unrequested scoring rule here would also be new, untested product behavior invented on this epic's own authority rather than the architecture's, which architecture 26.7 itself flags as still-open tuning, not a decided number. Option (b) (a direct `scoreState` dip bypassing `applyScore`) was considered and rejected for now, precisely because it would require inventing a magnitude with zero product guidance beyond "if it dips score" — better to ship the simpler, honest state (dedicated Open Item below) than guess a number and imply it's decided.
- **Villain reaction — confirmed out of scope, not touched**: `BeeLineScreen.tsx` still has zero `<Character>`/villain rendering, unchanged from every prior addendum's note (Epic 20/21/22). Nothing in this epic's diff references `useCharacterAnimationState`, `villain-behavior.ts`, or any character import — explicitly deferred to Epic 24 per this epic's own Open Questions and `Depends On`.
- **Not touched, per this epic's explicit boundaries**: `resolvePickup`, `CollectionState`, `ChainPolicy`, `BeeLineTuning`, `CollectionOutcome`, `applyScore`'s signature, and every existing field on `BeeLineScoreTuning` — Epic 18/20's classifier and scoring surface now survive a fourth epic untouched. `CollectionOutcome` was deliberately NOT extended with a `'timeout'` variant (per this epic's own explicit instruction): timer expiry is handled entirely as a screen-level flow (`handleTimeout`), never routed through `resolvePickup`, since a timeout isn't a *pickup* classification at all.
- **Regression-verified**: `npm test` passes 111/111 (7 new tests in `bee-line.test.ts`; no regressions in the pre-existing 104). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds successfully (2.17 MB web bundle, up from Epic 21/22's 2.16 MB — expected and confirms the wiring is real: `BeeLineScreen.tsx` now imports `gameMusicService`/`computeTimeBudgetMs` for the first time, so Metro pulls `src/shared/lib/music/` into the bundle graph, exactly mirroring Epic 22's own note that it wouldn't be pulled in until a screen actually imported it). As with every prior Bee Line epic, no browser-automation/gesture-simulation tool is available in this environment, so the fuse rendering, the firework burst's visual distinctness, the full timer -> timeout -> restart cycle, and the music/sound wiring were verified by static/type review, the `computeTimeBudgetMs` unit tests, and the clean `tsc`/bundle pass — **not** a live playtest. Stated plainly rather than claimed, matching every prior epic's own convention.

#### Open Items Carried Forward

- **Exact `secondsPerLetter`/`floorMs`/`ceilingMs` (`1.5`/`4000`/`15000`) and the music cue's `startRate`/`endRate`/`trackId` remain placeholders**, unratified by product/UX — reasoning documented above, but a real playtest with a child in the target age band could move any of them.
- **No live-device/gesture/audio playtest** of the fuse burn-down, the firework burst, the music ramp, or the full timer->timeout->restart cycle — same stated limitation as every prior Bee Line/audio epic, carried forward rather than re-litigated.
- **Villain reaction to the timeout explosion remains entirely deferred to Epic 24**, per this epic's own Open Questions — `BeeLineScreen.tsx` still has zero `<Character>` integration.
- **`timeoutPenalty` on `BeeLineScoreTuning` remains unused** — still wired for a future epic to pick up if/when product decides the timeout should also dip score; this epic deliberately did not give it a value or a call site (see the score-on-timeout judgment call above).
- **The fuse's fixed vertical offset (`-34px` above the head) can clip against the field's `overflow: 'hidden'` top edge** when the head is near the field's top boundary — the same pre-existing risk `beeRider`'s own `top: -18` offset already carries (unaddressed since Epic 19), not a new problem this epic introduces, but worth a real-device check alongside architecture 26.11's already-open "field density/reachability" item.
- **No real audio assets exist for the new `bee-line-timeout` cue or the `bee-line-impossible-chase` track** — both are fully wired and fail-silent, ready the moment real clips/tracks are dropped in and registered, matching every other "plumbing before art" cue/track in this codebase.

---

### Epic 24 — Bee Line: Character Staging — Mama Bear Reactions and Heckling Villains

#### Objective

Implement UX Step 19's launch staging (architecture 26.8): Mama Bear fully present and reactive, exactly as in Honey Pot Flick; a villain appears at `crazy`/`impossible` only, as a non-mechanical heckling spectator — **no** honey-steal mechanic, no `StealAttemptHost`, no `honeyStash` touch anywhere in Bee Line.

#### User Story

As a child playing Bee Line, I want Mama Bear to feel like the same character I know from Honey Pot Flick, cheering me on and reacting gently to my slips — and if a villain shows up on the harder levels, I want it to just be a funny rival heckling from the sidelines, not another thing trying to beat me.

#### Tasks

- Render `<Character>` instances for Mama Bear and (at `crazy`/`impossible` only) a villain on `BeeLineScreen.tsx`, reusing `useCharacterAnimationState` and `pickNextVillain`/`villain-pool.ts` exactly as `PlayScreen.tsx` already does — no new character-selection logic.
- Wire Mama Bear: `trigger('Celebrating')` on word completion; a warm, non-scolding reaction on a `wrong-order` mistake, mirroring how she already responds gently to a Honey Pot Flick miss.
- Add Bee Line's own capability-light `tier -> capabilities` map (architecture 26.8) as a new sibling module, e.g. `src/features/play/logic/bee-line-villain-capabilities.ts`, matching `villain-capabilities.ts`'s existing per-game-data pattern — **`Passive`/`Taunting`: villain absent/idle, no heckle; `Interfering`/`Relentless`: `['Taunt']` only.** No tier lists `StealResource`.
- Stage the villain's heckle using the existing `Challenging` state (architecture 26.8 option (a): reuse, zero enum change) — deliberately **do not** use the `BeingNaughty` steal-telegraph visual or the larder-directed lunge positioning from Honey Pot Flick's steal mechanic, so an observant child doesn't see a "wind-up" that never pays off. Do not instantiate `StealAttemptHost` or touch `session-store.ts`'s `honeyStash` anywhere in this epic's code.
- On the `impossible` timeout (Epic 23), an optional villain reaction is a gleeful, harmless laugh only — never staged as though the villain caused the explosion.
- Gate any villain reaction animation through the existing `useReduceMotion()` hook, consistent with Epic 12's reduce-motion discipline.

#### Open Questions / Tuning Carried Forward

- **Whether `Challenging` reads clearly as "heckling commentary" on real art, or a dedicated `Heckling` `CharacterAnimationState` value is warranted** (architecture 26.8/26.11, option (a) vs. (b)) — this epic implements option (a) for launch (zero contract change); UX to confirm the read once real art exists, with option (b) as a cheap additive upgrade if needed.
- **Whether villains ever get an active mechanic in Bee Line** — explicitly deferred by UX Step 19, not ruled out. Revisit only after the base mistake/timer tone (Epics 20/23) has been playtested with real kids.

#### Depends On

Epic 19 (a screen to render characters on), Epic 21 (`crazy`/`impossible` decoys, since villains only appear at those tiers), and Epic 23 (the timeout event a villain may optionally react to).

#### Revised: Implemented

All tasks above are built and verified. What actually landed:

- **The Objective/architecture's "mirrors how she already responds gently to a Honey Pot Flick miss today" claim is factually wrong — flagged, not silently worked around.** A grep of every `mamaBear.trigger(...)` call site in `PlayScreen.tsx` found exactly three: a tap gesture (`'Poked'`), word completion (`'Celebrating'`), and each correct-letter catch inside `resolveFlick` (`'Talking'`) — plus a separate, non-trigger animation-budget dev-check effect the brief also correctly anticipated wouldn't count. (One correction to the brief's own supporting research, confirmed by reading the actual call site: it's a *correct*-catch cheer inside `resolveFlick`, not the word-reveal banner — `revealWord` itself never calls `mamaBear.trigger` at all.) `rejectPot` — HPF's shared miss handler for both the off-target flick and the wrong-letter branches — calls only `villain.trigger('Challenging')` and opens a steal attempt; it never touches `mamaBear`. So there is nothing to literally "mirror" here; HPF's Mama Bear simply doesn't react to a miss today. Resolution: Bee Line's `wrong-order` reaction is implemented as new, reasonable behavior rather than a port of nonexistent code — `mamaBear.trigger('Talking')`, chosen because it's already this codebase's "warm, low-stakes cheer" beat (HPF's own per-correct-letter reaction) and reads warmer than `'Poked'`'s "playful bump." This matches the exact precedent this codebase has set for a doc/code mismatch (Epic 20's flagged "Mama Bear reused unchanged" discrepancy, Epic 19's "Professor Owl" naming fix, Epic 21's field-density finding) — say so plainly, don't quietly invent a match that isn't there.
- **Villain selection: local component state, not `session-store.ts`.** `BeeLineScreen.tsx` picks `villainId` once per mount via a `useState` lazy initializer calling `pickNextVillain(getEligibleVillains(VILLAIN_POOL_CONFIG, gameMode), null)` directly — the same pure primitives `session-store.ts`'s `pickSessionVillain` calls internally, but never touching that store. Reasoning: this screen has never imported `session-store.ts` at any point across Epics 18-23, and every prior Bee Line epic has kept this game's own state (running score, collection state, timer/fuse state) entirely local rather than reusing HPF's session store, even where the underlying primitive is shared (architecture 26.9's own "running score in local/Bee-Line state vs. reusing `session-store.score`" precedent argues the identical trade-off). The one real consequence of this choice: Bee Line's villain pick has no memory of the previous pick (`lastVillainId` is always passed as `null`), so unlike HPF it can repeat the same villain from a prior mount, and it does *not* get the cross-game "don't repeat whichever game played last" behavior that reusing the shared store's `lastVillainId` would have produced. Neither doc asked for that cross-game linkage, so this is the conservative, lower-coupling reading of the brief's genuinely ambiguous "reuse `pickNextVillain`/`villain-pool.ts` exactly as `PlayScreen.tsx` already does" instruction — the pure functions are reused exactly; the store is not.
- **New `src/features/play/logic/bee-line-villain-capabilities.ts`**: `BEE_LINE_VILLAIN_CAPABILITIES`, a `Record<VillainBehaviorTier, VillainCapability[]>` mirroring `villain-capabilities.ts`'s exact shape — `Passive`/`Taunting` both `[]`, `Interfering`/`Relentless` both `['Taunt']`. `getBeeLineVillainCapabilities(tier)` mirrors `getVillainCapabilities`'s signature. No tier lists `'StealResource'` — confirmed by a dedicated test (`bee-line-villain-capabilities.test.ts`, 3 new tests) that loops every tier and asserts `!capabilities.includes('StealResource')`, not just an implicit absence. `villain-behavior.ts` and `villain-capabilities.ts` (HPF's own table) are both untouched.
- **Villain visibility derived from capabilities, not a tier-string check**: `villainPresent = villainId != null && getBeeLineVillainCapabilities(getVillainBehaviorTier(gameMode)).length > 0`. This continues the screen's existing documented convention ("this screen needs no tier-specific branching beyond reading modeConfig") — there is no `gameMode === 'crazy' || gameMode === 'impossible'` anywhere in the diff; "villain absent at Passive/Taunting" and "the capabilities array is empty there" are the same fact expressed once.
- **The three reaction wire-ups (plus the timeout laugh), and exactly which `CharacterAnimationState` each uses**:
  1. **Word completion** (`triggerCelebration`, called from `handleWordComplete`): `mamaBear.trigger('Celebrating', CELEBRATION_TOTAL_MS)` unconditionally, paired with `villain.trigger('Defeated', CELEBRATION_TOTAL_MS)` when `villainPresent` — mirroring HPF's own `triggerCelebration` pairing (Celebrating/Defeated, held exactly as long as the confetti overlay) rather than inventing a different duration convention.
  2. **`wrong-order` mistake** (`attemptPickup`'s `wrong-order` branch, alongside the existing tile-wobble/sound): `mamaBear.trigger('Talking')` — see the corrected-doc reasoning above. Deliberately **not** wired on `wrong-letter`, per the roadmap task's explicit scoping (that outcome already gets the bigger bee-headshake/scatter treatment from Epic 20; layering Mama Bear on top wasn't asked for).
  3. **Villain heckle on any mistake** (`attemptPickup`, fired once at the shared point immediately after `triggerScorePopup`, upstream of both the `wrong-order` and `wrong-letter` `if` blocks — mirroring HPF's `rejectPot` "wired once, at the shared handler" precedent exactly): `villain.trigger('Challenging')`, gated on `villainPresent`.
  4. **Optional villain laugh on the `impossible` timeout** (`handleTimeout`, immediately after `triggerFireworkBurst()`/the timeout sound cue): `villain.trigger('Challenging')` again — the same heckle state, reused rather than invented, per architecture 26.8 option (a)'s scoping of `Challenging` to "the villain's heckle" generally. Fired as its own independent call with no positional link or shared `Animated.Value`/timeline with the firework particles, and the villain's row position never moves — satisfying the task's explicit "never staged as though the villain caused the explosion" instruction by construction, not just by timing.
- **No lunge, no tap gestures, no `BeingNaughty`.** The villain's `<Character>` renders at a fixed position inside `styles.characterRow` (a direct copy of HPF's `characterRow` style block); only its `animationState` prop changes. No `Animated.Value`-driven transform, no `GestureDetector`/`Gesture.Tap()` on either character — neither was asked for by this epic's task list, and adding them would have been unrequested scope.
- **Zero `StealAttemptHost`/`honeyStash`/steal-machinery references anywhere in this epic's diff** — confirmed by grep across the full diff: the only two string matches for `honeyStash`/`session-store` are inside explanatory code comments documenting *why* `session-store.ts` is deliberately not imported, not an actual import or call. `stealHoneyPot`, `earnHoneyPot`, `resetHoneyStash`, `incrementScore`, `resetScore`, and `session-store.ts`'s own `currentWord` are never referenced — Bee Line's pre-existing local `currentWord` state is untouched and remains the only `currentWord` this screen reads.
- **Reduce-motion**: no manual `useReduceMotion()` call was added in `BeeLineScreen.tsx`. Confirmed by reading `Character.tsx` in full: it already calls `useReduceMotion()` internally and skips the animated-sprite tier entirely when reduce-motion is on, falling back to the correct static pose image while still switching poses on every `animationState` change (its own documented "still switching poses on state changes" contract). The task's "gate any villain reaction animation through `useReduceMotion()`" instruction is only load-bearing for a *bespoke* `Animated` transform layered on top of a `<Character>` (exactly what HPF's villain lunge does, via its own `villainLungeAnim` + `runStealTravel`, which checks `reduceMotionEnabled` before animating) — and this epic explicitly forbids that exact lunge for Bee Line. Since the villain here is a bare `<Character animationState={...}>` with no bespoke transform, `Character.tsx`'s own internal gating is sufficient and no additional manual check was needed.
- **Not touched, confirmed**: `villain-behavior.ts`, `villain-capabilities.ts` (HPF's table), `character-animation-state.ts` (no new `CharacterAnimationState` enum value), `resolvePickup`, `CollectionState`, `ChainPolicy`, `BeeLineTuning`, `CollectionOutcome`, `applyScore`, `BeeLineScoreTuning`, `computeTimeBudgetMs`, `BeeLineTimerConfig` — a fifth consecutive Bee Line epic leaving this pure-logic surface untouched.
- **Regression-verified**: `npm test` passes 114/114 (3 new tests in `bee-line-villain-capabilities.test.ts`; no regressions in the pre-existing 111). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds successfully (2.17 MB, unchanged from Epic 23's bundle — expected, since `Character`/`useCharacterAnimationState`/`villain-pool`/`villain-behavior` were already pulled into the shared web bundle graph via `PlayScreen.tsx`'s existing imports, so `BeeLineScreen.tsx` importing them for the first time added no new module weight). As with every prior Bee Line epic, no browser-automation/gesture-simulation tool is available in this environment — the character rendering, the villain-visibility gating, and all four reaction wire-ups were verified by static/type review, the new capabilities-map unit tests, and the clean `tsc`/bundle pass, **not** a live playtest. Stated plainly rather than claimed.

#### Open Items Carried Forward

- **Whether `Challenging` reads clearly as "heckling commentary" on real art, or a dedicated `Heckling` `CharacterAnimationState` value is warranted**, remains genuinely open — this epic implements option (a) only (zero contract change); UX to confirm the read once real art/animation exists, per architecture 26.8/26.11.
- **Whether villains ever get an active mechanic in Bee Line** remains explicitly deferred, not ruled out, per UX Step 19 — revisit only after the base mistake/timer tone (Epics 20/23) and this epic's staging have been playtested with real kids.
- **No live-device/gesture playtest** of the character row, the villain-visibility gating, or any of the four reaction wire-ups — same stated limitation as every prior Bee Line epic in this environment.
- **The corrected doc-accuracy note above should be trusted over the Objective/architecture text preceding it in this document**: Mama Bear does **not** react to a Honey Pot Flick miss in that game's actual shipped code today (confirmed by a full read of `PlayScreen.tsx`'s `rejectPot`), contrary to what this epic's own Objective and architecture 26.8 both claim. A future reader should not re-trust that specific claim without re-verifying against the live code.

---

### Epic 25 — Daily Streak Persistence Foundation

#### Objective

Deliver architecture Section 27 minus its screens: the pure day-boundary/timezone-robust module, the new `daily-rewards-store.ts`, the `dailyRewardsKey(profileId?)` per-device-today/per-child-ready seam, the sticker catalog registry, and the completed-session earn-trigger signal — wired into Honey Pot Flick's existing completion path today (per architecture 27.6), so this epic does not need to wait on any Bee Line epic above.

#### User Story

As a child aged 6–9, I want the game to quietly notice each day I actually finish playing, so a streak and a sticker collection can start building up behind the scenes for the album screen (Epic 26) to show me.

#### Tasks

- Add a pure day-boundary module (proposed home: alongside the store, or a sibling logic file such as `src/stores/daily-rewards-logic.ts`, matching the project's existing "pure logic beside the store/screen that uses it" convention): `toDayKey(nowMs, tzOffsetMinutes)`, `dayGap(from, to)`, `applyCompletedSession(streak, today, tuning)`, and `dailyRewardsKey(profileId?)` (architecture 27.2/27.5). Unit test under `node --import tsx --test`: same-day replay is a no-op, a consecutive day increments, a gap within grace consumes a grace day and keeps `current`, a gap past grace lapses to a fresh streak (data resets `current` to 1, no punishing zero display), and a clock moved backward (earlier than `lastPlayedDay`) clamps to a no-op rather than incrementing or resetting.
- Define the data model per architecture 27.3: `DayKey`, `StickerId`/`StickerRarity`/`EarnedSticker`, `DailyStreakState`, `StickerAlbumState`, `DailyRewardsState` (with `schemaVersion` for future migrations, mirroring `progress-store.ts`'s implicit shape versioning).
- Add `src/stores/daily-rewards-store.ts`: a Zustand store mirroring `progress-store.ts`'s shape (`isHydrated`, `loadDailyRewards()` called once on app startup beside `loadProfile`/`loadProgress`, a `persist()` writing the whole `DailyRewardsState` blob through `dailyRewardsKey()`). This store must never import or mutate `session-store.ts`'s `honeyStash`/`stolenOutstanding`, and never write to any `progress-store.ts` record (architecture 27.4/27.7) — it only *observes* a completed-session signal.
- Add `recordCompletedPlay(nowMs)` on the store: debounced to once per `DayKey` (first completion of the day calls `applyCompletedSession` and awards a sticker; later completions that day are no-ops for the reward), per architecture 27.6.
- Wire `recordCompletedPlay` into Honey Pot Flick's existing word-completion path in `PlayScreen.tsx` (the `triggerCelebration()` call site) today. Leave a note at that call site for whoever lands Bee Line's own word-completion handoff (Epics 19/20 above) to add the identical call there once both exist — per architecture 27.6, this is meant to be zero per-game branching, not a second bespoke wiring.
- Add the sticker catalog registry `src/data/rewards/sticker-catalog.ts` (content-as-data: ids, rarity, silly names/captions, milestone thresholds), mirroring `character-roster.ts`'s registry pattern, seeded with a small placeholder set drawn from the roadmap's own illustrative examples (e.g. "Sir Buzzworth") rather than a locked final catalog.

#### Open Questions / Tuning Carried Forward

- **Per-child vs. per-device** (architecture 27.2 — the real, flagged gap: `profile-store.ts` supports exactly one active profile today, with no profile list anywhere in the codebase). This epic ships per-device today via the `dailyRewardsKey(profileId?)` seam, consistent with how `progress-store.ts` is already per-device. Product's lean is per-child; product to confirm this staging and when real multi-profile support (Epic 1) is scheduled — this epic does **not** attempt to build multi-profile support itself.
- **Exact earn trigger** — first completed session of the day (recommended default, roadmap Epic 17 / architecture 27.6) vs. app-open vs. gating some stickers behind longer streaks. Implemented per the recommended default; product to confirm.
- **Grace/freeze length and decay behavior** (roadmap Epic 17; UX Step 22; architecture 27.9/27.10) — a placeholder grace-day count only; the real number and decay shape are tuning/UX decisions.
- **Album size, earn pacing, and whether the album ever "completes" or refreshes seasonally** (architecture 27.10) — a content/pacing decision the placeholder catalog does not attempt to answer.
- **Reinstall/multi-device survival is explicitly out of scope for launch.** AsyncStorage survives restarts but not an uninstall/reinstall or a new device; true cross-reinstall persistence needs cloud-backed storage, a Phase 3 follow-up (architecture 27.6), not this epic's job.

#### Depends On

Nothing Bee-Line-related — independent of Epics 18–24, buildable in parallel. Hooks into `PlayScreen.tsx`'s existing Honey Pot Flick completion path, which already exists today.

#### Revised: Implemented

All tasks above are built and verified. No Epic 26 UI (badge/album screens) was touched, as scoped. What actually landed:

- **`src/stores/daily-rewards-logic.ts`**: the pure day-boundary module, matching architecture 27.5's exact signatures — `toDayKey(nowMs, tzOffsetMinutes)`, `dayGap(from, to)`, `applyCompletedSession(streak, today, tuning)`, `dailyRewardsKey(profileId?)` — plus the full architecture 27.3 data model (`DayKey`, `StickerId`, `StickerRarity`, `EarnedSticker`, `DailyStreakState`, `StickerAlbumState`, `DailyRewardsState`) and one new constant, `DEFAULT_GRACE_DAYS = 1`, called out in its own comment as placeholder tuning per 27.9/27.10, not a product decision.
- **`toDayKey`'s offset-sign convention (a judgment call the brief flagged as open)**: `tzOffsetMinutes` uses the conventional UTC-offset sign — `local = UTC + tzOffsetMinutes` (e.g. EST is `-300`, JST is `+540`) — which is the *opposite* sign of `Date.prototype.getTimezoneOffset()` (minutes local is *behind* UTC, positive west of UTC). The function shifts `nowMs` by the offset and then reads the shifted timestamp's **UTC** fields (`getUTCFullYear`/`getUTCMonth`/`getUTCDate`) rather than constructing a `Date` and reading its host-local fields — this is what makes the function pure and testable from any machine's timezone, per architecture 27.5's "pure function over injected now/day-keys" requirement. `daily-rewards-store.ts`'s `recordCompletedPlay` negates `getTimezoneOffset()` before calling `toDayKey`, with a comment at the call site explaining the flip (see below) — exactly the sign-verification the brief asked for.
- **Grace-day replenishment policy (a genuine judgment call, not specified by either doc)**: neither the roadmap nor architecture 27.5 says whether `graceRemaining` refills mid-streak. Implemented as: `graceRemaining` is set to `tuning.graceDays` only when a streak starts fresh (first-ever play, or a post-lapse restart) and is otherwise only ever spent down, never replenished by ordinary consecutive-day play. Reasoning, stated plainly: an auto-refill-on-every-consecutive-day design would make the grace buffer effectively unlimited as long as the child never misses two days running (play, skip, play, skip... always refilled before the next skip), which defeats the point of a *finite* buffer; not refilling keeps it a genuinely finite "one bad week" cushion per streak, consistent with the roadmap's non-punishing intent without making grace unlimited. This is exactly the kind of open tuning architecture 27.9/27.10 calls out ("grace/freeze length and decay behavior... how many grace days, whether the streak decays gently or freezes") — product/UX should confirm or override this before Epic 26 surfaces it visually.
- **`dayGap` implementation**: parses each `DayKey` as a UTC-midnight timestamp (`Date.parse('YYYY-MM-DDT00:00:00.000Z')`) and divides the difference by 86,400,000, rounding — comparing calendar days as fixed UTC instants rather than the original local `nowMs` values, so a DST transition or timezone change between two calls can't shift the apparent gap by an hour and miscount a day. Covered by a dedicated test asserting a same-count gap across a real DST fall-back date (Nov 1 → Nov 2, 2026).
- **`src/stores/daily-rewards-logic.test.ts`**: 16 new tests (`toDayKey` x3, `dayGap` x4, `applyCompletedSession` x7, `dailyRewardsKey` x2) using this repo's `node:test`/`node:assert/strict` convention, matching `villain-pool.test.ts`'s style exactly. Covers every case the brief listed by name — same-day replay no-op, consecutive-day increment, grace-day consumption, lapse-past-grace reset to a fresh streak (current resets to 1, not 0), clock-moved-backward clamp, and a `longest`-update case — plus the DST-gap case above and both `dailyRewardsKey` branches for completeness.
- **`src/stores/daily-rewards-store.ts`**: a Zustand store mirroring `progress-store.ts`'s flat shape exactly (`streak`/`album`/`schemaVersion` as top-level fields, not nested under a `state` object, the same way `progress-store` keeps `sessions`/`wordStats` flat) rather than `session-store.ts`'s nested style — `progress-store` was named as the pattern to copy in the brief, and its flatness is what this mirrors. `isHydrated` flag, `loadDailyRewards()` reading one JSON blob via `dailyRewardsKey()` and defaulting to a fresh `DailyRewardsState` (`schemaVersion: 1`) when nothing is stored yet, and a module-private `persist()` writing the whole blob back through the same key on every change — the single-atomic-blob design architecture 27.4 called for, not `progress-store`'s two-key split.
- **`recordCompletedPlay(nowMs)`**: debounced to once per `DayKey` via an explicit `streak.lastPlayedDay === today` early-return *before* calling `applyCompletedSession` (per the brief's exact instruction, not relying solely on `applyCompletedSession`'s own internal `gap <= 0` no-op, so a same-day replay never even constructs a new state object or touches AsyncStorage). On a qualifying day, awards a sticker via a small `awardSticker` helper local to the store: walk the catalog's `common`-rarity stickers in catalog order, award the first not-yet-earned one, or increment the `count` on the first common sticker once all common stickers are earned. Deliberately simple and commented as a placeholder per the brief's explicit "don't over-engineer the picking algorithm" instruction — it never reaches into `rare`/`milestone` stickers, since real cross-rarity pacing is unaddressed content work (architecture 27.9/27.10), not this epic's job.
- **Boundary discipline, verified by grep, not just by construction**: `daily-rewards-store.ts` and `daily-rewards-logic.ts` contain zero `import` statements referencing `session-store` or `progress-store`; the only string matches for `honeyStash`/`stolenOutstanding`/`progress-store`/`session-store` anywhere in the two files are inside comments *documenting* the boundary, not code that crosses it (the same pattern, and the same verification method, Epic 24 used for its own `honeyStash`/`StealAttemptHost` boundary check). `recordWordCompleted`, `earnHoneyPot`, and every other `session-store`/`progress-store` export are never referenced.
- **`src/data/rewards/sticker-catalog.ts`** (new folder, `src/data/rewards/` — architecture 27.3 says this folder "already exists" from Section 24; it did not, and was created fresh here): a `StickerDefinition` registry mirroring `character-roster.ts`'s pattern, importing `StickerId`/`StickerRarity` from `daily-rewards-logic.ts` rather than redefining them. Seeded with 7 placeholder entries (5 `common`, 2 `rare`, 1 `milestone`) using silly bee/honey names in the spirit of the roadmap's own "Sir Buzzworth" example (Sir Buzzworth, Duchess Honeydrop, Constable Stinger, Professor Waggledance, Nectarine the Bold, Baron von Beeswax, The Golden Honey Pot) — explicitly commented as a placeholder seed set, not a locked catalog, per the brief's instruction not to seek name confirmation. `getStickerById(id)` provided as the lookup helper, mirroring `getCharacterById`.
- **Wired into `PlayScreen.tsx`** at the exact call site named in the brief: inside the `if (nextGuess.length === currentWord.length)` block (around what is now line 580), immediately after the existing `recordWordCompleted(currentWord)`/`earnHoneyPot()` pair, `recordCompletedPlay(Date.now())` is called as a third, independent line with its own comment noting Bee Line's own word-completion handoff should add the identical call once it exists — `BeeLineScreen.tsx` was not touched. Neither `session-store.ts` nor `progress-store.ts` source was modified; only a new import and the one new call were added to `PlayScreen.tsx`.
- **Wired into app startup**: `app/_layout.tsx` imports `useDailyRewardsStore`, grabs `loadDailyRewards` via the same selector pattern as `loadProfile`/`loadLists`/`loadMode`/`loadSelectedGame`/`loadProgress`, and calls it inside the existing startup `useEffect`, added to the dependency array alongside the others — no new `useEffect`, matching the file's existing one-effect convention exactly.
- **No unit test for `daily-rewards-store.ts` itself (a deliberate omission, not an oversight)**: `progress-store.ts` and `profile-store.ts` — the two other AsyncStorage-backed stores in this codebase — likewise have no test files, unlike `session-store.ts` (which has no persistence and is tested directly). Following that existing precedent, `daily-rewards-store.ts`'s AsyncStorage-touching methods (`loadDailyRewards`, the `persist()` write inside `recordCompletedPlay`) are exercised only indirectly (via the clean `tsc` pass and the web bundle actually resolving `@react-native-async-storage/async-storage`), while all of its non-trivial branching logic (day-boundary math, grace handling, the debounce guard) lives in the fully-unit-tested pure `daily-rewards-logic.ts` module instead — the same "push logic into the pure sibling file, leave the store thin" split `session-store.ts`/`villain-pool.ts` already established.
- **Regression-verified**: `npm test` passes 130/130 (16 new tests in `daily-rewards-logic.test.ts`; no regressions in the pre-existing 114). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds successfully (2.17 MB — unchanged from Epic 24's bundle; no new heavy dependency was introduced, and the new modules are small enough not to move the number at this precision). No live-device test was performed or is meaningful here — this epic ships no UI, so "verification" is the test suite, the type checker, the build, and the boundary greps above, not a playtest; stated plainly rather than claimed otherwise.

---

### Epic 26 — Daily Streak Badge and Sticker Album UI

#### Objective

Build the two screens UX designed for the daily-rewards loop (Steps 20–22): a corner-pinned Home-screen streak badge, and a dedicated Sticker Album modal — including the non-punishing "resting bee" grace-day treatment — reading from Epic 25's store.

#### User Story

As a child aged 6–9, I want to glance at Home and instantly see my streak is still going, tap it to open a proud little sticker book, and — if I miss a day — see a sleepy bee taking a nap instead of feeling like I broke something.

#### Tasks

- Add a corner-pinned streak badge to `HomeScreen.tsx` (UX Step 20): `gold`-background badge with a bee/honeycomb icon plus the day count (e.g. "🐝 x5"), absolutely positioned so it adds no scroll height to a screen that already needed a `ScrollView` fix. Reads `daily-rewards-store.ts`'s streak state.
- Add the grace-day visual swap (UX Step 20/22): on a grace day, the badge swaps to a calm "resting bee + zzz" visual rather than disappearing, changing color to red/alarm styling, or otherwise reading as "something's wrong" — `primary` (Tomato, this app's reserved "wrong/miss" color) must specifically never be used here.
- Add a Sticker Album screen/modal (e.g. `src/features/rewards/screens/StickerAlbumScreen.tsx`), reached by a single tap on the badge and closed by a single tap back to Home (UX Step 21): a streak-status banner at top; a grid of honeycomb-shaped sticker slots (earned stickers in full color from Epic 25's catalog, not-yet-earned as gray silhouettes in the same hex shape); a `gold` sparkle border + shimmer on milestone stickers; a tap-to-see-caption popup; one large, dominant "Back to Play" button styled like the existing `success`-green Play button family.
- Wire the grace-day and lapsed-streak copy (UX Step 22): "Bee's taking a little nap — come play today to wake the streak back up!" on a grace day, and a soft "Let's start a fresh streak together!" on an actual lapse — never a visible "Streak: 0" drop-to-zero moment.
- Confirm total Home-screen scroll height on the smallest supported device now that the badge has been added (should be a non-issue, since it is corner-pinned rather than a new row, but verify per UX Step 13's own precedent of not assuming a `ScrollView` "just handles it").

#### Open Questions / Tuning Carried Forward

- **Optional new "rest" palette tone vs. reusing `muted`/a lightened `secondary`** for the grace-day state (UX Step 22) — flagged as optional by UX, not a locked `theme.ts` addition; this epic may ship with either without blocking on a new color being ratified.
- **Album size/pacing/"completion"** (carried from Epic 25) — the grid renders whatever the catalog currently contains; it is not designed around a specific final count.

#### Depends On

Epic 25 (the store and sticker catalog this screen reads from).

#### Revised: Implemented

All tasks above are built and verified. What actually landed:

- **Display status is pure domain logic, not screen logic**: `getStreakStatus(streak, today)` in `daily-rewards-logic.ts` returns `'new' | 'active' | 'resting' | 'lapsed'`, deliberately mirroring `applyCompletedSession`'s gap/grace rules so the badge can never show a streak that the next play would actually reset (or vice versa) — a test asserts the two agree. Needed because the stored streak only changes on play: a missed day is only visible by comparing `lastPlayedDay` against today at render time. A clock moved backward reads as `active`, matching Epic 25's "err toward preserving" clamp.
- **`localDayKey(nowMs)`** (new, same file): the `getTimezoneOffset()` sign flip that `recordCompletedPlay` previously did inline is now one shared helper, used by both the store (recording) and the UI (displaying), so the two can never disagree about what "today" is. `daily-rewards-store.ts` behavior is unchanged.
- **Copy rules are pure and unit-tested** in `src/features/rewards/logic/streak-display.ts` (badge label, badge accessibility label, banner headline/caption). The "never a visible Streak: 0" rule is enforced by a test sweeping every status, not by convention. A `lapsed` streak shows the same "Start!" invitation as a brand-new player rather than its stale stored `current`. Copy uses UX Step 22's exact wording for the grace-day and lapse captions.
- **Home badge** (`src/features/rewards/components/StreakBadge.tsx`): `gold` pill, "🐝 x5", absolutely positioned top-right inside the scroll content. On a grace day it swaps to a tilted "sleepy" bee with a "zzz" on the new `rest` tone — never hidden, never `primary`. Renders nothing until `isHydrated`, so a returning player never sees a one-frame "Start!" flash. 44pt min touch height.
- **Sticker Album** (`src/features/rewards/screens/StickerAlbumScreen.tsx`): an RN `Modal` owned by `HomeScreen`, **not** an expo-router route, per UX Step 21's "modal/overlay, not a new stacked navigation destination." Streak banner (gold, or `rest` on a grace day) with Mama Bear; "N of M stickers collected"; a 3-column honeycomb grid driven entirely by `STICKER_CATALOG` (`buildAlbumSlots`, unit-tested — no hardcoded count); earned stickers in rarity color (common `secondary`, rare `accent`, milestone `gold`), unearned as gray hexes with a faded bee and a "Mystery sticker" label; a `x2`-style badge for duplicates (architecture 27.10's duplicate-handling open item — resolved here as "show once, note the count," per the data model's own comment); milestone stickers get a gold hex frame + ✨ and an opacity shimmer that runs only once earned and is skipped under OS reduce-motion; tap any slot for a name/caption popup (unearned slots get a friendly "keep playing" teaser rather than a dead tap); a dominant `success`-green "▶ Back to Play" that runs Home's own `handlePlay` (so the no-profile redirect still applies); ✕ and Android back close straight to Home. The album is read-only against the store.
- **`rest` palette tone** (`theme.colors.rest = '#C9C3F5'`): took UX Step 22's optional periwinkle rather than reusing `muted`/lightened `secondary`, commented in `theme.ts` as provisional — swapping it later is a one-line change.
- **`Hexagon` extracted** from `HexTile` into `src/shared/ui/Hexagon.tsx` (shape + children) so album slots and Bee Line letter tiles share one honeycomb implementation. `HexTile`'s props and rendered output are unchanged.
- **Catalog**: each `StickerDefinition` gained a placeholder `emoji` (rendered inside the hex until real sticker art exists — the same fallback approach `Character.tsx` uses).
- **Home scroll height verified, not assumed** (task 5): measured in a headless-Chrome run of the web export at 320×568 (iPhone SE): Home's scroll content is 847px with the badge and 847px with the badge removed from the DOM — zero added height. The badge sits at the top-right corner without overlapping the centered Mama Bear badge at that width.
- **Regression-verified**: `npm test` 154/154 (24 new: 9 `getStreakStatus`/`localDayKey`, 10 `streak-display`, 5 `sticker-album`). `npx tsc --noEmit` clean. `npx expo export --platform web` builds (2.19 MB, up from 2.17 MB). All four states (new/active/resting/lapsed) were rendered and screenshotted in headless Chrome, including the caption popup and ✕ returning to Home. **No native iOS/Android device run** was done — same stated limitation as prior epics; the "badge legibility on a real device" check UX Step 20 asks for is still owed, as is the `rest`-vs-`muted` device comparison from UX Step 22.

#### Open Items Carried Forward

- **Grace-day policy is still Epic 25's placeholder** (1 day, not replenished mid-streak). The UI now makes it visible, so product/UX should confirm it before launch. **Update:** product has since decided on age-based grace (14 days for 5 and under, 7 for 6+) — see Epic 33.
- **Whether to surface streak status in Parent View** (UX Step 22 confusion point) — not done; out of this epic's scope.
- **Day-one discouragement check** (UX Step 21 confusion point): with the 7-sticker placeholder catalog, day one shows 1 earned + 6 silhouettes. Revisit when the real catalog size is decided.


---


## 13. Phase 3 — Completed Epics

Phase 3 intro, product decisions and sequencing stay in the roadmap (Section 3 there).

### Epic 27 — Home Screen Minimalist Cleanup

#### Objective

Make Home calmer and more focused: one obvious primary action (Play), two clear secondary actions directly under it (Final Test and Sticker Album), and everything else tidy and consistent. Less text on screen for children who are still learning to read.

#### User Stories

- As a child aged 5–9, I want Home to show me just the big buttons I need, so I can start playing without wading through words I can't read yet.
- As a child, I want a clearly named Sticker Album button right under Play, so I always know where my stickers are.

#### Acceptance Criteria

- The welcome message ("Welcome back, {name}! Mama Bear missed you." / "Mama Bear is ready to help you spell with a smile.") is **removed** entirely, in both its signed-in and signed-out variants.
- **Directly under the Play button**, two secondary buttons sit side by side at equal size: **🎓 Final Test** (`gold`) and **Sticker Album**. Both are clearly smaller than Play and larger than the bottom-row buttons. Final Test is no longer in the bottom row.
- **The corner streak badge is removed** (the gold "🐝 Start!" / "🐝 x5" pill in the top-right corner, Epic 26). It is replaced by the **Sticker Album** button under Play:
  - The button is labelled **"Sticker Album"** — never "Start!".
  - It still shows the streak at a glance: a small "🐝 x5" on the button while a streak is active, and the sleepy bee + "zzz" on a grace day (Epic 26's resting look, still never Tomato red). With no streak yet, or after a lapse, it shows only "Sticker Album" — no number, never "0".
  - One tap opens the same Sticker Album modal as before (Epic 26), and the album's "Back to Play" and ✕ behave as before.
  - Its screen-reader label says "Sticker Album", plus the streak when there is one (e.g. "Sticker Album. 5-Day Streak.").
- The bottom row is three **equal-size square buttons** in this order: **Word Lists · Instructions · Parent View**. Instructions becomes a square 📖 button; the separate "📖 Instructions" pill near the top is removed.
- No other information is lost: game picker, challenge picker, and the "Playing: {list}" label stay.
- Everything is still reachable on the smallest supported phone (320×568). **Play, Final Test and Sticker Album are visible without scrolling at 375×667.** Engineering reports the measured scroll height before and after (Home measured 847px at 320×568 in Epic 26).
- Every button keeps a touch target of at least 44pt and a screen-reader label.
- **Stakeholder review package:** screenshots of the new Home at 320×568, 375×667 and tablet (768×1024), showing the four streak states on the Sticker Album button (new, active, resting, lapsed), plus a short before/after comparison. Stakeholders sign off on the new layout.

#### Tasks

- Update `HomeScreen.tsx`: remove the message `Text`; remove the top Instructions pill; remove the corner `StreakBadge`; add the Final Test + Sticker Album pair below Play; rebuild the actions row as three squares.
- Turn `StreakBadge.tsx` into the Sticker Album button (or replace it), keeping Epic 26's pure, tested streak logic (`getStreakStatus`, `streak-display.ts`). Update `getBadgeLabel`/`getBadgeAccessibilityLabel` and their tests for the new "Sticker Album" wording; the never-show-0 test stays.
- Consistency pass on Home spacing (one spacing scale from `theme.spacing`, no one-off margins).
- Screenshot Home at 320×568 and 375×667, before and after, and attach them to the PR.

#### Open Questions

- Should "Not {name}? Switch profile" stay until Epic 30 replaces it with the child avatar chip? **Recommendation:** yes. Epic 30 removes it.
- Any further minimalism (e.g. dropping the title text under Mama Bear)? Not in scope unless product asks.
- **Final Test and Sticker Album side by side, or stacked?** Both were asked for "under Play". Side by side keeps both right under Play and saves height on small phones; stacked (Play → Final Test → Sticker Album) makes each button wider. **Recommendation:** side by side. Product to confirm.
- **This changes UX Step 20** (a small corner badge, deliberately kept apart from Play). Product has chosen a named button under Play instead, to make the album easier to find. UX should check that the streak count on the button stays glanceable and doesn't compete with Play.

#### Depends On

Nothing. **First in the Phase 3 build order** (UI/UX first).

#### Revised: Implemented

All tasks above are built and verified, except the stakeholder review package and the screenshot task, which were deliberately skipped (see below). What actually landed:

- **Home layout** (`HomeScreen.tsx`): welcome message removed (both variants); top "📖 Instructions" pill removed; corner badge removed. Directly under Play (and its "Playing: {list}" label) sit **Final Test** (`gold`, 🎓) and **Sticker Album** side by side, equal width and equal height (`flex: 1`, 72pt min height). The bottom row is three equal **squares** (`flex: 1` + `aspectRatio: 1`, row capped at 320 wide): Word Lists, Instructions (new 📖 square), Parent View. Mama Bear, title, game picker, challenge picker and "Not {name}? Switch profile" are untouched, as the open question recommended.
- **Sticker Album button** (`src/features/rewards/components/StickerAlbumButton.tsx`, replacing `StreakBadge.tsx`): always labelled "Sticker Album". The icon line shows 📒 plus a small "🐝 x5" chip while a streak is active. On a grace day the button turns the `rest` tone and the chip shows the tilted sleepy bee with "zzz". New and lapsed streaks show no chip, never "0". It uses `accent` (hot pink) when not resting, never `primary` Tomato. It opens the same `StickerAlbumScreen` modal as before; Back to Play and ✕ are unchanged. The icon line has a fixed height, so the button is the same size with or without the chip and the row doesn't jump.
- **Copy logic stays pure and tested** (`streak-display.ts`): `getBadgeLabel` became `getAlbumStreakLabel` (returns `null` for new/lapsed instead of "Start!"), and `getBadgeAccessibilityLabel` became `getAlbumAccessibilityLabel` ("Sticker Album. 5-Day Streak." / "... , resting today." / "Sticker Album."). `getStreakStatus` and `useStreakStatus` are reused unchanged. The never-show-"0" sweep test is kept and extended to the new helpers.
- **Accessibility**: every Home button now has `accessibilityRole="button"` and an explicit label. Final Test and Sticker Album are 72pt tall; the bottom squares are about 82pt at 320 wide. All are above the 44pt target. (The pre-existing game/challenge pills measure 41px in web and were not changed.)
- **Spacing pass**: scroll content padding went from `lg` all round to `md` vertical and `lg` horizontal; the Play button's extra top margin was dropped; the "Playing:" label margin went from `sm` to `xs`. All values are `theme.spacing` tokens, with no new colours. Needed so that Play, Final Test and Sticker Album fit above the fold at 375×667.

**Judgment calls:**

- The album icon is 📒. The product spec didn't name one, so it is a placeholder that is easy to change.
- Sticker Album uses `accent` pink rather than `gold`, so it reads as distinct from the neighbouring gold Final Test. The `rest` tone replaces it on a grace day.
- The button renders (with no chip) before the streak store hydrates, rather than rendering nothing like the old badge, because it is a navigation button and must always be present.
- The "Playing: {list}" label stays between Play and the two secondary buttons, so it still sits with the Play button.

**Verification:**

- `npm test`: 156/156 (154 before; 2 net new in `streak-display.test.ts`). `npx tsc --noEmit` is clean. `npx expo export --platform web` builds (exported to a scratch directory, not `dist/`).
- **Home scroll height** (headless Chrome, web export):

  | Viewport | Before | After |
  |---|---|---|
  | 320×568 | 847px | 814px |
  | 375×667 | 779px | 781px |

  At 375×667 the total is flat, because the new square bottom row is taller than the old compact one and the Instructions pill is gone. What matters is that the primary actions moved up: **at 375×667, Play spans y=411–539 and Final Test / Sticker Album end at y=650, so all three are visible without scrolling** (viewport 667). At 320×568 the secondary pair sits at y=627–699, so it needs a scroll, as expected on the smallest phone. Everything is reachable.
- All four streak states (new, active, resting, lapsed) were rendered and checked at 320×568 and 375×667. The accessibility labels and visible text matched the spec in each. Equal secondary-button sizes (130×72 at 320, 154×72 at 375) were confirmed by measurement.

**Not done, stated plainly:**

- **The stakeholder review package** (screenshots at 320×568, 375×667 and 768×1024, plus a before/after comparison) was **deliberately skipped**. The product owner is producing it outside this project. The screenshots taken were for engineering verification only.
- **No native iOS/Android device test** was done. The checks above are web-export only, so real-device legibility of the streak chip and the tablet (768×1024) layout are still owed.

---

### Epic 28 — Fix Honey Pot Flick: Letters Off-Screen, Can't Aim or Flick (P0)

#### Objective

Make Honey Pot Flick playable again. It used to work well; now a child sees the honey pot but **no letters**, and can't aim or flick. This is the original core game, so it comes before all other remaining work.

#### What's Wrong (Reported, Then Reproduced)

- **Product owner, testing in the web preview (Edge):** the letters don't show up on the screen, and aiming or flicking the honey pot doesn't seem to work.
- **Reproduced by PM in a headless-Chrome check of the current build at 375×667 (a typical phone):** there are **no JavaScript errors**. The letter tiles *are* rendered, but the screen is now **taller than the phone**, so the letter tray sits **below the bottom edge of the screen**, and the top is clipped too (the "HONEY SAVED" label is cut off behind the Back button). With the letters out of view, there is nothing to pick up and flick, which explains both symptoms.
- **Likely cause (for engineering to confirm):** the screen has gained elements over several epics (character row, honey larder, hint and megaphone buttons) without the layout being re-checked on a phone-sized screen, until the letters were pushed out of view. Epic 25's change to `PlayScreen.tsx` was only two lines (one import, one call) and is not the cause.

#### User Story

As a child aged 5–9, I want to see all my letters and flick them into the honey pot, so I can spell the word the way the game used to work.

#### Acceptance Criteria

- **Everything needed to play is on screen at once, with no scrolling:** the word prompt, the honey pot target, and **all** letter tiles. Checked at 320×568 (smallest phone), 375×667 (typical phone), and 768×1024 (tablet), with the longest words in the built-in lists (11+ letters, e.g. "achievement") in every challenge mode (Easy, Hard, Crazy!, Impossible!!).
- **Nothing is clipped or overlapped** at the top or bottom of the screen: Back, the Honey Saved larder, the hint and megaphone buttons, and the characters all sit fully on screen without covering each other.
- **Aim and flick work:** a child can press a letter, drag to aim, and release towards the pot. A flick at the pot with the right letter is accepted; a wrong letter or a miss gives the existing gentle feedback. Works with touch on a phone and with a mouse in the web preview.
- **The full loop works end to end:** spell a whole word → celebration → next word, and finishing a word still counts for the daily streak and stickers (Epic 25).
- **Root cause found and written down:** the "Revised: Implemented" notes say what caused the break and which epic introduced it, so it isn't repeated.
- **A guard so it can't silently happen again:** a repeatable layout check (e.g. a headless-browser smoke test script in the repo, runnable with one command) that fails if any letter tile, the pot, or the prompt is off-screen at 320×568 or 375×667.
- **Checked on a real phone** as well as the web preview, since the bug was found by playing.

#### Tasks

- Reproduce at the three sizes and find which elements push the letter tray off-screen.
- Rework the screen layout so the play area (pot + letters) gets the space it needs first, and secondary elements (characters, larder, hint/megaphone) shrink, move, or tuck away on small screens. Respect safe areas (notch and home bar).
- Confirm the flick gesture works once letters are reachable. If aiming is still broken, fix the gesture separately (e.g. the gesture area conflicting with scrolling).
- Add the layout smoke check and document how to run it.

#### Open Questions

- If everything can't fit at 320×568 even after rework, which secondary element should give way first (characters, larder, or the hint/megaphone row)? **Recommendation:** shrink the characters first; the larder and hint/megaphone are part of play.

#### Depends On

Nothing. **First priority.**

#### Revised: Implemented

Honey Pot Flick fits on a phone again and the layout is now guarded by a one-command smoke check. What landed:

- **Root cause.** `PlayScreen.tsx` was a non-scrolling `flex: 1` column with `justifyContent: 'center'`, so any content taller than the screen was clipped equally at the top and the bottom, which is exactly the symptom (Honey Saved hidden behind Back, letters below the fold). The content outgrew the phone one epic at a time, and nobody re-checked at phone size:
  - `2d4ecb9` (the original flick epic) made the pot field a fixed **320px square** (`aspectRatio: 1`, `maxWidth: 320`). That alone is 48% of a 667px phone.
  - `ef15f6c` (Epic 10, villains) added the character row (Mama Bear at the 96px `medium` size).
  - `1029e45` (Epic 10.5) added the honey-larder row.
  - Earlier modes work (`c825be4`) added the mode line and the absolutely positioned hint and megaphone buttons, and the greeting, list name, score and a 96px prompt card were already stacked above the field.
  - Epic 25's two-line change is not involved, as the PM suspected. There were no JS errors. The gesture itself was never broken: once the letters were on screen, flicks worked (see Verification).
- **Layout rework** (`PlayScreen.tsx`). The pot field is now the one flexible region (`flex: 1`), so it takes whatever height the rest leaves, and everything else is sized first:
  - A top bar holds Back, Reset and Word Lists (44pt touch targets; Exit joins them only on tall screens, since it is a web-preview leftover).
  - One info line ("Honey Pot Flick · Mode · List") replaces the title, greeting, list line and mode line.
  - The characters sit either side of Score and the honey larder in a single row (52px on phones, 80px on tablets).
  - The prompt and the answer tiles share one card. Answer tiles shrink so the whole word stays on one row.
  - The letter tray sits under the field, and the feedback line shares a bottom row with the hint and megaphone buttons (44pt). Those buttons stay mounted and fade out under the word-reveal banner instead of unmounting, so the layout no longer jumps.
  - Safe-area insets are applied to the top and bottom padding.
- **Sizing is pure and tested** (`src/features/play/logic/honey-pot-layout.ts`). Tile size is the largest size between 36 and 58px whose wrapped rows fit 26% of the screen height. The tray is sized from the round's full letter count, so the field doesn't resize each time a letter is caught. When the field does change size (a new word), the pot is re-placed so it can never sit outside the field.
- **Word banner.** The reveal banner's 48px word was clipped at 320px wide for a 13-letter word ("QUESTIONNAIRE"). It now scales down to fit (`getBannerFontSize`). This was found while taking the screenshots.
- **Smoke check** (`scripts/layout-smoke.mjs`, `npm run smoke:layout`). See "How to run the layout smoke check" below.

**Judgment calls:**

- Following the epic's open question, the characters shrank first. The larder, hint and megaphone were kept as part of play.
- The greeting ("Hi {name}! Mama Bear is cheering for you.") and the separate "Honey Pot Flick" title were dropped from this screen to buy vertical room. Say so if the greeting should come back on tablets.
- The floor of 36px for tiles is smaller than Epic 29's 40px floor for Bee Line. It is only reached at 320x568 in Crazy! and Impossible!! with long words. Flick tiles are dragged rather than tapped, and the alternative was losing the pot's room. Product to review.
- Exit is hidden on phones (screens 760px tall or less). Back already goes home.

**How to run the layout smoke check:** `npm run smoke:layout`. It builds a web export into a temp folder, serves it, drives headless Chrome (found via `CHROME_PATH`, or the default Windows, macOS and Linux locations) over the DevTools protocol, and needs no new dependencies (Node 22 or later, for the global `WebSocket`). It seeds the longest built-in word ("questionnaire", 13 letters) as a custom list and, for every mode at 320x568, 375x667 and 768x1024, fails (exit 1) if any letter tile, the pot, the prompt card, Back, the larder, hint or megaphone is off-screen, if any of those overlap each other, if the pot is outside the field, if the page scrolls, or if the screen is so over-full that a text row was squeezed to nothing. Options: `--dist <dir>` reuses an existing export, `--shots <dir>` saves a PNG per case, `--sizes 320x568,375x667` limits the viewports. It was run against an over-tight viewport (320x400) and correctly failed with off-screen tiles, so the guard does catch the original bug.

**Verification:**

- `npm test`: 167/167 (156 before; 11 new in `honey-pot-layout.test.ts`). `npx tsc --noEmit` clean. Web export builds. `npm run smoke:layout`: 12 of 12 cases pass.
- **Measured (web export, headless Chrome), "questionnaire" with decoys:**

  | Viewport | Mode | Letters | Tile | Field height |
  |---|---|---|---|---|
  | 320x568 | Easy / Hard / Crazy! / Impossible!! | 13 / 16 / 19 / 21 | 45 / 43 / 36 / 36 px | 116 / 122 / 143 / 143 px |
  | 375x667 | Easy / Hard / Crazy! / Impossible!! | 13 / 16 / 19 / 21 | 53 / 52 / 43 / 43 px | 190 / 193 / 220 / 220 px |
  | 768x1024 | all four | 13-21 | 58 px | 569 px |

- **Aim and flick, end to end** (headless Chrome, scripted pointer events): at 375x667 with a mouse, and at 320x568 with emulated touch, pressing a letter, dragging and releasing at the pot was accepted for each correct letter ("Nice throw!"). The whole word then showed "Perfect!", the celebration ran, the next word loaded with a fresh tray, and `dailyRewards.v1` was persisted (the Epic 25 streak/sticker hook).
- Screenshots were viewed at 320x568, 375x667 and 768x1024 in all four modes: nothing clipped, nothing overlapping.

**Not met / still owed, stated plainly:**

- **No real-device test was done.** The acceptance criterion "checked on a real phone" is still owed by the product owner: please check a notch phone for safe-area padding, real-finger flicking and the 36-45px tiles in Crazy!/Impossible!!. All checks above are web export only.
- Wrong-letter, miss, steal and villain-reaction paths were not changed in logic, but they were not re-played by hand end to end beyond the three scripted correct flicks.

---

### Epic 29 — Fix Bee Line: Smaller, Well-Spaced Letters in a Bigger Play Area (P0)

#### Objective

Make Bee Line (the snake-style game) comfortably playable: smaller letters, clear space between every letter, and a play area that uses most of the screen, so a child can steer to the right letter without bumping into wrong ones.

#### What's Wrong (Reported, Then Reproduced)

- **Product owner:** the letters are so large that it's impossible to get past some of them to reach the correct one. You keep accidentally touching the wrong letter. The play area only uses a small part of the screen.
- **Reproduced by PM at 375×667 with an 11-letter word ("ACHIEVEMENT", Age 9 list):**
  - The letters are drawn at a fixed **64px**, whatever the screen size or word length (`TILE_SIZE = 64` in `BeeLineScreen.tsx`).
  - The 11 tiles are packed with almost no space between them, some nearly touching.
  - The play area fills only about the **bottom half** of the screen. The top half is Mama Bear, the prompt card, the score and the "?" box.
  - The pickup radius is 0.75 of a tile (`HEAD_PICKUP_RADIUS_PX`), so with tiles this close, steering near one letter easily brushes another.

#### User Stories

- As a child, I want space between the letters, so I can steer my bee to the right one without crashing into the wrong ones.
- As a child, I want a big play area, so there's room to move around.

#### Acceptance Criteria

- **Bigger play area:** during play, the letter field takes up **at least 60% of the screen height** at 375×667 and 320×568. The header area (Mama Bear, prompt, score, "?") gets more compact while playing; it isn't removed.
- **Smaller letters that size themselves:** tile size is worked out from the play area's size and the number of letters (correct letters plus any decoys), instead of a fixed 64px. Target roughly 44–52px on a phone; never smaller than 40px, so letters stay readable for a 5-year-old. On a tablet, tiles can be bigger.
- **Clear space between every letter:** no two tiles closer than **one full tile-width of empty space**, edge to edge. That's enough for the bee and its trail to pass between them. Applies to every word length in the built-in lists (up to the longest word, with decoys on Crazy!/Impossible!!) and to every randomised layout.
- **If a long word doesn't fit,** tiles shrink (down to the 40px minimum) **before** the gap shrinks. If it still doesn't fit at the minimum, keep the gap and report it for product review (e.g. fewer decoys on small phones); don't let tiles crowd together.
- **No accidental pickups:**
  - A letter is collected only when the bee's head clearly reaches it (the head's centre over the tile), not when it brushes the edge.
  - The bump zone around **wrong** letters is **smaller than the letter** (forgiving), so grazing past one doesn't count as a mistake.
  - The bee's head stays **visible while dragging** and isn't hidden under the child's finger (e.g. the head leads slightly ahead of the finger).
- **Every mode checked:** Easy (tap to collect: tap targets stay at least 44pt even when the letter looks smaller), Hard, Crazy!, and Impossible!! (snake steering, decoys, timer).
- **Proven playable:** at 320×568 and 375×667, each correct letter in turn can be reached from the previous one without passing over a wrong letter, for the longest built-in word in every mode. Show this with an automated test over the layout logic, plus a real-device play check.
- Existing Bee Line scoring, mistakes, decoys, timer and character reactions (Epics 20–24) behave as before.

#### Tasks

- Replace the fixed `TILE_SIZE` with a pure, unit-tested sizing function (play-area size + letter count → tile size and minimum gap).
- Update the letter-placement logic (`bee-line.ts` / `snake-trail.ts`) to enforce the minimum edge-to-edge gap, with tests across word lengths and modes.
- Tighten pickup to the head's centre; make wrong-letter bump zones smaller than the visible letter; scale the trail spacing with tile size.
- Re-lay out `BeeLineScreen.tsx` so the field gets most of the height (compact header during play).
- Add a head offset while dragging so the finger doesn't cover the bee.
- Screenshot check at 320×568, 375×667 and tablet for each mode (the engineer's own verification; no stakeholder package needed).

#### Open Questions

- The exact numbers (60% height, one-tile gap, 40px minimum) are starting points. Tune them after a play test with a child.
- Should Easy mode use the same spacing as the snake modes? **Recommendation:** yes. Keep it consistent; it also helps small fingers tap the right letter.

#### Depends On

Nothing. **Same top priority as Epic 28**; the two can be built in parallel.

#### Revised: Implemented

Bee Line now sizes its tiles from the field, keeps a full tile-width of empty space between every pair, and gives the field most of the screen. What landed:

- **Sizing and spacing rules are pure and tested** (`src/features/play/logic/bee-line-layout.ts`). `getBeeLineTileLayout(field, wordLength, decoyCount)` returns the tile size, the minimum gap, the easy-mode tap target and the number of decoys that fit. It picks the largest tile (phone cap 52px, tablet cap 64px, floor 40px) at which every letter fits with a gap equal to the tile width, so tiles shrink before gaps do. Constants for the pickup reach, bump reach, trail spacing and head lead live in the same file.
- **Placement enforces the gap** (`bee-line.ts`, `buildBeeLineField`). The old rejection sampler only tried a number of times and then fell back to a crowded spot, so its spacing was a tendency, not a guarantee (and its spacing was only one tile-width centre to centre, meaning tiles nearly touched). It is replaced by a jittered lattice: each tile takes a random lattice cell and may drift only by half the spare room, which makes the minimum spacing a guarantee for every randomised layout. `DEFAULT_MIN_TILE_SPACING_PX` is gone; the default spacing is now two tile-widths centre to centre.
- **If a word doesn't fit** the layout keeps the full gap and drops decoys (`decoyCount < requestedDecoyCount`). Only when the word's own letters can't fit at the 40px floor does the gap shrink, and then `gapCompromised` is true. Neither happens for any built-in word at 320x568 or 375x667 (see below).
- **No accidental pickups.** `findTouchedTile` collects the next letter only when the head's centre is within 0.45 of a tile-width of its centre. Every other tile (wrong order and decoys) only bumps within 0.3 of a tile-width, smaller than the drawn tile (0.5), so grazing past one doesn't count. The old single radius was 0.75 of a tile.
- **Head leads the finger.** `beginSteering`/`stepSteering` in `snake-trail.ts`: the head moves by the finger's movement (so grabbing it never makes it jump), leans up to one tile-width ahead in the direction of travel (ramped in over 24px of drag, smoothed), and stops at the field walls. The finger no longer covers the bee.
- **Trail spacing scales** with the tile size (0.6 of a tile-width, as before in ratio).
- **Easy mode** taps use a wrapper of at least 44pt around each drawn tile (the 40px tiles at 320 wide get 44pt targets; neighbours are at least 80px apart so targets never overlap).
- **Screen re-layout** (`BeeLineScreen.tsx`). A compact header (Back, Word Lists, Score on one row; Mama Bear, the prompt/megaphone pill and the villain on the next; one info line; the word so far) leaves the field as the one flexible region. The fixed 340px square is gone. The word-so-far tiles shrink so a 13-letter word stays on one row, and the reveal banner's word scales to fit (same fix as Epic 28). Safe-area insets are applied. Exit shows only on tall screens.
- **Layout smoke check extended** (`scripts/layout-smoke.mjs`, `npm run smoke:layout`). It now also checks Bee Line in every mode at all three sizes: nothing off-screen or overlapping, field at least 60% of the screen height, tiles at least 40px, at least one tile-width between every pair of drawn tiles, tiles inside the field, easy tap targets at least 44px, and it reports any decoys that had to be dropped.

**A bug found on the way.** Tiles were positioned from the field's outer edge, but absolutely positioned children are placed from inside the field's 4px border, so every tile sat 4px too far right and down and the right-hand and bottom tiles were clipped. The screen now offsets by the border width.

**Judgment calls:**

- 0.45 / 0.3 / 1 tile-width for pickup, bump and lead are starting points for the child play test the epic's open questions already call for.
- Easy mode uses the same spacing as the snake modes, as the epic recommended.
- Square lattice rather than a hex lattice: slightly lower capacity, but simple jitter bounds that keep the gap provable.
- The greeting, title, list and mode lines became one info line to give the field the height.

**Verification:**

- `npm test`: 188/188 (167 after Epic 28; 21 new across `bee-line-layout.test.ts` and `snake-trail.test.ts`, plus the old crowding test in `bee-line.test.ts` rewritten for the new gap rule). `npx tsc --noEmit` is clean. The web export builds. `npm run smoke:layout`: all cases pass for both games.
- **Proven playable, in a test** (`bee-line-layout.test.ts`): for the longest built-in word ("questionnaire", 13 letters) in every mode at 320x568 and 375x667 field sizes, over 25 random layouts each, every pair of tiles has the full gap, every tile is inside the field, and a breadth-first search over the field finds a path for the head's centre from each correct letter to the next that never enters the bump zone of any wrong tile.
- **Measured (web export, headless Chrome), "questionnaire":**

  | Viewport | Field height | Tile (easy / hard / crazy / impossible) | Letters (13 / 13 / 16 / 18) |
  |---|---|---|---|
  | 320x568 | 371px (65%) | 40 / 40 / 40 / 40 px | no decoys dropped |
  | 375x667 | 470px (70%) | 51 / 51 / 47 / 47 px | no decoys dropped |
  | 768x1024 | 793px (77%) | 64 px in every mode | no decoys dropped |

  In each case the measured edge-to-edge gap was at least one tile-width. At 320x568 the 18 impossible-mode letters use 18 of the 20 lattice cells, so that case is at the limit: any longer word, or more decoys, would drop decoys. Custom lists with words over 13 letters can hit that.
- A scripted mouse drag at 375x667 in hard mode steered the head to collect C, A, T in order ("Perfect!"), with the head ahead of the finger. Easy-mode taps collected the word too. Screenshots at 320x568, 375x667 and 768x1024 were viewed.

**Not met / still owed, stated plainly:**

- **No real-device test was done.** The epic's "real-device play check" is still owed by the product owner: please check on a phone that a 5-year-old's finger can steer to a 40px tile, that the lead distance feels right, and that the wrong-letter bump zone feels forgiving enough.
- Scatter, timeout-firework, villain and score-popup visuals were adapted to the new tile size but not re-played by hand end to end. The bee emoji above the head can be clipped by the field's top edge when the head is on the top row.
- Crazy! and Impossible!! at 320x568 sit on the 40px minimum tile with 80px centre spacing; if play testing finds that too tight, the fallback in the epic (fewer decoys on small phones) is one config change.

---

### Epic 30 — Parent Account and Multiple Child Profiles

#### Objective

Replace the single device profile with a **family**: one parent account (PIN-protected, owns settings and purchases) and up to 6 child profiles, each chosen from a "Who's playing?" screen.

#### User Stories

- As a parent, I want to set up a parent account protected by a PIN, so my children can't change settings or buy things.
- As a parent with more than one child, I want to add a profile for each child, so each one has their own progress, streak, and stickers.
- As a child, I want to tap my own picture to start playing, without typing a password.

#### Acceptance Criteria

- **First launch:** the parent creates a parent account by setting a 4-digit parent PIN (entered twice), then adds the first child.
- **Adding a child** (parent area only) asks for name, avatar, **birth month and birth year**. Up to 6 children (an editable constant).
- **Editing or removing a child** happens only in the parent area. Removing a child asks for the PIN again, warns that the child's progress, streak, and stickers will be deleted, and can be cancelled.
- **"Who's playing?" screen:** shown on launch when there are 2+ children, with large avatar + name tiles. One tap selects a child and goes to Home. With exactly one child it is skipped.
- **Switching child from Home:** a small avatar chip in Home's top-left corner opens "Who's playing?". This replaces the "Not {name}? Switch profile" link.
- **Parent gate:** Parent View, adding/editing/removing children, and purchases (Epic 36) all require the parent PIN. Word Lists stays open to children (it already has its own editor; it can be gated later if product wants).
- **Forgotten PIN:** a "Forgot PIN?" flow lets an adult reset it after passing an adult challenge (e.g. a multi-step arithmetic question a young child can't answer). No child data is lost. Product accepts that this is a speed bump for children, not a security boundary.
- **Upgrade from today's single profile:** an existing install's profile becomes the first child of a new family, with no lost progress (data side: Epic 31). The parent is asked to set a PIN the first time they open a parent-only area.
- Works fully offline (airplane mode).

#### Tasks

- Family data model: `ParentAccount` (PIN hash, settings) and `ChildProfile` (id, name, avatar, birthMonth, birthYear, createdAt), aligned with architecture Section 8's `ParentAccount`/`ChildProfile`. Never store the PIN in plain text.
- A `family-store` replacing `profile-store`'s single profile: a children list and `activeChildId`.
- Screens: parent setup, PIN entry/parent gate, add/edit child, "Who's playing?", plus the Home avatar chip.
- A pure, unit-tested `getAge(birthMonth, birthYear, today)` helper (used by Epic 33).
- Migration of the existing `profile` key into the family model.

#### Open Questions

- Optional per-child picture PIN, to stop siblings playing as each other? **Recommendation:** not now. Revisit if parents ask.
- Maximum children: 6 proposed.
- Architecture should confirm the PIN hashing approach and whether `expo-secure-store` is used for the PIN.

#### Depends On

Epics 28 and 29 (both games playable first). This is the foundation for Epics 31–33 and 36.

#### Revised: Implemented

All acceptance criteria are met in the web build. What landed:

- **Data model and rules (`src/stores/family-logic.ts`, pure, unit-tested):**
  - `ParentAccount` (salted PIN hash) and `ChildProfile` (id, name, avatar, birthMonth, birthYear, createdAt) inside one `FamilyState` with a `schemaVersion`.
  - Rules: `addChild` / `updateChild` / `removeChild` / `setActiveChild`, `MAX_CHILDREN = 6`, `getAge(birthMonth, birthYear, today)` for Epic 33, launch routing, avatar suggestion, the forgotten-PIN challenge, and the gate's allowed destinations.
  - 37 new tests (`family-logic.test.ts` and `sha256.test.ts`).
- **PIN storage:**
  - The PIN is stored only as a salted SHA-256 hash, never in plain text (verified in a test and in the end-to-end run).
  - SHA-256 is a small pure-TypeScript implementation (`src/shared/lib/crypto/sha256.ts`), checked against the FIPS test vectors and Node's own `crypto` across padding boundaries. **Judgment call:** in-repo rather than `expo-crypto` or `expo-secure-store`, so it behaves identically on iOS, Android and web, offline, with no new native dependency.
  - A 4-digit PIN is brute-forceable by anyone with device access whatever the hashing. That matches the product decision that this is a speed bump for children, not a security boundary.
  - Architecture can still move the hash into `expo-secure-store` later without changing the screens.
- **Store (`src/stores/family-store.ts`):**
  - One AsyncStorage blob (`family.v1`), loaded at startup in place of the old `profile-store`, which is now deleted along with the old `ProfileScreen`.
  - `parentUnlocked` lives in memory only. It is set by a correct PIN and cleared every time Home is shown, so leaving the parent area always re-locks it.
  - `useActiveChild()` replaces `useProfileStore().profile` everywhere (Home, Final Test, Parent View; Honey Pot Flick held an unused reference that was removed).
- **Migration:**
  - On first launch after this epic, an existing `profile` becomes the first, active child, keeping its id so Epic 31 can attach the per-device progress to it.
  - Birth month and year are unknown until the parent adds them (the children list says "Age not set yet").
  - No PIN is set; the first visit to a parent-only area asks the parent to create one.
  - The old `profile` key is left in place, so an interrupted migration simply re-runs. Epic 31 owns cleaning up old per-device keys.
- **Screens (`src/features/family/`):**
  - First-launch setup: create PIN, confirm, then add the first child. If the app closes after the PIN step, setup resumes at "add child".
  - Parent gate (`/parent-gate?next=`): enter PIN, create PIN for migrated families, and "Forgot PIN?" with a multi-step sum such as `(12 × 7) + 19`. A wrong answer gets a fresh sum. A reset keeps all children.
  - "Who's playing?" (`/whos-playing`): large avatar tiles, the current child in gold, and a "Grown-ups: add or change children" link through the gate.
  - Manage children (`/children`): list with age, Edit and Remove, and Add (disabled at 6).
  - Add/edit child (`/child-edit`): name, avatar, birth month chips, birth year stepper (ages 2–16 allowed).
  - Parent View is wrapped in the gate and gains a "Manage children" button.
  - `/profile` now redirects to "Who's playing?".
- **Home:**
  - A child chip in the top-left (avatar and name) opens "Who's playing?".
  - The chip is capped at 96px so it clears the centred Mama Bear badge at 320pt; longer names truncate.
  - The "Not {name}? Switch profile" link is gone.
- **Launch routing (`app/index.tsx`):**
  - No children → setup.
  - One child → Home.
  - Two or more → "Who's playing?".
  - It waits for the family to load first, so it never routes on the empty default.

**Judgment calls:**

- **The only child can't be removed** ("A family needs at least one child. Add another child before removing this one."). This avoids a family with nobody to play as.
- **Removing a child today deletes only the profile.** Progress, streak and stickers are still stored per device until Epic 31, so there is no child-specific data to delete yet. The warning text describes the behaviour once Epic 31 lands.
- **Parent View says "Everyone's practice on this device (per-child reports coming soon)"** when there are 2 or more children, rather than labelling shared per-device numbers with one child's name. Epic 32 replaces this.
- **New children start on an avatar no sibling uses**, so "Who's playing?" doesn't show identical tiles by default.
- **The gate only forwards to known parent screens** (`/parent`, `/children`, `/child-edit`). Any other `next` value falls back to Parent View, and this is tested.
- **Remove child is not Tomato red**: a white button, since red means "wrong answer" to the children. Cancel appears at the top and under the keypad.

**Verification:**

- `npm test` passes 214/214 (37 new). `npx tsc --noEmit` is clean. The web export builds (2.23 MB, up from 2.19 MB).
- A 35-step headless-Chrome run at 320×568 passed with no page errors. It covered:
  - setup, including a mismatched PIN and an empty form;
  - the PIN stored hashed;
  - the Home chip;
  - the gate with wrong and right PINs;
  - adding a second child;
  - re-lock after returning Home;
  - "Who's playing?" on relaunch, switching child, and the chip opening it;
  - remove: warning, cancel, wrong PIN, right PIN, active child moving, and the last child refused;
  - Forgot PIN: wrong answer, reset, old PIN rejected, new PIN accepted;
  - migration from a legacy `profile`: straight to Home, id kept, no PIN, key kept, PIN created on first parent visit.
- `npm run smoke:layout` still passes for both games at all three sizes.
- **Not done:** a real-device test (the PIN pad and forms on a phone keyboard and notch), and tablet screenshots of the new screens.

---

### Epic 31 — Per-Child Data (Progress, Streaks, Stickers, Settings)

#### Objective

Give each child their own progress, streak, sticker album, and game settings, so siblings never mix results. This is the "per-child" step architecture 27.2 prepared for with the `dailyRewardsKey(profileId?)` seam.

#### User Story

As a parent of two children, I want each child's words, streak, and stickers kept separate, so one child's practice never shows up as the other's.

#### Acceptance Criteria

- **Per child:** progress (sessions, word stats), daily streak and sticker album, selected word list, selected game, selected challenge mode, and Final Test results (new — results aren't saved anywhere today; see Epic 32).
- **Shared by the family:** custom word lists (any child can play any list) and parent settings.
- Switching child (Epic 30) immediately shows that child's streak badge, stickers, selected list/game/mode, and progress. No restart is needed.
- Playing as child A never changes child B's data, verified by a test that plays as one child and checks the other is untouched.
- **Migration:** an existing single-profile install keeps all its current progress, streak, and stickers, now attached to the first child. Migration runs once, is safe if the app is killed partway through, and never deletes the old keys until the new ones are written.
- Removing a child (Epic 30) deletes only that child's data.

#### Tasks

- Scope every per-child store key by child id: `progress-store`, `daily-rewards-store` (pass the active child id into the existing `dailyRewardsKey`), `game-mode-store`, `game-selection-store`, and the selected-list part of `word-list-store`.
- Reload the per-child stores when `activeChildId` changes.
- Add per-child Final Test result storage (date, list, words, pass/fail, score).
- A one-time, versioned migration from the per-device keys to the first child's keys, with tests.

#### Open Questions

- Should each child have their own private custom word lists as well as the shared ones? **Recommendation:** shared only, for now.

#### Depends On

Epic 30.

#### Revised: Implemented

All acceptance criteria are met in the web build. No real-device test was done; verification was unit tests plus headless Chrome against the web export.

What landed:

- **Per-child keys (`src/stores/child-data-logic.ts`, pure, unit-tested):**
  - `childKey(base, childId)` gives `<base>.child.<id>`. Daily rewards keep the existing `dailyRewardsKey(childId)` seam (`dailyRewards.v1.profile.<id>`).
  - `childDataKeys(childId)` lists every key a child owns, and is what removal deletes. It never contains shared keys (`word-lists.custom`, `family.v1`).
- **Stores:** `progress-store`, `daily-rewards-store`, `game-mode-store`, `game-selection-store` and the selected-list part of `word-list-store` now each hold a `loadedChildId` and expose `loadForChild(childId)` (`loadSelectedForChild` for lists). Every write goes to the loaded child's key. Custom word lists stay shared by the family.
- **Switching with no restart (`src/stores/per-child-data.ts`):** `startAppData()` runs once from `app/_layout.tsx`: family, shared lists, migration, then the active child's data. It then subscribes to `activeChildId`, so switching, removing the active child, and adding the first child all reload the per-child stores at once. A reload first resets the stores synchronously, so the previous child's data is never visible or written under the new child. A stale async load for an earlier child is discarded (tested).
- **Final Test results (`final-test-store.ts`, `final-test-results-logic.ts`):** each finished test records date, list id and name, per-word result, pass/fail and score under `finalTests.child.<id>`, newest first, capped at 100. Recorded from `FinalTestScreen`. Epic 32 reads it.
- **Removing a child:** `family-store.removeChild` deletes that child's keys after the family change is committed, so a removed active child has already been swapped out of the stores.
- **Parent View:** shows "How {name} is doing" for the active child in all cases. The "Everyone's practice on this device" text is gone. No child switcher (Epic 32).

Migration design:

- **Pure planner** `planPerChildMigration`: current stored values plus the child ids in, a list of writes, a marker write and a list of deletes out. The executor (`migratePerChildData`) applies them in that order, so a kill at any point loses nothing.
- **Target:** the first child in the family. For a legacy install that is the old profile's id; Epic 30 kept it.
- **Moved keys:** `progress.sessions`, `progress.wordStats`, `dailyRewards.v1`, `game-mode`, `selected-game`, `word-lists.selectedId`.
- **Versioned:** `perChildData.migratedVersion` is written after the new keys. Once it is set, data is never copied again, only leftover legacy keys from an interrupted cleanup are deleted. This stops a removed first child's data from being resurrected.
- **Safe to re-run:** a write never overwrites a per-child key that already exists.
- **Legacy `profile` key:** deleted only when `family.v1` is confirmed in storage.
- **Fresh install:** with no children, nothing happens. With a first child and no legacy data, only the marker is written.

Judgment calls:

- A selected list that no longer exists, or a child with none, still gets a random built-in list, as before. A newly added child therefore starts with their own random list, Honey Pot Flick, and Easy.
- Writes made while no child is loaded (before setup) are dropped rather than stored under a made-up key.
- The marker is its own key rather than a field in `family.v1`, so the family blob's schema is untouched.

Verification:

- `npm test`: 231 passing (214 before; 17 new across `child-data-logic.test.ts`, `final-test-results-logic.test.ts` and `per-child-data.test.ts`). The last file runs the real stores over an in-memory `localStorage`, including "playing as child A leaves child B untouched", "removing a child deletes only their keys" and the migration end to end.
- `npx tsc --noEmit` clean. `npx expo export --platform web` builds. `npm run smoke:layout` passes (it seeds a legacy profile, so it goes through migration).
- Headless Chrome end to end (28 checks, no page errors): two children with separate streak, stickers, mode and progress; switching on Home updates the streak badge, album and mode with no reload; a Final Test as one child is stored under that child only and the other child's keys are byte-for-byte unchanged; removing a child deletes only their keys and keeps the shared lists; a legacy single-profile install keeps its progress, streak, stickers, mode, game and list under the first child, loses the old keys and the `profile` key, and a second launch changes nothing.

Not met or left out: nothing in the acceptance criteria. Not done: real-device testing, and any UI for Final Test history (Epic 32).

---

### Epic 32 — Parent Reports Per Child

#### Objective

Let the parent see one child's details and reports at a time, switching between children in the parent area.

#### User Story

As a parent, I want to pick one of my children and see how they are doing, so I know who needs help with which words, without their results being mixed together.

#### Acceptance Criteria

- Parent View (behind the parent gate) has a **child switcher** at the top: avatar + name chips, one child selected at a time. It opens on the child who is currently playing, and remembers the last child viewed.
- Switching children updates every section to that child only. No combined family totals in this epic.
- **Report sections for the selected child:**
  - **Summary:** sessions this week, total words completed, accuracy (correct vs. missed).
  - **Tricky words:** words missed most, with the existing "make a Tricky Words list" action (the new list is created for the family and selected for this child).
  - **Recent sessions:** date/time, game, words completed.
  - **Streak:** current streak, longest streak, and whether it's resting (same non-punishing wording as the child-facing UI; never a "0").
  - **Stickers:** collected count per collection (e.g. "Core 12 / 50 · Holiday 2 / 20").
  - **Final Test history:** date, list, result.
  - **Most-played game:** Honey Pot Flick vs. Bee Line.
- A clear empty state for a child with no play yet ("Nothing yet — {name} hasn't played a round").
- "Clear word stats" affects only the selected child, and its confirmation names the child.
- Readable on a 320pt-wide phone; long word lists scroll inside their own section.

#### Tasks

- Restructure `ParentScreen.tsx` around a selected child id, with a child-switcher component.
- Pure, unit-tested report helpers (sessions per week, accuracy, most-played game) in a `parent/logic` module.
- Record which game each session was played in (sessions don't store this today).

#### Open Questions

- "Time spent practising" (spec Section 10) needs session end times, which aren't recorded. **Recommendation:** a later epic.
- A family overview comparing children side by side? **Recommendation:** no. Comparing siblings can feel unfair to children; one child at a time is the brief.

#### Depends On

Epics 30 and 31.

#### Revised: Implemented

All acceptance criteria are met in the web build. No real-device test was done; verification was unit tests plus headless Chrome against the web export.

What landed:

- **Per-child reports without changing who is playing.** `features/parent/data/child-report-storage.ts` reads any child's progress, daily rewards and Final Tests straight from their keys (`loadChildReport`). Nothing swaps the live stores and `activeChildId` is never touched. Parent View is now built around a viewed child id.
- **Child switcher** (`ChildSwitcher`): wrapping avatar + name chips, at least 44pt tall, one selected. It opens on the active child and remembers the last child viewed in memory (`viewed-child-store.ts`).
- **Sections for the viewed child:** Summary (sessions this week, words spelled, accuracy), Streak, Stickers, Most-played game, Words to practice, Recent sessions, Final Test history. The empty state reads "Nothing yet — {name} hasn't played a round".
- **Pure helpers** in `features/parent/logic/report-logic.ts` (injectable "now" and timezone offset): `sessionsThisWeek`, `accuracy`, `trickyWords`, `mostPlayedGame`, `streakSummary`, `stickerCounts` / `formatStickerCounts`, `finalTestHistory`, `parseChildReportData`, `resolveViewedChildId`.
- **Sessions record their game.** `SessionRecord.game` is set by `startSession(game)` from Honey Pot Flick, Bee Line and the Final Test. Older records have no game: they show as "Unknown game" and are not counted towards the most-played game.
- **Clear word stats and Tricky Words** act on the viewed child. Clearing rewrites only that child's word-stats key (through the live store when that child is the loaded one). The confirmation names the child. The Tricky Words list is created for the family and selected for the viewed child only.
- Streak wording reuses `getStreakStatus` and the child-facing captions; a "0" streak is never shown (lapsed and new read as a fresh start). Tomato is only used for miss counts. Sections with long lists (tricky words, sessions, Final Tests) scroll inside a 260pt-high area.

Judgment calls:

- **"Remembers the last child viewed"** is in memory and cleared when the parent area re-locks (every Home visit), so a new visit opens on whoever is playing, while a trip to Manage children or the list editor and back returns to the same child. Nothing is stored on disk.
- **"This week"** is a rolling 7 local days including today, so the number does not reset on a Monday.
- **Accuracy** is correct vs missed flicks over the stored sessions (the last 50), and says "recent rounds". **Words spelled** is the sum of word stats, as before, so it drops if word stats are cleared.
- **Final Test sessions** are recorded with game `final-test`, shown as "Final Test" in Recent sessions and not counted in most-played (a Final Test is not a game choice).
- **Most-played tie** reads "Both games equally".
- **Stickers** show "Stickers N / M" using the single placeholder catalog. `stickerCounts` groups by an optional `collection` on catalog entries, so Epic 34 only needs to add that field to get "Core 12 / 50 · Holiday 2 / 20".
- **Final Test wording** for a not-yet-passed test is "Keep practising · 6 / 10".
- The Back button on Parent View got a test id and button role, and the title no longer wraps at 320pt.

Verification:

- `npm test`: 257 passing (231 before; 26 new: 25 in `report-logic.test.ts`, 1 in `per-child-data.test.ts` for the recorded game).
- `npx tsc --noEmit` clean. `npx expo export --platform web` builds (into a scratch folder). `npm run smoke:layout` passes.
- Headless Chrome end to end (43 checks, no page errors) with three children: each child's sessions this week, words, accuracy, streak (active, and resting with longest), stickers, most-played game, tricky words and Final Tests are their own; switching the report child leaves `activeChildId` and Home's "playing as" unchanged; Mia shows the empty state; the last viewed child survives Manage children and a fresh visit opens on the active child; clearing stats for Pip leaves Hoots's stats and both children's sessions byte-for-byte unchanged and the confirmation names Pip; a Tricky Words list made while viewing Pip is selected for Pip only. Screenshots checked at 320x568 and 375x667; no horizontal overflow and every button at least 44pt at 320.

Not met or left out: nothing in the acceptance criteria. Not done: real-device testing, time spent practising (needs session end times), and an e2e check of the "viewed child is also the loaded child" branch of Clear/Tricky actions (it goes through the existing store methods).

---

---

### Epic 37 — Fix Bee Line Touch on Phones (P0)

#### Objective

Bee Line doesn't respond to touch on a real phone, so the game can't be played. Honey Pot Flick, which also uses drag gestures, works on the same phone. Find the cause, fix it in every mode, and add a check so this can't ship broken again without anyone noticing.

#### What's Wrong (Reported)

- On a phone, touching the Bee Line letter tiles does nothing. It passed every check in the web build (Epics 19.5, 21, 23, 29), so the problem is specific to native.
- Suspects found by reading the code. Confirm or rule out each one; don't assume:
  1. **Gesture objects are re-created on every render.** `BeeLineScreen.tsx` builds a new `Gesture.Pan()` inline for the head and for each tile on every render. On native, react-native-gesture-handler can drop or reset a gesture whose object changes mid-touch. The screen re-renders often (timers, animations, score). Honey Pot Flick's tiles render far less often.
  2. **Coordinate mismatch.** Tile positions come from `measureInWindow` on the field, and the touch uses `event.absoluteX/absoluteY`. On Android with edge-to-edge and a translucent status bar these can disagree by the status-bar height, so every touch "misses" its tile.
  3. **A view covering the field** (fuse, overlays, the score popup or the bee rider) intercepting touches on native, where `pointerEvents` behaves differently from web.
  4. **Easy mode (tap):** check whether the `Pressable` tiles respond. If Easy works and Hard and above don't, the cause is the pan gestures.

#### User Story

As a child, I want to touch and steer the letters in Bee Line on my phone, so I can actually play it.

#### Acceptance Criteria

- On a real Android phone (Expo Go), all four modes are playable start to finish: Easy (tap letters in order), and Hard, Crazy! and Impossible!! (drag the first letter and steer the snake through the rest).
- Wrong-order and wrong-letter mistakes, the scatter, the timeout firework and the next-word flow all still work on the phone.
- The cause is written down in the notes, and the suspects above are each marked confirmed or ruled out.
- A regression guard: a unit test for any coordinate-conversion fix, and stable (memoised) gesture objects if suspect 1 is the cause.
- Honey Pot Flick still works (no shared-code regressions).
- Web build and `npm run smoke:layout` still pass.

#### Tasks

- Reproduce on the phone through the dev server and add temporary logging of gesture start and update coordinates against tile positions.
- Fix the cause or causes. Likely fixes: build gestures once with `useMemo` (or a per-tile component that owns its gesture), and convert touch coordinates into the same frame as the tile positions.
- Add the regression tests.
- Remove the temporary logging.

#### Open Questions

- None for product. Engineering needs the product owner's phone for the final check, so batch it with Epic 38's checks.

#### Depends On

Nothing. Do this first.

#### Revised: Implemented

**Cause (found on the product owner's Android phone, with temporary logging streamed to the dev-server log):**
- On Android in Expo Go (edge-to-edge), window measurements and touch coordinates disagree by a constant ~40–50pt. The game container measured at `y = -37`, and a tap landing 12pt inside the **N** tile's top edge was placed ~50pt away from where the measurements put it.
- **Easy mode** uses `Pressable` tiles. Pressable uses those measurements to decide whether the finger is still on the tile when it lifts. With the offset, any tiny finger movement counted as "slid off", so it cancelled the press: the log showed `pressIn`/`pressOut` on N but `onPress` never fired. On web the two coordinate systems agree, which is why every web check passed.
- **Hard and above** were fine. The first touch resolves without coordinates, and steering only uses finger *movement* (`stepSteering` deltas), so a constant offset cancels out. The product owner confirmed Hard drags correctly on the phone.

**Suspects from the spec:**
1. Gesture objects re-created every render: **ruled out** (Hard works on the phone).
2. Coordinate mismatch: **confirmed** (the cause, as above).
3. A view covering the field: **ruled out** (touches reached the tile's own Pressable).
4. Easy tap vs. pan: **confirmed** that only Easy was broken.

**What landed:**
- `BeeLineScreen.tsx`: Easy tiles collect on `onPressIn` (touch-down) instead of `onPress`, with a comment explaining why. Touch-down doesn't depend on the measurement check, and an instant pickup suits small children.
- `snake-trail.test.ts`: a regression test showing steering produces identical head positions whatever constant offset the finger coordinates carry (−37.33 and +51 vs 0). If anyone later converts drag input through absolute window coordinates, it fails.
- The temporary `[BL-DIAG]` logging was removed.

**Verification:** `npm test` 257 → 258 passing. `npx tsc --noEmit` clean. Web export builds, and `npm run smoke:layout` passes at all three sizes and in all modes. `/code-review` (low) found nothing. **Phone (Android, Expo Go):** the product owner confirmed Easy taps now collect letters, and Hard drag works.

**Judgment call:** Easy stays snake-free (tap → letter flies to the word strip), as specified in Epic 14. The product owner expected a snake in Easy at first. Whether Easy should get a gentle snake is recorded as an open product question, not changed here.

Not met or left out: nothing in the acceptance criteria except the full phone replay of Crazy!/Impossible!! (mistakes, scatter, timeout firework) and a fresh Honey Pot Flick pass, which were not re-tested by hand after the fix. The fix touched neither, but they're carried to tech debt. Not done: fixing the underlying Android measurement offset app-wide (see tech debt: it may also shift Honey Pot Flick's aim).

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

#### Revised: Implemented

**What landed:**
- **Exit crash fixed.** The Exit buttons and `handleExitApp` (the web-only `window.location.href` trick that threw on the phone) are gone from both game screens.
- **One shared Back button** (`src/shared/ui/BackButton.tsx`), top-left on every screen except Home. Where it goes comes from one table, `src/shared/lib/navigation/back-navigation.ts` (`getBackAction`), with tests. A test also fails if a route file in `app/` has no back rule.
- **Android hardware back** (`useHardwareBack`) does the same as the on-screen Back while that button is showing. On Home, first-time setup and "Who's playing?" at launch (nothing to go back to), it asks "Leave Mama Bear's Spelling Bee?" first. It steps back inside the PIN steps (confirm → create, reset → enter) and cancels an open "clear words?" (Parent View) or "delete list?" (list editor) confirm, instead of leaving the screen. The Sticker Album modal closes on back, as before.
- **Home Exit:** a small "Exit" chip, top-right, Android only (`canExitApp`). It asks before closing (`BackHandler.exitApp()`). Hidden on iOS and web.
- Back on Final Test and Instructions moved into the normal layout flow; at the new 44pt height it was covering the title.
- Found while verifying on SDK 58: "Who's playing?" redirected before the saved family loaded, so a cold open bounced through setup to Home. It now waits for the family, as Home and launch already did.

**Audit (screen → Back goes to · Exit?):**

| Screen | Back | Exit |
|---|---|---|
| Home | — (hardware back asks to leave) | Android only, with confirm |
| First-time setup | — (hardware back asks to leave; steps back from "Enter the PIN again") | No |
| Who's playing? | Home (hidden at launch when no child is picked; hardware back asks to leave) | No |
| Honey Pot Flick, Bee Line, Final Test | Home | No |
| Word Lists, Instructions, Parent View, Parent gate | Home | No |
| List editor (and its "not found" state) | Word Lists | No |
| Manage children | Parent View ("← Cancel" on the remove-child step) | No |
| Add/Edit child | Manage children | No |
| Sticker Album (modal on Home) | Closes back to Home | No |

**Judgment calls:**
- Every Back now reads "← Back". It used to say "← Parent View" or "← Children" in places. The remove-child confirm step keeps "← Cancel".
- Home's Exit is visible to children, small and with a confirm (the epic's recommendation).
- The 📚 Word Lists button stays on game screens. It goes forward, not back.
- In the PIN steps the hardware back key steps back one step, while the on-screen Back leaves the gate for Home.
- The game screens keep their compact top-bar look for Back (the shared button takes their style) so the game layout didn't change.

**Also in this session:** Expo SDK 54 → 58 (separate commit). The phone's Expo Go only runs the latest SDK. It brought React Native 0.88, React 19.3 and TypeScript 6, plus small type fixes.

**Verification:** `npm test` 258 → 265 passing. `npx tsc --noEmit` clean. `expo-doctor` 20/20. Web export builds and `npm run smoke:layout` passes at all three sizes and in all modes. A headless Chrome script tapped Back on every screen at 375×667 and 320×568, including through the PIN gate into Manage children and Edit child: 88/88 checks passed (one Back per screen, no Exit on web, the right destination, no page errors). I looked at the screenshots of every changed screen. `/code-review` found 4 issues (hardware back on PIN steps, Who's playing at launch, the inline confirms) and 2 nits; all fixed. The Android bundle builds. Because SDK 58's Metro can't build from the OneDrive folder (see tech debt), the SDK 58 checks and the phone test ran from a copy of the project outside OneDrive. **Phone (Android, Expo Go, SDK 58, 2026-11-26):** the product owner confirmed Exit works and the other screens show only a Back button.

Not met or left out: the hardware back key wasn't explicitly confirmed screen by screen on the phone, and nothing was tried on iOS (both carried to tech debt). Not done: the project still lives in OneDrive, where SDK 58 can't build.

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

#### Revised: Implemented

**What landed:**
- **`getChildFormStatus({ name, birthMonth })` → `{ ready, missing[], hint }`** in `family-logic.ts`, with tests. Also `canAddChild` and one `MAX_CHILD_NAME_LENGTH` constant shared by the validator, the status check and the text box.
- **Child form (`ChildForm.tsx`, used by setup and Add/Edit Child):** Name and Birth month are labelled "· required". Until both are valid, the button is grey (new theme token `inactive`), can't be tapped, and is announced as disabled. Under it, one line says what's missing ("Add a name and birth month to continue.", "Add a name to continue." or "Choose a birth month to continue."). When ready it turns green and the line disappears. Store errors still show inline after tapping.
- **Duplicate names are now rejected** ("There's already a child called Ava. Try a nickname!"), ignoring case and spacing. The epic assumed this check already existed; it didn't. Edits only check when the name changes, so a family that already has two children with one name can still edit them.
- **"Your family" step in first-time setup (`ParentSetupScreen.tsx`):** after the first child is saved, setup lists the children (avatar and name), with a big "+ Add another child" and "Done, let's play!". Add another opens a fresh form (with Cancel) and comes back. At 6 children the add button is replaced by a short note. "Done" follows launch routing: 1 child → Home, 2+ → "Who's playing?". Each new sibling starts with an avatar nobody has yet. The Android back key on "Add another child" returns to "Your family".
- **Manage children** now says "+ Add another child".
- **Fixed in passing:** the parent gate and setup decided "is there a PIN yet?" before the saved family had loaded. On a cold open (for example a web refresh on the gate) the gate offered to *create a new parent PIN*, which would let anyone replace it. Both now wait for the saved family.

**Judgment calls:**
- The setup form's button now says "Add child" (it used to say "Let's play!" and go straight Home); "Done, let's play!" is on the family step.
- "Done" with 2+ children goes to "Who's playing?" (the epic's recommendation).
- Duplicate names are blocked, since the spec's example error didn't exist yet.
- Step labels: "Step 1 of 2 · Grown-up PIN", "Step 2 of 2 · Add your child", then "All set · Your family".

**Verification:** `npm test` 265 → 277 passing. `npx tsc --noEmit` clean. Web export builds and `npm run smoke:layout` passes. A headless Chrome script ran the whole setup at 375×667 and 320×568: 56/56 checks passed. It covered the empty, partly filled and ready form (button colour, disabled state, hint text); the family step with 1, 2 and 6 children; Cancel; duplicate name shown inline; Done → Home (1 child) and → Who's playing (2+); Manage children wording; and Add Child's form readiness. Epic 38's Back-navigation script still passes 88/88. I looked at screenshots of the empty, partly filled and ready form, the family step with 1, 2 and 6 children, and Manage children. `/code-review` found 4 important issues and 4 nits. Fixed: editing an existing same-name pair, setup jumping to Home if the store update and step change don't land in one render, names differing only in spacing, and the 24-letter limit repeated in 3 places. Left (see tech debt): a blank screen if the saved family can't be read, and the family step being skipped if the app closes mid-setup. The Android bundle builds. Not tried on a phone. All checks ran from a copy outside OneDrive (SDK 58 can't build in OneDrive).

Not met or left out: nothing in the acceptance criteria. Not done: phone check of the new setup flow and form on Android and iOS; recovering from an unreadable saved family; resuming "Your family" after the app closes mid-setup.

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

#### Revised: Implemented

**What landed:**
- **Word Lists (`WordListsScreen.tsx`):** "Your lists" comes first, with its cards, the empty-state text and the "Create a new list" box, then "Built-in lists". With no custom lists, the invitation text and the create box sit at the top of the first screen. Selection, edit and delete are unchanged. New test IDs: `your-lists-section-label` and `create-list-card` (`built-in-section-label` kept). Nothing else relied on the old order.
- **Instructions (`InstructionsScreen.tsx`):** a new "🐝 How to Play: Bee Line" card directly under the Honey Pot Flick card, in the same style. Each line was checked against `bee-line.ts` and `BeeLineScreen.tsx`:
  - 🔊 listen, and the megaphone to hear it again;
  - 👆 Easy: tap the letters in spelling order; each flies up to fill the boxes (Easy is `input: 'tap'`);
  - 🐍 Hard and up: drag the first letter (the bee's head) into the next letters, and the snake grows (`input: 'drag'`, `showTowedTrail`);
  - 🙃 wrong order: a silly oops, it bounces off and the snake stays (`wrongOrderPolicy: 'keep-chain'`);
  - 🎭 Crazy! and Impossible!!: extra letters that aren't in the word, and bumping one scatters the snake (3 and 5 decoys, `wrongLetterPolicy: 'break-chain'`);
  - 🧨 Impossible!!: the letters move every try, and finish before the fuse burns out (`randomizePositionsPerAttempt`, `timer`).
  - The "Game Modes" card is unchanged.
- **Small fix from review:** the child form's hint now says "Use a shorter name (24 letters or fewer)." when a saved name is over the limit, instead of "Add a name to continue." (Epic 39 follow-up.)

**Judgment calls:**
- The spec's line "a wrong letter or wrong order means a silly oops" was split, because the code treats them differently: wrong order bounces off and the snake stays; an extra letter scatters the snake. The extra-letter warning covers Impossible!! as well as Crazy!, since both have them.

**Verification:** `npm test` 277 → 278 passing. `npx tsc --noEmit` clean. Web export builds and `npm run smoke:layout` passes. A headless Chrome script at 375×667 and 320×568 passed 36/36 checks. It checked the order (Your lists, then the create box, then Built-in, with and without a custom list), that the create box is on the first screen, and that select, edit and delete still work. On Instructions it checked the Bee Line card sits between Honey Pot Flick and Game Modes and mentions each mechanic, with no page errors. Epic 38's Back script (88/88) and Epic 39's setup script (56/56) still pass. I looked at screenshots of Word Lists (empty and with a custom list) and the Instructions card at both sizes. `/code-review`: fixed the card wording and the overlong-name hint. The rest were Epic 39 items already in tech debt. No phone check needed: no gestures, navigation or platform APIs changed. Checks ran from a copy outside OneDrive.

Not met or left out: nothing. Not done: none.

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

#### Revised: Implemented

Built by the senior-software-engineer agent, then reviewed and finished in the main session.

**What landed:**
- **`src/data/rewards/streak-tuning.ts`** (new): `GRACE_DAYS_BY_AGE` (5 and under → 14, `Infinity` → 7) and `DEFAULT_GRACE_DAYS = 14`, with a comment on how to edit them and when changes apply. The values are marked as placeholders.
- **`daily-rewards-logic.ts`:**
  - The spent-down `graceRemaining` pool is replaced by `graceDays`: the allowance stamped on the streak each time the child plays, from their age that day.
  - `applyCompletedSession` keeps the streak while the missed days are no more than `graceDays`, then re-stamps it, so the allowance resets on every play. `getStreakStatus` uses the same number, so Home and the album show "resting" for exactly the window the recording logic allows.
  - New pure `graceDaysForAge`, `graceDaysOnDay` (uses `getAge`) and `migrateDailyRewards`. `DAILY_REWARDS_SCHEMA_VERSION` goes to 2.
- **`daily-rewards-store.ts`:**
  - A v1 save is migrated on load and written back straight away, so its allowance is fixed once.
  - A corrupt save falls back to a fresh start instead of leaving the child's rewards stuck loading.
  - Plays pass the child's age-based allowance.
- **Parent View:**
  - `report-logic.ts` and `child-report-storage.ts` run the same migration when reading storage directly.
  - A new tappable prompt, "🎂 Add {name}'s birth month and year so their streak rest days match their age", appears for a child with no age and opens Manage children.
- **Migration:** v1 → v2 keeps `current`, `longest`, `lastPlayedDay` and the album. It replaces the pool with the allowance for the child's age on `lastPlayedDay`, so a v1 save that had used up its old pool is no longer penalised. It's idempotent.

**Judgment calls:**
- Unknown age (no birth month/year) uses `DEFAULT_GRACE_DAYS` (14), the generous end.
- The allowance (not the age) is stored with the streak, so status needs no profile. A birthday mid-break never shortens it, and a config change or a newly added birthday applies from the child's next play.
- No per-child override (the epic's Recommendation).
- The long-nap "resting" copy is unchanged (optional UX call).
- The storage key stays `dailyRewards.v1…`; the version lives in the saved data.

**Verification:** `npm test` 278 → 299 passing. `npx tsc --noEmit` clean. Web export builds and `npm run smoke:layout` passes. The agent's headless Chrome script passed 44/44 at 375×667 and 320×568. It seeds a 5-year-old and an 8-year-old and checks the 14/15/16-day and 7/8/9-day boundaries, v1 saves, the Home chip, the album banner and the Parent View streak headline, with no "0" streak and no page errors. Regression scripts still pass: Back navigation 88/88, setup 56/56, Word Lists/Instructions 36/36. I looked at screenshots of the resting chip, the lapsed state, the album nap banner, the Parent View streak card and the new age prompt. `/code-review`: fixed 1 important issue (a migrated save was only held in memory, so a birthday added mid-break could shorten it), 1 pre-existing one (corrupt saves threw on load) and 2 nits (a comment on when tuning changes apply, and an old test fixture). Checks ran from a copy outside OneDrive.

Not met or left out: nothing. Not done: phone check of the resting chip and album banner; the optional long-nap copy.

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

#### Revised: Implemented

Built by the senior-software-engineer agent, then reviewed and finished in the main session. The product owner approved the 50-sticker list and the milestone catch-up on 2026-12-04.

**What landed:**
- **`sticker-catalog.ts`:**
  - Restructured into `STICKER_COLLECTIONS` (one row: `core`, "The Buzz Gang", a placeholder name) and 50 stickers in rarity order: 30 common, 14 rare, 6 milestone. Each has an id, name, caption, rarity, collection and a placeholder emoji.
  - All 7 old ids are kept with their original rarity, and a test checks this. The file comment says ids are never renamed or reused.
- **`sticker-tuning.ts`** (new, placeholders): `DAILY_RARITY_WEIGHTS` (80/20), `MILESTONE_STICKERS` (3, 7, 14, 30, 60 and 100 days, each mapped to a sticker), `DAILY_STICKER_COLLECTION` and `MYSTERY_PREVIEW_COUNT` (5).
- **`sticker-earning-logic.ts`** (new, pure, tested with an injectable random source):
  - `pickDailySticker` chooses a rarity by weight, then an unearned non-milestone `core` sticker. If a rarity has run out, it uses the other. Once everything is earned it hands out duplicates (×N badge).
  - `milestonesReached` returns every milestone whose day is at or below the streak and not yet owned. Milestones are kept forever.
  - `awardForPlay` gives the day's sticker, then any milestones on top.
- **`daily-rewards-store.ts`:** uses `awardForPlay` instead of the placeholder `awardSticker`. Epic 33's migration, write-back and corrupt-save fallback are unchanged.
- **Album (`sticker-album.ts`, `StickerAlbumScreen.tsx`):**
  - One section per collection, each with its own "N of M collected". A new collection appears with data only, and a test proves it.
  - The day-one album is collapsed. It shows the earned stickers, 5 mystery slots and the next milestone to reach (the streak goal), with a "+ N more to discover" / "Show fewer" button (48pt). When 5 or fewer are left to find, it shows everything.
- **Parent View:** sticker counts now use the album's collection names and order (it will read "The Buzz Gang 12 / 50 · …" once holidays land). It skips unlisted collections exactly as the album does.
- **Schema:** no change. The saved album is still `earned` keyed by id, so no migration was needed and every earned sticker survives.

**Judgment calls:**
- The album starts collapsed rather than as a wall of 50 grey slots. The full grid is one tap away.
- The next milestone is always visible when collapsed (from review), so the streak goal shows from day one.
- The daily pick only draws from `core`, so holiday collections (Epic 35) won't change normal days.
- The ×N duplicate badge is kept (the spec's default).
- **Milestone catch-up:** a child already on a long streak earns every passed milestone at their next play (for example, 4 at once at 30 days). Approved by the product owner.

**Verification:**
- `npm test` 299 → 338 passing. `npx tsc --noEmit` clean.
- Web export builds and `npm run smoke:layout` passes.
- The album headless Chrome script passed 113/113 at 375×667 and 320×568. It seeds an empty album, day one, partly full, almost full, and all earned with duplicates, and checks section counts, collapse/expand, the toggle text, ×N badges, the caption popup, no horizontal overflow and the Parent View counts.
- Regression scripts all pass: Back navigation 92/92 (the script was recreated and now also opens and closes the Sticker Album), streaks 44/44, setup 56/56, Word Lists/Instructions 36/36.
- Screenshots I looked at: the day-one album collapsed and expanded, partly full at 320, all earned, the bottom of the expanded album at 320, and Parent View counts.
- `/code-review` found no blocking bugs. Fixed: the hidden next milestone and Parent View labels. Noted: the silent milestone catch-up (approved) and the stale expanded state (minor, left).
- Checks ran from a copy outside OneDrive.

Not met or left out: nothing. Not done: real sticker art (emoji placeholders); a "new sticker!" reveal when one is earned; milestone slots don't say which streak day unlocks them.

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

#### Revised: Implemented

On 2026-12-08 the product owner approved the 20 holiday stickers below, agreed that holiday stickers can't be earned once the window closes, and asked to rename the core set (chosen: "The Buzz Bunch").

**What landed:**
- **`sticker-catalog.ts`:**
  - 5 holiday collections, each with an optional `window: { start, end }` (`'MM-DD'`, the device's local date, both ends included).
  - 20 holiday stickers, 3 common and 1 rare per holiday.
  - `STICKER_CATALOG` is now the core stickers plus the holiday ones.
  - The core set is renamed from "The Buzz Gang" to "The Buzz Bunch".
- **`sticker-earning-logic.ts`** (pure, tested):
  - `isInWindow` handles windows that cross New Year. Also added: `activeCollections(today)` and `pickHolidaySticker`.
  - During a window, `awardForPlay` gives one of that holiday's unearned stickers first, with the same 80/20 rarity weights as the core draw. Once all 4 are earned it goes back to the core draw. Holiday stickers are never given twice. Milestones still come on top.
- **Album:**
  - Each holiday section has a note: "Here now, until 30 December!" (gold) while it's on; "Comes back in October!" when it isn't. If the holiday starts or has just ended this month, it reads "Starts on 31 December!" or "Back next December!".
  - The holiday that's on moves to the top of the album.
  - Tapping a mystery holiday sticker says when it can be found.
- **Parent View** counts list each holiday collection after the core set.
- **Schema:** no change. Earned stickers are still keyed by id, so no migration was needed.

**Judgment calls:**
- A holiday's stickers can't be earned after its window closes (the epic's recommendation, agreed by the product owner). Holiday stickers already earned are kept forever.
- The holiday that's on today moves to the top of the album, so a child sees it first.
- Holiday picks use the core rarity weights, so a holiday's rare sticker really is rarer (from review).
- The album works out "today" when it opens. If it's left open past midnight, the notes update the next time it opens.
- The window dates are the roadmap's proposed dates, marked as placeholders the product owner can tune.

**Verification:**
- `npm test` 338 → 360 passing. `npx tsc --noEmit` clean.
- The web export now builds in place in the OneDrive folder again, and `npm run smoke:layout` passes.
- A headless Chrome album script passed 96/96 at 375×667 and 320×568. It faked 5 dates (8 Dec, 31 Dec, 1 Jan, 20 Oct, 15 Jun) and checked section order, the notes, counts, the mystery popup text, no sideways overflow and no page errors.
- Screenshots I looked at: Winter on (8 Dec), the core section collapsed at 320, Halloween and Winter "away" notes (15 Jun), and the mystery holiday popup at 320.
- `/code-review` found 7 nits. Fixed 6:
  - a note naming the month we're already in;
  - a "Play today" promise after the child had already played;
  - the holiday rare not being rarer;
  - a "9pm local" test that didn't use local time;
  - the tech-debt name;
  - the placeholder marker on the windows.
  Left: the album open past midnight.
- No phone check was needed before finishing: no gestures, navigation or platform APIs changed.

Not met or left out: nothing. Not done: holiday sticker art (emoji placeholders); holidays for other countries (post-release); weekly special stickers (Epic 46; was numbered 44 before the 2026-12-11 renumbering); a celebration when a sticker is earned (Epic 43).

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

#### Revised: Implemented

On 2026-12-08 the product owner chose the free/paid split (the recommended one) and expo-iap over RevenueCat.

**What landed:**
- **What's paid** (`src/data/purchases/family-unlock.ts`): Bee Line, the Final Test and holiday stickers. Everything else stays free. The product id `family_unlock` is a placeholder until the store products exist.
- **Saved unlock** (`unlocks-logic.ts`, `unlocks-store.ts`): one family-wide key (`unlocks.v1`), outside the per-child data, so adding or removing children never touches it. It loads with the app's data before any child plays. A corrupt save reads as locked (Restore Purchases fixes it). No purchase check ever blocks play.
- **Store code** (`shared/lib/purchases/`): expo-iap behind a small interface. `purchase-service.native.ts` talks to the App Store / Google Play, `purchase-service.ts` is the web stand-in, and in Expo Go purchases quietly report "unavailable". No third-party service, so no purchase data leaves the device beyond the store.
- **Purchase flow** (`purchase-flow.ts`, pure and tested with a fake store): buy, restore, pending (Ask to Buy), cancel, already-owned (turns into a restore), network and unknown states. The unlock is saved before the purchase is finished with the store. At launch it quietly picks up an unlock the store already has (a reinstall, an approved Ask to Buy, an unfinished purchase). It listens for store events whenever a connection works.
- **Family unlock screen** (`/unlock`, behind the parent PIN, linked from Parent View):
  - what the unlock includes, the price from the store, Unlock and Restore purchases;
  - a short message for every outcome;
  - "this app never sees or stores your payment details";
  - a developer test switch, shown only in development builds and Expo Go.
- **What children see when locked:** no Bee Line pill (and no "Choose your game" row with one game), no Final Test button, no Bee Line card in Instructions, and no holiday stickers earned or shown. A holiday they already have a sticker from stays in the album. `/bee-line` and `/final-test` go quietly back to Home. A child whose remembered game is Bee Line plays Honey Pot Flick; their choice is kept for when it unlocks.
- The PIN gate may now forward to `/unlock`, and Back from `/unlock` goes to Parent View.

**Judgment calls:**
- **Locked content is hidden from children, not shown with a lock.** The acceptance criteria rule out any upsell on child screens.
- **Holiday stickers already earned stay visible** while locked, so nothing a child earned disappears.
- **The unlock is never taken away automatically**, not even if Restore finds nothing. With no server there's no safe way to tell a refund from a different store account, and locking a child out by mistake is worse. See tech debt.
- **A developer test switch** in development builds and Expo Go, so the paid screens can be tried without a real purchase.

**Verification:**
- `npm test` 360 → 395 passing. `npx tsc --noEmit` clean.
- Web export builds and `npm run smoke:layout` passes. The smoke check now seeds an unlock, since it plays Bee Line.
- A headless Chrome script passed 72/72 at 375×667 and 320×568. It covered:
  - locked Home, Play, direct `/bee-line` and `/final-test` links, Instructions, the album (with and without an earned holiday sticker), Parent View counts;
  - `/unlock` without the PIN (sent to the gate), the PIN, the unlock screen, Back;
  - the unlocked state, no prices or lock wording on Home, no developer switch in the store build, and no page errors.
- Epic 35's album script (96/96, now seeding an unlock) still passes.
- Screenshots I looked at: Home locked and unlocked at both sizes, the Family unlock screen locked and unlocked, and the Parent View buttons. Fixed from them: a one-option game row, "holiday stickers all year round" wording, and the unlock button looking like a child pill.
- The Android bundle builds with expo-iap.
- `/code-review` found 2 important issues and 4 nits, all fixed:
  - a purchase made after the phone was offline at launch was never heard;
  - a purchase in an "unknown" state left the button spinning;
  - reopening the screen allowed a second purchase;
  - a dropped Android billing connection needed a restart;
  - a failed save went unhandled;
  - a play recorded before the unlock had loaded.
- **The Expo Go phone check was skipped** (the product owner was tired). It's listed in tech debt.

Not met or left out: a real purchase, restore and refund haven't been tried. They need the store products set up and a development build. Not done: the Expo Go phone check, store console setup, a development build, and automatic removal of a refunded unlock (needs a server).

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

#### Revised: Implemented

Built 2026-12-11.

**What landed**

- **Theme:** `theme.ts` now holds the Honey Pop style guide:
  - the five core colours, each with its edge, soft, light and text shade;
  - the accents (plus a grey `disabled` for not-ready buttons and a see-through white `glass`);
  - the three ombres, the screen washes, the sticker-tile rule, the two illustration shades, fonts, radii and press-edge sizes.

  The Retro Arcade colours are gone. The old `colors.*` names are mapped onto the new palette so the other screens keep working until Epic 42.
- **No hard-coded colours:** `theme-colors.test.ts` scans `src/` and `app/` for hex colours outside `theme.ts`.
  - Character art (`character-roster.ts`) is exempt.
  - So are the 19 screens and components Epic 42 still has to restyle. That list can only shrink: the test fails if a listed file no longer exists or has no hex colours left.
- **Fonts:** Fredoka and Nunito are bundled via `@expo-google-fonts`. The root layout waits for them, and falls back to the system font if loading fails.
- **Building blocks** in `src/shared/ui/`:
  - `HoneyPop.tsx`: `ScreenWash`, `EdgeButton` (press edge, any core colour or an ombre), `IconButton`, `Card`, `Chip`, `ColourSwitch` and `SectionLabel`.
  - `Icon.tsx`: line icons.
  - `HoneyPopArt.tsx`: the game card art from the wireframe, the sticker star, flame, Play triangle, graduation cap, coming-soon controller and the fading honeycomb backdrop.
- **New Home:**
  - **Top bar:** player chip, "?" and the Stickers ombre pill with a count badge (hidden at 0, "99+" over 99).
  - **Greeting:** Mama Bear, "Hi {name}!" and the streak chip. A resting streak shows "zzz" on violet. New and lapsed streaks show no chip, so there's never a 0.
  - **Game carousel:** a swipe row with a violet ring and tick on the chosen game, a coming-soon card, and the "Swipe for more →" hint shown only when the cards overflow.
  - **Challenge switch:** "Wild!!" is used everywhere a child sees the fourth mode.
  - **Play and Final Test:** the honey Play button, a "Words: {list}" link (or "Pick words" when no list is chosen) and the Test-ombre Final Test.
  - **Grown-ups:** a bright green tab that opens the drawer (Progress, Word lists, Children, Family unlock, and Exit on Android). Tap or swipe up to open; tap ✕, tap the dimmed area, or drag or fling down to close. The Android back key closes it.
- **Pure logic with tests** in `src/features/home/logic/home-display.ts`: mode colours, card blurbs, the streak chip, the sticker badge, the greeting, when the carousel overflows, the drawer tiles, and the drawer open/close drag thresholds.

**Judgment calls**

- **Word lists in the drawer has no lock,** matching today: `/lists` was never PIN-gated. The drawer line reads "Locked ones ask for the PIN", and only Progress, Children and Family unlock show a lock. The wireframe says each tile asks for the PIN. Gating word lists would be a product change, so it wasn't made.
- **No `expo-splash-screen`:** the app draws nothing until the fonts load (usually a few frames) instead of holding the native splash.
- **The drawer is an overlay on Home, not a Modal,** so it can slide and be dragged. While it's open, Home is hidden from screen readers.
- **The coming-soon card is always last in the row.** At 320 wide you swipe to see it, rather than it being hidden.
- **Small tidy-ups:**
  - The game names lost their emoji (they now sit under the picture).
  - The old `StickerAlbumButton` and its now-unused streak helpers (`getAlbumStreakLabel`, `getAlbumAccessibilityLabel`) were deleted, with their 7 tests.
  - The old `colors.accent` (success feedback) maps to violet, not peach, so a right answer can't look like the peach "miss".
- **Spacing:** Home was tightened slightly against the wireframe (Mama Bear 80px, card art 86px tall) so Play shows above the Grown-ups tab on a 375×667 phone.

**Side by side with the wireframes:** Home (01) and the drawer (02) match in layout, colours, fonts and art. The differences:
- Mama Bear shows the current emoji badge until real art exists.
- The drawer subtitle wording differs (see above).
- On a tablet the content keeps a 480px column, centred.

**Verification**

- Tests went from 395 to 401: 13 new, and 7 removed with the dead streak helpers.
- `npx tsc --noEmit` is clean.
- The web export builds, and `npm run smoke:layout` passes at all 3 sizes.
- A scripted headless-Chrome run passed 149/149 checks at 320×568, 375×667 and 768×1024:
  - every Home control is present, inside the screen and ≥44px tall;
  - the "Wild!!" label, the streak chip and the Fredoka font;
  - switching the challenge and the game;
  - opening and closing the drawer, with every tile on screen;
  - Progress going through the PIN gate;
  - no JavaScript errors;
  - the variants: a locked family (no Bee Line card or Final Test), a resting streak, a new player (no chip or badge), and the album opening.
- I looked at the screenshots of Home, the drawer and the 8 screens not restyled yet (still readable on the interim colours).
- The Android bundle builds (2,131 modules, no errors).
- `/code-review` found 5 real issues, all fixed:
  - success and miss feedback looked too similar;
  - the disabled button nearly vanished;
  - a drag-to-close made the drawer jump;
  - the word-list link was missing with no list chosen;
  - TalkBack could reach Home behind the drawer.

Not met or left out: the phone check of Home and the drawer (owed by the product owner). Not done: every other screen (Epic 42); real Mama Bear art.

