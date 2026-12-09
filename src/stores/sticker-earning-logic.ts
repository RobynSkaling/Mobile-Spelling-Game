/**
 * Pure rules for which sticker a child earns on a qualifying day (roadmap Epic 34). A sibling to
 * daily-rewards-store.ts, which calls these; no storage or React here, and the random source is
 * passed in so tests are repeatable.
 */

import { HolidayWindow, STICKER_COLLECTIONS, StickerCollection, StickerDefinition } from '@/data/rewards/sticker-catalog';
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
  return pickWeighted(unearned, weights, random).id;
}

/** One of `unearned` (never empty), rarity chosen by `weights` first; a rarity with nothing left is
 *  skipped. Shared by the core and holiday draws so "rare" means the same thing in both. */
function pickWeighted(
  unearned: StickerDefinition[],
  weights: Record<DailyRarity, number>,
  random: RandomSource,
): StickerDefinition {
  const rarities = (Object.keys(weights) as DailyRarity[]).filter(
    (rarity) => weights[rarity] > 0 && unearned.some((sticker) => sticker.rarity === rarity),
  );
  // Only unweighted rarities are left (the weights were edited): fall back to anything unearned.
  const chosen = rarities.length === 0 ? null : pickRarity(rarities, weights, random);
  const candidates = chosen === null ? unearned : unearned.filter((sticker) => sticker.rarity === chosen);
  return pickOne(candidates, random);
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

/** The 'MM-DD' part of a day key ('2026-10-31' -> '10-31'). */
export function monthDay(day: DayKey): string {
  return day.slice(5, 10);
}

/** Whether `day` falls inside a yearly window, inclusive. A window whose start is later in the year
 *  than its end crosses New Year: '12-31'..'01-07' covers 31 Dec and 1-7 Jan. 'MM-DD' strings
 *  compare correctly as plain text. */
export function isInWindow(window: HolidayWindow, day: DayKey): boolean {
  const md = monthDay(day);
  return window.start <= window.end ? md >= window.start && md <= window.end : md >= window.start || md <= window.end;
}

/** The holiday collections whose window includes `today` (Epic 35), in collection order. Collections
 *  without a window (the core set) are always open and are not listed here. */
export function activeCollections(today: DayKey, collections: StickerCollection[] = STICKER_COLLECTIONS): StickerCollection[] {
  return collections.filter((collection) => collection.window !== undefined && isInWindow(collection.window, today));
}

/** The collections a child can earn from (Epic 36). Holiday collections are part of the family
 *  unlock; without it only the always-open core set is drawn from. */
export function earnableCollections(collections: StickerCollection[], holidaysUnlocked: boolean): StickerCollection[] {
  return holidaysUnlocked ? collections : collections.filter((collection) => collection.window === undefined);
}

/** The collections the album and Parent View show (Epic 36). Without the family unlock a holiday is
 *  hidden (no mystery slots to tempt a child), unless the child already has a sticker from it:
 *  stickers already earned never disappear. */
export function shownCollections(
  collections: StickerCollection[],
  catalog: StickerDefinition[],
  earned: StickerAlbumState['earned'],
  holidaysUnlocked: boolean,
): StickerCollection[] {
  if (holidaysUnlocked) {
    return collections;
  }
  const owned = new Set(catalog.filter((sticker) => earned[sticker.id]).map((sticker) => sticker.collection));
  return collections.filter((collection) => collection.window === undefined || owned.has(collection.id));
}

/**
 * During a holiday window, the day's sticker is one of that holiday's stickers the child doesn't have
 * yet, with the same rarity weights as the core draw (so a holiday's rare is rarer). Null when no holiday is on, or the child already has all of them (the day then
 * falls back to the core draw). Holiday stickers are never handed out as duplicates.
 */
export function pickHolidaySticker(
  catalog: StickerDefinition[],
  album: StickerAlbumState,
  today: DayKey,
  random: RandomSource,
  collections: StickerCollection[] = STICKER_COLLECTIONS,
  weights: Record<DailyRarity, number> = DAILY_RARITY_WEIGHTS,
): StickerId | null {
  const active = new Set(activeCollections(today, collections).map((collection) => collection.id));
  const unearned = catalog.filter(
    (sticker) => active.has(sticker.collection) && sticker.rarity !== 'milestone' && !album.earned[sticker.id],
  );
  return unearned.length === 0 ? null : pickWeighted(unearned, weights, random).id;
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

/** Everything earned for a qualifying day: the day's sticker (an unearned holiday sticker if a holiday
 *  is on, otherwise the core draw), then any milestones the streak has now reached. `streak` is the
 *  streak AFTER today's play. */
export function awardForPlay(
  catalog: StickerDefinition[],
  album: StickerAlbumState,
  streak: { current: number },
  today: DayKey,
  random: RandomSource,
  collections: StickerCollection[] = STICKER_COLLECTIONS,
): StickerAlbumState {
  const dailyId = pickHolidaySticker(catalog, album, today, random, collections) ?? pickDailySticker(catalog, album, random);
  let next = dailyId ? addSticker(album, dailyId, today) : album;
  for (const id of milestonesReached(streak, next)) {
    next = addSticker(next, id, today);
  }
  return next;
}
