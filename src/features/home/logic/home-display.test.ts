import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_CARD_BLURB,
  GROWN_UP_TILES,
  MODE_COLOUR,
  carouselOverflows,
  getGreeting,
  getHomeStreakChip,
  getHomeStreakLabel,
  getStickerBadge,
  shouldCloseDrawer,
  shouldOpenDrawer,
} from './home-display';
import { GAME_MODES } from '@/features/play/logic/game-modes';
import { GAMES } from '@/features/play/logic/games';
import { PARENT_GATE_DESTINATIONS } from '@/stores/family-logic';

test('every challenge has its own colour, wild is violet', () => {
  for (const mode of GAME_MODES) assert.ok(MODE_COLOUR[mode]);
  assert.equal(new Set(GAME_MODES.map((m) => MODE_COLOUR[m])).size, GAME_MODES.length);
  assert.equal(MODE_COLOUR.impossible, 'violet');
});

test('every game has a card blurb', () => {
  for (const game of GAMES) assert.ok(GAME_CARD_BLURB[game].length > 0);
});

test('streak chip shows for active and resting streaks', () => {
  assert.deepEqual(getHomeStreakChip('active', 4), { text: '4-day streak', resting: false });
  assert.deepEqual(getHomeStreakChip('resting', 2), { text: '2-day streak', resting: true });
});

test('streak chip is hidden for new and lapsed players, and never shows 0', () => {
  assert.equal(getHomeStreakChip('new', 0), null);
  assert.equal(getHomeStreakChip('lapsed', 9), null);
  assert.equal(getHomeStreakChip('active', 0), null);
  assert.equal(getHomeStreakChip('resting', 0), null);
});

test('streak label mentions resting', () => {
  assert.equal(getHomeStreakLabel({ text: '3-day streak', resting: true }), '3-day streak, resting today');
  assert.equal(getHomeStreakLabel({ text: '3-day streak', resting: false }), '3-day streak');
});

test('sticker badge hides at 0 and caps at 99+', () => {
  assert.equal(getStickerBadge(0), null);
  assert.equal(getStickerBadge(12), '12');
  assert.equal(getStickerBadge(120), '99+');
});

test('greeting uses the child name, with a fallback', () => {
  assert.equal(getGreeting('Tilly'), 'Hi Tilly!');
  assert.equal(getGreeting('  '), 'Hi there!');
  assert.equal(getGreeting(undefined), 'Hi there!');
});

test('carousel hint only when the cards overflow', () => {
  assert.equal(carouselOverflows(2, 150, 12, 340), false);
  assert.equal(carouselOverflows(3, 150, 12, 340), true);
  assert.equal(carouselOverflows(0, 150, 12, 340), false);
});

test('drawer tiles: gated ones go to PIN-gated routes, word lists does not', () => {
  const gated = GROWN_UP_TILES.filter((tile) => (PARENT_GATE_DESTINATIONS as readonly string[]).includes(tile.route));
  assert.deepEqual(gated.map((t) => t.id), ['progress', 'children', 'unlock']);
  assert.equal(new Set(GROWN_UP_TILES.map((t) => t.testID)).size, GROWN_UP_TILES.length);
});

test('drawer closes on a fling down or a long drag, opens on a swipe up', () => {
  assert.equal(shouldCloseDrawer(10, 1200, 300), true);
  assert.equal(shouldCloseDrawer(200, -1200, 300), false);
  assert.equal(shouldCloseDrawer(120, 0, 300), true);
  assert.equal(shouldCloseDrawer(60, 0, 300), false);
  assert.equal(shouldOpenDrawer(30, 0), true);
  assert.equal(shouldOpenDrawer(5, 600), true);
  assert.equal(shouldOpenDrawer(5, 100), false);
});
