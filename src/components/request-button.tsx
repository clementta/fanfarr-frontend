import { Link } from '@tanstack/react-router';
import { useCreateRequest } from '@/api/mutations';
import { ApiError } from '@/api/queries';
import { Button } from '@/components/ui/button';

interface Props {
  kind: 'album' | 'track';
  mbid: string;
  title: string;
  artistCredit: string;
  requestId?: number | null | undefined;
}

/** "Request" action, or a link to the existing request. */
export function RequestButton({ kind, mbid, title, artistCredit, requestId }: Props) {
  const create = useCreateRequest();
  const existing =
    requestId ??
    (create.error instanceof ApiError && create.error.status === 409
      ? create.error.id
      : undefined) ??
    create.data?.id;

  if (existing != null) {
    return (
      <Link
        to="/requests/$id"
        params={{ id: String(existing) }}
        className="text-sm text-primary underline-offset-4 hover:underline"
      >
        Requested
      </Link>
    );
  }
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={create.isPending}
      onClick={() => create.mutate({ kind, mbid, title, artist_credit: artistCredit })}
      aria-label={`Request ${title}`}
    >
      Request
    </Button>
  );
}
