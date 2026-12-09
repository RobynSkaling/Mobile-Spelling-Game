import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  applyCompletedSession,
  DAILY_REWARDS_SCHEMA_VERSION,
  DailyRewardsState,
  dailyRewardsKey,
  DailyStreakState,
  graceDaysOnDay,
  localDayKey,
  migrateDailyRewards,
  StickerAlbumState,
} from './daily-rewards-logic';
import { useFamilyStore } from './family-store';
import { DEFAULT_GRACE_DAYS } from '@/data/rewards/streak-tuning';
import { STICKER_CATALOG, STICKER_COLLECTIONS } from '@/data/rewards/sticker-catalog';
import { awardForPlay, earnableCollections } from './sticker-earning-logic';
import { useUnlocksStore } from './unlocks-store';
import { isFeatureUnlocked } from './unlocks-logic';

function createInitialState(): DailyRewardsState {
  return {
    streak: { current: 0, longest: 0, lastPlayedDay: null, graceDays: DEFAULT_GRACE_DAYS },
    album: { earned: {} },
    schemaVersion: DAILY_REWARDS_SCHEMA_VERSION,
  };
}

/** The birth month/year of a child, for working out their age. Null if the child isn't in the family. */
function childProfile(childId: string | null) {
  return useFamilyStore.getState().children.find((child) => child.id === childId) ?? null;
}

function persist(childId: string | null, rewards: DailyRewardsState) {
  if (!childId) {
    return;
  }
  AsyncStorage.setItem(dailyRewardsKey(childId), JSON.stringify(rewards));
}

interface DailyRewardsStore {
  streak: DailyStreakState;
  album: StickerAlbumState;
  schemaVersion: number;
  /** The child whose streak and album are in memory; every write goes to this child's key. */
  loadedChildId: string | null;
  isHydrated: boolean;
  loadForChild: (childId: string | null) => Promise<void>;
  /** Called on any word/round completion, in any game, per architecture 27.6's shared
   *  completed-session signal. Debounced to once per DayKey. Must never import session-store.ts or
   *  write to progress-store.ts — this store only observes "a completed session happened today." */
  recordCompletedPlay: (nowMs: number) => void;
}

const INITIAL_STATE = createInitialState();

export const useDailyRewardsStore = create<DailyRewardsStore>((set, get) => ({
  streak: INITIAL_STATE.streak,
  album: INITIAL_STATE.album,
  schemaVersion: INITIAL_STATE.schemaVersion,
  loadedChildId: null,
  isHydrated: false,

  loadForChild: async (childId) => {
    // Reset synchronously so the previous child's streak/stickers are never shown or written for the new child.
    set({ streak: INITIAL_STATE.streak, album: INITIAL_STATE.album, loadedChildId: childId, isHydrated: false });
    const stored = childId ? await AsyncStorage.getItem(dailyRewardsKey(childId)) : null;
    if (get().loadedChildId !== childId) {
      return; // switched again while loading; the newer load owns the state
    }
    // Older saves are brought up to the current shape and written back straight away, so the grace
    // allowance is fixed once (a birthday added later can't shorten a break already under way).
    // A corrupt save falls back to a fresh start rather than leaving the child stuck loading.
    let rewards: DailyRewardsState = createInitialState();
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as DailyRewardsState;
        rewards = migrateDailyRewards(parsed, childProfile(childId));
        if (parsed?.schemaVersion !== rewards.schemaVersion || parsed?.streak?.graceDays !== rewards.streak.graceDays) {
          persist(childId, rewards);
        }
      } catch {
        rewards = createInitialState();
      }
    }

    set({
      streak: rewards.streak,
      album: rewards.album,
      schemaVersion: rewards.schemaVersion,
      isHydrated: true,
    });
  },

  recordCompletedPlay: (nowMs) => {
    const { streak, album, schemaVersion } = get();
    // localDayKey handles the getTimezoneOffset() sign flip toDayKey needs, and is the same helper
    // the rewards UI uses to decide what "today" is — so recording and display always agree.
    const today = localDayKey(nowMs);

    if (streak.lastPlayedDay === today) {
      // First completion of the day already recorded — debounced to once per DayKey (27.6): no
      // re-run of applyCompletedSession, no duplicate sticker.
      return;
    }

    const outcome = applyCompletedSession(streak, today, {
      graceDays: graceDaysOnDay(childProfile(get().loadedChildId), today),
    });
    if (!outcome.qualifiesToday) {
      // Clock moved backward relative to lastPlayedDay — clamped no-op, nothing to persist.
      return;
    }

    // The milestone check uses the streak AFTER today's play, so day 3 earns its sticker on day 3.
    // Holiday stickers are part of the family unlock (Epic 36); without it the day's sticker is a core one.
    const holidaysUnlocked = isFeatureUnlocked(useUnlocksStore.getState().unlocks, 'holiday-stickers');
    const collections = earnableCollections(STICKER_COLLECTIONS, holidaysUnlocked);
    const nextAlbum = awardForPlay(STICKER_CATALOG, album, outcome.streak, today, Math.random, collections);
    const nextState: DailyRewardsState = { streak: outcome.streak, album: nextAlbum, schemaVersion };

    set({ streak: nextState.streak, album: nextState.album });
    persist(get().loadedChildId, nextState);
  },
}));
