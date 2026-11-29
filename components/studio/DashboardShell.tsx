import Link from 'next/link';
import {
  BarChart3,
  CreditCard,
  FolderKanban,
  Globe,
  Layers,
  LayoutDashboard,
  Palette,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

interface DashboardShellProps {
  locale: Locale;
  dict: Dictionary;
  activeNav:
    | 'overview'
    | 'profile'
    | 'collections'
    | 'drops'
    | 'analytics'
    | 'domains'
    | 'billing'
    | 'referrals'
    | 'settings'
    | 'admin';
  dbConfigured: boolean;
  userEmail?: string | null;
  userRole?: string | null;
  children: React.ReactNode;
}

export function DashboardShell({
  locale,
  dict,
  activeNav,
  dbConfigured,
  userEmail,
  userRole,
  children,
}: DashboardShellProps) {
  const navItems: Array<{
    key: DashboardShellProps['activeNav'];
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'overview', href: `/${locale}/dashboard`, label: dict.studio.navOverview, icon: LayoutDashboard },
    { key: 'profile', href: `/${locale}/dashboard/profile`, label: dict.studio.navProfile, icon: Palette },
    { key: 'collections', href: `/${locale}/dashboard/collections`, label: dict.studio.navCollections, icon: FolderKanban },
    { key: 'drops', href: `/${locale}/dashboard/drops`, label: dict.studio.navDrops, icon: Layers },
    { key: 'analytics', href: `/${locale}/dashboard/analytics`, label: dict.studio.navAnalytics, icon: BarChart3 },
    { key: 'domains', href: `/${locale}/dashboard/domains`, label: dict.studio.navDomains, icon: Globe },
    { key: 'billing', href: `/${locale}/dashboard/billing`, label: dict.studio.navBilling, icon: CreditCard },
    { key: 'referrals', href: `/${locale}/dashboard/referrals`, label: dict.studio.navReferrals, icon: Users },
    { key: 'settings', href: `/${locale}/dashboard/settings`, label: dict.studio.navSettings, icon: Settings },
  ];

  if (userRole === 'ADMIN' || userRole === 'MODERATOR') {
    navItems.push({
      key: 'admin',
      href: `/${locale}/admin`,
      label: dict.studio.navAdmin,
      icon: Shield,
    });
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-64 shrink-0 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1">
          <p className="px-3 py-2 text-xs font-semibold text-slate-500 dark:text-zinc-400">
            {dict.studio.sidebarTitle}
          </p>
          <nav aria-label="Dashboard sidebar" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.key === activeNav;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 mt-3 border-t border-slate-200 dark:border-zinc-800 px-3 pb-1 text-xs space-y-1">
            <p className="font-medium text-slate-700 dark:text-zinc-300 truncate">
              {userEmail || (locale === 'ar' ? 'جلسة مسودة محلية' : 'Local Draft Session')}
            </p>
            <p className="text-slate-500 dark:text-zinc-400">
              {dbConfigured ? 'PostgreSQL: Configured' : 'PostgreSQL: Setup Required'}
            </p>
          </div>
        </aside>

        <main className="flex-1 min-w-0 w-full space-y-6">
          {!dbConfigured && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-semibold">{dict.studio.dbNoticeTitle}</p>
              <p className="opacity-90">{dict.studio.dbNoticeBody}</p>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
