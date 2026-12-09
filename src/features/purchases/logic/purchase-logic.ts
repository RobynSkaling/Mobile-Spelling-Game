/**
 * Purchase rules for the family unlock (Epic 36), kept pure so they can be tested without a store.
 * The native store code (shared/lib/purchases) reports raw results; this file decides what they
 * mean and what the parent is told.
 */

/** What happened, in the parent's terms. */
export type PurchaseOutcome =
  | 'unlocked'
  | 'restored'
  | 'nothing-to-restore'
  | 'pending'
  | 'cancelled'
  | 'already-owned'
  | 'busy'
  | 'network'
  | 'unavailable'
  | 'failed';

/** The store's error codes (expo-iap `ErrorCode` values), as plain strings so this file has no
 *  native import. Anything not listed is a general failure. */
const OUTCOME_BY_ERROR_CODE: Record<string, PurchaseOutcome> = {
  'user-cancelled': 'cancelled',
  pending: 'pending',
  'deferred-payment': 'pending',
  'already-owned': 'already-owned',
  'purchase-in-progress': 'busy',
  'network-error': 'network',
  'service-timeout': 'network',
  'service-disconnected': 'network',
  'connection-closed': 'network',
  'remote-error': 'network',
  'billing-unavailable': 'unavailable',
  'iap-not-available': 'unavailable',
  'feature-not-supported': 'unavailable',
  'not-prepared': 'unavailable',
  'init-connection': 'unavailable',
  'activity-unavailable': 'unavailable',
};

export function outcomeFromErrorCode(code: string | null | undefined): PurchaseOutcome {
  return (code && OUTCOME_BY_ERROR_CODE[code]) || 'failed';
}

export type OwnedPurchase = { productId: string; purchaseState: string };

/** Whether the store says this account owns the unlock. A pending one (Ask to Buy, a slow payment)
 *  doesn't unlock anything yet. */
export function unlockStatusFromPurchases(purchases: OwnedPurchase[], productId: string): 'owned' | 'pending' | 'none' {
  const mine = purchases.filter((purchase) => purchase.productId === productId);
  if (mine.some((purchase) => purchase.purchaseState === 'purchased')) {
    return 'owned';
  }
  return mine.some((purchase) => purchase.purchaseState === 'pending') ? 'pending' : 'none';
}

export type ParentMessage = { tone: 'good' | 'info' | 'problem'; text: string };

/** The store's name as the parent knows it. */
export function storeName(platformOS: string): string {
  if (platformOS === 'ios') return 'App Store';
  if (platformOS === 'android') return 'Google Play';
  return 'app store';
}

/** The short message the parent sees after buying or restoring. `alreadyUnlocked` is whether this
 *  device already had the unlock (it's never taken away, so the message says so). */
export function parentMessage(outcome: PurchaseOutcome, store: string, alreadyUnlocked = false): ParentMessage {
  switch (outcome) {
    case 'unlocked':
      return { tone: 'good', text: '🎉 Unlocked for the whole family! Thank you.' };
    case 'restored':
    case 'already-owned':
      return { tone: 'good', text: '✅ Restored. Everything is unlocked for the whole family.' };
    case 'nothing-to-restore':
      return alreadyUnlocked
        ? {
            tone: 'info',
            text: `We couldn't find the unlock on this ${store} account, but it stays unlocked on this device.`,
          }
        : {
            tone: 'info',
            text: `We couldn't find a family unlock on this ${store} account. Check you're signed in with the account that bought it. A refunded purchase can't be restored.`,
          };
    case 'pending':
      return {
        tone: 'info',
        text: '⏳ Waiting for approval. If someone needs to approve the purchase (like Ask to Buy), it unlocks by itself once they do.',
      };
    case 'cancelled':
      return { tone: 'info', text: 'No problem. Nothing was bought.' };
    case 'busy':
      return { tone: 'info', text: 'A purchase is already on its way. Give it a moment.' };
    case 'network':
      return {
        tone: 'problem',
        text: "Couldn't reach the store. Check the internet and try again. Anything already unlocked keeps working offline.",
      };
    case 'unavailable':
      return { tone: 'problem', text: `Purchases aren't available on this device right now. Check you're signed in to your ${store} account.` };
    case 'failed':
      return { tone: 'problem', text: "The purchase didn't go through. Please try again." };
  }
}
