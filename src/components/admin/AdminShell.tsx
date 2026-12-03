"use client";

import { useState, useSyncExternalStore, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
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
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface AdminShellProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/team-portal', label: 'Overview', icon: LayoutDashboard, group: 0 },
  { href: '/team-portal/leads', label: 'Customer Leads', icon: Inbox, group: 0 },
  { href: '/team-portal/vehicles', label: 'Vehicles', icon: Car, group: 1 },
  { href: '/team-portal/pricing', label: 'Pricing & RTO', icon: IndianRupee, group: 1 },
  { href: '/team-portal/brochures', label: 'Brochures', icon: BookOpen, group: 1 },
  { href: '/team-portal/campaigns', label: 'Hero & Banners', icon: Megaphone, group: 2 },
  { href: '/team-portal/branches', label: 'Branches', icon: MapPin, group: 2 },
  { href: '/team-portal/socials', label: 'Social Links', icon: Share2, group: 2 },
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
  const [collapsed, setCollapsed] = useState(false);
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

  const renderNavItems = (groupPrefix: string, isCompact: boolean, onNavigate?: () => void) => (
    <LayoutGroup id={groupPrefix}>
      <nav
        className="space-y-0.5 flex-1 overflow-y-auto scrollbar-none py-1"
        onMouseLeave={() => setHoveredHref(null)}
      >
        {NAV_ITEMS.map((item, idx) => {
          const { icon: Icon, href, label, group } = item;
          const prevGroup = idx > 0 ? NAV_ITEMS[idx - 1].group : group;
          const needsDivider = idx > 0 && group !== prevGroup;
          const isActive =
            effectivePathname === href ||
            effectivePathname === href.replace('/team-portal', '/admin');
          const isHovered = hoveredHref === href && !isActive;

          return (
            <div
              key={href}
              className={
                needsDivider
                  ? 'pt-2.5 mt-2.5 border-t border-[var(--adm-border)]'
                  : ''
              }
            >
              <motion.div whileTap={{ scale: 0.98 }}>
                <Link
                  href={href}
                  prefetch={true}
                  title={isCompact ? label : undefined}
                  onMouseEnter={() => setHoveredHref(href)}
                  onClick={() => {
                    if (effectivePathname !== href) {
                      setPendingNav({ href, fromPathname: pathname });
                    }
                    onNavigate?.();
                  }}
                  className={`relative flex items-center ${
                    isCompact ? 'justify-center px-2' : 'gap-3 px-3'
                  } py-2.5 rounded-xl text-[13px] transition-colors duration-100 ${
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
                      className="absolute inset-0 rounded-xl pointer-events-none border border-[#eb0a1e]/15"
                      style={{ backgroundColor: 'var(--adm-nav-active-bg)' }}
                      transition={{ type: 'spring', stiffness: 750, damping: 46, mass: 0.3 }}
                    />
                  )}

                  <Icon
                    size={17}
                    strokeWidth={isActive ? 2.1 : 1.75}
                    className="relative z-10 shrink-0"
                  />

                  <AnimatePresence initial={false}>
                    {!isCompact && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.14 }}
                        className="relative z-10 whitespace-nowrap overflow-hidden"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </motion.div>
            </div>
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
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-xl text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] cursor-pointer"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
          <Link href="/team-portal" className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#eb0a1e]" />
            <span className="text-sm font-semibold tracking-tight text-[var(--adm-fg)]">
              Nippon Toyota
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="w-8 h-8 rounded-xl border border-[var(--adm-border)] bg-[var(--adm-surface-muted)] flex items-center justify-center text-[var(--adm-fg-muted)] cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} />}
        </button>
      </header>

      {/* Desktop Floating Rounded Sidebar (Matches Wireframe) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 232 }}
        transition={{ type: 'spring', stiffness: 460, damping: 38 }}
        className="hidden md:flex flex-col shrink-0 m-3 mr-0 rounded-2xl adm-surface p-3 overflow-hidden"
      >
        {/* Brand Header */}
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center' : 'justify-between px-1.5'
          } pb-3 mb-2 border-b border-[var(--adm-border)] shrink-0`}
        >
          {!collapsed && (
            <Link href="/team-portal" className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#eb0a1e] shrink-0" />
              <span className="text-sm font-semibold tracking-tight text-[var(--adm-fg)] truncate">
                Nippon Toyota
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] transition-colors cursor-pointer shrink-0"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        {/* Navigation Links */}
        {renderNavItems('desktop-nav', collapsed)}

        {/* Bottom Utilities inside Floating Sidebar */}
        <div className="pt-2.5 mt-2 border-t border-[var(--adm-border)] space-y-1 shrink-0">
          <Link
            href="/"
            target="_blank"
            title={collapsed ? 'Open Live Website' : undefined}
            className={`flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] transition-colors`}
          >
            <ExternalLink size={15} className="shrink-0" />
            {!collapsed && <span>Live Site</span>}
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            title={collapsed ? `Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode` : undefined}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-medium text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] transition-colors cursor-pointer`}
          >
            {theme === 'dark' ? (
              <Sun size={15} className="text-amber-400 shrink-0" />
            ) : (
              <Moon size={15} className="shrink-0" />
            )}
            {!collapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title={collapsed ? 'Sign out' : undefined}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-medium text-[var(--adm-fg-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer`}
          >
            <LogOut size={15} className="shrink-0" />
            {!collapsed && <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Floating Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 md:hidden backdrop-blur-sm flex p-3"
            style={{ backgroundColor: 'var(--adm-modal-backdrop)' }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: -280, opacity: 0.8 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0.8 }}
              transition={{ type: 'spring', stiffness: 460, damping: 38 }}
              className="w-64 max-w-[82vw] rounded-2xl adm-surface p-3.5 flex flex-col justify-between h-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-[var(--adm-border)]">
                <div className="flex items-center gap-2 px-1">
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
                  <X size={17} />
                </button>
              </div>

              {renderNavItems('mobile-nav', false, () => setMobileOpen(false))}

              <div className="pt-2.5 mt-2 border-t border-[var(--adm-border)] space-y-1">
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
