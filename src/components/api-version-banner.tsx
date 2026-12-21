import { useQuery } from '@tanstack/react-query';
import { EXPECTED_API_VERSION } from '@/api/client';
import { systemStatusQuery } from '@/api/queries';

/** Warns when the backend speaks a different API version than this UI was built for (ADR 0009). */
export function ApiVersionBanner() {
  const { data } = useQuery(systemStatusQuery);
  if (!data || data.api_version === EXPECTED_API_VERSION) return null;

  return (
    <div
      role="alert"
      className="mb-4 rounded-md border border-warning bg-warning/15 px-4 py-3 text-sm text-warning-foreground"
    >
      This interface expects API {EXPECTED_API_VERSION} but the server provides {data.api_version}.
      Update the frontend and backend to matching releases.
    </div>
  );
}
