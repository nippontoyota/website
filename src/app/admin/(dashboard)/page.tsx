import Link from 'next/link';
import {
  Car,
  IndianRupee,
  BookOpen,
  Megaphone,
  MapPin,
  Inbox,
  ArrowRight,
  MessageSquare,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { getStoreData } from '@/lib/server/db';
import { AdminBadge, AdminPageHeader } from '@/components/admin/AdminUI';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const store = await getStoreData();

  const totalModels = store.vehicles.length;
  const availableModels = store.vehicles.filter((v) => v.status === 'AVAILABLE').length;
  const brochuresCount = store.vehicles.filter((v) => Boolean(v.brochureUrl)).length;
  const totalLeads = store.leads.length;
  const newLeads = store.leads.filter((l) => l.status === 'NEW').length;

  const recentLeads = store.leads.slice(0, 6);

  const STATS = [
    {
      label: 'New Leads',
      value: newLeads,
      sub: `${totalLeads} total`,
      href: '/team-portal/leads',
      icon: Inbox,
      pillClass: 'adm-badge-danger',
    },
    {
      label: 'Vehicles Live',
      value: availableModels,
      sub: `of ${totalModels} models`,
      href: '/team-portal/vehicles',
      icon: Car,
      pillClass: 'adm-badge-success',
    },
    {
      label: 'Brochures Ready',
      value: brochuresCount,
      sub: `of ${totalModels} linked`,
      href: '/team-portal/brochures',
      icon: BookOpen,
      pillClass: 'adm-badge-info',
    },
    {
      label: 'Branches',
      value: store.branches.length,
      sub: 'Across Kerala',
      href: '/team-portal/branches',
      icon: MapPin,
      pillClass: 'adm-badge-warning',
    },
  ];

  const QUICK_ACTIONS = [
    { title: 'Edit Vehicles & Photos', href: '/team-portal/vehicles', icon: Car },
    { title: 'Update Prices & Road Tax', href: '/team-portal/pricing', icon: IndianRupee },
    { title: 'Edit Hero Cards & Banner', href: '/team-portal/campaigns', icon: Megaphone },
    { title: 'Upload Model Brochures', href: '/team-portal/brochures', icon: BookOpen },
    { title: 'Manage Branches', href: '/team-portal/branches', icon: MapPin },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Overview"
        actions={
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] px-3 py-1.5 text-xs sm:text-sm font-medium text-[var(--adm-fg)] transition-colors"
          >
            <span>Open Website</span>
            <ExternalLink size={13} className="text-[var(--adm-fg-subtle)]" />
          </Link>
        }
      />

      {/* Compact Lively KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="adm-surface rounded-xl p-4 hover:border-[var(--adm-border-strong)] transition-all flex items-center justify-between gap-3 group"
            >
              <div>
                <div className="text-xs font-medium text-[var(--adm-fg-muted)]">
                  {stat.label}
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold tracking-tight text-[var(--adm-fg)]">
                    {stat.value}
                  </span>
                  <span className="text-xs text-[var(--adm-fg-subtle)]">{stat.sub}</span>
                </div>
              </div>
              <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${stat.pillClass}`}>
                <Icon size={17} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Split: Full-Width Recent Leads + Compact Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-9 adm-surface rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--adm-border)] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--adm-fg)]">
              Recent Leads
            </h2>
            <Link
              href="/team-portal/leads"
              className="text-xs font-medium text-[#eb0a1e] hover:underline inline-flex items-center gap-1"
            >
              <span>View all ({totalLeads})</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--adm-fg-subtle)]">
              No inquiries yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--adm-border)] text-xs font-medium text-[var(--adm-fg-subtle)] bg-[var(--adm-surface-muted)]">
                    <th className="py-2 px-4">Customer</th>
                    <th className="py-2 px-4">Model</th>
                    <th className="py-2 px-4">Type</th>
                    <th className="py-2 px-4">Status</th>
                    <th className="py-2 px-4 text-right">Reply</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-border)]">
                  {recentLeads.map((lead) => {
                    const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
                    const waUrl = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=${encodeURIComponent(
                      `Hello ${lead.name}, thank you for contacting Nippon Toyota regarding the ${lead.targetCar || 'Toyota lineup'}. How can we assist you today?`
                    )}`;

                    const statusTone =
                      lead.status === 'NEW'
                        ? 'danger'
                        : lead.status === 'CONTACTED' || lead.status === 'TEST_DRIVE_SCHEDULED'
                        ? 'warning'
                        : 'success';

                    return (
                      <tr key={lead.id} className="hover:bg-[var(--adm-hover)] transition-colors">
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-[var(--adm-fg)]">{lead.name}</div>
                          <div className="text-xs text-[var(--adm-fg-subtle)]">{lead.phone}</div>
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-[var(--adm-fg)]">
                            {lead.targetCar || 'General'}
                          </div>
                          {lead.location && lead.location !== '-' && (
                            <div className="text-xs text-[var(--adm-fg-subtle)]">{lead.location}</div>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-xs text-[var(--adm-fg-muted)] capitalize">
                          {lead.leadType.toLowerCase().replace('_', ' ')}
                        </td>
                        <td className="py-2.5 px-4">
                          <AdminBadge tone={statusTone}>
                            {lead.status === 'NEW'
                              ? 'New'
                              : lead.status === 'TEST_DRIVE_SCHEDULED'
                              ? 'Drive Set'
                              : lead.status.charAt(0) + lead.status.slice(1).toLowerCase()}
                          </AdminBadge>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium adm-badge-success border hover:opacity-90 transition-opacity"
                          >
                            <MessageSquare size={12} />
                            <span>WhatsApp</span>
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 adm-surface rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--adm-border)]">
            <h2 className="text-sm font-semibold text-[var(--adm-fg)]">Quick Actions</h2>
          </div>
          <div className="divide-y divide-[var(--adm-border)]">
            {QUICK_ACTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--adm-hover)] transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg adm-surface-muted flex items-center justify-center text-[var(--adm-fg-muted)] group-hover:text-[#eb0a1e] transition-colors shrink-0">
                    <Icon size={15} />
                  </div>
                  <span className="text-sm font-medium text-[var(--adm-fg)] flex-1 truncate">
                    {item.title}
                  </span>
                  <ChevronRight
                    size={15}
                    className="text-[var(--adm-fg-subtle)] group-hover:translate-x-0.5 transition-transform shrink-0"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
