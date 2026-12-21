import { useQuery } from '@tanstack/react-query';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useChooseEdition, useDeleteRequest } from '@/api/mutations';
import { editionsQuery, requestQuery } from '@/api/queries';
import { Cover } from '@/components/cover';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { formatDuration, timeAgo } from '@/lib/format';
import { Candidates } from './candidates';

const route = getRouteApi('/requests/$id');

export function RequestDetailPage() {
  const id = Number(route.useParams().id);
  const navigate = useNavigate();
  const request = useQuery(requestQuery(id));
  const remove = useDeleteRequest();

  if (request.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (request.error) return <p className="text-destructive">{request.error.message}</p>;
  const r = request.data;

  return (
    <section className="max-w-4xl space-y-6">
      <header className="flex gap-4">
        <Cover src={r.cover_url} alt={`${r.title} cover`} className="w-28" />
        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="text-2xl font-semibold">{r.title}</h1>
          <p className="text-muted-foreground">{r.artist_credit}</p>
          <div className="flex items-center gap-2">
            <StatusBadge status={r.status} />
            {r.tracks_total > 0 && (
              <span className="text-sm text-muted-foreground">
                {r.tracks_imported}/{r.tracks_total} tracks imported
              </span>
            )}
          </div>
          {r.last_error && <p className="text-sm text-destructive">{r.last_error}</p>}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            remove.mutate(id, { onSuccess: () => void navigate({ to: '/requests', search: {} }) })
          }
        >
          Delete
        </Button>
      </header>

      {r.release_group_mbid && (
        <EditionPicker
          requestId={id}
          releaseGroupMbid={r.release_group_mbid}
          current={r.edition?.mbid}
          locked={r.edition_locked}
        />
      )}

      {r.tracks.length > 0 && (
        <section aria-label="Tracks">
          <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            Tracks
          </h2>
          <table className="mt-2 w-full text-sm">
            <tbody className="divide-y divide-border">
              {r.tracks.map((t) => (
                <tr key={t.track_mbid}>
                  <td className="w-12 py-2 text-muted-foreground tabular-nums">
                    {r.edition && r.edition.disc_count > 1 ? `${t.disc}-` : ''}
                    {t.position}
                  </td>
                  <td className="py-2">
                    {t.title}
                    {t.last_error && <p className="text-xs text-destructive">{t.last_error}</p>}
                  </td>
                  <td className="py-2 text-muted-foreground tabular-nums">
                    {formatDuration(t.length_ms)}
                  </td>
                  <td className="py-2 text-right">
                    <StatusBadge status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {r.tracks.length > 0 && (
        <Candidates
          requestId={id}
          trackTitles={new Map(r.tracks.map((t) => [t.track_mbid, t.title]))}
        />
      )}

      <section aria-label="History">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          History
        </h2>
        <ol className="mt-2 space-y-1 text-sm">
          {r.history.map((h) => (
            <li key={h.id} className="flex gap-3">
              <span className="w-24 shrink-0 text-muted-foreground">{timeAgo(h.created_at)}</span>
              <span>{h.message}</span>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}

function EditionPicker(props: {
  requestId: number;
  releaseGroupMbid: string;
  current: string | undefined;
  locked: boolean;
}) {
  const editions = useQuery(editionsQuery(props.releaseGroupMbid));
  const choose = useChooseEdition(props.requestId);

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <label htmlFor="edition" className="font-medium">
        Edition
      </label>
      <select
        id="edition"
        className="h-9 max-w-full rounded-md border border-border bg-transparent px-2"
        value={props.current ?? ''}
        disabled={!editions.data || choose.isPending}
        onChange={(e) => choose.mutate(e.target.value)}
      >
        {!props.current && <option value="">Resolving…</option>}
        {editions.data?.map((e) => (
          <option key={e.mbid} value={e.mbid}>
            {[e.date, e.country, e.formats.join(' + '), `${e.track_count} tracks`, e.status]
              .filter(Boolean)
              .join(' · ')}
          </option>
        ))}
      </select>
      <span className="text-muted-foreground">
        {props.locked ? 'chosen by you' : 'picked automatically'}
      </span>
    </div>
  );
}
