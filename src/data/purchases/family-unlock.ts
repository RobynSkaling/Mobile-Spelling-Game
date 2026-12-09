/**
 * The one-time family unlock (Epic 36). One store purchase unlocks the paid content for every child
 * on the device. Decided by the product owner on 2026-12-08: one-time unlock, and this free/paid split.
 */

/** PLACEHOLDER: must match the in-app product id set up in App Store Connect and the Google Play
 *  Console (a non-consumable / one-time product). Change it here only; nothing else names it. */
export const FAMILY_UNLOCK_PRODUCT_ID = 'family_unlock';

/** Content that needs the family unlock. Everything not listed here is free: Honey Pot Flick in every
 *  mode, the built-in and custom word lists, streaks, the everyday stickers and Parent View. */
export type PaidFeature = 'bee-line' | 'final-test' | 'holiday-stickers';

export const PAID_FEATURES: PaidFeature[] = ['bee-line', 'final-test', 'holiday-stickers'];

/** What the parent is told the unlock includes, in this order. */
export const FAMILY_UNLOCK_INCLUDES: { feature: PaidFeature; emoji: string; label: string }[] = [
  { feature: 'bee-line', emoji: '🐝', label: 'Bee Line, in every mode' },
  { feature: 'final-test', emoji: '🎓', label: 'The Final Test' },
  { feature: 'holiday-stickers', emoji: '🎃', label: 'Holiday sticker collections' },
];
