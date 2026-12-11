import type { GameMode } from '@/features/play/logic/game-modes';
import type { GameId } from '@/features/play/logic/games';
import type { StreakStatus } from '@/stores/daily-rewards-logic';
import type { PaletteName } from '@/shared/lib/theme';

/**
 * What Home shows (Epic 41, the "Honey Pop" redesign). Pure, so the copy and the "never show a
 * 0 streak" rule are tested rather than left to the screen.
 */

/** Each challenge has its own colour on the switch: easy leaf, hard honey, crazy peach, wild violet. */
export const MODE_COLOUR: Record<GameMode, PaletteName> = {
  easy: 'leaf',
  hard: 'honey',
  crazy: 'peach',
  impossible: 'violet',
};

/** The one-line pitch under each game's name on its carousel card. */
export const GAME_CARD_BLURB: Record<GameId, string> = {
  'honey-pot-flick': 'Flick letters into the pot!',
  'bee-line': 'Fly the bee to each letter!',
};

export type HomeStreakChip = { text: string; resting: boolean };

/**
 * The little chip under "Hi {name}!". Only an active or resting streak shows one; a new player or a
 * lapsed streak shows nothing (a lapsed streak's stored number is stale, and a 0 is never shown).
 */
export function getHomeStreakChip(status: StreakStatus, current: number): HomeStreakChip | null {
  if ((status !== 'active' && status !== 'resting') || current < 1) {
    return null;
  }
  return { text: `${current}-day streak`, resting: status === 'resting' };
}

/** Screen-reader text for the streak chip. */
export function getHomeStreakLabel(chip: HomeStreakChip): string {
  return chip.resting ? `${chip.text}, resting today` : chip.text;
}

/** The count badge on the Stickers button: how many different stickers the child has. Hidden at 0. */
export function getStickerBadge(earnedCount: number): string | null {
  if (earnedCount < 1) return null;
  return earnedCount > 99 ? '99+' : String(earnedCount);
}

/** The greeting at the top of Home. */
export function getGreeting(name: string | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? `Hi ${trimmed}!` : 'Hi there!';
}

/**
 * Whether the game carousel needs its "Swipe for more" hint: only when the cards (plus the
 * coming-soon card) are wider than the space they sit in.
 */
export function carouselOverflows(cardCount: number, cardWidth: number, gap: number, available: number): boolean {
  if (cardCount < 1) return false;
  const contentWidth = cardCount * cardWidth + (cardCount - 1) * gap;
  return contentWidth > available + 0.5;
}

/** The grown-ups drawer tiles, in order. `gated` tiles ask for the grown-up PIN (Epic 30). */
export type GrownUpTile = {
  id: 'progress' | 'lists' | 'children' | 'unlock';
  title: string;
  subtitle: string;
  route: '/parent' | '/lists' | '/children' | '/unlock';
  colour: PaletteName;
  testID: string;
};

export const GROWN_UP_TILES: GrownUpTile[] = [
  { id: 'progress', title: 'Progress', subtitle: 'How each child is doing', route: '/parent', colour: 'violet', testID: 'parent-button' },
  { id: 'lists', title: 'Word lists', subtitle: 'Pick or make lists', route: '/lists', colour: 'leaf', testID: 'grownups-lists-button' },
  { id: 'children', title: 'Children', subtitle: 'Add or edit players', route: '/children', colour: 'honey', testID: 'children-button' },
  { id: 'unlock', title: 'Family unlock', subtitle: 'Bee Line, Final Test, more', route: '/unlock', colour: 'peach', testID: 'unlock-button' },
];

/**
 * Drawer drag: where a release should leave the sheet. A quick fling or a drag past a third of
 * its height closes it; anything less springs it back open.
 */
export function shouldCloseDrawer(dragDown: number, velocityDown: number, sheetHeight: number): boolean {
  if (velocityDown > 800) return true;
  if (velocityDown < -800) return false;
  return dragDown > sheetHeight / 3;
}

/** Swiping up on the Grown-ups tab opens the drawer once the drag is clearly upward. */
export function shouldOpenDrawer(dragUp: number, velocityUp: number): boolean {
  return dragUp > 24 || velocityUp > 500;
}
