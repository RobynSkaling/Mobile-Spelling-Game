import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STICKER_CATALOG, StickerDefinition } from '@/data/rewards/sticker-catalog';
import { DAILY_RARITY_WEIGHTS, DAILY_STICKER_COLLECTION, MILESTONE_STICKERS } from '@/data/rewards/sticker-tuning';
import { StickerAlbumState } from './daily-rewards-logic';
import { addSticker, awardForPlay, milestonesReached, pickDailySticker, RandomSource } from './sticker-earning-logic';

function sticker(id: string, rarity: StickerDefinition['rarity'], collection = 'core'): StickerDefinition {
  return { id, emoji: '🐝', name: id, rarity, collection, caption: id };
}

const SMALL: StickerDefinition[] = [
  sticker('c1', 'common'),
  sticker('c2', 'common'),
  sticker('r1', 'rare'),
  sticker('m1', 'milestone'),
  sticker('h1', 'common', 'holiday'),
];

const EMPTY: StickerAlbumState = { earned: {} };

function albumOf(...ids: string[]): StickerAlbumState {
  return { earned: Object.fromEntries(ids.map((id) => [id, { id, firstEarnedOn: '2026-12-01', count: 1 }])) };
}

/** A random source that returns the given values in turn, then repeats the last one. */
function fixed(...values: number[]): RandomSource {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)];
}

const commonWeight = DAILY_RARITY_WEIGHTS.common;
const totalWeight = commonWeight + DAILY_RARITY_WEIGHTS.rare;
/** A roll that lands in the common band / the rare band of the weighted draw. */
const COMMON_ROLL = (commonWeight / totalWeight) * 0.5;
const RARE_ROLL = (commonWeight / totalWeight) + (1 - commonWeight / totalWeight) * 0.5;

describe('pickDailySticker', () => {
  it('picks a common when the roll falls in the common band, a rare when it falls in the rare band', () => {
    assert.equal(pickDailySticker(SMALL, EMPTY, fixed(COMMON_ROLL, 0)), 'c1');
    assert.equal(pickDailySticker(SMALL, EMPTY, fixed(RARE_ROLL, 0)), 'r1');
  });

  it('picks uniformly within the chosen rarity', () => {
    assert.equal(pickDailySticker(SMALL, EMPTY, fixed(COMMON_ROLL, 0.99)), 'c2');
  });

  it('never picks a sticker the child already has while any are left', () => {
    const album = albumOf('c1');
    for (const roll of [0, 0.3, 0.79, 0.81, 0.999]) {
      assert.notEqual(pickDailySticker(SMALL, album, fixed(roll, 0)), 'c1');
    }
  });

  it('skips a rarity with nothing left and re-weights the rest', () => {
    assert.equal(pickDailySticker(SMALL, albumOf('r1'), fixed(RARE_ROLL, 0)), 'c1');
    assert.equal(pickDailySticker(SMALL, albumOf('c1', 'c2'), fixed(0, 0)), 'r1');
  });

  it('never picks milestone stickers or stickers from other collections', () => {
    const seen = new Set<string | null>();
    for (let i = 0; i < 100; i += 1) {
      seen.add(pickDailySticker(SMALL, EMPTY, fixed(i / 100, ((i * 7) % 100) / 100)));
    }
    assert.ok(!seen.has('m1'));
    assert.ok(!seen.has('h1'));
  });

  it('hands out duplicates once every non-milestone sticker is earned, still not milestones', () => {
    const album = albumOf('c1', 'c2', 'r1');
    assert.equal(pickDailySticker(SMALL, album, fixed(0)), 'c1');
    assert.equal(pickDailySticker(SMALL, album, fixed(0.99)), 'r1');
  });

  it('returns null when the collection has no dailies at all', () => {
    assert.equal(pickDailySticker([sticker('m1', 'milestone')], EMPTY, fixed(0)), null);
    assert.equal(pickDailySticker([], EMPTY, fixed(0)), null);
  });

  it('falls back to any unearned sticker if the weights exclude every rarity left', () => {
    const picked = pickDailySticker(SMALL, albumOf('c1', 'c2'), fixed(0), 'core', { common: 1, rare: 0 });
    assert.equal(picked, 'r1');
  });

  it('survives a random source that returns exactly 1', () => {
    assert.equal(pickDailySticker(SMALL, EMPTY, fixed(1, 1)), 'r1');
  });

  it('follows the 80/20 mix roughly over many draws with a real random source', () => {
    const draws = 4000;
    let rares = 0;
    for (let i = 0; i < draws; i += 1) {
      const id = pickDailySticker(STICKER_CATALOG, EMPTY, Math.random);
      if (STICKER_CATALOG.find((s) => s.id === id)?.rarity === 'rare') {
        rares += 1;
      }
    }
    const expected = DAILY_RARITY_WEIGHTS.rare / totalWeight;
    assert.ok(Math.abs(rares / draws - expected) < 0.05, `rare share ${rares / draws}`);
  });

  it('earns every non-milestone core sticker exactly once before any duplicate', () => {
    const pool = STICKER_CATALOG.filter((s) => s.collection === DAILY_STICKER_COLLECTION && s.rarity !== 'milestone');
    let album: StickerAlbumState = EMPTY;
    for (let day = 0; day < pool.length; day += 1) {
      const id = pickDailySticker(STICKER_CATALOG, album, Math.random);
      assert.ok(id);
      assert.equal(album.earned[id], undefined, `${id} repeated on day ${day + 1}`);
      album = addSticker(album, id, '2026-12-01');
    }
    assert.equal(Object.keys(album.earned).length, pool.length);
    const next = pickDailySticker(STICKER_CATALOG, album, Math.random);
    assert.ok(next && album.earned[next]);
  });
});

describe('milestonesReached', () => {
  const [first, second] = MILESTONE_STICKERS;

  it('is empty below the first threshold', () => {
    assert.deepEqual(milestonesReached({ current: first.days - 1 }, EMPTY), []);
  });

  it('returns the milestone on the day its threshold is reached', () => {
    assert.deepEqual(milestonesReached({ current: first.days }, EMPTY), [first.stickerId]);
  });

  it('does not return one the child already has', () => {
    assert.deepEqual(milestonesReached({ current: first.days }, albumOf(first.stickerId)), []);
  });

  it('catches up every missed milestone at once, lowest first', () => {
    assert.deepEqual(milestonesReached({ current: second.days }, EMPTY), [first.stickerId, second.stickerId]);
  });

  it('keeps earned milestones when the streak later restarts at 1', () => {
    const album = albumOf(first.stickerId);
    assert.deepEqual(milestonesReached({ current: 1 }, album), []);
    assert.ok(album.earned[first.stickerId]);
  });

  it('reads thresholds from the data it is given', () => {
    assert.deepEqual(milestonesReached({ current: 2 }, EMPTY, [{ days: 2, stickerId: 'x' }]), ['x']);
  });

  it('lists every configured milestone by day 100 in the real data', () => {
    const top = Math.max(...MILESTONE_STICKERS.map((m) => m.days));
    assert.equal(milestonesReached({ current: top }, EMPTY).length, MILESTONE_STICKERS.length);
  });
});

describe('addSticker', () => {
  it('adds a new sticker once, then counts duplicates without changing first-earned day', () => {
    const once = addSticker(EMPTY, 'c1', '2026-12-01');
    assert.deepEqual(once.earned.c1, { id: 'c1', firstEarnedOn: '2026-12-01', count: 1 });
    const twice = addSticker(once, 'c1', '2026-12-02');
    assert.deepEqual(twice.earned.c1, { id: 'c1', firstEarnedOn: '2026-12-01', count: 2 });
  });

  it('does not change the album it was given', () => {
    const before = albumOf('c1');
    addSticker(before, 'c1', '2026-12-02');
    assert.equal(before.earned.c1.count, 1);
  });
});

describe('awardForPlay', () => {
  it('gives the day sticker and a milestone together on a milestone day', () => {
    const [first] = MILESTONE_STICKERS;
    const album = awardForPlay(STICKER_CATALOG, EMPTY, { current: first.days }, '2026-12-04', fixed(0, 0));
    assert.equal(Object.keys(album.earned).length, 2);
    assert.ok(album.earned[first.stickerId]);
  });

  it('gives just the day sticker on an ordinary day', () => {
    const album = awardForPlay(STICKER_CATALOG, EMPTY, { current: 1 }, '2026-12-04', fixed(0, 0));
    assert.equal(Object.keys(album.earned).length, 1);
  });

  it('leaves the album alone if there is nothing to award', () => {
    assert.equal(awardForPlay([], EMPTY, { current: 1 }, '2026-12-04', fixed(0)), EMPTY);
  });
});

describe('real catalog and tuning', () => {
  it('has 50 core stickers: 30 common, 14 rare, 6 milestone', () => {
    const count = (rarity: string) => STICKER_CATALOG.filter((s) => s.rarity === rarity).length;
    assert.equal(STICKER_CATALOG.length, 50);
    assert.deepEqual([count('common'), count('rare'), count('milestone')], [30, 14, 6]);
    assert.ok(STICKER_CATALOG.every((s) => s.collection === 'core'));
  });

  it('has unique ids and every sticker has a name, caption and emoji', () => {
    assert.equal(new Set(STICKER_CATALOG.map((s) => s.id)).size, STICKER_CATALOG.length);
    for (const s of STICKER_CATALOG) {
      assert.ok(s.name.trim() && s.caption.trim() && s.emoji.trim(), s.id);
      assert.ok(s.caption.length <= 90, `${s.id} caption is long for one breath`);
    }
  });

  it('keeps the seven stickers the placeholder catalog had, with the same rarity', () => {
    const original: Record<string, string> = {
      'sir-buzzworth': 'common',
      'duchess-honeydrop': 'common',
      'constable-stinger': 'common',
      'professor-waggledance': 'common',
      'nectarine-the-bold': 'rare',
      'baron-von-beeswax': 'rare',
      'the-golden-honey-pot': 'milestone',
    };
    for (const [id, rarity] of Object.entries(original)) {
      assert.equal(STICKER_CATALOG.find((s) => s.id === id)?.rarity, rarity, id);
    }
  });

  it('points every milestone at exactly one milestone sticker, and each milestone sticker has a day', () => {
    const milestoneIds = STICKER_CATALOG.filter((s) => s.rarity === 'milestone').map((s) => s.id).sort();
    assert.deepEqual(MILESTONE_STICKERS.map((m) => m.stickerId).sort(), milestoneIds);
    assert.deepEqual(
      MILESTONE_STICKERS.map((m) => m.days),
      [3, 7, 14, 30, 60, 100],
    );
  });
});
