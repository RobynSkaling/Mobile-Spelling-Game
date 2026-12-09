import { HolidayWindow, StickerCollection, StickerDefinition } from '@/data/rewards/sticker-catalog';
import { DayKey, EarnedSticker, StickerId } from '@/stores/daily-rewards-logic';
import { isInWindow, monthDay } from '@/stores/sticker-earning-logic';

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

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function monthName(monthDay: string): string {
  return MONTHS[Number(monthDay.slice(0, 2)) - 1] ?? '';
}

export type CollectionStatus =
  /** No window (the core set): always open, no note. */
  | { kind: 'always' }
  /** A holiday that is on today. */
  | { kind: 'here'; note: string }
  /** A holiday that isn't on today. Earned stickers stay; the rest wait for next year. */
  | { kind: 'away'; note: string };

/** Whether a collection can be earned today, with the short friendly note the album shows under its
 *  title (Epic 35). Uses the same local day key as streaks. */
export function collectionStatus(collection: StickerCollection, today: DayKey): CollectionStatus {
  const { window } = collection;
  if (!window) {
    return { kind: 'always' };
  }
  if (isInWindow(window, today)) {
    return { kind: 'here', note: `Here now, until ${Number(window.end.slice(3))} ${monthName(window.end)}!` };
  }
  return { kind: 'away', note: awayNote(window, today) };
}

/** "Comes back in October!", unless that would name the month we're already in: then it's either
 *  still to come this month ("Starts on 31 December!") or just finished ("Back next December!"). */
function awayNote(window: HolidayWindow, today: DayKey): string {
  const todayMd = monthDay(today);
  if (todayMd.slice(0, 2) !== window.start.slice(0, 2)) {
    return `Comes back in ${monthName(window.start)}!`;
  }
  return todayMd < window.start
    ? `Starts on ${Number(window.start.slice(3))} ${monthName(window.start)}!`
    : `Back next ${monthName(window.start)}!`;
}

/** Holiday sections that are on today move to the top, so a child opening the album on Halloween sees
 *  the Halloween stickers first. Everything else keeps its collection order. */
export function orderSectionsForToday(sections: AlbumSection[], today: DayKey): AlbumSection[] {
  const isHere = (section: AlbumSection) => collectionStatus(section.collection, today).kind === 'here';
  return [...sections.filter(isHere), ...sections.filter((section) => !isHere(section))];
}
