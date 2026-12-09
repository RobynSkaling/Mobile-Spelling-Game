/**
 * The family-unlock purchase flow (Epic 36): buy, restore, and the store's own events, against any
 * PurchaseService. No React or native imports, so it is tested with a fake store.
 */
import { PurchaseService, StoreEvent, StorePurchase } from '@/shared/lib/purchases/purchase-types';
import { UnlockSource } from '@/stores/unlocks-logic';
import { outcomeFromErrorCode, PurchaseOutcome, unlockStatusFromPurchases } from './purchase-logic';

export type PurchaseFlowDeps = {
  service: PurchaseService;
  productId: string;
  unlock: (source: UnlockSource) => void;
  /** Tells the parent what happened. Not called for the quiet check at launch. */
  report: (outcome: PurchaseOutcome) => void;
};

export type PurchaseFlow = {
  /** Connects, listens for store events, and quietly picks up an unlock the store already has
   *  (a reinstall, an approved Ask to Buy, an unfinished purchase). Returns a stop function. */
  start: () => () => void;
  /** The price in the parent's currency, or null when the store can't be reached. */
  price: () => Promise<string | null>;
  buy: () => Promise<void>;
  restore: () => Promise<void>;
};

function errorCode(error: unknown): string | undefined {
  return typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : undefined;
}

export function createPurchaseFlow({ service, productId, unlock, report }: PurchaseFlowDeps): PurchaseFlow {
  let unsubscribe: (() => void) | null = null;

  /** Connects, and starts listening for store events the first time a connection works. So a phone
   *  that was offline at launch still hears the result of a purchase made later. */
  async function connect(): Promise<boolean> {
    const ok = await service.connect();
    if (ok && !unsubscribe) {
      unsubscribe = service.subscribe((event) => void onEvent(event));
    }
    return ok;
  }

  /** Saves the unlock first, then tells the store it was delivered, so a crash in between loses
   *  nothing (the store offers an unfinished purchase again). */
  async function deliver(purchases: StorePurchase[], source: UnlockSource) {
    unlock(source);
    for (const purchase of purchases) {
      if (purchase.productId === productId && purchase.purchaseState === 'purchased') {
        await purchase.finish();
      }
    }
  }

  async function restore() {
    if (!(await connect())) {
      report('unavailable');
      return;
    }
    try {
      const owned = await service.ownedPurchases({ restore: true });
      const status = unlockStatusFromPurchases(owned, productId);
      if (status === 'owned') {
        await deliver(owned, 'restore');
        report('restored');
      } else {
        report(status === 'pending' ? 'pending' : 'nothing-to-restore');
      }
    } catch (error) {
      report(outcomeFromErrorCode(errorCode(error)));
    }
  }

  async function onEvent(event: StoreEvent) {
    if (event.kind === 'error') {
      const outcome = outcomeFromErrorCode(event.code);
      if (outcome === 'already-owned') {
        await restore(); // bought before (another device, a reinstall): just restore it
        return;
      }
      report(outcome);
      return;
    }
    const { purchase } = event;
    if (purchase.productId !== productId) {
      return;
    }
    if (purchase.purchaseState === 'purchased') {
      await deliver([purchase], 'purchase');
      report('unlocked');
    } else if (purchase.purchaseState === 'pending') {
      report('pending');
    } else {
      report('failed'); // a state the store couldn't name: say so rather than leave the parent waiting
    }
  }

  return {
    start: () => {
      let stopped = false;
      void (async () => {
        if (!(await connect()) || stopped) {
          return;
        }
        try {
          const owned = await service.ownedPurchases({ restore: false });
          if (!stopped && unlockStatusFromPurchases(owned, productId) === 'owned') {
            await deliver(owned, 'restore');
          }
        } catch {
          // Offline or not signed in: nothing to do; what's saved on the device still works.
        }
      })();
      return () => {
        stopped = true;
        unsubscribe?.();
        unsubscribe = null;
      };
    },

    price: async () => {
      if (!(await connect())) {
        return null;
      }
      try {
        return (await service.getProduct(productId))?.displayPrice ?? null;
      } catch {
        return null;
      }
    },

    buy: async () => {
      if (!(await connect())) {
        report('unavailable');
        return;
      }
      try {
        await service.buy(productId); // the result arrives as a store event
      } catch (error) {
        const outcome = outcomeFromErrorCode(errorCode(error));
        if (outcome === 'already-owned') {
          await restore();
          return;
        }
        report(outcome);
      }
    },

    restore,
  };
}
