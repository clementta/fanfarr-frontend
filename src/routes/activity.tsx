import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useDownloadAction, useUnblock } from '@/api/mutations';
import { blocklistQuery, downloadsQuery, type Schemas } from '@/api/queries';
import { Progress } from '@/components/progress';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/bytes';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS = ['queue', 'history', 'blocklist'] as const;
type Tab = (typeof TABS)[number];
const TAB_LABELS: Record<Tab, string> = {
  queue: 'Queue',
  history: 'History',
  blocklist: 'Blocklist',
};

export function ActivityPage() {
  const [tab, setTab] = useState<Tab>('queue');
  return (
    <section className="max-w-5xl">
      <h1 className="text-2xl font-semibold">Activity</h1>
      <div className="mt-3 flex gap-1" role="tablist" aria-label="Activity view">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              'rounded-md px-3 py-1 text-sm',
              tab === t ? 'bg-muted font-medium' : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {tab === 'blocklist' ? <Blocklist /> : <Downloads active={tab === 'queue'} />}
      </div>
    </section>
  );
}

function Downloads({ active }: { active: boolean }) {
  const downloads = useQuery(downloadsQuery(active));
  if (downloads.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (downloads.error) return <p className="text-destructive">{downloads.error.message}</p>;
  if (downloads.data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {active ? 'Nothing is downloading.' : 'No downloads yet.'}
      </p>
    );
  }
  return (
    <ul className="divide-y divide-border">
      {downloads.data.map((d) => (
        <DownloadItem key={d.id} download={d} />
      ))}
    </ul>
  );
}

function DownloadItem({ download: d }: { download: Schemas['DownloadOut'] }) {
  const action = useDownloadAction();
  const busy = action.isPending;
  const canPause = d.status === 'queued' || d.status === 'downloading';
  const canRemove = !['importing', 'imported', 'failed'].includes(d.status);
  return (
    <li className="space-y-2 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium" title={d.title}>
            {d.title}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            <Link
              to="/requests/$id"
              params={{ id: String(d.request_id) }}
              className="hover:underline"
            >
              {d.artist_credit} – {d.request_title}
            </Link>
            {' · '}
            {d.client === 'ytdlp' ? 'YouTube' : 'qBittorrent'}
            {d.size_bytes ? ` · ${formatBytes(d.size_bytes)}` : ''} · {timeAgo(d.updated_at)}
          </p>
        </div>
        <StatusBadge status={d.status} />
        <div className="flex gap-1">
          {canPause && (
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() => action.mutate({ id: d.id, action: 'pause' })}
            >
              Pause
            </Button>
          )}
          {d.status === 'paused' && (
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() => action.mutate({ id: d.id, action: 'resume' })}
            >
              Resume
            </Button>
          )}
          {canRemove && (
            <>
              <Button
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() => action.mutate({ id: d.id, action: 'remove' })}
              >
                Remove
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={busy}
                title="Remove, never grab this release again, and search for another"
                onClick={() => action.mutate({ id: d.id, action: 'blocklist' })}
              >
                Blocklist
              </Button>
            </>
          )}
        </div>
      </div>
      {(d.status === 'downloading' || d.status === 'paused' || d.status === 'queued') && (
        <Progress value={d.progress} label={`${d.title} progress`} />
      )}
      {d.error && <p className="text-sm text-destructive">{d.error}</p>}
      {action.error && (
        <p role="alert" className="text-sm text-destructive">
          {action.error.message}
        </p>
      )}
    </li>
  );
}

function Blocklist() {
  const list = useQuery(blocklistQuery);
  const unblock = useUnblock();
  if (list.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (!list.data?.length) {
    return <p className="text-sm text-muted-foreground">No blocked releases.</p>;
  }
  return (
    <ul className="divide-y divide-border">
      {list.data.map((b) => (
        <li key={b.id} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{b.title}</p>
            <p className="truncate text-sm text-muted-foreground">
              {b.source} · {b.reason} · {timeAgo(b.created_at)}
            </p>
          </div>
          <Button size="sm" variant="ghost" onClick={() => unblock.mutate(b.id)}>
            Unblock
          </Button>
        </li>
      ))}
    </ul>
  );
}
