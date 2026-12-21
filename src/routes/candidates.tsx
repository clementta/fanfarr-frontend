import { useQuery } from '@tanstack/react-query';
import { useGrab, useSearchAgain } from '@/api/mutations';
import { candidatesQuery, type Schemas } from '@/api/queries';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/bytes';
import { formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Search results with scores and rejection reasons; manual grab for "Needs review". */
export function Candidates({
  requestId,
  trackTitles,
}: {
  requestId: number;
  trackTitles: Map<string, string>;
}) {
  const candidates = useQuery(candidatesQuery(requestId));
  const grab = useGrab(requestId);
  const search = useSearchAgain(requestId);

  return (
    <section aria-label="Candidates" className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Candidates
        </h2>
        <Button
          size="sm"
          variant="outline"
          disabled={search.isPending}
          onClick={() => search.mutate()}
        >
          Search again
        </Button>
      </div>
      {grab.error && (
        <p role="alert" className="text-sm text-destructive">
          {grab.error.message}
        </p>
      )}
      {candidates.data?.length === 0 && (
        <p className="text-sm text-muted-foreground">No search results yet.</p>
      )}
      <ul className="divide-y divide-border">
        {candidates.data?.map((c) => (
          <CandidateRow
            key={c.id}
            candidate={c}
            track={c.track_mbid ? trackTitles.get(c.track_mbid) : undefined}
            onGrab={() => grab.mutate(c.id)}
            busy={grab.isPending}
          />
        ))}
      </ul>
    </section>
  );
}

function CandidateRow(props: {
  candidate: Schemas['CandidateOut'];
  track: string | undefined;
  onGrab: () => void;
  busy: boolean;
}) {
  const c = props.candidate;
  const details = [
    c.source === 'youtube' ? (c.channel ?? 'YouTube') : 'torrent',
    c.format?.replace('_', ' ').toUpperCase(),
    formatBytes(c.size_bytes),
    c.seeders != null ? `${c.seeders} seeders` : '',
    formatDuration(c.duration_ms),
  ].filter(Boolean);
  return (
    <li className={cn('flex items-start gap-3 py-2', !c.accepted && 'opacity-70')}>
      <span
        className={cn(
          'mt-0.5 w-10 shrink-0 rounded-md py-0.5 text-center text-xs font-semibold tabular-nums',
          c.accepted
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            : 'bg-muted text-muted-foreground',
        )}
        title="Score"
      >
        {c.score}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={c.title}>
          {props.track && <span className="text-muted-foreground">{props.track}: </span>}
          {c.title}
        </p>
        <p className="text-xs text-muted-foreground">{details.join(' · ')}</p>
        {c.rejections.map((r) => (
          <p key={r} className="text-xs text-destructive">
            {r}
          </p>
        ))}
      </div>
      <Button
        size="sm"
        variant={c.accepted ? 'outline' : 'ghost'}
        disabled={props.busy}
        onClick={props.onGrab}
      >
        Grab
      </Button>
    </li>
  );
}
