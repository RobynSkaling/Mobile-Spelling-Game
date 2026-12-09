import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PurchaseService, StoreEvent, StorePurchase } from '@/shared/lib/purchases/purchase-types';
import { UnlockSource } from '@/stores/unlocks-logic';
import { createPurchaseFlow } from './purchase-flow';
import { PurchaseOutcome } from './purchase-logic';

const ID = 'family_unlock';
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A store that does what each test tells it to, and records what the flow asked of it. */
function fakeStore(options: {
  available?: boolean | (() => boolean);
  owned?: Array<{ productId: string; purchaseState: string }>;
  buyThrows?: string;
  restoreThrows?: string;
  price?: string;
} = {}) {
  let listener: ((event: StoreEvent) => void) | null = null;
  const finished: string[] = [];
  const calls: string[] = [];
  const purchase = (productId: string, purchaseState: string): StorePurchase => ({
    productId,
    purchaseState,
    finish: async () => {
      finished.push(`${productId}:${purchaseState}`);
    },
  });
  const service: PurchaseService = {
    connect: async () => (typeof options.available === 'function' ? options.available() : options.available ?? true),
    getProduct: async (id) => (options.price ? { id, displayPrice: options.price } : null),
    buy: async () => {
      calls.push('buy');
      if (options.buyThrows) throw { code: options.buyThrows };
    },
    ownedPurchases: async ({ restore }) => {
      calls.push(restore ? 'restore' : 'sync');
      if (restore && options.restoreThrows) throw { code: options.restoreThrows };
      return (options.owned ?? []).map((p) => purchase(p.productId, p.purchaseState));
    },
    subscribe: (next) => {
      listener = next;
      return () => {
        listener = null;
      };
    },
  };
  return {
    service,
    finished,
    calls,
    emit: (event: StoreEvent) => listener?.(event),
    emitPurchase: (purchaseState: string, productId = ID) => listener?.({ kind: 'purchase', purchase: purchase(productId, purchaseState) }),
    isListening: () => listener !== null,
  };
}

function setup(store: ReturnType<typeof fakeStore>) {
  const unlocks: UnlockSource[] = [];
  const reports: PurchaseOutcome[] = [];
  const flow = createPurchaseFlow({
    service: store.service,
    productId: ID,
    unlock: (source) => unlocks.push(source),
    report: (outcome) => reports.push(outcome),
  });
  return { flow, unlocks, reports };
}

describe('purchase flow: buying', () => {
  it('unlocks, then finishes the purchase with the store, then tells the parent', async () => {
    const store = fakeStore();
    const { flow, unlocks, reports } = setup(store);
    flow.start();
    await tick();
    await flow.buy();
    store.emitPurchase('purchased');
    await tick();
    assert.deepEqual(unlocks, ['purchase']);
    assert.deepEqual(store.finished, [`${ID}:purchased`]);
    assert.deepEqual(reports, ['unlocked']);
  });

  it('does not unlock a pending purchase (Ask to Buy), and unlocks once it is approved later', async () => {
    const store = fakeStore();
    const { flow, unlocks, reports } = setup(store);
    flow.start();
    await tick();
    store.emitPurchase('pending');
    await tick();
    assert.deepEqual(unlocks, []);
    assert.deepEqual(reports, ['pending']);
    store.emitPurchase('purchased'); // approved while the app is open
    await tick();
    assert.deepEqual(unlocks, ['purchase']);
  });

  it('reports a cancel or a failure without unlocking', async () => {
    const store = fakeStore();
    const { flow, unlocks, reports } = setup(store);
    flow.start();
    await tick();
    store.emit({ kind: 'error', code: 'user-cancelled' });
    store.emit({ kind: 'error', code: 'something-odd' });
    await tick();
    assert.deepEqual(unlocks, []);
    assert.deepEqual(reports, ['cancelled', 'failed']);
  });

  it('ignores events for other products', async () => {
    const store = fakeStore();
    const { flow, unlocks, reports } = setup(store);
    flow.start();
    await tick();
    store.emitPurchase('purchased', 'some_other_product');
    await tick();
    assert.deepEqual(unlocks, []);
    assert.deepEqual(reports, []);
  });

  it('restores instead when the store says it is already owned', async () => {
    const store = fakeStore({ buyThrows: 'already-owned', owned: [{ productId: ID, purchaseState: 'purchased' }] });
    const { flow, unlocks, reports } = setup(store);
    await flow.buy();
    assert.deepEqual(unlocks, ['restore']);
    assert.deepEqual(reports, ['restored']);
  });

  it('says purchases are unavailable (and never opens the sheet) without a store', async () => {
    const store = fakeStore({ available: false });
    const { flow, reports } = setup(store);
    await flow.buy();
    assert.deepEqual(reports, ['unavailable']);
    assert.deepEqual(store.calls, []);
  });
});

describe('purchase flow: buying (more)', () => {
  it('hears the result when the store was unreachable at launch but works later', async () => {
    let online = false;
    const store = fakeStore({ available: () => online });
    const { flow, unlocks, reports } = setup(store);
    flow.start();
    await tick();
    assert.equal(store.isListening(), false);
    online = true;
    await flow.buy();
    store.emitPurchase('purchased');
    await tick();
    assert.deepEqual(unlocks, ['purchase']);
    assert.deepEqual(reports, ['unlocked']);
  });

  it('reports a purchase in a state the store could not name, so the parent is not left waiting', async () => {
    const store = fakeStore();
    const { flow, unlocks, reports } = setup(store);
    flow.start();
    await tick();
    store.emitPurchase('unknown');
    await tick();
    assert.deepEqual(unlocks, []);
    assert.deepEqual(reports, ['failed']);
  });
});

describe('purchase flow: restoring', () => {
  it('restores an owned unlock and finishes it', async () => {
    const store = fakeStore({ owned: [{ productId: ID, purchaseState: 'purchased' }] });
    const { flow, unlocks, reports } = setup(store);
    await flow.restore();
    assert.deepEqual(unlocks, ['restore']);
    assert.deepEqual(reports, ['restored']);
    assert.deepEqual(store.finished, [`${ID}:purchased`]);
  });

  it('finds nothing, or only a pending purchase, without unlocking', async () => {
    for (const [owned, expected] of [
      [[], 'nothing-to-restore'],
      [[{ productId: ID, purchaseState: 'pending' }], 'pending'],
    ] as const) {
      const { flow, unlocks, reports } = setup(fakeStore({ owned: [...owned] }));
      await flow.restore();
      assert.deepEqual(unlocks, []);
      assert.deepEqual(reports, [expected]);
    }
  });

  it('reports a network problem from the store', async () => {
    const { flow, reports } = setup(fakeStore({ restoreThrows: 'network-error' }));
    await flow.restore();
    assert.deepEqual(reports, ['network']);
  });
});

describe('purchase flow: at launch', () => {
  it('quietly picks up an unlock the store already has (reinstall, approved Ask to Buy)', async () => {
    const store = fakeStore({ owned: [{ productId: ID, purchaseState: 'purchased' }] });
    const { flow, unlocks, reports } = setup(store);
    flow.start();
    await tick();
    await tick();
    assert.deepEqual(unlocks, ['restore']);
    assert.deepEqual(reports, [], 'the launch check is silent');
    assert.deepEqual(store.calls, ['sync'], 'it does not ask the store to restore (no sign-in prompt)');
  });

  it('does nothing without a store, and stops listening when stopped', async () => {
    const offline = fakeStore({ available: false });
    setup(offline).flow.start();
    await tick();
    assert.equal(offline.isListening(), false);

    const store = fakeStore();
    const stop = setup(store).flow.start();
    await tick();
    assert.equal(store.isListening(), true);
    stop();
    assert.equal(store.isListening(), false);
  });

  it('gives the price, or null when the store is out of reach', async () => {
    assert.equal(await setup(fakeStore({ price: '£4.99' })).flow.price(), '£4.99');
    assert.equal(await setup(fakeStore({ available: false })).flow.price(), null);
  });
});
