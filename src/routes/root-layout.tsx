import { useQuery } from '@tanstack/react-query';
import { Link, Outlet } from '@tanstack/react-router';
import { useServerEvents } from '@/api/events';
import { useLogout } from '@/api/mutations';
import { authStatusQuery } from '@/api/queries';
import { ApiVersionBanner } from '@/components/api-version-banner';
import { AuthPage } from './auth-page';

const NAV = [
  { to: '/', label: 'Search' },
  { to: '/requests', label: 'Requests' },
  { to: '/activity', label: 'Activity' },
  { to: '/library', label: 'Library' },
  { to: '/settings', label: 'Settings' },
  { to: '/system', label: 'System' },
] as const;

export function RootLayout() {
  const auth = useQuery(authStatusQuery);
  const logout = useLogout();
  useServerEvents(auth.data?.authenticated === true);

  if (auth.isPending) return null;
  if (auth.error) {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-destructive">
        Cannot reach the fanfarr server: {auth.error.message}
      </main>
    );
  }
  if (auth.data.setup_required) return <AuthPage mode="setup" />;
  if (!auth.data.authenticated) return <AuthPage mode="login" />;

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <nav
        aria-label="Main"
        className="flex shrink-0 gap-1 overflow-x-auto border-b border-border p-3 md:w-52 md:flex-col md:border-r md:border-b-0"
      >
        <span className="mb-2 hidden px-3 text-lg font-semibold md:block">fanfarr</span>
        {NAV.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === '/' }}
            className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted data-[status=active]:bg-muted data-[status=active]:text-foreground"
          >
            {label}
          </Link>
        ))}
        {auth.data.username && (
          <button
            type="button"
            onClick={() => logout.mutate()}
            className="rounded-md px-3 py-2 text-left text-sm text-muted-foreground hover:bg-muted md:mt-auto"
          >
            Sign out {auth.data.username}
          </button>
        )}
      </nav>
      <main className="min-w-0 flex-1 p-6">
        <ApiVersionBanner />
        <Outlet />
      </main>
    </div>
  );
}
