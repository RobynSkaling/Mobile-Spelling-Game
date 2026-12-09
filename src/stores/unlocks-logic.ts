/**
 * Family unlocks (Epic 36): pure rules for what's unlocked and how it is saved. The unlock belongs to
 * the family (the device), not to one child, so it lives under one key outside the per-child data and
 * survives adding or removing children.
 */
import { PAID_FEATURES, PaidFeature } from '@/data/purchases/family-unlock';
import { GameId, GAMES } from '@/features/play/logic/games';

export const UNLOCKS_KEY = 'unlocks.v1';
export const UNLOCKS_SCHEMA_VERSION = 1;

/** How the unlock arrived. 'dev' is the developer test switch (development builds and Expo Go only). */
export type UnlockSource = 'purchase' | 'restore' | 'dev';

export type UnlocksState = {
  familyUnlock: { unlockedAt: number; source: UnlockSource } | null;
  schemaVersion: number;
};

export function emptyUnlocks(): UnlocksState {
  return { familyUnlock: null, schemaVersion: UNLOCKS_SCHEMA_VERSION };
}

const SOURCES: UnlockSource[] = ['purchase', 'restore', 'dev'];

/** Reads the saved unlocks. Anything missing or unreadable means "not unlocked yet"; the parent can
 *  get it back with Restore Purchases, so a bad save never needs a crash or a migration. */
export function parseStoredUnlocks(raw: string | null): UnlocksState {
  if (!raw) {
    return emptyUnlocks();
  }
  try {
    const stored = JSON.parse(raw) as Partial<UnlocksState> | null;
    const unlock = stored?.familyUnlock;
    if (
      unlock &&
      typeof unlock === 'object' &&
      typeof unlock.unlockedAt === 'number' &&
      SOURCES.includes(unlock.source as UnlockSource)
    ) {
      return { familyUnlock: { unlockedAt: unlock.unlockedAt, source: unlock.source }, schemaVersion: UNLOCKS_SCHEMA_VERSION };
    }
  } catch {
    // fall through
  }
  return emptyUnlocks();
}

export function isPaidFeature(feature: string): feature is PaidFeature {
  return (PAID_FEATURES as string[]).includes(feature);
}

/** Whether a feature can be used. Free features always can; paid ones need the family unlock. */
export function isFeatureUnlocked(state: UnlocksState, feature: string): boolean {
  return !isPaidFeature(feature) || state.familyUnlock !== null;
}

/** Records the unlock. Keeps the first unlock's time and source if it's already there (a restore after
 *  a purchase changes nothing). */
export function withFamilyUnlock(state: UnlocksState, source: UnlockSource, nowMs: number): UnlocksState {
  if (state.familyUnlock) {
    return state;
  }
  return { familyUnlock: { unlockedAt: nowMs, source }, schemaVersion: UNLOCKS_SCHEMA_VERSION };
}

/** The games a child can pick on Home. A locked game isn't shown at all (no lock, no "buy" nudge):
 *  children never see an upsell. Each game's id is also its feature id. */
export function playableGames(state: UnlocksState, games: GameId[] = GAMES): GameId[] {
  return games.filter((game) => isFeatureUnlocked(state, game));
}

/** The game Play starts. A child whose remembered choice is now locked plays the first open game;
 *  their saved choice is kept, so it comes back if the family unlocks again (e.g. after a restore). */
export function effectiveGame(selected: GameId, state: UnlocksState, games: GameId[] = GAMES): GameId {
  const open = playableGames(state, games);
  return open.includes(selected) ? selected : open[0] ?? selected;
}
