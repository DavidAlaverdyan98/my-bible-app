import * as fc from 'fast-check';

import { err, ok } from './result.ts';

describe('Result', () => {
  it('ok() wraps a value and err() wraps an error', () => {
    expect(ok(3)).toEqual({ ok: true, value: 3 });
    expect(err('offline')).toEqual({ ok: false, error: 'offline' });
  });

  it('ok() keeps any value unchanged (property)', () => {
    fc.assert(
      fc.property(fc.anything(), (value) => {
        const result = ok(value);
        return result.ok && Object.is(result.value, value);
      }),
    );
  });
});
