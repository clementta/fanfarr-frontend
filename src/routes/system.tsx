import { useQuery } from '@tanstack/react-query';
import { systemStatusQuery } from '@/api/queries';

export function SystemPage() {
  const { data, error, isPending } = useQuery(systemStatusQuery);

  return (
    <section>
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
    </section>
  );
}
