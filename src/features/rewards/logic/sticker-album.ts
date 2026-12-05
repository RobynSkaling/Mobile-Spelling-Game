import { StickerCollection, StickerDefinition } from '@/data/rewards/sticker-catalog';
import { EarnedSticker, StickerId } from '@/stores/daily-rewards-logic';

export type AlbumSlot = {
  sticker: StickerDefinition;
  /** Null for a not-yet-earned sticker — rendered as a gray silhouette in the same hex shape. */
  earned: EarnedSticker | null;
};

/**
 * One slot per catalog entry, in catalog order, so the whole collection's shape is visible from day
 * one (UX Step 21's silhouette pattern). Driven by the catalog, not by a fixed count — the album is
 * not designed around a final sticker number (architecture 27.10). An earned id that's no longer in
 * the catalog is skipped rather than rendered as a blank slot.
 */
export function buildAlbumSlots(
  catalog: StickerDefinition[],
  earned: Record<StickerId, EarnedSticker>,
): AlbumSlot[] {
  return catalog.map((sticker) => ({ sticker, earned: earned[sticker.id] ?? null }));
}

export function countCollected(slots: AlbumSlot[]): number {
  return slots.filter((slot) => slot.earned !== null).length;
}

export type AlbumSection = {
  collection: StickerCollection;
  slots: AlbumSlot[];
  collected: number;
  total: number;
};

/**
 * One section per collection, in collection order, each with its slots in catalog order. Driven
 * entirely by the data, so a new collection appears with no code change. A collection with no
 * stickers is left out, and a sticker whose collection isn't listed is skipped.
 */
export function buildAlbumSections(
  collections: StickerCollection[],
  catalog: StickerDefinition[],
  earned: Record<StickerId, EarnedSticker>,
): AlbumSection[] {
  return collections
    .map((collection) => {
      const slots = buildAlbumSlots(
        catalog.filter((sticker) => sticker.collection === collection.id),
        earned,
      );
      return { collection, slots, collected: countCollected(slots), total: slots.length };
    })
    .filter((section) => section.total > 0);
}

/**
 * The slots to draw for a section. A section with lots still to find would be a wall of grey silhouettes,
 * so unless `expanded` it shows every earned sticker plus only the first `previewCount` mystery ones,
 * in catalog order, and reports how many are tucked away. A section that is nearly done shows everything.
 */
export function visibleSlots(
  section: AlbumSection,
  expanded: boolean,
  previewCount: number,
): { slots: AlbumSlot[]; hiddenCount: number } {
  const mystery = section.total - section.collected;
  if (expanded || mystery <= previewCount) {
    return { slots: section.slots, hiddenCount: 0 };
  }
  // The next milestone still to reach stays visible too, so the child can see their streak goal.
  const nextMilestone = section.slots.find((slot) => !slot.earned && slot.sticker.rarity === 'milestone') ?? null;
  let mysterySeen = 0;
  let mysteryShown = 0;
  const slots = section.slots.filter((slot) => {
    if (slot.earned) {
      return true;
    }
    mysterySeen += 1;
    if (mysterySeen <= previewCount || slot === nextMilestone) {
      mysteryShown += 1;
      return true;
    }
    return false;
  });
  return { slots, hiddenCount: mystery - mysteryShown };
}
