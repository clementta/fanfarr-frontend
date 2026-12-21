import { Link, Outlet } from '@tanstack/react-router';
import { ApiVersionBanner } from '@/components/api-version-banner';

const NAV = [
  { to: '/', label: 'Search' },
  { to: '/requests', label: 'Requests' },
  { to: '/activity', label: 'Activity' },
  { to: '/library', label: 'Library' },
  { to: '/settings', label: 'Settings' },
  { to: '/system', label: 'System' },
] as const;

export function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <nav
        aria-label="Main"
        className="flex shrink-0 gap-1 border-b border-border p-3 md:w-52 md:flex-col md:border-r md:border-b-0"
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
      </nav>
      <main className="flex-1 p-6">
        <ApiVersionBanner />
        <Outlet />
      </main>
    </div>
  );
}
