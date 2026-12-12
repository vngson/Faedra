'use client';

// NavLinks: dùng usePathname để highlight link hiện tại.
// Dynamic prefetch still runs proxy Auth/profile reads; load private routes on navigation.
// Active state dùng nền vàng nhạt để giữ điều hướng dễ nhận biết.
// Integrated navigation and controls share Faedra's workspace topbar.
// Labels lấy từ Paraglide messages.
// buildLocalizedHref keeps the locale prefix; Next Link applies the app basePath.
// URL khớp giữa SSR (paraglideMiddleware đọc URL) và client → không hydration mismatch.
import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Wallet, Receipt, Target, Tag, Repeat, Settings } from 'lucide-react';
import { WorkspaceTools } from '@faedra/navigation/tools';
import { cn } from '@/lib/utils';
import { buildLocalizedHref, getLocale } from '@/lib/i18n/locale-path';
import * as m from '@/paraglide/messages';
import { NavLinkIcon } from './nav-link-icon';
import { preventCurrentPageNavigation } from './navigation-click';

interface NavLink {
  href: string;
  label: () => string;
  icon: typeof LayoutDashboard;
  soon?: boolean;
}

const links: NavLink[] = [
  { href: '/dashboard', label: () => m.nav_overview(), icon: LayoutDashboard },
  { href: '/transactions', label: () => m.nav_transactions(), icon: Receipt },
  { href: '/accounts', label: () => m.nav_accounts(), icon: Wallet },
  { href: '/budgets', label: () => m.nav_budgets(), icon: Target },
];

export const secondaryLinks = [
  { href: '/categories', label: () => m.nav_categories(), icon: Tag },
  { href: '/recurring', label: () => m.nav_recurring(), icon: Repeat },
  { href: '/settings', label: () => m.nav_settings(), icon: Settings },
] as const;

export function NavLinks({ workspace = false }: { workspace?: boolean } = {}) {
  const pathname = usePathname();
  const navigationRef = useRef<HTMLElement>(null);
  const visibleLinks = workspace ? [...links, ...secondaryLinks] : links;
  useEffect(() => {
    if (workspace) navigationRef.current?.querySelector<HTMLAnchorElement>('a[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [pathname, workspace]);

  return (
    <nav
      ref={navigationRef}
      aria-label={workspace ? 'Điều hướng Perlora' : 'Main'}
      className={workspace ? 'faedra-context-links' : 'perlora-main-nav flex flex-nowrap items-center'}
    >
      {visibleLinks.map((link, index) => {
        const Icon = link.icon;
        const localizedHref = buildLocalizedHref(link.href, getLocale());
        const active = pathname === localizedHref || pathname?.startsWith(localizedHref + '/');
        const isSoon = 'soon' in link && link.soon;
        return (
          <Link
            prefetch={false}
            key={link.href}
            href={isSoon ? '#' : localizedHref}
            onClick={preventCurrentPageNavigation}
            aria-disabled={isSoon}
            aria-current={active ? 'page' : undefined}
            data-secondary={workspace && index === links.length ? 'true' : undefined}
            className={workspace ? cn(isSoon && 'pointer-events-none opacity-50') : cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 font-heading text-xs font-semibold transition-all active:shadow-none motion-safe:active:transition-none',
              active
                ? 'bg-secondary text-secondary-foreground shadow-brutal-sm'
                : 'bg-background text-foreground shadow-brutal-sm hover:bg-secondary/40',
              isSoon && 'pointer-events-none opacity-50',
            )}
          >
            <NavLinkIcon icon={Icon} className="size-4" />
            <span>{link.label()}</span>
            {isSoon ? (
              <span className="ml-0.5 text-[10px] opacity-70">
                {m.nav_soon_badge()}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function subscribe() { return () => {}; }

export function PerloraWorkspaceNavigation({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const navigationTarget = mounted ? document.getElementById('faedra-app-navigation') : null;
  const toolsTarget = mounted ? document.getElementById('faedra-app-tools') : null;
  return <>
    {navigationTarget && createPortal(<div className="faedra-context-navigation"><NavLinks workspace /></div>, navigationTarget)}
    {toolsTarget && createPortal(<WorkspaceTools>{children}</WorkspaceTools>, toolsTarget)}
  </>;
}
