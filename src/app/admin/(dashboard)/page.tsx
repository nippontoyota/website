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
      sub: `${totalLeads} total inquiries`,
      href: '/team-portal/leads',
      icon: Inbox,
      highlight: newLeads > 0,
    },
    {
      label: 'Vehicles Live',
      value: availableModels,
      sub: `${totalModels} models in catalog`,
      href: '/team-portal/vehicles',
      icon: Car,
    },
    {
      label: 'PDF Brochures',
      value: `${brochuresCount}/${totalModels}`,
      sub: 'Models with PDF linked',
      href: '/team-portal/brochures',
      icon: BookOpen,
    },
    {
      label: 'Kerala Branches',
      value: store.branches.length,
      sub: 'Showrooms & 3S centers',
      href: '/team-portal/branches',
      icon: MapPin,
    },
  ];

  const QUICK_ACTIONS = [
    {
      title: 'Update Vehicle Models',
      desc: 'Change showroom car images, trims, and availability',
      href: '/team-portal/vehicles',
      icon: Car,
    },
    {
      title: 'Edit Prices & Road Tax',
      desc: 'Adjust ex-showroom prices and Kerala MVD slabs',
      href: '/team-portal/pricing',
      icon: IndianRupee,
    },
    {
      title: 'Edit Homepage Hero & Banner',
      desc: 'Update the 4 homepage quick-action cards and top notice',
      href: '/team-portal/campaigns',
      icon: Megaphone,
    },
    {
      title: 'Upload Model Brochures',
      desc: 'Attach or swap official PDF specification sheets',
      href: '/team-portal/brochures',
      icon: BookOpen,
    },
    {
      title: 'Manage Branch Contacts',
      desc: 'Edit dealership phone numbers, WhatsApp, and timings',
      href: '/team-portal/branches',
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Overview"
        description="Quick summary of incoming leads and shortcuts to update your live website."
        actions={
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] px-3.5 py-2 text-sm font-medium text-[var(--adm-fg)] transition-colors"
          >
            <span>Open Website</span>
            <ExternalLink size={14} className="text-[var(--adm-fg-subtle)]" />
          </Link>
        }
      />

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="adm-surface rounded-xl p-4 sm:p-5 hover:border-[var(--adm-border-strong)] transition-colors block"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[var(--adm-fg-muted)]">
                  {stat.label}
                </span>
                <Icon
                  size={16}
                  className={stat.highlight ? 'text-[#eb0a1e]' : 'text-[var(--adm-fg-subtle)]'}
                />
              </div>
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--adm-fg)]">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-[var(--adm-fg-subtle)]">{stat.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Main Split: Recent Leads + Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Leads */}
        <div className="lg:col-span-8 adm-surface rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--adm-border)] flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--adm-fg)]">
                Recent Customer Leads
              </h2>
              <p className="text-xs text-[var(--adm-fg-subtle)]">
                Latest test drive, pricing, and exchange inquiries
              </p>
            </div>
            <Link
              href="/team-portal/leads"
              className="text-xs font-medium text-[#eb0a1e] hover:underline inline-flex items-center gap-1"
            >
              <span>View all ({totalLeads})</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--adm-fg-subtle)]">
              No inquiries received yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--adm-border)] text-xs font-medium text-[var(--adm-fg-subtle)] bg-[var(--adm-surface-muted)]">
                    <th className="py-2.5 px-4">Customer</th>
                    <th className="py-2.5 px-4">Model</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Follow up</th>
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
                        <td className="py-3 px-4">
                          <div className="font-medium text-[var(--adm-fg)]">{lead.name}</div>
                          <div className="text-xs text-[var(--adm-fg-subtle)]">{lead.phone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[var(--adm-fg)]">
                            {lead.targetCar || 'General Inquiry'}
                          </div>
                          {lead.location && (
                            <div className="text-xs text-[var(--adm-fg-subtle)]">
                              {lead.location}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--adm-fg-muted)] capitalize">
                          {lead.leadType.toLowerCase().replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4">
                          <AdminBadge tone={statusTone}>
                            {lead.status === 'NEW'
                              ? 'New'
                              : lead.status === 'TEST_DRIVE_SCHEDULED'
                              ? 'Drive Set'
                              : lead.status.charAt(0) + lead.status.slice(1).toLowerCase()}
                          </AdminBadge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium adm-badge-success border hover:opacity-90 transition-opacity"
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

        {/* Quick Shortcuts */}
        <div className="lg:col-span-4 adm-surface rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--adm-border)]">
            <h2 className="text-base font-semibold text-[var(--adm-fg)]">
              Common Tasks
            </h2>
            <p className="text-xs text-[var(--adm-fg-subtle)]">
              Jump directly to what you want to update
            </p>
          </div>
          <div className="divide-y divide-[var(--adm-border)]">
            {QUICK_ACTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-[var(--adm-hover)] transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg adm-surface-muted flex items-center justify-center text-[var(--adm-fg-muted)] group-hover:text-[#eb0a1e] transition-colors shrink-0">
                    <Icon size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[var(--adm-fg)]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--adm-fg-subtle)] truncate">
                      {item.desc}
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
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
