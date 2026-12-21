import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { libraryAlbumQuery } from '@/api/queries';
import { Cover } from '@/components/cover';
import { formatBytes } from '@/lib/bytes';
import { formatDuration } from '@/lib/format';

const route = getRouteApi('/library/$mbid');

export function LibraryAlbumPage() {
  const { mbid } = route.useParams();
  const album = useQuery(libraryAlbumQuery(mbid));
  if (album.isPending) return <p className="text-muted-foreground">Loading…</p>;
  if (album.error) return <p className="text-destructive">{album.error.message}</p>;
  const a = album.data;
  const multiDisc = a.tracks.some((t) => t.disc > 1);
  return (
    <section className="max-w-5xl space-y-6">
      <header className="flex gap-4">
        <Cover src={a.cover_url} alt={`${a.title} cover`} className="w-32" />
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">{a.title}</h1>
          <p className="text-muted-foreground">{a.artist_credit}</p>
          <p className="text-sm text-muted-foreground">
            {[a.date, a.formats].filter(Boolean).join(' · ')}
          </p>
        </div>
      </header>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted-foreground">
          <tr>
            <th className="w-12 py-1 font-medium">#</th>
            <th className="py-1 font-medium">Title</th>
            <th className="py-1 font-medium">Length</th>
            <th className="py-1 font-medium">File</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {a.tracks.map((t) => (
            <tr key={t.track_mbid} className={t.file ? '' : 'text-muted-foreground'}>
              <td className="py-2 tabular-nums">
                {multiDisc ? `${t.disc}-` : ''}
                {t.position}
              </td>
              <td className="py-2">{t.title}</td>
              <td className="py-2 tabular-nums">{formatDuration(t.length_ms)}</td>
              <td className="max-w-md py-2">
                {t.file ? (
                  <span className="block truncate font-mono text-xs" title={t.file.path}>
                    {t.file.format.toUpperCase()} · {formatBytes(t.file.size_bytes)} ·{' '}
                    {t.file.relative_path}
                  </span>
                ) : (
                  'missing'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
