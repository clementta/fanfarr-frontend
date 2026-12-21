import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { artistAlbumsQuery } from '@/api/queries';
import { Cover } from '@/components/cover';
import { RequestButton } from '@/components/request-button';

const route = getRouteApi('/artists/$mbid');

export function ArtistPage() {
  const { mbid } = route.useParams();
  const { name } = route.useSearch();
  const albums = useQuery(artistAlbumsQuery(mbid));

  return (
    <section className="max-w-4xl">
      <h1 className="text-2xl font-semibold">{name ?? 'Artist'}</h1>
      {albums.isPending && <p className="mt-4 text-muted-foreground">Loading discography…</p>}
      {albums.error && <p className="mt-4 text-destructive">{albums.error.message}</p>}
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-4">
        {albums.data?.map((album) => (
          <li key={album.mbid} className="space-y-2">
            <Cover src={album.cover_url} alt={`${album.title} cover`} className="w-full" />
            <div>
              <p className="truncate text-sm font-medium" title={album.title}>
                {album.title}
              </p>
              <p className="text-xs text-muted-foreground">
                {[album.year, album.primary_type].filter(Boolean).join(' · ')}
              </p>
            </div>
            <RequestButton
              kind="album"
              mbid={album.mbid}
              title={album.title}
              artistCredit={album.artist_credit}
              requestId={album.request_id}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
