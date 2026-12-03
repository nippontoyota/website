"use client";

import { useState, useSyncExternalStore, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, LayoutGroup } from 'framer-motion';
import ToastContainer from './ToastContainer';
import {
  LayoutDashboard,
  Car,
  IndianRupee,
  BookOpen,
  Megaphone,
  MapPin,
  Inbox,
  Share2,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ExternalLink,
} from 'lucide-react';

interface AdminShellProps {
  children: React.ReactNode;
}

const NAV_GROUPS = [
  {
    label: 'Daily Operations',
    items: [
      { href: '/team-portal', label: 'Overview', icon: LayoutDashboard },
      { href: '/team-portal/leads', label: 'Customer Leads', icon: Inbox },
    ],
  },
  {
    label: 'Showroom & Pricing',
    items: [
      { href: '/team-portal/vehicles', label: 'Vehicles', icon: Car },
      { href: '/team-portal/pricing', label: 'Pricing & RTO', icon: IndianRupee },
      { href: '/team-portal/brochures', label: 'Brochures', icon: BookOpen },
    ],
  },
  {
    label: 'Website & Outlets',
    items: [
      { href: '/team-portal/campaigns', label: 'Hero & Banners', icon: Megaphone },
      { href: '/team-portal/branches', label: 'Branches', icon: MapPin },
      { href: '/team-portal/socials', label: 'Social Links', icon: Share2 },
    ],
  },
];

function subscribeTheme(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('nippon-theme-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('nippon-theme-change', callback);
  };
}

function getThemeSnapshot(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem('nippon_admin_theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getServerThemeSnapshot(): 'dark' | 'light' {
  return 'light';
}

export default function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [pendingNav, setPendingNav] = useState<{ href: string; fromPathname: string } | null>(null);

  const effectivePathname =
    pendingNav && pendingNav.fromPathname === pathname ? pendingNav.href : pathname;

  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem('nippon_admin_theme', next);
      window.dispatchEvent(new Event('nippon-theme-change'));
    } catch {
      // storage unavailable
    }
  }, [theme]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      router.push('/team-portal/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
      setLoggingOut(false);
    }
  };

  const renderNav = (groupPrefix: string, onNavigate?: () => void) => (
    <LayoutGroup id={groupPrefix}>
      <nav className="space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-[11px] font-medium text-[var(--adm-fg-subtle)]">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const { icon: Icon, href, label } = item;
                const isActive =
                  effectivePathname === href ||
                  effectivePathname === href.replace('/team-portal', '/admin');

                return (
                  <Link
                    key={href}
                    href={href}
                    prefetch={true}
                    onClick={() => {
                      if (effectivePathname !== href) {
                        setPendingNav({ href, fromPathname: pathname });
                      }
                      onNavigate?.();
                    }}
                    className={`relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-100 ${
                      isActive
                        ? 'font-semibold text-[var(--adm-nav-active-fg)]'
                        : 'font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)]'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId={`${groupPrefix}-active`}
                        className="absolute inset-0 rounded-lg pointer-events-none"
                        style={{ backgroundColor: 'var(--adm-nav-active-bg)' }}
                        transition={{ type: 'spring', stiffness: 750, damping: 46, mass: 0.3 }}
                      />
                    )}
                    <Icon
                      size={17}
                      strokeWidth={isActive ? 2 : 1.75}
                      className="relative z-10 shrink-0"
                    />
                    <span className="relative z-10">{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </LayoutGroup>
  );

  return (
    <div
      data-admin-theme={theme}
      className="admin-shell-root min-h-screen flex flex-col font-sans transition-colors duration-200"
      style={{ backgroundColor: 'var(--adm-bg)', color: 'var(--adm-fg)' }}
    >
      {/* Top Bar */}
      <header
        className="h-14 border-b sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between backdrop-blur-md transition-colors"
        style={{
          backgroundColor: 'var(--adm-surface)',
          borderColor: 'var(--adm-border)',
        }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-1.5 rounded-lg text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] cursor-pointer"
            aria-label="Toggle Navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link href="/team-portal" className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#eb0a1e]" />
            <span className="text-sm font-semibold tracking-tight text-[var(--adm-fg)]">
              Nippon Toyota
            </span>
            <span className="hidden sm:inline text-xs text-[var(--adm-fg-subtle)] font-normal">
              Team Portal
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] text-xs font-medium text-[var(--adm-fg)] transition-colors"
          >
            <span>View Website</span>
            <ExternalLink size={13} className="text-[var(--adm-fg-subtle)]" />
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-lg border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] flex items-center justify-center text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] transition-colors cursor-pointer"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 text-xs font-medium text-[var(--adm-fg-muted)] transition-colors cursor-pointer"
            title="Sign out"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className="w-60 border-r hidden md:flex flex-col shrink-0 p-4 overflow-y-auto"
          style={{
            backgroundColor: 'var(--adm-surface)',
            borderColor: 'var(--adm-border)',
          }}
        >
          {renderNav('desktop-nav')}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden backdrop-blur-sm flex"
            style={{ backgroundColor: 'var(--adm-modal-backdrop)' }}
          >
            <div
              className="w-72 max-w-[85vw] border-r p-5 flex flex-col justify-between h-full overflow-y-auto"
              style={{
                backgroundColor: 'var(--adm-surface)',
                borderColor: 'var(--adm-border)',
              }}
            >
              <div>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--adm-border)]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#eb0a1e]" />
                    <span className="text-sm font-semibold text-[var(--adm-fg)]">
                      Nippon Toyota
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-1.5 rounded-lg text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]"
                  >
                    <X size={18} />
                  </button>
                </div>

                {renderNav('mobile-nav', () => setMobileOpen(false))}
              </div>

              <div className="pt-4 border-t border-[var(--adm-border)] space-y-2">
                <Link
                  href="/"
                  target="_blank"
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2 px-3 rounded-lg border border-[var(--adm-border-strong)] text-xs font-medium text-[var(--adm-fg)] flex items-center justify-center gap-2 hover:bg-[var(--adm-hover)]"
                >
                  <span>View Live Website</span>
                  <ExternalLink size={14} />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2 px-3 rounded-lg border border-red-500/25 text-red-500 text-xs font-medium flex items-center justify-center gap-2 hover:bg-red-500/10"
                >
                  <LogOut size={14} />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
            <div className="flex-1" onClick={() => setMobileOpen(false)} />
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full">
          {children}
        </main>
      </div>

      <ToastContainer theme={theme} />
    </div>
  );
}
