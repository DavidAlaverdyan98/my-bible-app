// Days and time zones (D2). A day is a calendar date in the user's saved time zone; day maths runs
// on calendar dates, never by adding 86 400 000 ms to instants (DST would break it).
import { err, ok, type Result } from './result.ts';

declare const localDateBrand: unique symbol;

/** A calendar day, `YYYY-MM-DD` (years 0001–9999). Create with `parseLocalDate` or `localDateFor`. */
export type LocalDate = string & { readonly [localDateBrand]: true };

const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
// An instant must carry its offset (Z or ±hh:mm): without one it would be read in the device zone.
// Ranges are checked here (hour 00–23, minute/second 00–59, offset up to ±14:59) so Date.parse only
// sees strings that V8 (Node, Deno) and Hermes read the same way; e.g. V8 alone accepts "T24:00".
// Up to 9 fraction digits: Postgres sends microseconds ("…:00.123456+00:00").
const INSTANT_PATTERN =
  /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/;

const isLeapYear = (year: number): boolean =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31;
}

/** D2: true if `value` is a real calendar day written as `YYYY-MM-DD`. */
export function isLocalDate(value: unknown): value is LocalDate {
  if (typeof value !== 'string') return false;
  const match = LOCAL_DATE_PATTERN.exec(value);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

/** D2: parses `YYYY-MM-DD` into a LocalDate, or explains why it isn't one. */
export function parseLocalDate(text: string): Result<LocalDate, string> {
  return isLocalDate(text)
    ? ok(text)
    : err(`Not a LocalDate (YYYY-MM-DD, a real calendar day): "${text}"`);
}

// Day numbers: days since 1970-01-01 on the proleptic Gregorian calendar, computed with integer
// arithmetic only (H. Hinnant's days_from_civil / civil_from_days), so no Date or time zone is involved.
function toDayNumber(date: LocalDate): number {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const year = m <= 2 ? y - 1 : y;
  const era = Math.floor(year / 400);
  const yearOfEra = year - era * 400;
  const dayOfYear = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
  const dayOfEra =
    yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
  return era * 146097 + dayOfEra - 719468;
}

const MIN_DAY_NUMBER = -719162; // 0001-01-01
const MAX_DAY_NUMBER = 2932896; // 9999-12-31

function fromDayNumber(dayNumber: number): LocalDate {
  if (dayNumber < MIN_DAY_NUMBER || dayNumber > MAX_DAY_NUMBER) {
    throw new RangeError('LocalDate out of range (years 0001–9999).');
  }
  const z = dayNumber + 719468;
  const era = Math.floor(z / 146097);
  const dayOfEra = z - era * 146097;
  const yearOfEra = Math.floor(
    (dayOfEra -
      Math.floor(dayOfEra / 1460) +
      Math.floor(dayOfEra / 36524) -
      Math.floor(dayOfEra / 146096)) /
      365,
  );
  const dayOfYear =
    dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const mp = Math.floor((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yearOfEra + era * 400 + (month <= 2 ? 1 : 0);
  const pad = (n: number, width: number) => String(n).padStart(width, '0');
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}` as LocalDate;
}

/** D2: the day `days` calendar days after `date` (negative goes back). */
export function addDays(date: LocalDate, days: number): LocalDate {
  if (!Number.isInteger(days)) throw new RangeError(`addDays needs whole days, got ${days}.`);
  return fromDayNumber(toDayNumber(date) + days);
}

/** D2: calendar days from `b` to `a` (positive when `a` is later). */
export function diffDays(a: LocalDate, b: LocalDate): number {
  return toDayNumber(a) - toDayNumber(b);
}

/** D2: −1 if `a` is earlier than `b`, 1 if later, 0 if the same day. */
export function compareLocalDate(a: LocalDate, b: LocalDate): -1 | 0 | 1 {
  const diff = diffDays(a, b);
  return diff < 0 ? -1 : diff > 0 ? 1 : 0;
}

/** D2: every day from `from` to `to`, both included, ascending. Empty if `from` is after `to`. */
export function daysBetween(from: LocalDate, to: LocalDate): LocalDate[] {
  const days: LocalDate[] = [];
  const last = toDayNumber(to);
  for (let n = toDayNumber(from); n <= last; n++) days.push(fromDayNumber(n));
  return days;
}

// One formatter per canonical zone name: creating Intl.DateTimeFormat is slow and the output is
// deterministic. Keyed by the canonical name only, so client-supplied spellings can't grow the cache.
const formatters = new Map<string, Intl.DateTimeFormat>();

type Zone = { formatter: Intl.DateTimeFormat; canonical: string };

function zoneFor(timeZone: string): Result<Zone, string> {
  // Offsets such as "+04:00" are accepted by newer Intl versions but aren't IANA zones (no DST rules).
  if (!/^[A-Za-z]/.test(timeZone)) return err(`Not an IANA time zone name: "${timeZone}"`);
  const cached = formatters.get(timeZone);
  if (cached) return ok({ formatter: cached, canonical: timeZone });
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      calendar: 'gregory',
      numberingSystem: 'latn',
      era: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
  } catch {
    return err(`Unknown time zone: "${timeZone}"`);
  }
  const canonical = formatter.resolvedOptions().timeZone;
  formatters.set(canonical, formatter);
  return ok({ formatter, canonical });
}

/**
 * D3: the platform's canonical spelling of an IANA time zone ("asia/yerevan" → "Asia/Yerevan"),
 * or why it isn't one. Validate and store zones through this, so equal zones compare equal.
 */
export function canonicalTimeZone(timeZone: string): Result<string, string> {
  const zone = zoneFor(timeZone);
  return zone.ok ? ok(zone.value.canonical) : zone;
}

/** D3: true for a time zone name the platform knows (an IANA name such as "Asia/Yerevan"). */
export function isValidTimeZone(timeZone: string): boolean {
  return zoneFor(timeZone).ok;
}

/**
 * R21: minutes since midnight from formatted hour and minute parts. Some engines print midnight as
 * hour "24" even with hourCycle h23; that reads as 0. Anything else unexpected is an error.
 */
export function wallClockMinutes(hour: string | undefined, minute: string | undefined): number {
  const h = Number(hour) % 24;
  const m = Number(minute);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || m < 0 || m > 59) {
    throw new RangeError(`Unexpected clock parts: hour "${hour}", minute "${minute}"`);
  }
  return h * 60 + m;
}

type LocalParts = { date: LocalDate; minutes: number };

function localParts(instantIso: string, timeZone: string): LocalParts {
  const match = INSTANT_PATTERN.exec(instantIso);
  const epochMs = Date.parse(instantIso);
  if (!match || !isLocalDate(match[1]) || Number.isNaN(epochMs)) {
    throw new RangeError(`Not an ISO instant with Z or an offset: "${instantIso}"`);
  }
  const zone = zoneFor(timeZone);
  if (!zone.ok) throw new RangeError(zone.error);
  const parts: Record<string, string> = {};
  for (const part of zone.value.formatter.formatToParts(epochMs)) parts[part.type] = part.value;
  // en-US prints years before 1 AD as "1 BC", "2 BC"…: those are outside LocalDate's range.
  const date = `${String(parts.year).padStart(4, '0')}-${parts.month}-${parts.day}`;
  if (parts.era !== 'AD' || !isLocalDate(date)) {
    throw new RangeError(`Instant's local day is outside years 0001–9999: "${instantIso}"`);
  }
  return { date, minutes: wallClockMinutes(parts.hour, parts.minute) };
}

/**
 * D2, R10, R13: the calendar day of `instantIso` in `timeZone` (never the device's zone).
 * Throws RangeError on a malformed instant or unknown zone: check input from outside (e.g. an Edge
 * Function request) first with `canonicalTimeZone`, and answer 400 instead of failing.
 */
export function localDateFor(instantIso: string, timeZone: string): LocalDate {
  return localParts(instantIso, timeZone).date;
}

/**
 * R21: wall-clock minutes since local midnight (hour × 60 + minute) of `instantIso` in `timeZone`,
 * e.g. 1140 for 19:00. On DST days this is the clock reading, not the time elapsed since midnight.
 * Throws like `localDateFor`.
 */
export function localTimeOfDay(instantIso: string, timeZone: string): number {
  return localParts(instantIso, timeZone).minutes;
}
