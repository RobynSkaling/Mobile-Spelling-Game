---
name: epic
description: Build one roadmap epic end to end — plan, implement with tests, verify in the web build with screenshots, review, write notes, archive the epic to the work log, record tech debt, commit, and mirror docs to docs-private. Use when the user says "/epic N", "do epic N", "next epic", or asks to work through the roadmap.
argument-hint: "<epic number, or 'next'>"
---

# /epic — build one epic end to end

Argument: `$ARGUMENTS`, an epic number (e.g. `33`) or `next`. For `next`, take the first not-done row in the roadmap's Sequencing table that isn't marked blocked.

Follow `CLAUDE.md` for conventions and commands. This skill is the order of work. Run it start to finish **without stopping for check-ins**. Stop and ask only for the cases listed under "When to stop and ask".

## 1. Load context (keep it lean)

- Read only the target epic's section in `docs/mama-bears-spelling-bee-roadmap-and-mvp.md`, plus the Phase 3 "Product Decisions" list.
- Read any `docs-private/` architecture or UX sections the epic cites, but only those sections.
- Grep `docs/tech-debt.md` for items touching the same files or feature. Fix the cheap ones in passing and note it.
- Don't read `docs/work-log.md` end to end. Grep it if you need how an earlier epic did something.
- Read the actual code you'll change before planning. The docs can be out of date; trust the code.

## 2. Plan

- Write a short task list (TodoWrite): one item per acceptance criterion, plus verify, review and finish.
- If an acceptance criterion depends on an open product question, take the epic's own **Recommendation**, note it as a judgment call, and keep going.

## 3. Build

- Pure logic in `logic/` or `*-logic.ts` with a sibling `*.test.ts`. Screens stay thin.
- Changing a stored shape means bumping `schemaVersion`, adding a migration, and adding a migration test.
- UI: use `theme.ts` tokens and kid-sized touch targets (≥ 44pt; bigger for ages 5–6). Keep text minimal.

## 4. Verify (all must pass before review)

Use a scratch folder for build output, never `./dist`.

```sh
npm test
npx tsc --noEmit
npx expo export --platform web --output-dir <scratch>/web
npm run smoke:layout -- --dist <scratch>/web --shots <scratch>/shots
```

- For every screen the epic adds or changes, take headless Chrome screenshots at 375×667 (plus 320×568 if layout-sensitive) and **look at them** with Read. Fix anything clipped, overlapping, ugly or unreadable, then reshoot.
- Script the key user flows end to end in headless Chrome where practical (as Epics 30–32 did), and note the check count.
- Note the test count before and after.
- **Native check for gestures, navigation or platform APIs.** Web checks miss these: Bee Line touch and the Exit crash both passed on web. If the epic touches any of them, start `npx expo start --lan` in the background and request the Android bundle (`/node_modules/expo-router/entry.bundle?platform=android&dev=true`) to confirm it builds. Then give the user the `exp://<LAN IP>:8081` URL and a QR code (`qrcode-terminal`, small) and ask them to check the specific behaviour on their phone before you write "done". Watch the server log for runtime errors while they test.

## 5. Review

- Run `/code-review` on the uncommitted diff. Fix real findings and re-run verification if code changed. Skip nits that conflict with the epic's scope, and say so in the notes.

## 6. Finish (every time, in this order)

1. **Notes:** add `#### Revised: Implemented` under the epic: what landed, judgment calls, verification (tests before → after, checks run), and a plain line: `Not met or left out: … Not done: …`. Keep it brief and plain.
2. **Archive:** move the whole epic section (spec plus notes) from the roadmap to the end of `docs/work-log.md`. Update the roadmap's **Status** line and **Sequencing** table (mark ✅ and remove the row, or fold it into the done row).
3. **Tech debt:** copy every not-done item, placeholder, deferred item and open question into the right section of `docs/tech-debt.md`, tagged `*(Epic N)*`. Real-device checks always go in section 1 under **Still to check**. Any phone results the user reported during the epic move to section 1's **Done** list, ticked, with date, device and result. Never delete a check. Move items this epic resolved to **Resolved**, noting the epic. Update "Last full sweep".
4. **Commit** code and docs together: `<Verb> <what> (Epic N)`, with a one-line body. Don't commit `.claude/settings.local.json`.
5. **Mirror:** copy the roadmap, `work-log.md` and `tech-debt.md` into `docs-private/`, and run `node scripts/export-chat-history.mjs` to refresh `docs-private/chat-history/`. Commit there with `Roadmap: record Epic N as implemented`, push `docs-private` (`main`), then commit the submodule bump here: `Update docs-private link for Epic N notes`. Don't push the main repo unless the user asks.

## 7. Report back

Keep it short:
- what was built
- test count change
- any judgment calls the user should confirm
- new tech-debt items, especially real-device checks to add to their next phone session
- what's next in the Sequencing table

## When to stop and ask

- The epic is marked **blocked** on a product decision (e.g. Epic 36's "what is sold").
- An acceptance criterion can't be met without changing a product decision listed in the roadmap.
- Verification fails and you can't fix it without going outside the epic's scope.
- Anything destructive to user data beyond a tested migration.
