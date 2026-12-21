import { useQuery } from '@tanstack/react-query';
import { getRouteApi, Link } from '@tanstack/react-router';
import { requestListQuery } from '@/api/queries';
import { Cover } from '@/components/cover';
import { StatusBadge } from '@/components/status-badge';
import { timeAgo } from '@/lib/format';
import { cn } from '@/lib/utils';

const FILTERS = [
  { status: undefined, label: 'All' },
  { status: 'needs_review', label: 'Needs review' },
  { status: 'downloading', label: 'Downloading' },
  { status: 'wanted', label: 'Wanted' },
  { status: 'partial', label: 'Partial' },
  { status: 'imported', label: 'Imported' },
  { status: 'failed', label: 'Failed' },
] as const;

type FilterStatus = (typeof FILTERS)[number]['status'];

export function validateRequestsSearch(raw: Record<string, unknown>): {
  status?: NonNullable<FilterStatus>;
} {
  const match = FILTERS.find((f) => f.status !== undefined && f.status === raw.status);
  return match?.status ? { status: match.status } : {};
}

const route = getRouteApi('/requests');

export function RequestsPage() {
  const { status } = route.useSearch();
  const list = useQuery(requestListQuery(status));

  return (
    <section className="max-w-4xl">
      <h1 className="text-2xl font-semibold">Requests</h1>
      <nav className="mt-3 flex flex-wrap gap-1" aria-label="Filter requests">
        {FILTERS.map((f) => (
          <Link
            key={f.label}
            to="/requests"
            search={f.status ? { status: f.status } : {}}
            className={cn(
              'rounded-md px-3 py-1 text-sm',
              f.status === status ? 'bg-muted font-medium' : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {list.isPending && <p className="mt-4 text-muted-foreground">Loading…</p>}
      {list.data?.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">
          Nothing here yet.{' '}
          <Link to="/" className="text-primary hover:underline">
            Search
          </Link>{' '}
          for music to request.
        </p>
      )}
      <ul className="mt-4 divide-y divide-border">
        {list.data?.map((request) => (
          <li key={request.id}>
            <Link
              to="/requests/$id"
              params={{ id: String(request.id) }}
              className="flex items-center gap-4 py-3 hover:bg-muted/50"
            >
              <Cover src={request.cover_url} alt="" className="w-12" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{request.title}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {request.artist_credit} · {request.kind}
                  {request.tracks_total > 0 &&
                    ` · ${request.tracks_imported}/${request.tracks_total} tracks`}{' '}
                  · {timeAgo(request.created_at)}
                </p>
              </div>
              <StatusBadge status={request.status} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
