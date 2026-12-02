import path from 'node:path';

import {
  compareDomain,
  GENERATED_HEADER,
  isInSync,
  isSyncedPath,
  renderGenerated,
} from './domain-sync.ts';

describe('domain sync (D23)', () => {
  describe('isSyncedPath', () => {
    it('D23: copies rule files, including nested ones', () => {
      expect(isSyncedPath('streak.ts')).toBe(true);
      expect(isSyncedPath('sub/time.ts')).toBe(true);
      expect(isSyncedPath(['sub', 'time.ts'].join(path.sep))).toBe(true);
    });

    it('D23: skips tests, test helpers, declarations and non-TypeScript files', () => {
      expect(isSyncedPath('streak.test.ts')).toBe(false);
      expect(isSyncedPath('streak.spec.ts')).toBe(false);
      expect(isSyncedPath('test-utils/arbitraries.ts')).toBe(false);
      expect(isSyncedPath('test-utils.ts')).toBe(false);
      expect(isSyncedPath('__tests__/x.ts')).toBe(false);
      expect(isSyncedPath('types.d.ts')).toBe(false);
      expect(isSyncedPath('README.md')).toBe(false);
      expect(isSyncedPath('view.tsx')).toBe(false);
    });
  });

  describe('renderGenerated', () => {
    it('D23: adds the GENERATED header and normalises line endings to LF', () => {
      expect(renderGenerated('a\r\nb\n')).toBe(`${GENERATED_HEADER}\na\nb\n`);
    });

    it('D23: drops a UTF-8 BOM so it does not end up after the header', () => {
      expect(renderGenerated('﻿a\n')).toBe(`${GENERATED_HEADER}\na\n`);
    });
  });

  describe('compareDomain', () => {
    const expected = new Map([
      ['a.ts', 'A'],
      ['b.ts', 'B'],
    ]);

    it('D23: identical copies are in sync', () => {
      const diff = compareDomain(expected, new Map(expected));
      expect(diff).toEqual({ missing: [], extra: [], differing: [] });
      expect(isInSync(diff)).toBe(true);
    });

    it('D23: reports a missing file', () => {
      const diff = compareDomain(expected, new Map([['a.ts', 'A']]));
      expect(diff.missing).toEqual(['b.ts']);
      expect(isInSync(diff)).toBe(false);
    });

    it('D23: reports an extra file', () => {
      const diff = compareDomain(expected, new Map([...expected, ['old.ts', 'X']]));
      expect(diff.extra).toEqual(['old.ts']);
      expect(isInSync(diff)).toBe(false);
    });

    it('D23: reports a hand-edited file', () => {
      const diff = compareDomain(
        expected,
        new Map([
          ['a.ts', 'A edited'],
          ['b.ts', 'B'],
        ]),
      );
      expect(diff.differing).toEqual(['a.ts']);
      expect(isInSync(diff)).toBe(false);
    });

    it('D23: ignores CRLF vs LF differences only', () => {
      const diff = compareDomain(new Map([['a.ts', 'x\ny\n']]), new Map([['a.ts', 'x\r\ny\r\n']]));
      expect(isInSync(diff)).toBe(true);
    });

    it('reports all problems at once, sorted', () => {
      const diff = compareDomain(
        new Map([
          ['z.ts', '1'],
          ['m.ts', '2'],
          ['c.ts', '3'],
        ]),
        new Map([
          ['c.ts', 'changed'],
          ['y.ts', '?'],
          ['x.ts', '?'],
        ]),
      );
      expect(diff).toEqual({
        missing: ['m.ts', 'z.ts'],
        extra: ['x.ts', 'y.ts'],
        differing: ['c.ts'],
      });
    });
  });
});
