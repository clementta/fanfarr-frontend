/** `m:ss` from milliseconds; empty for unknown. */
export function formatDuration(ms: number | null | undefined): string {
  if (ms == null || ms < 0) return '';
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const STATUS_LABELS: Record<string, string> = {
  resolving: 'Resolving',
  wanted: 'Wanted',
  searching: 'Searching',
  needs_review: 'Needs review',
  queued: 'Queued',
  downloading: 'Downloading',
  paused: 'Paused',
  importing: 'Importing',
  partial: 'Partial',
  imported: 'Imported',
  completed: 'Completed',
  running: 'Running',
  failed: 'Failed',
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

/** Relative "3 min ago" style time from unix ms. */
export function timeAgo(ms: number, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - ms) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h ago`;
  return `${Math.round(hours / 24)} days ago`;
}
