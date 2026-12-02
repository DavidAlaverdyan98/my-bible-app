import { domainConfig as c } from './config.ts';

// Each value is pinned to the number in docs/product-spec.md or docs/decisions.md, so a typo in a
// later edit fails the tests instead of silently changing a rule.
describe('domainConfig', () => {
  it('R1, D1: daily goal options are 5/10/15/20 minutes, default 10', () => {
    expect(c.dailyGoalOptionsMinutes).toEqual([5, 10, 15, 20]);
    expect(c.defaultDailyGoalMinutes).toBe(10);
  });

  it('R12, D6: one grace day per 7 streak days, at most 2 held', () => {
    expect(c.streakDaysPerGraceDay).toBe(7);
    expect(c.maxGraceDays).toBe(2);
  });

  it('R32, D3: time zone saved only after 24 h; one protected date per 7 days', () => {
    expect(c.minHoursBetweenTimeZoneChanges).toBe(24);
    expect(c.protectedDateWindowDays).toBe(7);
  });

  it('R16, D26: a wrong exercise comes back at most twice in a lesson', () => {
    expect(c.maxRepeatsPerWrongExercise).toBe(2);
  });

  it('R18, D15: review intervals are 1, 3, 7, 14 and 30 days for levels 1 to 5', () => {
    expect(c.reviewIntervalsDays).toEqual([1, 3, 7, 14, 30]);
  });

  it('D8: a Practice item counts 20 s; sessions have 6 to 30 items', () => {
    expect(c.practiceSecondsPerItem).toBe(20);
    expect(c.practiceMinItems).toBe(6);
    expect(c.practiceMaxItems).toBe(30);
  });

  it('R30, D10: lessons need 15 s per exercise, at most 10 per 60 minutes', () => {
    expect(c.minSecondsPerExercise).toBe(15);
    expect(c.maxLessonsPerHour).toBe(10);
    expect(c.rateWindowMinutes).toBe(60);
  });

  it('D10: Practice needs 5 s per item, at most 10 sessions per hour; skew limit 5 minutes', () => {
    expect(c.minSecondsPerPracticeItem).toBe(5);
    expect(c.maxPracticeSessionsPerHour).toBe(10);
    expect(c.maxFutureSkewMinutes).toBe(5);
  });

  it('R31, D12: offline results count fully for 48 hours', () => {
    expect(c.offlineAcceptHours).toBe(48);
  });

  it('R21: the default reminder is at 19:00', () => {
    expect(c.reminderDefaultTime).toBe('19:00');
  });

  it('D22: placeholder minimum account age is 16', () => {
    expect(c.minAccountAge).toBe(16);
  });

  it('D19: usernames are 3 to 20 characters', () => {
    expect(c.usernameMinLength).toBe(3);
    expect(c.usernameMaxLength).toBe(20);
  });

  it('D20: invite codes last 7 days and up to 5 uses', () => {
    expect(c.inviteValidDays).toBe(7);
    expect(c.inviteMaxUses).toBe(5);
  });

  it('R38, D21: challenges last 7 days, 2 to 5 members, at most 3 active, 1 point per result', () => {
    expect(c.challengeDurationDays).toBe(7);
    expect(c.challengeMinMembers).toBe(2);
    expect(c.challengeMaxMembers).toBe(5);
    expect(c.maxActiveChallengesPerUser).toBe(3);
    expect(c.challengePointsPerResult).toBe(1);
  });

  it('is frozen, including its lists', () => {
    expect(Object.isFrozen(c)).toBe(true);
    expect(Object.isFrozen(c.dailyGoalOptionsMinutes)).toBe(true);
    expect(Object.isFrozen(c.reviewIntervalsDays)).toBe(true);
  });
});
