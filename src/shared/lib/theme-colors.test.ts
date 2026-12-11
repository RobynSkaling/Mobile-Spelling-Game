import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Every colour comes from theme.ts (Epic 41). This scans the app's source for hex colour literals
 * outside the theme and fails on any it finds, so a hard-coded colour can't creep back in.
 */

const ROOT = path.resolve(__dirname, '..', '..', '..');
const THEME_FILE = 'src/shared/lib/theme.ts';

/** Character art data: its colours are the drawing, not UI. */
const ART_FILES = ['src/data/characters/character-roster.ts'];

/**
 * Screens not restyled yet. Epic 42 moves each onto the theme and deletes it from this list;
 * the list should only ever shrink.
 */
const NOT_RESTYLED_YET = [
  'src/features/family/components/ChildAvatar.tsx',
  'src/features/family/components/ChildForm.tsx',
  'src/features/family/components/PinPad.tsx',
  'src/features/family/screens/ManageChildrenScreen.tsx',
  'src/features/family/screens/ParentGateScreen.tsx',
  'src/features/family/screens/ParentSetupScreen.tsx',
  'src/features/family/screens/WhosPlayingScreen.tsx',
  'src/features/final-test/screens/FinalTestScreen.tsx',
  'src/features/instructions/screens/InstructionsScreen.tsx',
  'src/features/parent/components/ChildSwitcher.tsx',
  'src/features/parent/screens/ParentScreen.tsx',
  'src/features/play/screens/BeeLineScreen.tsx',
  'src/features/play/screens/PlayScreen.tsx',
  'src/features/rewards/screens/StickerAlbumScreen.tsx',
  'src/features/word-lists/screens/ListEditorScreen.tsx',
  'src/features/word-lists/screens/WordListsScreen.tsx',
  'src/shared/ui/Character.tsx',
  'src/shared/ui/Hexagon.tsx',
  'src/shared/ui/HexTile.tsx',
];

const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      out.push(...sourceFiles(rel));
    } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
      out.push(rel);
    }
  }
  return out;
}

test('no hex colour literals outside theme.ts (except art and not-yet-restyled files)', () => {
  const exempt = new Set([THEME_FILE, ...ART_FILES, ...NOT_RESTYLED_YET]);
  const offenders: string[] = [];
  for (const file of [...sourceFiles('src'), ...sourceFiles('app')]) {
    if (exempt.has(file)) continue;
    const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
    lines.forEach((text, i) => {
      for (const match of text.matchAll(HEX)) {
        offenders.push(`${file}:${i + 1} ${match[0]}`);
      }
    });
  }
  assert.deepEqual(offenders, [], 'Use a colour from src/shared/lib/theme.ts instead');
});

test('every exempt file still exists (so the list gets trimmed as screens are restyled)', () => {
  for (const file of [...ART_FILES, ...NOT_RESTYLED_YET]) {
    assert.ok(fs.existsSync(path.join(ROOT, file)), `${file} is gone: remove it from the exemption list`);
  }
});

test('every not-yet-restyled file still has a hex literal (drop it from the list once it has none)', () => {
  for (const file of NOT_RESTYLED_YET) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.ok(HEX.test(text), `${file} has no hex colours left: remove it from NOT_RESTYLED_YET`);
    HEX.lastIndex = 0;
  }
});
