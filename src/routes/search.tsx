import { useQuery } from '@tanstack/react-query';
import { getRouteApi, Link } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { type SearchType, searchQuery } from '@/api/queries';
import { Cover } from '@/components/cover';
import { RequestButton } from '@/components/request-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';

const SEARCH_TYPES = ['all', 'artist', 'album', 'track'] as const;
const TYPE_LABELS: Record<SearchType, string> = {
  all: 'All',
  artist: 'Artists',
  album: 'Albums',
  track: 'Tracks',
};

export interface SearchParams {
  q?: string;
  type?: SearchType;
}

/** Typed, validated `?q=&type=` search params: shareable and back-button friendly. */
export function validateSearch(raw: Record<string, unknown>): SearchParams {
  const q = typeof raw.q === 'string' && raw.q.trim() !== '' ? raw.q.trim() : undefined;
  const type = SEARCH_TYPES.find((t) => t === raw.type);
  return { ...(q && { q }), ...(type && type !== 'all' && { type }) };
}

const route = getRouteApi('/');

export function SearchPage() {
  const { q, type = 'all' } = route.useSearch();
  const navigate = route.useNavigate();
  const [draft, setDraft] = useState(q ?? '');
  const results = useQuery(searchQuery(q ?? '', type));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void navigate({ search: validateSearch({ q: draft, type }) });
  };

  return (
    <section className="max-w-4xl">
      <h1 className="text-2xl font-semibold">Search</h1>
      <search>
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <label htmlFor="search-q" className="sr-only">
            Artist, album or track
          </label>
          <Input
            id="search-q"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Artist, album or track"
          />
          <Button type="submit">Search</Button>
        </form>
      </search>
      <div className="mt-3 flex gap-1" role="tablist" aria-label="Result type">
        {SEARCH_TYPES.map((t) => (
          <Link
            key={t}
            from="/"
            search={(prev) => validateSearch({ ...prev, type: t })}
            role="tab"
            aria-selected={t === type}
            className={cn(
              'rounded-md px-3 py-1 text-sm',
              t === type ? 'bg-muted font-medium' : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {TYPE_LABELS[t]}
          </Link>
        ))}
      </div>

      {results.isFetching && (
        <p className="mt-6 text-sm text-muted-foreground">Searching MusicBrainz…</p>
      )}
      {results.error && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {results.error.message}
        </p>
      )}
      {results.data && (
        <div className="mt-6 space-y-8">
          {results.data.artists.length > 0 && (
            <ResultSection title="Artists">
              {results.data.artists.map((artist) => (
                <li key={artist.mbid} className="flex items-center justify-between gap-4 py-2">
                  <div>
                    <Link
                      to="/artists/$mbid"
                      params={{ mbid: artist.mbid }}
                      search={{ name: artist.name }}
                      className="font-medium hover:underline"
                    >
                      {artist.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {[artist.kind, artist.country, artist.disambiguation]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                </li>
              ))}
            </ResultSection>
          )}
          {results.data.albums.length > 0 && (
            <ResultSection title="Albums">
              {results.data.albums.map((album) => (
                <li key={album.mbid} className="flex items-center gap-4 py-2">
                  <Cover src={album.cover_url} alt="" className="w-12" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{album.title}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {[album.artist_credit, album.year, album.primary_type]
                        .filter(Boolean)
                        .join(' · ')}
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
            </ResultSection>
          )}
          {results.data.tracks.length > 0 && (
            <ResultSection title="Tracks">
              {results.data.tracks.map((track) => (
                <li key={track.mbid} className="flex items-center gap-4 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{track.title}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {[track.artist_credit, track.album, formatDuration(track.length_ms)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <RequestButton
                    kind="track"
                    mbid={track.mbid}
                    title={track.title}
                    artistCredit={track.artist_credit}
                    requestId={track.request_id}
                  />
                </li>
              ))}
            </ResultSection>
          )}
          {results.data.artists.length + results.data.albums.length + results.data.tracks.length ===
            0 && <p className="text-sm text-muted-foreground">No results for “{q}”.</p>}
        </div>
      )}
    </section>
  );
}

function ResultSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <ul className="mt-2 divide-y divide-border">{children}</ul>
    </section>
  );
}
