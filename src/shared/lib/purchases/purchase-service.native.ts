/**
 * The App Store / Google Play, through expo-iap (Epic 36). Talks straight to the store: no
 * third-party purchase service, so no purchase or child data leaves the device beyond the store.
 *
 * expo-iap is a native module. It isn't in Expo Go, so there (and if it fails to load for any
 * reason) every call quietly reports "unavailable" and the app keeps working. Real purchases need a
 * development or store build.
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import { PurchaseService, StoreEvent, StorePurchase } from './purchase-types';

type ExpoIap = typeof import('expo-iap');

let iap: ExpoIap | null | undefined;

/** Loads expo-iap on first use, or null where it can't work (Expo Go, or no native module). */
function loadIap(): ExpoIap | null {
  if (iap !== undefined) {
    return iap;
  }
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    iap = null; // Expo Go has no purchase module
    return iap;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    iap = require('expo-iap') as ExpoIap;
  } catch {
    iap = null;
  }
  return iap;
}

type Purchase = import('expo-iap').Purchase;

function toStorePurchase(module: ExpoIap, purchase: Purchase): StorePurchase {
  return {
    productId: purchase.productId,
    purchaseState: purchase.purchaseState,
    finish: async () => {
      // Google: only an unacknowledged purchase needs finishing. Apple: finishing an already
      // finished one is harmless. Either way a failure here must never lose the unlock.
      if (Platform.OS === 'android' && 'isAcknowledgedAndroid' in purchase && purchase.isAcknowledgedAndroid) {
        return;
      }
      try {
        await module.finishTransaction({ purchase, isConsumable: false });
      } catch {
        // The store will offer it again next launch; the unlock is already saved.
      }
    },
  };
}

let connected: Promise<boolean> | null = null;

const DISCONNECTED_CODES = ['service-disconnected', 'connection-closed', 'not-prepared', 'init-connection'];

/** Runs a store call. If the store connection has dropped (Android can drop it while the app is in
 *  the background), forget it so the next connect() opens a fresh one, then pass the error on. */
async function storeCall<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code: unknown }).code) : '';
    if (DISCONNECTED_CODES.includes(code)) {
      connected = null;
    }
    throw error;
  }
}

export const purchaseService: PurchaseService = {
  connect: () => {
    if (!connected) {
      connected = (async () => {
        const module = loadIap();
        if (!module) {
          return false;
        }
        try {
          return await module.initConnection();
        } catch {
          return false;
        }
      })().then((ok) => {
        if (!ok) {
          connected = null; // try again next time (e.g. the parent signs in to the store)
        }
        return ok;
      });
    }
    return connected;
  },

  getProduct: async (productId) => {
    const module = loadIap();
    if (!module) {
      return null;
    }
    const products = await storeCall(() => module.fetchProducts({ skus: [productId], type: 'in-app' }));
    const product = (products ?? []).find((item) => item.id === productId);
    return product ? { id: product.id, displayPrice: product.displayPrice } : null;
  },

  buy: async (productId) => {
    const module = loadIap();
    if (!module) {
      throw new Error('Purchases are not available here');
    }
    await storeCall(() =>
      module.requestPurchase({
        request: { apple: { sku: productId }, google: { skus: [productId] } },
        type: 'in-app',
      }),
    );
  },

  ownedPurchases: async ({ restore }) => {
    const module = loadIap();
    if (!module) {
      return [];
    }
    if (restore) {
      await storeCall(() => module.restorePurchases());
    }
    const purchases = await storeCall(() => module.getAvailablePurchases());
    return purchases.map((purchase) => toStorePurchase(module, purchase));
  },

  subscribe: (listener: (event: StoreEvent) => void) => {
    const module = loadIap();
    if (!module) {
      return () => {};
    }
    const updated = module.purchaseUpdatedListener((purchase) => {
      listener({ kind: 'purchase', purchase: toStorePurchase(module, purchase) });
    });
    const failed = module.purchaseErrorListener((error) => {
      listener({ kind: 'error', code: error.code ?? 'unknown' });
    });
    return () => {
      updated.remove();
      failed.remove();
    };
  },
};
