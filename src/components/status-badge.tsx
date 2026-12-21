import { statusLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

const TONES: Record<string, string> = {
  imported: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  partial: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  downloading: 'bg-primary/15 text-primary',
  importing: 'bg-primary/15 text-primary',
  queued: 'bg-primary/10 text-primary',
  searching: 'bg-primary/10 text-primary',
  resolving: 'bg-muted text-muted-foreground',
  wanted: 'bg-muted text-muted-foreground',
  paused: 'bg-warning/20 text-warning-foreground',
  needs_review: 'bg-warning/25 text-warning-foreground',
  failed: 'bg-destructive/15 text-destructive',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        TONES[status] ?? 'bg-muted text-muted-foreground',
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
