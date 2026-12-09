/**
 * Wires the purchase flow (Epic 36) to the real store, the saved unlocks, and a small status store
 * the Family unlock screen reads. Started once at app launch so a purchase that completes later
 * (an Ask to Buy approval) is picked up even if the parent area isn't open.
 */
import { create } from 'zustand';
import { FAMILY_UNLOCK_PRODUCT_ID } from '@/data/purchases/family-unlock';
import { purchaseService } from '@/shared/lib/purchases/purchase-service';
import { useUnlocksStore } from '@/stores/unlocks-store';
import { createPurchaseFlow } from '../logic/purchase-flow';
import { PurchaseOutcome } from '../logic/purchase-logic';

type PurchaseStatus = {
  /** The last thing that happened, for the parent; null when there's nothing to say. */
  outcome: PurchaseOutcome | null;
  /** Waiting on the store (the buttons show a wait state and can't be pressed twice). */
  busy: boolean;
  price: string | null;
  /** null while checking. */
  storeAvailable: boolean | null;
};

export const usePurchaseStatusStore = create<PurchaseStatus>(() => ({
  outcome: null,
  busy: false,
  price: null,
  storeAvailable: null,
}));

const flow = createPurchaseFlow({
  service: purchaseService,
  productId: FAMILY_UNLOCK_PRODUCT_ID,
  unlock: (source) => useUnlocksStore.getState().unlockFamily(source),
  report: (outcome) => {
    buyStartedAt = null;
    usePurchaseStatusStore.setState({ outcome, busy: false });
  },
});

let stop: (() => void) | null = null;
/** When the last Buy was tapped, so reopening the screen doesn't offer a second purchase while the
 *  store is still working on the first. */
let buyStartedAt: number | null = null;
/** After this long with no answer from the store, the buttons come back. */
const BUY_WAIT_MS = 2 * 60 * 1000;

/** Listens to the store. The saved unlocks load with the rest of the app's data (per-child-data.ts).
 *  Safe to call more than once. */
export function startPurchases(): void {
  if (!stop) {
    stop = flow.start();
  }
}

/** Called when the Family unlock screen opens: clears the old message and fetches the price. */
export async function refreshPurchaseScreen(): Promise<void> {
  const stillBuying = buyStartedAt !== null && Date.now() - buyStartedAt < BUY_WAIT_MS;
  usePurchaseStatusStore.setState({ outcome: null, busy: stillBuying });
  const available = await purchaseService.connect();
  usePurchaseStatusStore.setState({ storeAvailable: available });
  if (available) {
    usePurchaseStatusStore.setState({ price: await flow.price() });
  }
}

export async function buyFamilyUnlock(): Promise<void> {
  buyStartedAt = Date.now();
  usePurchaseStatusStore.setState({ outcome: null, busy: true });
  await flow.buy();
}

export async function restoreFamilyUnlock(): Promise<void> {
  usePurchaseStatusStore.setState({ outcome: null, busy: true });
  await flow.restore();
  usePurchaseStatusStore.setState({ busy: false });
}
