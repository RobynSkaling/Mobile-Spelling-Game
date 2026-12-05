import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STICKER_CATALOG, STICKER_COLLECTIONS, StickerDefinition } from '@/data/rewards/sticker-catalog';
import { MYSTERY_PREVIEW_COUNT } from '@/data/rewards/sticker-tuning';
import { buildAlbumSections, buildAlbumSlots, countCollected, visibleSlots } from './sticker-album';

const CATALOG: StickerDefinition[] = [
  { id: 'a', emoji: '🎩', name: 'A', rarity: 'common', collection: 'core', caption: 'a' },
  { id: 'b', emoji: '👑', name: 'B', rarity: 'rare', collection: 'core', caption: 'b' },
  { id: 'c', emoji: '🍯', name: 'C', rarity: 'milestone', collection: 'core', caption: 'c' },
];

describe('buildAlbumSlots', () => {
  it('renders one slot per catalog entry, in catalog order, all silhouettes on day one', () => {
    const slots = buildAlbumSlots(CATALOG, {});
    assert.deepEqual(
      slots.map((slot) => slot.sticker.id),
      ['a', 'b', 'c'],
    );
    assert.ok(slots.every((slot) => slot.earned === null));
  });

  it('attaches the earned record (including duplicate count) to the matching slot', () => {
    const earned = { b: { id: 'b', firstEarnedOn: '2026-11-20', count: 2 } };
    const slots = buildAlbumSlots(CATALOG, earned);
    assert.equal(slots[0].earned, null);
    assert.deepEqual(slots[1].earned, earned.b);
  });

  it('skips earned ids that are no longer in the catalog rather than adding blank slots', () => {
    const slots = buildAlbumSlots(CATALOG, { retired: { id: 'retired', firstEarnedOn: '2026-11-20', count: 1 } });
    assert.equal(slots.length, CATALOG.length);
  });

  it('works against the real seeded catalog', () => {
    assert.equal(buildAlbumSlots(STICKER_CATALOG, {}).length, STICKER_CATALOG.length);
  });
});

describe('countCollected', () => {
  it('counts earned slots once each, regardless of duplicate count', () => {
    const slots = buildAlbumSlots(CATALOG, {
      a: { id: 'a', firstEarnedOn: '2026-11-20', count: 3 },
      c: { id: 'c', firstEarnedOn: '2026-11-21', count: 1 },
    });
    assert.equal(countCollected(slots), 2);
  });
});

const COLLECTIONS = [{ id: 'core', name: 'Core Bees' }];

describe('buildAlbumSections', () => {
  it('builds one section per collection with its own collected and total counts', () => {
    const sections = buildAlbumSections(COLLECTIONS, CATALOG, { a: { id: 'a', firstEarnedOn: '2026-12-01', count: 1 } });
    assert.equal(sections.length, 1);
    assert.equal(sections[0].collection.name, 'Core Bees');
    assert.deepEqual([sections[0].collected, sections[0].total], [1, 3]);
  });

  it('shows a brand-new collection and its stickers with no code change', () => {
    const spring = { id: 'spring', name: 'Spring Bees' };
    const extra: StickerDefinition[] = [
      { id: 's1', emoji: '🌸', name: 'S1', rarity: 'common', collection: 'spring', caption: 's1' },
      { id: 's2', emoji: '🌷', name: 'S2', rarity: 'rare', collection: 'spring', caption: 's2' },
    ];
    const sections = buildAlbumSections([...COLLECTIONS, spring], [...CATALOG, ...extra], {
      s2: { id: 's2', firstEarnedOn: '2026-12-01', count: 1 },
    });
    assert.deepEqual(
      sections.map((section) => [section.collection.id, section.collected, section.total]),
      [
        ['core', 0, 3],
        ['spring', 1, 2],
      ],
    );
    assert.deepEqual(
      sections[1].slots.map((slot) => slot.sticker.id),
      ['s1', 's2'],
    );
  });

  it('keeps catalog order within a section, even when the catalog interleaves collections', () => {
    const other = { id: 'other', name: 'Other' };
    const mixed: StickerDefinition[] = [
      { ...CATALOG[0], id: 'x1', collection: 'other' },
      CATALOG[1],
      { ...CATALOG[2], id: 'x2', collection: 'other' },
      CATALOG[0],
    ];
    const sections = buildAlbumSections([other, ...COLLECTIONS], mixed, {});
    assert.deepEqual(sections[0].slots.map((slot) => slot.sticker.id), ['x1', 'x2']);
    assert.deepEqual(sections[1].slots.map((slot) => slot.sticker.id), ['b', 'a']);
  });

  it('leaves out an empty collection and skips stickers from an unlisted collection', () => {
    const stray: StickerDefinition = { ...CATALOG[0], id: 'stray', collection: 'unlisted' };
    const sections = buildAlbumSections([...COLLECTIONS, { id: 'empty', name: 'Empty' }], [...CATALOG, stray], {});
    assert.deepEqual(sections.map((section) => section.collection.id), ['core']);
    assert.equal(sections[0].total, 3);
  });

  it('makes one section of 50 for the real catalog', () => {
    const sections = buildAlbumSections(STICKER_COLLECTIONS, STICKER_CATALOG, {});
    assert.deepEqual(sections.map((section) => section.total), [50]);
  });
});

describe('visibleSlots', () => {
  const many: StickerDefinition[] = Array.from({ length: 20 }, (_, i) => ({
    id: 'k' + i,
    emoji: '🐝',
    name: 'K' + i,
    rarity: 'common' as const,
    collection: 'core',
    caption: 'k',
  }));
  const earnedOf = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { id, firstEarnedOn: '2026-12-01', count: 1 }]));
  const section = (earned: Record<string, { id: string; firstEarnedOn: string; count: number }>) =>
    buildAlbumSections(COLLECTIONS, many, earned)[0];
  const PREVIEW = MYSTERY_PREVIEW_COUNT;

  it('on day one shows only a few mystery slots and says how many are tucked away', () => {
    const { slots, hiddenCount } = visibleSlots(section({}), false, PREVIEW);
    assert.equal(slots.length, PREVIEW);
    assert.equal(hiddenCount, 20 - PREVIEW);
  });

  it('shows every earned sticker plus the preview, in catalog order', () => {
    const { slots, hiddenCount } = visibleSlots(section(earnedOf('k3', 'k10')), false, PREVIEW);
    const firstMystery = many.map((m) => m.id).filter((id) => id !== 'k3' && id !== 'k10').slice(0, PREVIEW);
    const expected = [...firstMystery, 'k3', 'k10'].sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)));
    assert.deepEqual(slots.map((slot) => slot.sticker.id), expected);
    assert.equal(hiddenCount, 18 - PREVIEW);
  });

  it('keeps the next milestone to reach visible when collapsed', () => {
    const withGoals: StickerDefinition[] = [
      ...many,
      { id: 'm3', emoji: '🌟', name: 'M3', rarity: 'milestone', collection: 'core', caption: 'm' },
      { id: 'm7', emoji: '🏅', name: 'M7', rarity: 'milestone', collection: 'core', caption: 'm' },
    ];
    const goalSection = (earned: Record<string, { id: string; firstEarnedOn: string; count: number }>) =>
      buildAlbumSections(COLLECTIONS, withGoals, earned)[0];
    let result = visibleSlots(goalSection({}), false, PREVIEW);
    assert.ok(result.slots.some((slot) => slot.sticker.id === 'm3'));
    assert.ok(!result.slots.some((slot) => slot.sticker.id === 'm7'));
    assert.equal(result.slots.length, PREVIEW + 1);
    assert.equal(result.hiddenCount, 22 - PREVIEW - 1);
    result = visibleSlots(goalSection(earnedOf('m3')), false, PREVIEW);
    assert.ok(result.slots.some((slot) => slot.sticker.id === 'm7'));
  });

  it('shows everything when expanded', () => {
    const { slots, hiddenCount } = visibleSlots(section({}), true, PREVIEW);
    assert.equal(slots.length, 20);
    assert.equal(hiddenCount, 0);
  });

  it('shows everything when only a few are left to find', () => {
    const earned = earnedOf(...many.slice(0, 20 - PREVIEW).map((s) => s.id));
    const { slots, hiddenCount } = visibleSlots(section(earned), false, PREVIEW);
    assert.equal(slots.length, 20);
    assert.equal(hiddenCount, 0);
  });
});
