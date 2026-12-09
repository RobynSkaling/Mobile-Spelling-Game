/**
 * Web stand-in for the store (Epic 36). The web build is only used for checks, and a browser has no
 * App Store or Google Play, so purchases are simply unavailable here. Phones use
 * purchase-service.native.ts instead (Metro picks the .native file on iOS and Android).
 */
import { PurchaseService } from './purchase-types';

export const purchaseService: PurchaseService = {
  connect: async () => false,
  getProduct: async () => null,
  buy: async () => {
    throw new Error('Purchases are not available on the web');
  },
  ownedPurchases: async () => [],
  subscribe: () => () => {},
};
