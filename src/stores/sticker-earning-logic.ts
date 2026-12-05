/**
 * Pure rules for which sticker a child earns on a qualifying day (roadmap Epic 34). A sibling to
 * daily-rewards-store.ts, which calls these; no storage or React here, and the random source is
 * passed in so tests are repeatable.
 */

import { StickerDefinition } from '@/data/rewards/sticker-catalog';
import { DAILY_RARITY_WEIGHTS, DAILY_STICKER_COLLECTION, MILESTONE_STICKERS } from '@/data/rewards/sticker-tuning';
import { DayKey, StickerAlbumState, StickerId } from './daily-rewards-logic';

/** Returns a number in [0, 1), like Math.random. */
export type RandomSource = () => number;

type DailyRarity = keyof typeof DAILY_RARITY_WEIGHTS;

function pickOne<T>(items: T[], random: RandomSource): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

/**
 * The sticker for today's first completed play, or null if the daily collection has nothing to give.
 * A random one the child hasn't earned yet, with the rarity chosen by `weights` first so a handful of
 * rares aren't drowned out by the many commons. A rarity with nothing left is skipped. Once every
 * non-milestone sticker is earned, any of them can come again (the "twin bees" duplicate).
 * Milestone stickers are never picked here; see milestonesReached.
 */
export function pickDailySticker(
  catalog: StickerDefinition[],
  album: StickerAlbumState,
  random: RandomSource,
  collectionId: string = DAILY_STICKER_COLLECTION,
  weights: Record<DailyRarity, number> = DAILY_RARITY_WEIGHTS,
): StickerId | null {
  const pool = catalog.filter((sticker) => sticker.collection === collectionId && sticker.rarity !== 'milestone');
  const unearned = pool.filter((sticker) => !album.earned[sticker.id]);
  if (unearned.length === 0) {
    return pool.length === 0 ? null : pickOne(pool, random).id;
  }

  const rarities = (Object.keys(weights) as DailyRarity[]).filter(
    (rarity) => weights[rarity] > 0 && unearned.some((sticker) => sticker.rarity === rarity),
  );
  // Only unweighted rarities are left (the weights were edited): fall back to anything unearned.
  const chosen = rarities.length === 0 ? null : pickRarity(rarities, weights, random);
  const candidates = chosen === null ? unearned : unearned.filter((sticker) => sticker.rarity === chosen);
  return pickOne(candidates, random).id;
}

function pickRarity(rarities: DailyRarity[], weights: Record<DailyRarity, number>, random: RandomSource): DailyRarity {
  const total = rarities.reduce((sum, rarity) => sum + weights[rarity], 0);
  let roll = random() * total;
  for (const rarity of rarities) {
    roll -= weights[rarity];
    if (roll < 0) {
      return rarity;
    }
  }
  return rarities[rarities.length - 1];
}

/**
 * Milestone stickers the streak has reached that the child doesn't have yet, lowest first. Uses `>=`,
 * not `==`, so a milestone is never missed (a grace-day catch-up, or a child whose streak was already
 * long before the milestones existed). Once earned it is kept even if the streak later lapses, since
 * nothing here ever removes one.
 */
export function milestonesReached(
  streak: { current: number },
  album: StickerAlbumState,
  milestones: { days: number; stickerId: StickerId }[] = MILESTONE_STICKERS,
): StickerId[] {
  return milestones
    .filter((milestone) => streak.current >= milestone.days && !album.earned[milestone.stickerId])
    .sort((a, b) => a.days - b.days)
    .map((milestone) => milestone.stickerId);
}

/** Adds one of `id`: the first time it is earned, or one more copy (the ×N badge) after that. */
export function addSticker(album: StickerAlbumState, id: StickerId, today: DayKey): StickerAlbumState {
  const existing = album.earned[id];
  return {
    ...album,
    earned: {
      ...album.earned,
      [id]: existing ? { ...existing, count: existing.count + 1 } : { id, firstEarnedOn: today, count: 1 },
    },
  };
}

/** Everything earned for a qualifying day: the day's sticker, then any milestones the streak has now
 *  reached. `streak` is the streak AFTER today's play. */
export function awardForPlay(
  catalog: StickerDefinition[],
  album: StickerAlbumState,
  streak: { current: number },
  today: DayKey,
  random: RandomSource,
): StickerAlbumState {
  const dailyId = pickDailySticker(catalog, album, random);
  let next = dailyId ? addSticker(album, dailyId, today) : album;
  for (const id of milestonesReached(streak, next)) {
    next = addSticker(next, id, today);
  }
  return next;
}
