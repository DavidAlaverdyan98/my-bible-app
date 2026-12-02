import * as fc from 'fast-check';

import { arbInstantIso, arbLocalDate, arbTimeZone, ld, plusMs } from './test-utils/arbitraries.ts';
import {
  addDays,
  compareLocalDate,
  daysBetween,
  diffDays,
  isLocalDate,
  isValidTimeZone,
  canonicalTimeZone,
  wallClockMinutes,
  localDateFor,
  localTimeOfDay,
  parseLocalDate,
} from './time.ts';

const HOUR = 60 * 60 * 1000;

describe('LocalDate parsing (D2)', () => {
  it.each(['2024-02-29', '2000-02-29', '1999-12-31', '0001-01-01', '9999-12-31'])(
    'D2: %s is a valid LocalDate',
    (text) => {
      expect(isLocalDate(text)).toBe(true);
      expect(parseLocalDate(text)).toEqual({ ok: true, value: text });
    },
  );

  it.each([
    ['2023-02-29', 'not a leap year'],
    ['1900-02-29', 'century, not a leap year'],
    ['2100-02-29', 'century, not a leap year'],
    ['2024-04-31', 'April has 30 days'],
    ['2024-13-01', 'month 13'],
    ['2024-00-10', 'month 0'],
    ['2024-01-00', 'day 0'],
    ['0000-01-01', 'year 0'],
    ['2024-2-9', 'missing zero padding'],
    ['2024-02-29T00:00', 'has a time'],
    ['', 'empty'],
  ])('D2: %s is rejected (%s)', (text) => {
    expect(isLocalDate(text)).toBe(false);
    const parsed = parseLocalDate(text);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toContain(text === '' ? 'LocalDate' : text);
  });

  it('isLocalDate rejects non-strings', () => {
    expect(isLocalDate(20240229)).toBe(false);
    expect(isLocalDate(null)).toBe(false);
  });
});

describe('calendar arithmetic without milliseconds (D2)', () => {
  it.each([
    ['2024-02-28', 1, '2024-02-29'],
    ['2023-02-28', 1, '2023-03-01'],
    ['2024-03-01', -1, '2024-02-29'],
    ['2024-12-31', 1, '2025-01-01'],
    ['2025-01-01', -1, '2024-12-31'],
    ['2024-01-31', 30, '2024-03-01'],
    ['2024-06-15', 0, '2024-06-15'],
    ['2024-03-30', 2, '2024-04-01'],
  ] as const)('addDays(%s, %i) = %s (leap day, year boundary, DST weekend)', (d, n, expected) => {
    expect(addDays(ld(d), n)).toBe(expected);
  });

  it('addDays rejects non-integer days and results outside years 1–9999', () => {
    expect(() => addDays(ld('2024-01-01'), 1.5)).toThrow(RangeError);
    expect(() => addDays(ld('9999-12-31'), 1)).toThrow(RangeError);
    expect(() => addDays(ld('0001-01-01'), -1)).toThrow(RangeError);
  });

  it('diffDays counts calendar days, signed (a − b)', () => {
    expect(diffDays(ld('2025-01-01'), ld('2024-01-01'))).toBe(366);
    expect(diffDays(ld('2024-01-01'), ld('2025-01-01'))).toBe(-366);
    expect(diffDays(ld('2024-03-31'), ld('2024-03-30'))).toBe(1);
    expect(diffDays(ld('2024-06-15'), ld('2024-06-15'))).toBe(0);
  });

  it('compareLocalDate orders days', () => {
    expect(compareLocalDate(ld('2024-02-29'), ld('2024-03-01'))).toBe(-1);
    expect(compareLocalDate(ld('2024-03-01'), ld('2024-02-29'))).toBe(1);
    expect(compareLocalDate(ld('2024-03-01'), ld('2024-03-01'))).toBe(0);
  });

  it('daysBetween lists every day inclusive, ascending; empty when a > b', () => {
    expect(daysBetween(ld('2024-02-27'), ld('2024-03-01'))).toEqual([
      '2024-02-27',
      '2024-02-28',
      '2024-02-29',
      '2024-03-01',
    ]);
    expect(daysBetween(ld('2024-12-31'), ld('2024-12-31'))).toEqual(['2024-12-31']);
    expect(daysBetween(ld('2024-03-01'), ld('2024-02-29'))).toEqual([]);
  });
});

describe('calendar properties (fast-check)', () => {
  it('addDays(addDays(d, n), -n) = d', () => {
    fc.assert(
      fc.property(arbLocalDate, fc.integer({ min: -100_000, max: 100_000 }), (d, n) => {
        expect(addDays(addDays(d, n), -n)).toBe(d);
      }),
    );
  });

  it('diffDays(addDays(d, n), d) = n', () => {
    fc.assert(
      fc.property(arbLocalDate, fc.integer({ min: -100_000, max: 100_000 }), (d, n) => {
        expect(diffDays(addDays(d, n), d)).toBe(n);
      }),
    );
  });

  it('daysBetween(d, d + n) has n + 1 consecutive days from d to d + n', () => {
    fc.assert(
      fc.property(arbLocalDate, fc.integer({ min: 0, max: 400 }), (d, n) => {
        const days = daysBetween(d, addDays(d, n));
        expect(days).toHaveLength(n + 1);
        expect(days[0]).toBe(d);
        expect(days[n]).toBe(addDays(d, n));
      }),
    );
  });

  it('compareLocalDate agrees with diffDays and is antisymmetric', () => {
    fc.assert(
      fc.property(arbLocalDate, arbLocalDate, (a, b) => {
        expect(compareLocalDate(a, b)).toBe(Math.sign(diffDays(a, b)));
        // `|| 0` turns -0 into 0: for equal days both sides are 0 (toBe tells -0 and 0 apart).
        expect(compareLocalDate(b, a)).toBe(-compareLocalDate(a, b) || 0);
      }),
    );
  });
});

describe('time zones (D2, D3, R13)', () => {
  it.each(['Asia/Yerevan', 'America/Los_Angeles', 'Europe/Berlin', 'Pacific/Kiritimati', 'UTC'])(
    'D3: %s is a valid time zone',
    (tz) => expect(isValidTimeZone(tz)).toBe(true),
  );

  it.each(['Mars/Base', '', '+04:00', 'not a zone'])('D3: %p is not a valid time zone', (tz) => {
    expect(isValidTimeZone(tz)).toBe(false);
  });
});

describe('canonicalTimeZone (D3: store one spelling per zone)', () => {
  it('returns the canonical spelling, so case variants compare equal', () => {
    expect(canonicalTimeZone('asia/yerevan')).toEqual({ ok: true, value: 'Asia/Yerevan' });
    expect(canonicalTimeZone('Asia/Yerevan')).toEqual({ ok: true, value: 'Asia/Yerevan' });
    expect(canonicalTimeZone('Asia/Yerevan')).toEqual({ ok: true, value: 'Asia/Yerevan' });
  });

  it.each(['Mars/Base', '+04:00', ''])('explains why %p is not a time zone', (tz) => {
    const result = canonicalTimeZone(tz);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain(tz === '' ? 'IANA' : tz);
  });

  it('a non-canonical spelling still gives the right local day', () => {
    expect(localDateFor('2024-06-01T20:00:00Z', 'asia/yerevan')).toBe('2024-06-02');
  });
});

describe('wallClockMinutes (R21, engine quirks)', () => {
  it('reads hour and minute; hour "24" (some engines print midnight so) is 0', () => {
    expect(wallClockMinutes('19', '00')).toBe(1140);
    expect(wallClockMinutes('24', '05')).toBe(5);
    expect(wallClockMinutes('00', '00')).toBe(0);
  });

  it.each([
    [undefined, '00'],
    ['12', undefined],
    ['x', '00'],
    ['12', 'x'],
    ['-1', '00'],
    ['12', '-1'],
    ['12', '60'],
  ])('rejects hour %p, minute %p', (hour, minute) => {
    expect(() => wallClockMinutes(hour, minute)).toThrow(RangeError);
  });
});

describe('localDateFor (D2: the day in the saved time zone, never the device default)', () => {
  it.each([
    // Yerevan, UTC+4 all year
    ['2024-06-01T19:59:00Z', 'Asia/Yerevan', '2024-06-01'],
    ['2024-06-01T20:00:00Z', 'Asia/Yerevan', '2024-06-02'],
    ['2024-02-28T23:30:00Z', 'Asia/Yerevan', '2024-02-29'],
    // Los Angeles, negative offset: a UTC morning is still yesterday; year boundary
    ['2024-01-01T07:59:00Z', 'America/Los_Angeles', '2023-12-31'],
    ['2024-01-01T08:00:00Z', 'America/Los_Angeles', '2024-01-01'],
    // Berlin, local midnight on both 2024 DST days
    ['2024-03-30T23:00:00Z', 'Europe/Berlin', '2024-03-31'],
    ['2024-10-26T22:00:00Z', 'Europe/Berlin', '2024-10-27'],
    // …and the minute before each of those midnights (catches an off-by-one-hour offset)
    ['2024-03-30T22:59:00Z', 'Europe/Berlin', '2024-03-30'],
    ['2024-10-26T21:59:00Z', 'Europe/Berlin', '2024-10-26'],
    // Postgres-style instant with microseconds and a +00:00 offset
    ['2024-06-01T12:00:00.123456+00:00', 'Asia/Yerevan', '2024-06-01'],
    // Years below 1000 are padded to four digits
    ['0500-06-01T12:00:00Z', 'Asia/Yerevan', '0500-06-01'],
    // An instant with an offset is the same instant as its UTC form
    ['2024-06-01T23:30:00+04:00', 'Asia/Yerevan', '2024-06-01'],
    ['2024-06-01T23:30:00+04:00', 'America/Los_Angeles', '2024-06-01'],
  ])('D2: %s in %s is %s', (instant, tz, expected) => {
    expect(localDateFor(instant, tz)).toBe(expected);
  });

  it('R13: across the date line the same instant is two calendar days apart', () => {
    const instant = '2024-06-01T10:00:00Z';
    const kiritimati = localDateFor(instant, 'Pacific/Kiritimati'); // UTC+14
    const pagoPago = localDateFor(instant, 'Pacific/Pago_Pago'); // UTC−11
    expect(kiritimati).toBe('2024-06-02');
    expect(pagoPago).toBe('2024-05-31');
    expect(diffDays(kiritimati, pagoPago)).toBe(2);
  });

  it.each([
    ['2024-06-01', 'a date, not an instant'],
    ['2024-06-01T12:00:00', 'no Z or offset'],
    ['2024-02-30T12:00:00Z', 'no such day'],
    ['2024-06-01T25:00:00Z', 'no such hour'],
    ['yesterday', 'not ISO'],
  ])('rejects %p (%s)', (instant) => {
    expect(() => localDateFor(instant, 'Asia/Yerevan')).toThrow(RangeError);
  });

  it('rejects instants whose local day falls outside years 0001–9999', () => {
    expect(() => localDateFor('0001-01-01T00:00:00Z', 'America/Los_Angeles')).toThrow(RangeError);
    expect(() => localDateFor('9999-12-31T23:00:00Z', 'Pacific/Kiritimati')).toThrow(RangeError);
  });

  it.each([
    ['2024-06-01T24:00:00Z', 'hour 24 (V8 alone accepts it)'],
    ['2024-06-01T12:60:00Z', 'minute 60'],
    ['2024-06-01T12:00:60Z', 'second 60'],
    ['2024-06-01T12:00:00+15:00', 'offset beyond ±14'],
    ['2024-06-01T12:00:00+04:60', 'offset minute 60'],
  ])('rejects %p (%s) so every engine reads instants the same way', (instant) => {
    expect(() => localDateFor(instant, 'Asia/Yerevan')).toThrow(RangeError);
  });

  it('rejects a local day before year 1 (1 BC), not only by luck of formatting', () => {
    // 0001-01-01T00:00Z is still 31 December 1 BC in Los Angeles (which used local mean time,
    // UTC−7:52:58, back then, so the boundary isn't a whole hour; these instants are far from it).
    expect(() => localDateFor('0001-01-01T00:00:00Z', 'America/Los_Angeles')).toThrow(
      /outside years 0001–9999/,
    );
    expect(localDateFor('0001-01-01T12:00:00Z', 'America/Los_Angeles')).toBe('0001-01-01');
  });

  it('rejects an unknown time zone', () => {
    expect(() => localDateFor('2024-06-01T12:00:00Z', 'Mars/Base')).toThrow(RangeError);
  });
});

describe('localTimeOfDay (R21 reminder: wall-clock minutes since local midnight)', () => {
  it.each([
    ['2024-06-01T15:00:00Z', 'Asia/Yerevan', 19 * 60],
    ['2024-06-01T19:59:00Z', 'Asia/Yerevan', 23 * 60 + 59],
    ['2024-06-01T20:00:00Z', 'Asia/Yerevan', 0],
    // Berlin spring forward: 01:59 CET, then 03:00 CEST one minute later
    ['2024-03-31T00:59:00Z', 'Europe/Berlin', 1 * 60 + 59],
    ['2024-03-31T01:00:00Z', 'Europe/Berlin', 3 * 60],
    // Berlin fall back: 02:30 happens twice; both read as 02:30 on the clock
    ['2024-10-27T00:30:00Z', 'Europe/Berlin', 2 * 60 + 30],
    ['2024-10-27T01:30:00Z', 'Europe/Berlin', 2 * 60 + 30],
    // Los Angeles spring forward (01:59 PST → 03:00 PDT) and fall back (01:30 twice)
    ['2024-03-10T09:59:00Z', 'America/Los_Angeles', 1 * 60 + 59],
    ['2024-03-10T10:00:00Z', 'America/Los_Angeles', 3 * 60],
    ['2024-11-03T08:30:00Z', 'America/Los_Angeles', 1 * 60 + 30],
    ['2024-11-03T09:30:00Z', 'America/Los_Angeles', 1 * 60 + 30],
    ['2024-06-01T10:00:00Z', 'Pacific/Kiritimati', 0],
  ])('%s in %s is minute %i of the local day', (instant, tz, minutes) => {
    expect(localTimeOfDay(instant, tz)).toBe(minutes);
  });

  it('DST: the fall-back hour stays on the same local date', () => {
    expect(localDateFor('2024-10-27T00:30:00Z', 'Europe/Berlin')).toBe('2024-10-27');
    expect(localDateFor('2024-10-27T01:30:00Z', 'Europe/Berlin')).toBe('2024-10-27');
  });

  it('rejects invalid input like localDateFor', () => {
    expect(() => localTimeOfDay('2024-06-01', 'Asia/Yerevan')).toThrow(RangeError);
    expect(() => localTimeOfDay('2024-06-01T12:00:00Z', 'Mars/Base')).toThrow(RangeError);
  });
});

describe('localDateFor properties (fast-check)', () => {
  it('is monotonic: a later instant never has an earlier local date', () => {
    fc.assert(
      fc.property(
        arbInstantIso,
        fc.integer({ min: 0, max: 72 * HOUR }),
        arbTimeZone,
        (t, ms, tz) => {
          expect(
            compareLocalDate(localDateFor(t, tz), localDateFor(plusMs(t, ms), tz)),
          ).toBeLessThanOrEqual(0);
        },
      ),
    );
  });

  it('is stable within a local day: each local day is one unbroken stretch of time', () => {
    fc.assert(
      fc.property(
        arbInstantIso,
        fc.integer({ min: 0, max: 24 * HOUR }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        arbTimeZone,
        (t1, total, split, tz) => {
          const t3 = plusMs(t1, total);
          const t2 = plusMs(t1, Math.floor(total * split));
          const first = localDateFor(t1, tz);
          fc.pre(first === localDateFor(t3, tz));
          expect(localDateFor(t2, tz)).toBe(first);
        },
      ),
    );
  });

  it('agrees with localTimeOfDay: minutes are always within one day', () => {
    fc.assert(
      fc.property(arbInstantIso, arbTimeZone, (t, tz) => {
        const minutes = localTimeOfDay(t, tz);
        expect(minutes).toBeGreaterThanOrEqual(0);
        expect(minutes).toBeLessThan(24 * 60);
      }),
    );
  });
});
