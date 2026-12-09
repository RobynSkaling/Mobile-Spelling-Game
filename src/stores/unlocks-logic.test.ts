import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PAID_FEATURES } from '@/data/purchases/family-unlock';
import {
  effectiveGame,
  emptyUnlocks,
  isFeatureUnlocked,
  isPaidFeature,
  parseStoredUnlocks,
  playableGames,
  UNLOCKS_SCHEMA_VERSION,
  withFamilyUnlock,
} from './unlocks-logic';

describe('parseStoredUnlocks', () => {
  it('starts locked when nothing is saved', () => {
    assert.deepEqual(parseStoredUnlocks(null), emptyUnlocks());
  });

  it('reads a saved unlock back', () => {
    const saved = JSON.stringify({ familyUnlock: { unlockedAt: 123, source: 'purchase' }, schemaVersion: 1 });
    assert.deepEqual(parseStoredUnlocks(saved), {
      familyUnlock: { unlockedAt: 123, source: 'purchase' },
      schemaVersion: UNLOCKS_SCHEMA_VERSION,
    });
  });

  it('treats a corrupt or odd save as locked instead of throwing', () => {
    for (const raw of ['{', 'null', '[]', '{"familyUnlock":{"unlockedAt":"x","source":"purchase"}}', '{"familyUnlock":{"unlockedAt":1,"source":"gift"}}']) {
      assert.deepEqual(parseStoredUnlocks(raw), emptyUnlocks(), raw);
    }
  });
});

describe('isFeatureUnlocked', () => {
  const unlocked = withFamilyUnlock(emptyUnlocks(), 'purchase', 1);

  it('locks exactly the paid features until the family unlock', () => {
    for (const feature of PAID_FEATURES) {
      assert.equal(isFeatureUnlocked(emptyUnlocks(), feature), false, feature);
      assert.equal(isFeatureUnlocked(unlocked, feature), true, feature);
    }
  });

  it('never locks free things', () => {
    for (const free of ['honey-pot-flick', 'word-lists', 'streaks', 'core-stickers', 'parent-view']) {
      assert.equal(isPaidFeature(free), false);
      assert.equal(isFeatureUnlocked(emptyUnlocks(), free), true, free);
    }
  });

  it('matches the product owner\'s split: Bee Line, the Final Test and holiday stickers are paid', () => {
    assert.deepEqual([...PAID_FEATURES].sort(), ['bee-line', 'final-test', 'holiday-stickers']);
  });
});

describe('withFamilyUnlock', () => {
  it('records the source and time once, and a later restore changes nothing', () => {
    const bought = withFamilyUnlock(emptyUnlocks(), 'purchase', 100);
    assert.deepEqual(bought.familyUnlock, { unlockedAt: 100, source: 'purchase' });
    assert.equal(withFamilyUnlock(bought, 'restore', 200), bought);
  });
});

describe('playableGames and effectiveGame', () => {
  const locked = emptyUnlocks();
  const unlocked = withFamilyUnlock(emptyUnlocks(), 'restore', 1);

  it('hides Bee Line until the family unlock, and keeps Honey Pot Flick free', () => {
    assert.deepEqual(playableGames(locked), ['honey-pot-flick']);
    assert.deepEqual(playableGames(unlocked), ['honey-pot-flick', 'bee-line']);
  });

  it('plays Honey Pot Flick for a child who last picked Bee Line while locked', () => {
    assert.equal(effectiveGame('bee-line', locked), 'honey-pot-flick');
    assert.equal(effectiveGame('bee-line', unlocked), 'bee-line');
    assert.equal(effectiveGame('honey-pot-flick', locked), 'honey-pot-flick');
  });
});
