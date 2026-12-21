import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useLibraryAction } from '@/api/mutations';
import { historyQuery, libraryAlbumsQuery, unmatchedQuery } from '@/api/queries';
import { Cover } from '@/components/cover';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/bytes';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';

const TABS = ['albums', 'unmatched', 'history'] as const;
type Tab = (typeof TABS)[number];
const LABELS: Record<Tab, string> = {
  albums: 'Albums',
  unmatched: 'Unmatched files',
  history: 'History',
};

export function LibraryPage() {
  const [tab, setTab] = useState<Tab>('albums');
  const action = useLibraryAction();
  return (
    <section className="max-w-6xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Library</h1>
        <Button
          size="sm"
          variant="outline"
          disabled={action.isPending}
          onClick={() => action.mutate('scan')}
        >
          Scan library
        </Button>
      </div>
      <div className="mt-3 flex gap-1" role="tablist" aria-label="Library view">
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
            {LABELS[t]}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {tab === 'albums' && <Albums />}
        {tab === 'unmatched' && <Unmatched />}
        {tab === 'history' && <History />}
      </div>
    </section>
  );
}

function Albums() {
  const albums = useQuery(libraryAlbumsQuery);
  if (albums.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (albums.error) return <p className="text-destructive">{albums.error.message}</p>;
  if (albums.data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Your library is empty. Add a root folder in{' '}
        <Link to="/settings" className="text-primary hover:underline">
          Settings
        </Link>{' '}
        and request some music.
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-5">
      {albums.data.map((a) => (
        <li key={a.release_mbid}>
          <Link
            to="/library/$mbid"
            params={{ mbid: a.release_mbid }}
            className="group block space-y-2"
          >
            <Cover
              src={a.cover_url}
              alt={`${a.title} cover`}
              className="w-full group-hover:opacity-90"
            />
            <div>
              <p className="truncate text-sm font-medium" title={a.title}>
                {a.title}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {a.artist_credit}
                {a.year ? ` · ${a.year}` : ''}
              </p>
              <p className="text-xs text-muted-foreground">
                {a.file_count}/{a.track_count} tracks · {formatBytes(a.size_bytes)}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Unmatched() {
  const files = useQuery(unmatchedQuery);
  if (files.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (!files.data?.length) {
    return (
      <p className="text-sm text-muted-foreground">Every file in the library is identified.</p>
    );
  }
  return (
    <>
      <p className="mb-3 text-sm text-muted-foreground">
        Files fanfarr found in your root folders but could not tie to a MusicBrainz track. Tag them
        with Picard (or request the album) and scan again.
      </p>
      <ul className="divide-y divide-border font-mono text-xs">
        {files.data.map((f) => (
          <li key={f.id} className="flex gap-3 py-2">
            <span className="min-w-0 flex-1 truncate" title={f.path}>
              {f.relative_path}
            </span>
            <span className="text-muted-foreground">{f.format}</span>
            <span className="text-muted-foreground">{formatBytes(f.size_bytes)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function History() {
  const history = useQuery(historyQuery);
  if (history.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (!history.data?.length) return <p className="text-sm text-muted-foreground">Nothing yet.</p>;
  return (
    <ol className="divide-y divide-border text-sm">
      {history.data.map((h) => (
        <li key={h.id} className="flex gap-3 py-2">
          <span className="w-28 shrink-0 text-muted-foreground">{timeAgo(h.created_at)}</span>
          <span className="w-28 shrink-0 font-mono text-xs leading-5 text-muted-foreground">
            {h.event}
          </span>
          <span className="min-w-0 flex-1">
            {h.request_id != null ? (
              <Link
                to="/requests/$id"
                params={{ id: String(h.request_id) }}
                className="hover:underline"
              >
                {h.message}
              </Link>
            ) : (
              h.message
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}
