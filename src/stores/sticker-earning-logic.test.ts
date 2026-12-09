import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STICKER_CATALOG, STICKER_COLLECTIONS, StickerCollection, StickerDefinition } from '@/data/rewards/sticker-catalog';
import { DAILY_RARITY_WEIGHTS, DAILY_STICKER_COLLECTION, MILESTONE_STICKERS } from '@/data/rewards/sticker-tuning';
import { localDayKey, StickerAlbumState } from './daily-rewards-logic';
import {
  activeCollections,
  addSticker,
  awardForPlay,
  earnableCollections,
  isInWindow,
  milestonesReached,
  pickDailySticker,
  pickHolidaySticker,
  RandomSource,
  shownCollections,
} from './sticker-earning-logic';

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
    const core = STICKER_CATALOG.filter((s) => s.collection === 'core');
    const count = (rarity: string) => core.filter((s) => s.rarity === rarity).length;
    assert.equal(core.length, 50);
    assert.deepEqual([count('common'), count('rare'), count('milestone')], [30, 14, 6]);
  });

  it('has 5 holiday collections of 4 stickers (3 common, 1 rare), 20 in all, and no strays', () => {
    const holidays = STICKER_COLLECTIONS.filter((c) => c.window);
    assert.deepEqual(holidays.map((c) => c.id), ['new-year', 'valentines', 'spring', 'halloween', 'winter']);
    for (const holiday of holidays) {
      const stickers = STICKER_CATALOG.filter((s) => s.collection === holiday.id);
      assert.deepEqual(stickers.map((s) => s.rarity).sort(), ['common', 'common', 'common', 'rare'], holiday.id);
    }
    const listed = new Set(STICKER_COLLECTIONS.map((c) => c.id));
    assert.ok(STICKER_CATALOG.every((s) => listed.has(s.collection)));
    assert.equal(STICKER_CATALOG.length, 70);
  });

  it('gives every holiday a valid MM-DD window, and no two holidays overlap', () => {
    const valid = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    const holidays = STICKER_COLLECTIONS.filter((c) => c.window);
    for (const holiday of holidays) {
      assert.match(holiday.window!.start, valid, holiday.id);
      assert.match(holiday.window!.end, valid, holiday.id);
    }
    // Walk a leap year: at most one holiday is on each day.
    for (let t = Date.UTC(2028, 0, 1); t < Date.UTC(2029, 0, 1); t += 86_400_000) {
      const day = new Date(t).toISOString().slice(0, 10);
      assert.ok(activeCollections(day).length <= 1, day);
    }
  });

  it('uses no emoji twice across the whole catalog', () => {
    assert.equal(new Set(STICKER_CATALOG.map((s) => s.emoji)).size, STICKER_CATALOG.length);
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

const HOLIDAY_SET: StickerCollection[] = [
  { id: 'core', name: 'Core' },
  { id: 'holiday', name: 'Holiday', window: { start: '10-17', end: '10-31' } },
];

describe('isInWindow', () => {
  const october = { start: '10-17', end: '10-31' };
  const newYear = { start: '12-31', end: '01-07' };

  it('includes both ends of an ordinary window and nothing either side', () => {
    assert.equal(isInWindow(october, '2026-10-16'), false);
    assert.equal(isInWindow(october, '2026-10-17'), true);
    assert.equal(isInWindow(october, '2026-10-31'), true);
    assert.equal(isInWindow(october, '2026-11-01'), false);
  });

  it('handles a window that crosses New Year: 31 Dec and 1 Jan are both in', () => {
    assert.equal(isInWindow(newYear, '2026-12-30'), false);
    assert.equal(isInWindow(newYear, '2026-12-31'), true);
    assert.equal(isInWindow(newYear, '2027-01-01'), true);
    assert.equal(isInWindow(newYear, '2027-01-07'), true);
    assert.equal(isInWindow(newYear, '2027-01-08'), false);
    assert.equal(isInWindow(newYear, '2027-06-15'), false);
  });
});

describe('activeCollections', () => {
  it('lists only holidays whose window includes today, never the always-open core', () => {
    assert.deepEqual(activeCollections('2026-10-31').map((c) => c.id), ['halloween']);
    assert.deepEqual(activeCollections('2026-12-31').map((c) => c.id), ['new-year']);
    assert.deepEqual(activeCollections('2027-01-01').map((c) => c.id), ['new-year']);
    assert.deepEqual(activeCollections('2026-12-04').map((c) => c.id), ['winter']);
    assert.deepEqual(activeCollections('2026-07-01'), []);
  });

  it('uses the local day key it is given, so 9pm on 31 Oct still counts as Halloween', () => {
    // The store passes localDayKey(now). 9pm local time on 31 Oct must key as 31 Oct, even where UTC
    // has already moved on to 1 Nov (e.g. any zone west of UTC).
    const ninePmLocal = new Date(2026, 9, 31, 21, 0, 0).getTime();
    assert.deepEqual(activeCollections(localDayKey(ninePmLocal)).map((c) => c.id), ['halloween']);
  });
});

describe('pickHolidaySticker', () => {
  const catalog = [...SMALL, sticker('h2', 'rare', 'holiday'), sticker('hm', 'milestone', 'holiday')];

  it('picks an unearned sticker from the holiday that is on', () => {
    assert.equal(pickHolidaySticker(catalog, EMPTY, '2026-10-20', fixed(0), HOLIDAY_SET), 'h1');
    assert.equal(pickHolidaySticker(catalog, albumOf('h1'), '2026-10-20', fixed(0), HOLIDAY_SET), 'h2');
  });

  it('uses the same rarity weights as the core draw, so the holiday rare is rarer', () => {
    // Weights are common-first; a low roll lands on common, a roll past the common share on rare.
    const commonShare = DAILY_RARITY_WEIGHTS.common / (DAILY_RARITY_WEIGHTS.common + DAILY_RARITY_WEIGHTS.rare);
    assert.equal(pickHolidaySticker(catalog, EMPTY, '2026-10-20', fixed(commonShare - 0.01), HOLIDAY_SET), 'h1');
    assert.equal(pickHolidaySticker(catalog, EMPTY, '2026-10-20', fixed(commonShare + 0.01), HOLIDAY_SET), 'h2');
  });

  it('is null outside the window, and once every holiday sticker is earned (no duplicates)', () => {
    assert.equal(pickHolidaySticker(catalog, EMPTY, '2026-11-01', fixed(0), HOLIDAY_SET), null);
    assert.equal(pickHolidaySticker(catalog, albumOf('h1', 'h2'), '2026-10-20', fixed(0), HOLIDAY_SET), null);
  });
});

describe('awardForPlay with holidays', () => {
  const catalog = [...SMALL, sticker('h2', 'rare', 'holiday')];

  it('gives a holiday sticker first during its window', () => {
    const album = awardForPlay(catalog, EMPTY, { current: 1 }, '2026-10-20', fixed(0), HOLIDAY_SET);
    assert.deepEqual(Object.keys(album.earned), ['h1']);
  });

  it('falls back to the core draw once all of that holiday is earned', () => {
    const album = awardForPlay(catalog, albumOf('h1', 'h2'), { current: 1 }, '2026-10-20', fixed(0), HOLIDAY_SET);
    assert.ok(album.earned.c1);
  });

  it('never gives a holiday sticker outside its window', () => {
    for (let i = 0; i < 20; i++) {
      const album = awardForPlay(catalog, EMPTY, { current: 1 }, '2026-11-05', Math.random, HOLIDAY_SET);
      assert.ok(!album.earned.h1 && !album.earned.h2);
    }
  });

  it('still adds milestones on top of a holiday sticker', () => {
    const album = awardForPlay(STICKER_CATALOG, EMPTY, { current: MILESTONE_STICKERS[0].days }, '2026-10-31', fixed(0));
    const halloween = STICKER_CATALOG.find((s) => s.collection === 'halloween')!;
    assert.ok(album.earned[halloween.id]);
    assert.ok(album.earned[MILESTONE_STICKERS[0].stickerId]);
  });

  it('keeps earned holiday stickers after the window closes', () => {
    const after = awardForPlay(catalog, albumOf('h1'), { current: 1 }, '2026-11-05', fixed(0), HOLIDAY_SET);
    assert.ok(after.earned.h1);
  });

  it('picks up a brand-new holiday from data alone (no code changes)', () => {
    const birthday: StickerCollection = { id: 'bee-day', name: 'Bee Day', window: { start: '05-20', end: '05-20' } };
    const withBirthday = [...STICKER_CATALOG, sticker('party-bee', 'common', 'bee-day')];
    const collections = [...STICKER_COLLECTIONS, birthday];
    assert.deepEqual(activeCollections('2027-05-20', collections).map((c) => c.id), ['bee-day']);
    const album = awardForPlay(withBirthday, EMPTY, { current: 1 }, '2027-05-20', fixed(0), collections);
    assert.deepEqual(Object.keys(album.earned), ['party-bee']);
  });
});

describe('earnableCollections and shownCollections (family unlock, Epic 36)', () => {
  const ids = (collections: StickerCollection[]) => collections.map((c) => c.id);

  it('earns only from the core set without the unlock, and from every collection with it', () => {
    assert.deepEqual(ids(earnableCollections(STICKER_COLLECTIONS, false)), ['core']);
    assert.deepEqual(ids(earnableCollections(STICKER_COLLECTIONS, true)), ids(STICKER_COLLECTIONS));
  });

  it('never hands out a holiday sticker without the unlock, even inside the window', () => {
    for (let i = 0; i < 20; i++) {
      const album = awardForPlay(STICKER_CATALOG, EMPTY, { current: 1 }, '2026-10-31', Math.random, earnableCollections(STICKER_COLLECTIONS, false));
      const [id] = Object.keys(album.earned);
      assert.equal(STICKER_CATALOG.find((s) => s.id === id)?.collection, 'core');
    }
  });

  it('hides holiday sections without the unlock, except ones the child already has stickers from', () => {
    const halloweenSticker = STICKER_CATALOG.find((s) => s.collection === 'halloween')!;
    assert.deepEqual(ids(shownCollections(STICKER_COLLECTIONS, STICKER_CATALOG, {}, false)), ['core']);
    assert.deepEqual(
      ids(shownCollections(STICKER_COLLECTIONS, STICKER_CATALOG, albumOf(halloweenSticker.id).earned, false)),
      ['core', 'halloween'],
    );
    assert.deepEqual(ids(shownCollections(STICKER_COLLECTIONS, STICKER_CATALOG, {}, true)), ids(STICKER_COLLECTIONS));
  });
});
