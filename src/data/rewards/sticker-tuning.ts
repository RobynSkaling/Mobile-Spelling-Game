/**
 * How stickers are earned, as data (roadmap Epic 34). Edit the numbers here; no other code changes.
 *
 * PLACEHOLDER values: the 80/20 mix and the milestone days are the roadmap's starting proposal, still
 * open to tuning once real children have played.
 */
import { StickerId } from '@/stores/daily-rewards-logic';

/** The everyday draw uses this collection only. Holiday collections (Epic 35) are handed out first
 *  inside their own window (see `window` in sticker-catalog.ts), so they never change a normal day. */
export const DAILY_STICKER_COLLECTION = 'core';

/** Relative weights for the daily draw. They don't need to add up to 100; a rarity with nothing left
 *  to earn is skipped and the rest are re-weighted. Milestone stickers are never drawn daily. */
export const DAILY_RARITY_WEIGHTS = { common: 80, rare: 20 };

/** Streak lengths that earn a milestone sticker, on top of that day's sticker. Each `stickerId` must
 *  be a `milestone` sticker in the catalog (a test checks this). Kept forever once earned. */
export const MILESTONE_STICKERS: { days: number; stickerId: StickerId }[] = [
  { days: 3, stickerId: 'spark-the-starter' },
  { days: 7, stickerId: 'wow-week-wendy' },
  { days: 14, stickerId: 'double-week-duke' },
  { days: 30, stickerId: 'marvelous-mabel' },
  { days: 60, stickerId: 'super-stripe' },
  { days: 100, stickerId: 'the-golden-honey-pot' },
];

/** In a collection with lots still to find, the album shows this many mystery silhouettes and tucks
 *  the rest behind a "more to discover" button, so day one isn't a wall of grey. */
export const MYSTERY_PREVIEW_COUNT = 5;
