/**
 * Every tunable number of the business rules, in one place. Change a value here, never inline.
 * Each entry names the rule (R…) in docs/product-spec.md or decision (D…) in docs/decisions.md.
 */
export const domainConfig = Object.freeze({
  // Daily goal
  /** R1, D1: the daily goals a user can pick, in minutes. */
  dailyGoalOptionsMinutes: Object.freeze([5, 10, 15, 20] as const),
  /** R1: the preselected daily goal, in minutes. */
  defaultDailyGoalMinutes: 10,

  // Streak and grace days
  /** R12, D6: the most grace days a user can hold. */
  maxGraceDays: 2,
  /** R12, D6: one grace day is earned each time the streak reaches a multiple of this. */
  streakDaysPerGraceDay: 7,

  // Time zones
  /** R32, D3: the server saves a new time zone only if the last change was longer ago than this. */
  minHoursBetweenTimeZoneChanges: 24,
  /** D3: at most one protected date (time zone change day) per this many days. */
  protectedDateWindowDays: 7,

  // Lessons
  /** R16, D26: a wrongly answered exercise comes back at most this many times in one lesson. */
  maxRepeatsPerWrongExercise: 2,

  // Review queue and Practice
  /** R17, R18, D15: days until an item at level 1…5 comes due (index 0 = level 1). */
  reviewIntervalsDays: Object.freeze([1, 3, 7, 14, 30] as const),
  /** D8: one Practice item counts as this many seconds (so 3 items = 1 minute). */
  practiceSecondsPerItem: 20,
  /** D8: smallest Practice session, also the size when today's goal is already met. */
  practiceMinItems: 6,
  /** D8: largest Practice session. */
  practiceMaxItems: 30,

  // Server checks
  /** R30, D10: a lesson must take at least this many seconds per exercise. */
  minSecondsPerExercise: 15,
  /** R30, D10: at most this many accepted lessons in the rate window. */
  maxLessonsPerHour: 10,
  /** D10: at least this many seconds per Practice item. */
  minSecondsPerPracticeItem: 5,
  /** D10: at most this many accepted Practice sessions in the rate window. */
  maxPracticeSessionsPerHour: 10,
  /** R30, D10: length of the rate window, in minutes. */
  rateWindowMinutes: 60,
  /** D10: a result finished more than this far in the future (server time) is rejected. */
  maxFutureSkewMinutes: 5,
  /** R31, D12: results received up to this many hours after finishing count fully. */
  offlineAcceptHours: 48,

  // Reminders
  /** R21: default local reminder time when the goal isn't met (HH:mm, local time). */
  reminderDefaultTime: '19:00',

  // Accounts and social
  /** D22: placeholder minimum age at sign-up until the legal check sets the real value. */
  minAccountAge: 16,
  /** D19: shortest allowed username, in characters. */
  usernameMinLength: 3,
  /** D19: longest allowed username, in characters. */
  usernameMaxLength: 20,
  /** D20: an invite code is valid for this many days. */
  inviteValidDays: 7,
  /** D20: an invite code can be used at most this many times. */
  inviteMaxUses: 5,

  // Challenges
  /** R38, D21: a challenge lasts this many days (7 × 24 h from creation). */
  challengeDurationDays: 7,
  /** R38, D21: fewest members per challenge, including the creator. */
  challengeMinMembers: 2,
  /** R38, D21: most members per challenge, including the creator. */
  challengeMaxMembers: 5,
  /** D21: a user can be in at most this many active challenges. */
  maxActiveChallengesPerUser: 3,
  /** D21: points for an accepted first lesson completion or an accepted Practice session. */
  challengePointsPerResult: 1,
});

export type DomainConfig = typeof domainConfig;
