import { getRouteApi } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';

const SEARCH_TYPES = ['all', 'artist', 'album', 'track'] as const;
type SearchType = (typeof SEARCH_TYPES)[number];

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

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void navigate({ search: validateSearch({ q: draft, type }) });
  };

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Search</h1>
      <search>
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <label htmlFor="search-q" className="sr-only">
            Artist, album or track
          </label>
          <input
            id="search-q"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Artist, album or track"
            className="h-9 flex-1 rounded-md border border-border bg-transparent px-3 text-sm"
          />
          <Button type="submit">Search</Button>
        </form>
      </search>
      {q && (
        <p className="mt-6 text-sm text-muted-foreground">
          MusicBrainz search for “{q}” ({type}) is not wired up yet.
        </p>
      )}
    </section>
  );
}
