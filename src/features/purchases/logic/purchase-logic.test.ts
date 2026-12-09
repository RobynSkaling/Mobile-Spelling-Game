import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { outcomeFromErrorCode, parentMessage, PurchaseOutcome, storeName, unlockStatusFromPurchases } from './purchase-logic';

describe('outcomeFromErrorCode', () => {
  it('maps the store errors parents meet to friendly outcomes', () => {
    assert.equal(outcomeFromErrorCode('user-cancelled'), 'cancelled');
    assert.equal(outcomeFromErrorCode('pending'), 'pending');
    assert.equal(outcomeFromErrorCode('deferred-payment'), 'pending');
    assert.equal(outcomeFromErrorCode('already-owned'), 'already-owned');
    assert.equal(outcomeFromErrorCode('purchase-in-progress'), 'busy');
    assert.equal(outcomeFromErrorCode('network-error'), 'network');
    assert.equal(outcomeFromErrorCode('billing-unavailable'), 'unavailable');
  });

  it('treats anything unknown (or missing) as a plain failure', () => {
    assert.equal(outcomeFromErrorCode('sku-not-found'), 'failed');
    assert.equal(outcomeFromErrorCode('something-new'), 'failed');
    assert.equal(outcomeFromErrorCode(undefined), 'failed');
  });
});

describe('unlockStatusFromPurchases', () => {
  const ID = 'family_unlock';

  it('is owned only for a completed purchase of this product', () => {
    assert.equal(unlockStatusFromPurchases([{ productId: ID, purchaseState: 'purchased' }], ID), 'owned');
    assert.equal(unlockStatusFromPurchases([{ productId: 'other', purchaseState: 'purchased' }], ID), 'none');
    assert.equal(unlockStatusFromPurchases([], ID), 'none');
  });

  it('is pending (not owned) while the payment waits for approval', () => {
    assert.equal(unlockStatusFromPurchases([{ productId: ID, purchaseState: 'pending' }], ID), 'pending');
    assert.equal(
      unlockStatusFromPurchases([{ productId: ID, purchaseState: 'pending' }, { productId: ID, purchaseState: 'purchased' }], ID),
      'owned',
    );
  });
});

describe('parentMessage', () => {
  const ALL: PurchaseOutcome[] = [
    'unlocked', 'restored', 'nothing-to-restore', 'pending', 'cancelled', 'already-owned', 'busy', 'network', 'unavailable', 'failed',
  ];

  it('has a short, non-empty message for every outcome', () => {
    for (const outcome of ALL) {
      const { text } = parentMessage(outcome, 'App Store');
      assert.ok(text.length > 0 && text.length < 200, outcome);
    }
  });

  it('never mentions card details or asks for payment information', () => {
    for (const outcome of ALL) {
      assert.doesNotMatch(parentMessage(outcome, 'Google Play').text, /card|password|payment details/i, outcome);
    }
  });

  it('reassures that offline play keeps working when the store is unreachable', () => {
    assert.match(parentMessage('network', 'Google Play').text, /offline/);
  });

  it('says a device that already has the unlock keeps it when restore finds nothing', () => {
    assert.match(parentMessage('nothing-to-restore', 'App Store', true).text, /stays unlocked/);
    assert.match(parentMessage('nothing-to-restore', 'App Store', false).text, /signed in/);
  });

  it('names the right store', () => {
    assert.equal(storeName('ios'), 'App Store');
    assert.equal(storeName('android'), 'Google Play');
    assert.equal(storeName('web'), 'app store');
  });
});
