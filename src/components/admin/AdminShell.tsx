"use client";

import { useState, useSyncExternalStore, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import ToastContainer from './ToastContainer';
import {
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
  MousePointerClick,
} from 'lucide-react';

interface AdminShellProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/team-portal/visual-editor', label: 'Visual Editor', icon: MousePointerClick },
  { href: '/team-portal/leads', label: 'Customer Leads', icon: Inbox },
  { href: '/team-portal/vehicles', label: 'Vehicles', icon: Car },
  { href: '/team-portal/pricing', label: 'Pricing', icon: IndianRupee },
  { href: '/team-portal/brochures', label: 'Brochures', icon: BookOpen },
  { href: '/team-portal/campaigns', label: 'Hero & Banners', icon: Megaphone },
  { href: '/team-portal/branches', label: 'Branches', icon: MapPin },
  { href: '/team-portal/socials', label: 'Social Links', icon: Share2 },
];

const THEME_KEY = 'nippon_admin_theme_v2';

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
    const saved = localStorage.getItem(THEME_KEY);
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
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [pendingNav, setPendingNav] = useState<{ href: string; fromPathname: string } | null>(null);

  const effectivePathname =
    pendingNav && pendingNav.fromPathname === pathname ? pendingNav.href : pathname;

  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, next);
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

  const renderNavItems = (groupPrefix: string, onNavigate?: () => void) => (
    <LayoutGroup id={groupPrefix}>
      <nav
        className="space-y-1.5"
        onMouseLeave={() => setHoveredHref(null)}
      >
        {NAV_ITEMS.map(({ icon: Icon, href, label }) => {
          const isActive =
            effectivePathname === href ||
            effectivePathname === href.replace('/team-portal', '/admin');
          const isHovered = hoveredHref === href && !isActive;

          return (
            <motion.div key={href} whileTap={{ scale: 0.98 }}>
              <Link
                href={href}
                prefetch={true}
                onMouseEnter={() => setHoveredHref(href)}
                onClick={() => {
                  if (effectivePathname !== href) {
                    setPendingNav({ href, fromPathname: pathname });
                  }
                  onNavigate?.();
                }}
                className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors duration-100 ${
                  isActive
                    ? 'font-semibold text-[var(--adm-nav-active-fg)]'
                    : 'font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
                }`}
              >
                {isHovered && (
                  <motion.div
                    layoutId={`${groupPrefix}-hover`}
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    style={{ backgroundColor: 'var(--adm-hover)' }}
                    transition={{ type: 'spring', stiffness: 650, damping: 42, mass: 0.3 }}
                  />
                )}

                {isActive && (
                  <motion.div
                    layoutId={`${groupPrefix}-active`}
                    className="absolute inset-0 rounded-xl pointer-events-none shadow-xs"
                    style={{ backgroundColor: 'var(--adm-nav-active-bg)' }}
                    transition={{ type: 'spring', stiffness: 750, damping: 46, mass: 0.3 }}
                  />
                )}

                <Icon
                  size={17}
                  strokeWidth={isActive ? 2.1 : 1.75}
                  className="relative z-10 shrink-0"
                />
                <span className="relative z-10 whitespace-nowrap">{label}</span>
              </Link>
            </motion.div>
          );
        })}
      </nav>
    </LayoutGroup>
  );

  return (
    <div
      data-admin-theme={theme}
      className="admin-shell-root min-h-dvh md:h-dvh flex flex-col md:flex-row font-sans transition-colors duration-200 md:overflow-hidden"
      style={{ backgroundColor: 'var(--adm-bg)', color: 'var(--adm-fg)' }}
    >
      {/* Mobile Compact Floating Top Bar */}
      <header className="md:hidden mx-3 mt-3 px-3.5 h-12 rounded-2xl adm-surface flex items-center justify-between shrink-0 z-30">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-1.5 rounded-xl text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] cursor-pointer"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="w-8 h-8 rounded-xl border border-[var(--adm-border)] bg-[var(--adm-surface-muted)] flex items-center justify-center text-[var(--adm-fg-muted)] cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} />}
        </button>
      </header>

      {/* Desktop Vertically-Centered Floating Sidebar */}
      <aside className="hidden md:flex flex-col justify-between w-56 shrink-0 m-4 mr-0 self-center h-[min(84dvh,820px)] max-h-[calc(100dvh-2rem)] rounded-2xl adm-surface p-3.5 overflow-y-auto scrollbar-none">
        <div className="pt-1">{renderNavItems('desktop-nav')}</div>

        <div className="pt-3 mt-4 border-t border-[var(--adm-border)] space-y-1 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] transition-colors"
          >
            <ExternalLink size={16} className="shrink-0" />
            <span>Live Site</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun size={16} className="text-amber-400 shrink-0" />
            ) : (
              <Moon size={16} className="shrink-0" />
            )}
            <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[var(--adm-fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut size={16} className="shrink-0" />
            <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Floating Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 md:hidden backdrop-blur-sm flex items-center p-3"
            style={{ backgroundColor: 'var(--adm-modal-backdrop)' }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: -260, opacity: 0.8 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -260, opacity: 0.8 }}
              transition={{ type: 'spring', stiffness: 460, damping: 38 }}
              className="w-60 max-w-[82vw] max-h-[90dvh] rounded-2xl adm-surface p-3 flex flex-col shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end pb-1.5">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]"
                  aria-label="Close menu"
                >
                  <X size={17} />
                </button>
              </div>

              {renderNavItems('mobile-nav', () => setMobileOpen(false))}

              <div className="pt-2 mt-2 border-t border-[var(--adm-border)] space-y-0.5">
                <Link
                  href="/"
                  target="_blank"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)]"
                >
                  <ExternalLink size={15} />
                  <span>Live Site</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-500 hover:bg-red-500/10"
                >
                  <LogOut size={15} />
                  <span>Sign out</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area Filling Remaining Space */}
      <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-5 lg:p-6">
        {children}
      </main>

      <ToastContainer theme={theme} />
    </div>
  );
}
