import { describe, expect, it } from 'vitest';
import { formatDuration, statusLabel, timeAgo } from './format';

describe('format', () => {
  it('formats durations', () => {
    expect(formatDuration(200_000)).toBe('3:20');
    expect(formatDuration(5_000)).toBe('0:05');
    expect(formatDuration(null)).toBe('');
  });

  it('labels statuses and falls back to the raw value', () => {
    expect(statusLabel('needs_review')).toBe('Needs review');
    expect(statusLabel('mystery')).toBe('mystery');
  });

  it('describes relative time', () => {
    const now = 10_000_000;
    expect(timeAgo(now - 10_000, now)).toBe('just now');
    expect(timeAgo(now - 5 * 60_000, now)).toBe('5 min ago');
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe('3 h ago');
  });
});
