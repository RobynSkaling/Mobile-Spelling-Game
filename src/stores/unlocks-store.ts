import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PaidFeature } from '@/data/purchases/family-unlock';
import {
  emptyUnlocks,
  isFeatureUnlocked,
  parseStoredUnlocks,
  UNLOCKS_KEY,
  UnlocksState,
  UnlockSource,
  withFamilyUnlock,
} from './unlocks-logic';

/** Family-wide unlocks (Epic 36). Saved on the device, so paid content keeps working offline: no
 *  store check ever blocks play. */
interface UnlocksStoreState {
  unlocks: UnlocksState;
  isHydrated: boolean;
  load: () => Promise<void>;
  unlockFamily: (source: UnlockSource) => void;
  /** Developer test switch only (development builds and Expo Go). Never shown in a store build. */
  devLockAgain: () => void;
}

function persist(unlocks: UnlocksState) {
  AsyncStorage.setItem(UNLOCKS_KEY, JSON.stringify(unlocks)).catch(() => {
    // Kept in memory for this session; the store check at the next launch delivers it again.
  });
}

export const useUnlocksStore = create<UnlocksStoreState>((set, get) => ({
  unlocks: emptyUnlocks(),
  isHydrated: false,
  load: async () => {
    let raw: string | null = null;
    try {
      raw = await AsyncStorage.getItem(UNLOCKS_KEY);
    } catch {
      // Unreadable storage reads as locked; Restore Purchases brings it back.
    }
    // An unlock made while loading (a purchase event at launch) wins over what was on disk.
    const current = get().unlocks;
    set({ unlocks: current.familyUnlock ? current : parseStoredUnlocks(raw), isHydrated: true });
  },
  unlockFamily: (source) => {
    const next = withFamilyUnlock(get().unlocks, source, Date.now());
    if (next !== get().unlocks) {
      set({ unlocks: next });
      persist(next);
    }
  },
  devLockAgain: () => {
    const next = emptyUnlocks();
    set({ unlocks: next });
    persist(next);
  },
}));

/** Whether a paid feature can be used, and whether the saved unlocks have loaded yet (screens wait
 *  for `ready` before sending a child away from a paid screen). */
export function useFeatureUnlocked(feature: PaidFeature): { unlocked: boolean; ready: boolean } {
  const unlocked = useUnlocksStore((state) => isFeatureUnlocked(state.unlocks, feature));
  const ready = useUnlocksStore((state) => state.isHydrated);
  return { unlocked, ready };
}
