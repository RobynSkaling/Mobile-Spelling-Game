# Mama Bears' Spelling Bee

A spelling game for children aged 5–10 (Honey Pot Flick and Bee Line), with streaks, a sticker album, a parent area and multiple child profiles. Offline-first: no backend, all data stays on the device.

## Stack

- Expo SDK 54, React Native 0.81, TypeScript, expo-router (routes in `app/`), zustand stores.
- Tests: Node's built-in test runner via `tsx`. No Jest. Test files sit next to their module as `*.test.ts`.
- Web export plus headless Chrome is how we check UI. There's no device or emulator in this environment.

## Layout

- `app/`: thin route files. Real screens live in `src/features/<feature>/screens/`.
- `src/features/<feature>/`: `screens/`, `logic/` (pure, tested), `components/`, `data/`.
- `src/stores/`: zustand stores. Pure rules go in `*-logic.ts` with tests; data is per child (see `per-child-data.ts`).
- `src/shared/ui/`: shared components. `src/shared/lib/`: services (speech, audio, music, sfx, crypto), `theme.ts`.
- `src/data/`: static data (characters, word lists, rewards/sticker catalog, tuning).

## Conventions

- Put game rules in pure functions in a sibling `.ts` file with a `.test.ts`. Keep React and native APIs in screens and hooks.
- Tuning numbers live in data/config, not inline, and placeholder values are marked as placeholders.
- Asset registries (`character-images.ts`, `SOUND_EFFECTS`, `MUSIC_TRACKS`) fail silently when empty: "plumbing before art."
- Use colours, spacing and fonts from `src/shared/lib/theme.ts`. Don't hard-code new colours in screens.
- Changing a stored shape means bumping `schemaVersion` and adding a migration with a test.
- Tone for kids: silly, recoverable, never punishing. Never show a "0" streak.

## Commands

```sh
npm test                                         # all unit tests
npx tsc --noEmit                                 # type check
npx expo export --platform web --output-dir <scratch>   # web build (don't overwrite ./dist)
npm run smoke:layout -- --dist <scratch>         # headless Chrome layout check at 320x568, 375x667, 768x1024
npm run smoke:layout -- --dist <scratch> --shots <dir>   # same, plus screenshots
```

## Docs

- `docs/mama-bears-spelling-bee-roadmap-and-mvp.md`: **future work only.** Product strategy plus the epics still to do.
- `docs/work-log.md`: archive of completed epics (spec plus "Revised: Implemented" notes).
- `docs/tech-debt.md`: everything completed epics left unfinished, grouped by type.
- `docs/design/wireframes/`: the approved "Honey Pop" UI redesign (style guide, screen PNGs and canvas source), built by Epics 41–42.
- `docs/music-soundtrack-design.md`: the soundtrack's sound design and the Suno prompts for each track (Epic 44).
- `docs-private/` (git submodule, private repo): architecture, UX, spec, and a mirror of the three docs above. The roadmap cites "architecture Section N" and "UX Step N" from there.

## Working an epic

`/epic <N>` (or `/epic next`) runs the whole loop below. See `.claude/skills/epic/SKILL.md`.

1. Read the epic in the roadmap, plus any architecture/UX sections it cites. Check `docs/tech-debt.md` for items that touch the same code.
2. Build it with tests for the pure logic.
3. Verify: `npm test`, `npx tsc --noEmit`, web export, `npm run smoke:layout`, plus headless Chrome screenshots of every screen changed. Look at the screenshots.
4. Review the diff (`/code-review`) and fix what it finds before committing.

## Finishing an epic (do every time)

1. **Write the notes:** add a short "Revised: Implemented" section under the epic: what landed, judgment calls, verification (test count before and after), and a plain "Not done" line. Write it in plain language and keep it brief.
2. **Archive it:** move the whole epic section (spec plus notes) from the roadmap to the end of `docs/work-log.md`. Update the roadmap's Status line and Sequencing table.
3. **Record tech debt:** copy every "not done / still owed / placeholder / open question" item from the epic into the right section of `docs/tech-debt.md`, tagged `*(Epic N)*`. Move any tech-debt items the epic resolved to **Resolved**.
4. **Commit** code and docs together: `<Verb> <what> (Epic N)`.
5. **Mirror to docs-private:** copy the roadmap, `work-log.md` and `tech-debt.md` into `docs-private/`, and run `node scripts/export-chat-history.mjs` to refresh the readable chat history in `docs-private/chat-history/` (private repo only: transcripts mention personal details). Commit there (`Roadmap: record Epic N as implemented`), push, then commit the submodule bump here: `Update docs-private link for Epic N notes`.

Always owed by the product owner, never claimed: real-device testing. Add it to tech-debt section 1 ("Still to check"). When the product owner reports phone results, tick them under "Done" with the date, device and result; don't delete them.
