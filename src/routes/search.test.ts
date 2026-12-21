import { describe, expect, it } from 'vitest';
import { validateSearch } from './search';

describe('validateSearch', () => {
  it('keeps a trimmed query and a known type', () => {
    expect(validateSearch({ q: '  OK Computer ', type: 'album' })).toEqual({
      q: 'OK Computer',
      type: 'album',
    });
  });

  it('drops empty queries, unknown types and the default type', () => {
    expect(validateSearch({ q: '   ', type: 'playlist' })).toEqual({});
    expect(validateSearch({ q: 'x', type: 'all' })).toEqual({ q: 'x' });
  });
});
