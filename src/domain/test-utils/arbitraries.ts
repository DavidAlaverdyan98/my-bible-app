// fast-check generators and helpers shared by domain tests. Not copied to the server (D23).
import * as fc from 'fast-check';

import { parseLocalDate, type LocalDate } from '../time.ts';

/** A LocalDate literal for tests; throws on a typo so a bad fixture can't pass silently. */
export function ld(text: string): LocalDate {
  const parsed = parseLocalDate(text);
  if (!parsed.ok) throw new Error(`Bad LocalDate fixture: ${text}`);
  return parsed.value;
}

/** Zones the tests must cover (tests.md): +4, negative with DST, European DST, +14, −11. */
export const TEST_TIME_ZONES = [
  'Asia/Yerevan',
  'America/Los_Angeles',
  'Europe/Berlin',
  'Pacific/Kiritimati',
  'Pacific/Pago_Pago',
  'UTC',
] as const;

const MIN = new Date('1900-01-01T00:00:00Z');
const MAX = new Date('2100-12-31T23:59:59Z');

/** Any calendar day from 1900 to 2100. */
export const arbLocalDate: fc.Arbitrary<LocalDate> = fc
  .date({ min: MIN, max: MAX, noInvalidDate: true })
  .map((date) => ld(date.toISOString().slice(0, 10)));

const pad2 = (n: number) => String(n).padStart(2, '0');

/** The same instant written with a UTC offset (and optionally microseconds, as Postgres sends). */
function withOffset(epochMs: number, offsetMinutes: number, microseconds: boolean): string {
  const local = new Date(epochMs + offsetMinutes * 60_000).toISOString().slice(0, 23);
  const sign = offsetMinutes < 0 ? '-' : '+';
  const abs = Math.abs(offsetMinutes);
  return `${local}${microseconds ? '000' : ''}${sign}${pad2(Math.floor(abs / 60))}:${pad2(abs % 60)}`;
}

/** Any instant from 1970 to 2100 as an ISO string: UTC "Z", or with a real-world offset. */
export const arbInstantIso: fc.Arbitrary<string> = fc
  .tuple(
    fc.date({ min: new Date('1970-01-01T00:00:00Z'), max: MAX, noInvalidDate: true }),
    fc.option(fc.constantFrom(0, 240, -480, 840, -660, 330, 345), { nil: undefined }),
    fc.boolean(),
  )
  .map(([date, offset, micro]) =>
    offset === undefined ? date.toISOString() : withOffset(date.getTime(), offset, micro),
  );

export const arbTimeZone: fc.Arbitrary<string> = fc.constantFrom(...TEST_TIME_ZONES);

/** The instant `ms` milliseconds after `instantIso`. */
export function plusMs(instantIso: string, ms: number): string {
  return new Date(Date.parse(instantIso) + ms).toISOString();
}
