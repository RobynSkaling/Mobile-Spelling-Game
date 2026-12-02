import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCompletedSession,
  DAILY_REWARDS_SCHEMA_VERSION,
  DailyRewardsState,
  DailyStreakState,
  dayGap,
  dailyRewardsKey,
  getStreakStatus,
  graceDaysForAge,
  graceDaysOnDay,
  localDayKey,
  migrateDailyRewards,
  toDayKey,
} from './daily-rewards-logic';
import { DEFAULT_GRACE_DAYS, GRACE_DAYS_BY_AGE } from '@/data/rewards/streak-tuning';

describe('toDayKey', () => {
  it('renders a UTC timestamp with zero offset as its own calendar day', () => {
    const nowMs = Date.parse('2026-09-28T12:00:00.000Z');
    assert.equal(toDayKey(nowMs, 0), '2026-09-28');
  });

  it('rolls a late-evening local time forward across the UTC date line correctly', () => {
    // 11pm in a UTC+10 zone on Sep 28 local is already Sep 28 13:00 UTC — still the same local day.
    const nowMs = Date.parse('2026-09-28T13:00:00.000Z');
    assert.equal(toDayKey(nowMs, 600), '2026-09-28');
  });

  it('a negative (west-of-UTC) offset can roll the local day back a day from the UTC date', () => {
    // 9pm Sep 27 in UTC-5 (EST) is 2am Sep 28 UTC.
    const nowMs = Date.parse('2026-09-28T02:00:00.000Z');
    assert.equal(toDayKey(nowMs, -300), '2026-09-27');
  });
});

describe('dayGap', () => {
  it('is 0 for the same day', () => {
    assert.equal(dayGap('2026-09-28', '2026-09-28'), 0);
  });

  it('is 1 for consecutive days', () => {
    assert.equal(dayGap('2026-09-28', '2026-09-29'), 1);
  });

  it('is negative when `to` is before `from`', () => {
    assert.equal(dayGap('2026-09-28', '2026-09-27'), -1);
  });

  it('counts whole calendar days across a DST fall-back boundary correctly', () => {
    // Calendar-day comparison must not be fooled by a 25-hour local day.
    assert.equal(dayGap('2026-11-01', '2026-11-02'), 1);
  });
});

const YOUNG = GRACE_DAYS_BY_AGE[0];
const OLDER = GRACE_DAYS_BY_AGE[GRACE_DAYS_BY_AGE.length - 1];
const BASE = '2026-09-28';

/** The day `n` calendar days after BASE. */
function afterBase(n: number): string {
  return new Date(Date.parse(`${BASE}T00:00:00.000Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

function freshStreak(overrides: Partial<DailyStreakState> = {}): DailyStreakState {
  return { current: 0, longest: 0, lastPlayedDay: null, graceDays: DEFAULT_GRACE_DAYS, ...overrides };
}

describe('graceDaysForAge', () => {
  it('uses the first band whose maxAge covers the age', () => {
    assert.equal(graceDaysForAge(0), YOUNG.graceDays);
    assert.equal(graceDaysForAge(YOUNG.maxAge), YOUNG.graceDays);
    assert.equal(graceDaysForAge(YOUNG.maxAge + 1), OLDER.graceDays);
    assert.equal(graceDaysForAge(10), OLDER.graceDays);
  });

  it('uses the default when the age is unknown', () => {
    assert.equal(graceDaysForAge(null), DEFAULT_GRACE_DAYS);
  });

  it('follows an edited config with no other code change (a new band)', () => {
    const bands = [
      { maxAge: 4, graceDays: 21 },
      { maxAge: 7, graceDays: 10 },
      { maxAge: Infinity, graceDays: 3 },
    ];
    assert.equal(graceDaysForAge(4, bands), 21);
    assert.equal(graceDaysForAge(5, bands), 10);
    assert.equal(graceDaysForAge(8, bands), 3);
  });

  it('falls back when no band covers the age', () => {
    assert.equal(graceDaysForAge(9, [{ maxAge: 5, graceDays: 2 }], 4), 4);
  });

  it("pins today's numbers on purpose: 5 and under get 14, 6 and over get 7, unknown gets 14", () => {
    assert.equal(graceDaysForAge(5), 14);
    assert.equal(graceDaysForAge(6), 7);
    assert.equal(graceDaysForAge(null), 14);
  });
});

describe('graceDaysOnDay', () => {
  const born = (birthMonth: number, birthYear: number) => ({ birthMonth, birthYear });

  it("uses the child's age on that day", () => {
    // Born June 2020: 5 in May 2026, 6 from June 2026.
    assert.equal(graceDaysOnDay(born(6, 2020), '2026-05-31'), graceDaysForAge(5));
    assert.equal(graceDaysOnDay(born(6, 2020), '2026-06-01'), graceDaysForAge(6));
  });

  it('uses the default when there is no birth month/year or no child', () => {
    assert.equal(graceDaysOnDay({ birthMonth: null, birthYear: null }, BASE), DEFAULT_GRACE_DAYS);
    assert.equal(graceDaysOnDay(null, BASE), DEFAULT_GRACE_DAYS);
    assert.equal(graceDaysOnDay(born(6, 2020), null), DEFAULT_GRACE_DAYS);
  });
});

describe('applyCompletedSession', () => {
  const tuning = { graceDays: OLDER.graceDays };

  it('starts a fresh streak at 1 on the very first recorded play', () => {
    const outcome = applyCompletedSession(freshStreak(), BASE, tuning);
    assert.equal(outcome.qualifiesToday, true);
    assert.deepEqual(outcome.streak, {
      current: 1,
      longest: 1,
      lastPlayedDay: BASE,
      graceDays: OLDER.graceDays,
    });
  });

  it('a same-day replay is a no-op', () => {
    const streak = freshStreak({ current: 3, longest: 5, lastPlayedDay: BASE });
    const outcome = applyCompletedSession(streak, BASE, tuning);
    assert.equal(outcome.qualifiesToday, false);
    assert.deepEqual(outcome.streak, streak);
  });

  it('a consecutive day increments current and re-stamps the allowance', () => {
    const streak = freshStreak({ current: 3, longest: 5, lastPlayedDay: BASE, graceDays: 1 });
    const outcome = applyCompletedSession(streak, afterBase(1), tuning);
    assert.equal(outcome.qualifiesToday, true);
    assert.deepEqual(outcome.streak, {
      current: 4,
      longest: 5,
      lastPlayedDay: afterBase(1),
      graceDays: OLDER.graceDays,
    });
  });

  it('updates longest when current surpasses it', () => {
    const streak = freshStreak({ current: 5, longest: 5, lastPlayedDay: BASE });
    const outcome = applyCompletedSession(streak, afterBase(1), tuning);
    assert.equal(outcome.streak.current, 6);
    assert.equal(outcome.streak.longest, 6);
  });

  for (const band of [YOUNG, OLDER]) {
    const label = `${band.graceDays} grace days`;

    it(`keeps the streak after missing exactly ${label} in a row`, () => {
      const streak = freshStreak({ current: 3, longest: 5, lastPlayedDay: BASE, graceDays: band.graceDays });
      // Missing N days means playing again on day N + 1 after the last play.
      const outcome = applyCompletedSession(streak, afterBase(band.graceDays + 1), tuning);
      assert.equal(outcome.qualifiesToday, true);
      assert.equal(outcome.streak.current, 3);
      assert.equal(outcome.streak.longest, 5);
    });

    it(`lapses to a fresh streak of 1 (never 0) after missing one more than ${label}`, () => {
      const streak = freshStreak({ current: 3, longest: 5, lastPlayedDay: BASE, graceDays: band.graceDays });
      const outcome = applyCompletedSession(streak, afterBase(band.graceDays + 2), tuning);
      assert.equal(outcome.qualifiesToday, true);
      assert.equal(outcome.streak.current, 1);
      assert.equal(outcome.streak.longest, 5);
    });
  }

  it('resets the allowance on every play: two long breaks in a row both survive', () => {
    const first = applyCompletedSession(
      freshStreak({ current: 3, longest: 3, lastPlayedDay: BASE, graceDays: OLDER.graceDays }),
      afterBase(OLDER.graceDays + 1),
      tuning,
    );
    assert.equal(first.streak.current, 3);
    const second = applyCompletedSession(first.streak, afterBase(2 * (OLDER.graceDays + 1)), tuning);
    assert.equal(second.streak.current, 3);
  });

  it('uses the allowance from the last play day, so a birthday mid-break cannot shorten the break', () => {
    // Last played as a younger child (long allowance); today's age would give the shorter one.
    const streak = freshStreak({ current: 4, longest: 4, lastPlayedDay: BASE, graceDays: YOUNG.graceDays });
    const outcome = applyCompletedSession(streak, afterBase(YOUNG.graceDays + 1), { graceDays: OLDER.graceDays });
    assert.equal(outcome.streak.current, 4);
    assert.equal(outcome.streak.graceDays, OLDER.graceDays);
  });

  it('a clock moved backward clamps to a no-op rather than incrementing or resetting', () => {
    const streak = freshStreak({ current: 3, longest: 5, lastPlayedDay: BASE });
    const outcome = applyCompletedSession(streak, afterBase(-1), tuning);
    assert.equal(outcome.qualifiesToday, false);
    assert.deepEqual(outcome.streak, streak);
  });
});

describe('getStreakStatus', () => {
  const played = (overrides: Partial<DailyStreakState> = {}) =>
    freshStreak({ current: 3, longest: 5, lastPlayedDay: BASE, graceDays: OLDER.graceDays, ...overrides });

  it('is new before any play has ever been recorded', () => {
    assert.equal(getStreakStatus(freshStreak(), BASE), 'new');
  });

  it('is active on the day of the last play', () => {
    assert.equal(getStreakStatus(played(), BASE), 'active');
  });

  it('is active the day after the last play (streak alive, not yet played today)', () => {
    assert.equal(getStreakStatus(played(), afterBase(1)), 'active');
  });

  it('is resting for the whole grace window, including the last covered day', () => {
    assert.equal(getStreakStatus(played(), afterBase(2)), 'resting');
    assert.equal(getStreakStatus(played(), afterBase(OLDER.graceDays + 1)), 'resting');
  });

  it('is lapsed once the missed days exceed the grace window', () => {
    assert.equal(getStreakStatus(played(), afterBase(OLDER.graceDays + 2)), 'lapsed');
  });

  it('a younger child rests for longer than an older one on the same dates', () => {
    const day = afterBase(OLDER.graceDays + 2);
    assert.equal(getStreakStatus(played({ graceDays: OLDER.graceDays }), day), 'lapsed');
    assert.equal(getStreakStatus(played({ graceDays: YOUNG.graceDays }), day), 'resting');
  });

  it('is lapsed after a single missed day when the allowance is zero', () => {
    assert.equal(getStreakStatus(played({ graceDays: 0 }), afterBase(2)), 'lapsed');
  });

  it("reads a clock moved backward as active, matching applyCompletedSession's preserve-the-streak clamp", () => {
    assert.equal(getStreakStatus(played(), afterBase(-8)), 'active');
  });

  it('agrees with applyCompletedSession on every day of a break, in both age bands', () => {
    for (const band of [YOUNG, OLDER]) {
      const streak = played({ graceDays: band.graceDays });
      for (let n = 2; n <= band.graceDays + 5; n += 1) {
        const status = getStreakStatus(streak, afterBase(n));
        const next = applyCompletedSession(streak, afterBase(n), { graceDays: band.graceDays }).streak;
        assert.equal(next.current, status === 'resting' ? 3 : 1, `day ${n}, ${band.graceDays} grace days`);
      }
    }
  });
});

describe('migrateDailyRewards', () => {
  const album = { earned: { bee: { id: 'bee', firstEarnedOn: BASE, count: 2 } } };
  const v1 = (graceRemaining: number, lastPlayedDay: string | null = BASE) =>
    ({
      streak: { current: 6, longest: 9, lastPlayedDay, graceRemaining },
      album,
      schemaVersion: 1,
    }) as unknown as DailyRewardsState;

  it('keeps the streak and album and replaces the spent-down pool with the age-based allowance', () => {
    const migrated = migrateDailyRewards(v1(0), { birthMonth: 1, birthYear: 2013 }); // 13 on the day last played
    assert.deepEqual(migrated.streak, { current: 6, longest: 9, lastPlayedDay: BASE, graceDays: OLDER.graceDays });
    assert.deepEqual(migrated.album, album);
    assert.equal(migrated.schemaVersion, DAILY_REWARDS_SCHEMA_VERSION);
    assert.equal('graceRemaining' in migrated.streak, false);
  });

  it('gives a young child the longer allowance, from their age on the day they last played', () => {
    const migrated = migrateDailyRewards(v1(1), { birthMonth: 1, birthYear: 2021 });
    assert.equal(migrated.streak.graceDays, YOUNG.graceDays);
  });

  it('uses the default allowance for a child with no birth month/year', () => {
    const migrated = migrateDailyRewards(v1(1), { birthMonth: null, birthYear: null });
    assert.equal(migrated.streak.graceDays, DEFAULT_GRACE_DAYS);
    assert.equal(migrateDailyRewards(v1(1), null).streak.graceDays, DEFAULT_GRACE_DAYS);
  });

  it('handles a never-played streak', () => {
    const migrated = migrateDailyRewards(v1(1, null), null);
    assert.equal(migrated.streak.lastPlayedDay, null);
    assert.equal(migrated.streak.graceDays, DEFAULT_GRACE_DAYS);
  });

  it('leaves data that already has graceDays alone', () => {
    const current = {
      streak: { current: 2, longest: 2, lastPlayedDay: BASE, graceDays: 3 },
      album,
      schemaVersion: DAILY_REWARDS_SCHEMA_VERSION,
    };
    assert.deepEqual(migrateDailyRewards(current, null), current);
  });

  it('an in-progress v1 streak that was resting stays alive under the new rule', () => {
    const migrated = migrateDailyRewards(v1(0), null);
    assert.equal(getStreakStatus(migrated.streak, afterBase(4)), 'resting');
  });
});


describe('localDayKey', () => {
  it("matches toDayKey with the host's own (sign-flipped) offset", () => {
    const nowMs = Date.parse('2026-09-28T23:30:00.000Z');
    assert.equal(localDayKey(nowMs), toDayKey(nowMs, -new Date(nowMs).getTimezoneOffset()));
  });
});

describe('dailyRewardsKey', () => {
  it('returns the flat per-device key when no profile id is given', () => {
    assert.equal(dailyRewardsKey(), 'dailyRewards.v1');
  });

  it('returns a profile-scoped key when a profile id is given', () => {
    assert.equal(dailyRewardsKey('kid-1'), 'dailyRewards.v1.profile.kid-1');
  });
});
