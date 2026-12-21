import { useQuery } from '@tanstack/react-query';
import { useRunTask } from '@/api/mutations';
import {
  backupsQuery,
  healthIssuesQuery,
  jobsQuery,
  systemStatusQuery,
  tasksQuery,
} from '@/api/queries';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/bytes';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';

export function SystemPage() {
  const { data, error, isPending } = useQuery(systemStatusQuery);

  return (
    <section className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">System</h1>
        {isPending && <p className="mt-4 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-4 text-destructive">Backend unreachable: {error.message}</p>}
        {data && (
          <dl className="mt-4 grid max-w-sm grid-cols-2 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Version</dt>
            <dd>{data.version}</dd>
            <dt className="text-muted-foreground">API</dt>
            <dd>{data.api_version}</dd>
            <dt className="text-muted-foreground">Database</dt>
            <dd>{data.database}</dd>
          </dl>
        )}
      </div>
      <HealthIssues />
      <Tasks />
      <Backups />
      <Jobs />
    </section>
  );
}

function Jobs() {
  const jobs = useQuery({ ...jobsQuery, refetchInterval: 10_000 });
  if (!jobs.data?.length) return null;
  return (
    <section aria-label="Jobs">
      <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        Recent jobs
      </h2>
      <table className="mt-2 w-full text-sm">
        <tbody className="divide-y divide-border">
          {jobs.data.map((job) => (
            <tr key={job.id}>
              <td className="py-2 font-mono text-xs">{job.kind}</td>
              <td className="py-2">
                <StatusBadge status={job.status === 'pending' ? 'queued' : job.status} />
              </td>
              <td className="py-2 text-muted-foreground">{timeAgo(job.updated_at)}</td>
              <td className="max-w-xs truncate py-2 text-destructive" title={job.last_error ?? ''}>
                {job.last_error}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function HealthIssues() {
  const issues = useQuery(healthIssuesQuery);
  return (
    <section aria-label="Health">
      <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        Health
      </h2>
      {issues.data?.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">All checks pass.</p>
      )}
      <ul className="mt-2 space-y-2">
        {issues.data?.map((i) => (
          <li
            key={`${i.source}-${i.message}`}
            className={cn(
              'rounded-md border px-3 py-2 text-sm',
              i.severity === 'error'
                ? 'border-destructive/40 bg-destructive/10'
                : 'border-amber-500/40 bg-amber-500/10',
            )}
          >
            <span className="mr-2 font-mono text-xs text-muted-foreground">{i.source}</span>
            {i.message}
          </li>
        ))}
      </ul>
    </section>
  );
}

const TASK_LABELS: Record<string, string> = {
  health_check: 'Health check',
  housekeeping: 'Housekeeping (re-search wanted, prune)',
  backup: 'Database backup',
  ytdlp_update: 'Update yt-dlp',
  library_scan: 'Library scan',
};

function every(ms: number) {
  const minutes = ms / 60_000;
  return minutes < 60 ? `every ${minutes} min` : `every ${minutes / 60} h`;
}

function Tasks() {
  const tasks = useQuery(tasksQuery);
  const run = useRunTask();
  if (!tasks.data) return null;
  return (
    <section aria-label="Scheduled tasks">
      <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        Scheduled tasks
      </h2>
      <table className="mt-2 w-full text-sm">
        <tbody className="divide-y divide-border">
          {tasks.data.map((t) => (
            <tr key={t.name}>
              <td className="py-2">{TASK_LABELS[t.name] ?? t.name}</td>
              <td className="py-2 text-muted-foreground">{every(t.interval_ms)}</td>
              <td className="py-2 text-muted-foreground">
                {t.last_run_at ? `last ${timeAgo(t.last_run_at)}` : 'never run'}
              </td>
              <td className="py-2 text-right">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={run.isPending && run.variables === t.name}
                  onClick={() => run.mutate(t.name)}
                >
                  Run now
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Backups() {
  const backups = useQuery(backupsQuery);
  return (
    <section aria-label="Backups">
      <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        Backups
      </h2>
      {backups.data?.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          No backup yet. A copy of the database is written daily to /config/backups (SQLite only).
        </p>
      )}
      <ul className="mt-2 divide-y divide-border font-mono text-xs">
        {backups.data?.map((b) => (
          <li key={b.name} className="flex justify-between py-1.5">
            <span>{b.name}</span>
            <span className="text-muted-foreground">{formatBytes(b.size_bytes)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
