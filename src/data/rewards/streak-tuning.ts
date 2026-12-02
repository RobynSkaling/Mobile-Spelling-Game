/**
 * Streak forgiveness, as data (roadmap Epic 33).
 *
 * "Grace days" is the longest run of missed days a child can have and still keep their streak. It
 * resets every time they play. It is worked out from the child's age on the day they last played,
 * so a birthday in the middle of a break never shortens the break they are already on.
 *
 * To change it, edit the numbers below. No other code needs to change:
 * - Bands are checked in order; the first band whose `maxAge` is at least the child's age wins.
 * - To add a band, insert a row in the right place (youngest first). Keep the last row's `maxAge`
 *   as `Infinity` so every age is covered.
 * - `DEFAULT_GRACE_DAYS` is used when a child's age is unknown (no birth month/year yet).
 *
 * The allowance is saved with the streak each time a child plays, so a change here (or a birthday
 * the parent adds later) applies from each child's next play, not to a break already under way.
 *
 * PLACEHOLDER values: 14 and 7 are the product owner's starting numbers, still open to tuning.
 */
export type GraceBand = { maxAge: number; graceDays: number };

export const GRACE_DAYS_BY_AGE: GraceBand[] = [
  { maxAge: 5, graceDays: 14 }, // 5 and under: 2 weeks
  { maxAge: Infinity, graceDays: 7 }, // 6 and over: 1 week
];

/** Used when a child's age is unknown. The generous end, so a missing birthday never costs a streak. */
export const DEFAULT_GRACE_DAYS = 14;
