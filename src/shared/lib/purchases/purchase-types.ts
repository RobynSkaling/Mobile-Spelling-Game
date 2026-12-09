/**
 * The app's view of the App Store / Google Play (Epic 36). The real store code is in
 * purchase-service.native.ts; purchase-service.ts is the web stand-in (no store). Screens and stores
 * only see this interface, so nothing else imports the native purchase library.
 */

export type StoreProduct = { id: string; displayPrice: string };

/** A purchase the store reports. `finish` tells the store the app has delivered it (Google refunds
 *  a one-time purchase that isn't finished within 3 days; Apple replays it on every launch). */
export type StorePurchase = { productId: string; purchaseState: string; finish: () => Promise<void> };

export type StoreEvent =
  | { kind: 'purchase'; purchase: StorePurchase }
  | { kind: 'error'; code: string };

export interface PurchaseService {
  /** Connects to the store. False when purchases can't work here (web, Expo Go, no store account). */
  connect(): Promise<boolean>;
  /** The product with its price in the parent's own currency, or null if the store doesn't know it. */
  getProduct(productId: string): Promise<StoreProduct | null>;
  /** Opens the store's own purchase sheet. The outcome arrives later as a StoreEvent. */
  buy(productId: string): Promise<void>;
  /** What this store account owns. With `restore`, asks the store to sync first (Restore Purchases). */
  ownedPurchases(options: { restore: boolean }): Promise<StorePurchase[]>;
  /** Purchase results, including ones that finish while the app is closed (Ask to Buy approvals). */
  subscribe(listener: (event: StoreEvent) => void): () => void;
}
