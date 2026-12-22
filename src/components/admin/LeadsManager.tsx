"use client";

import { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Download,
  MessageSquare,
  Phone,
  Trash2,
  Edit2,
  BellRing,
  CarFront,
  BookOpenCheck,
  MapPinned,
} from 'lucide-react';
import { LeadRecord, LeadStatus } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import {
  AdminButton,
  AdminConfirmModal,
  AdminModal,
  AdminPageHeader,
  AdminSelect,
  type AdminSelectOption,
} from './AdminUI';

interface SummaryStats {
  availableModels: number;
  totalModels: number;
  brochuresCount: number;
  branchesCount: number;
}

interface LeadsManagerProps {
  initialLeads: LeadRecord[];
  summaryStats?: SummaryStats;
}

const LEAD_STATUS_OPTIONS: AdminSelectOption[] = [
  { value: 'NEW', label: 'New', dotColor: '#eb0a1e', tone: 'danger' },
  { value: 'CONTACTED', label: 'Contacted', dotColor: '#d97706', tone: 'warning' },
  { value: 'TEST_DRIVE_SCHEDULED', label: 'Drive Set', dotColor: '#0284c7', tone: 'info' },
  { value: 'BOOKED', label: 'Booked', dotColor: '#059669', tone: 'success' },
  { value: 'LOST', label: 'Closed', dotColor: '#64748b', tone: 'neutral' },
];

const STATUS_FILTER_OPTIONS: AdminSelectOption[] = [
  { value: 'ALL', label: 'All statuses' },
  ...LEAD_STATUS_OPTIONS,
];

const LEAD_TYPES = [
  { key: 'ALL', label: 'All' },
  { key: 'TEST_DRIVE', label: 'Test Drive' },
  { key: 'EXCHANGE', label: 'Exchange' },
  { key: 'PRICE_LIST', label: 'Price Sheet' },
  { key: 'EMI_CHECK', label: 'EMI Check' },
  { key: 'BROCHURE', label: 'Brochure' },
  { key: 'SALES', label: 'Sales' },
  { key: 'EXIT_OFFER', label: 'Offer' },
  { key: 'SERVICE', label: 'Service' },
];

const LEAD_TYPE_LABELS: Record<string, string> = {
  SALES: 'Sales',
  TEST_DRIVE: 'Test Drive',
  EXCHANGE: 'Exchange',
  PRICE_LIST: 'Price Sheet',
  EMI_CHECK: 'EMI Check',
  BROCHURE: 'Brochure',
  EXIT_OFFER: 'Offer',
  SERVICE: 'Service',
};

const cleanDisplayNote = (note?: string) => {
  if (!note) return null;
  const trimmed = note.trim();
  if (!trimmed || /^Submitted via website form\./i.test(trimmed)) return null;
  return trimmed;
};

export default function LeadsManager({ initialLeads, summaryStats }: LeadsManagerProps) {
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const [editingNotesLead, setEditingNotesLead] = useState<LeadRecord | null>(null);
  const [notesText, setNotesText] = useState('');
  const [deletingLead, setDeletingLead] = useState<LeadRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleStatusChange = async (id: string, newStatus: LeadStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));

    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update lead status');
      const opt = LEAD_STATUS_OPTIONS.find((o) => o.value === newStatus);
      toast.success(`Updated to ${opt?.label || newStatus}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  const handleSaveNotes = async () => {
    if (!editingNotesLead) return;

    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingNotesLead.id, notes: notesText }),
      });
      if (!res.ok) throw new Error('Failed to save notes');

      setLeads((prev) =>
        prev.map((l) => (l.id === editingNotesLead.id ? { ...l, notes: notesText } : l))
      );
      setEditingNotesLead(null);
      toast.success('Notes saved');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save notes');
    }
  };

  const confirmDeleteLead = async () => {
    if (!deletingLead) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(deletingLead.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete lead');

      setLeads((prev) => prev.filter((l) => l.id !== deletingLead.id));
      toast.success(`Deleted ${deletingLead.name}`);
      setDeletingLead(null);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete lead');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Lead ID',
      'Date',
      'Time',
      'Customer Name',
      'Phone Number',
      'Inquiry Type',
      'Target Car',
      'Trade-in Car',
      'Dealership Location',
      'Status',
      'Notes',
    ];

    const rows = filteredLeads.map((l) => [
      `"${l.id}"`,
      `"${new Date(l.createdAt).toLocaleDateString()}"`,
      `"${new Date(l.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}"`,
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.phone}"`,
      `"${l.leadType}"`,
      `"${(l.targetCar || 'Not Specified').replace(/"/g, '""')}"`,
      `"${(l.currentCar || '-').replace(/"/g, '""')}"`,
      `"${(l.location || '-').replace(/"/g, '""')}"`,
      `"${l.status}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `nippon-toyota-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredLeads.length} leads`);
  };

  const filteredLeads = leads.filter((l) => {
    const matchesSearch =
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (l.targetCar && l.targetCar.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (l.location && l.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (l.notes && l.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = selectedType === 'ALL' || l.leadType === selectedType;
    const matchesStatus = selectedStatus === 'ALL' || l.status === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const totalCount = leads.length;
  const newCount = leads.filter((l) => l.status === 'NEW').length;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Customer Leads"
        actions={
          <AdminButton variant="secondary" onClick={handleExportCSV}>
            <Download size={14} />
            <span>Export CSV</span>
          </AdminButton>
        }
      />

      {/* Portal KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'NEW' ? 'ALL' : 'NEW')}
          className={`adm-surface rounded-2xl px-4 py-3.5 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
            selectedStatus === 'NEW'
              ? 'border-[var(--adm-fg)] ring-1 ring-[var(--adm-fg)]/15'
              : 'hover:border-[var(--adm-border-strong)]'
          }`}
        >
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--adm-fg-muted)]">New Leads</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-[var(--adm-fg)] tabular-nums">
                {newCount}
              </span>
              <span className="text-xs text-[var(--adm-fg-subtle)]">{totalCount} total</span>
            </div>
          </div>
          <BellRing size={22} strokeWidth={1.85} className="text-[#eb0a1e] shrink-0" />
        </button>

        {summaryStats && (
          <>
            <Link
              href="/team-portal/vehicles"
              className="adm-surface rounded-2xl px-4 py-3.5 hover:border-[var(--adm-border-strong)] transition-all flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-[var(--adm-fg-muted)]">Vehicles Live</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight text-[var(--adm-fg)] tabular-nums">
                    {summaryStats.availableModels}
                  </span>
                  <span className="text-xs text-[var(--adm-fg-subtle)]">
                    of {summaryStats.totalModels} models
                  </span>
                </div>
              </div>
              <CarFront size={22} strokeWidth={1.85} className="text-emerald-600 shrink-0" />
            </Link>

            <Link
              href="/team-portal/brochures"
              className="adm-surface rounded-2xl px-4 py-3.5 hover:border-[var(--adm-border-strong)] transition-all flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-[var(--adm-fg-muted)]">
                  Brochures Ready
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight text-[var(--adm-fg)] tabular-nums">
                    {summaryStats.brochuresCount}
                  </span>
                  <span className="text-xs text-[var(--adm-fg-subtle)]">
                    of {summaryStats.totalModels} linked
                  </span>
                </div>
              </div>
              <BookOpenCheck size={22} strokeWidth={1.85} className="text-sky-600 shrink-0" />
            </Link>

            <Link
              href="/team-portal/branches"
              className="adm-surface rounded-2xl px-4 py-3.5 hover:border-[var(--adm-border-strong)] transition-all flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-[var(--adm-fg-muted)]">Branches</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight text-[var(--adm-fg)] tabular-nums">
                    {summaryStats.branchesCount}
                  </span>
                  <span className="text-xs text-[var(--adm-fg-subtle)]">Across Kerala</span>
                </div>
              </div>
              <MapPinned size={22} strokeWidth={1.85} className="text-amber-600 shrink-0" />
            </Link>
          </>
        )}
      </div>

      {/* Unified Full-Width Filter Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--adm-fg-subtle)]"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, phone, car..."
              className="adm-input w-full pl-9 pr-3 py-1.5 text-sm"
            />
          </div>

          <AdminSelect
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={STATUS_FILTER_OPTIONS}
            className="sm:w-40 py-1.5"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LEAD_TYPES.map((t) => {
            const isSelected = selectedType === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setSelectedType(t.key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--adm-fg)] text-[var(--adm-surface)] border-transparent shadow-xs'
                    : 'bg-[var(--adm-surface)] text-[var(--adm-fg-muted)] border-[var(--adm-border)] hover:text-[var(--adm-fg)] hover:border-[var(--adm-border-strong)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width Leads Table */}
      <div className="adm-surface rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-center text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--adm-border-strong)] text-xs font-bold text-[var(--adm-fg)] bg-[var(--adm-surface-muted)]">
                <th className="py-3 px-3 text-center w-16 whitespace-nowrap">Sl. No.</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Date</th>
                <th className="py-3 px-3.5 text-center">Customer</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Phone</th>
                <th className="py-3 px-3.5 text-center">Model</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Type</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Status</th>
                <th className="py-3 px-3.5 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {filteredLeads.map((lead, index) => {
                const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
                const hasValidPhone = cleanPhone.length >= 6;
                const waUrl = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=${encodeURIComponent(
                  `Hello ${lead.name}, thank you for contacting Nippon Toyota regarding the ${lead.targetCar || 'Toyota range'}. How can we assist you today?`
                )}`;
                const note = cleanDisplayNote(lead.notes);

                return (
                  <tr key={lead.id} className="hover:bg-[var(--adm-hover)] transition-colors">
                    <td className="py-3 px-3 text-center font-bold text-xs text-[var(--adm-fg)] tabular-nums whitespace-nowrap align-middle">
                      {index + 1}
                    </td>

                    <td suppressHydrationWarning className="py-3 px-3.5 text-center whitespace-nowrap align-middle">
                      <div className="text-xs font-semibold text-[var(--adm-fg)]">
                        {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                      <div suppressHydrationWarning className="text-[11px] text-[var(--adm-fg-muted)] mt-0.5">
                        {new Date(lead.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>

                    <td className="py-3 px-3.5 text-center align-middle">
                      <div className="font-semibold text-[var(--adm-fg)]">{lead.name}</div>
                      {lead.location && lead.location !== '-' && (
                        <div className="text-xs text-[var(--adm-fg-muted)] mt-0.5">{lead.location}</div>
                      )}
                      {note && (
                        <div
                          title={note}
                          className="text-xs text-[var(--adm-fg-subtle)] truncate max-w-[220px] mx-auto mt-0.5"
                        >
                          {note}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3.5 text-center whitespace-nowrap align-middle">
                      {hasValidPhone ? (
                        <a
                          href={`tel:${lead.phone}`}
                          className="text-sm font-medium text-[var(--adm-fg)] hover:text-[#e30a1e] inline-flex items-center justify-center gap-1.5 tabular-nums transition-colors"
                        >
                          <Phone size={12} className="text-[var(--adm-fg-muted)]" />
                          <span>{lead.phone}</span>
                        </a>
                      ) : (
                        <span className="text-xs font-medium text-[var(--adm-fg-muted)]">
                          {lead.phone}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3.5 text-center align-middle">
                      <div className="font-semibold text-[var(--adm-fg)]">
                        {lead.targetCar || 'General'}
                      </div>
                      {lead.currentCar && lead.currentCar !== '-' && (
                        <div className="text-xs text-[var(--adm-fg-muted)] mt-0.5">
                          Trade-in: {lead.currentCar}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3.5 text-center text-xs font-semibold text-[var(--adm-fg)] whitespace-nowrap align-middle">
                      {LEAD_TYPE_LABELS[lead.leadType] || lead.leadType.toLowerCase().replace(/_/g, ' ')}
                    </td>

                    <td className="py-3 px-3.5 text-center align-middle">
                      <div className="inline-flex justify-center">
                        <AdminSelect
                          variant="pill"
                          value={lead.status}
                          onChange={(val) => handleStatusChange(lead.id, val as LeadStatus)}
                          options={LEAD_STATUS_OPTIONS}
                        />
                      </div>
                    </td>

                    <td className="py-3 px-3.5 text-center whitespace-nowrap align-middle">
                      <div className="inline-flex items-center justify-center gap-1">
                        {hasValidPhone && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium adm-badge-success border hover:opacity-90 transition-opacity"
                            title="Open WhatsApp"
                          >
                            <MessageSquare size={12} />
                            <span>WhatsApp</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setEditingNotesLead(lead);
                            setNotesText(lead.notes || '');
                          }}
                          className="p-1.5 rounded-lg text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] cursor-pointer"
                          title="Edit notes"
                        >
                          <Edit2 size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingLead(lead)}
                          className="p-1.5 rounded-lg text-[var(--adm-fg-muted)] hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredLeads.length === 0 && (
          <div className="text-center py-10 px-4">
            <p className="text-sm text-[var(--adm-fg-muted)] mb-2.5">No matching leads.</p>
            <AdminButton
              variant="secondary"
              onClick={() => {
                setSearchTerm('');
                setSelectedType('ALL');
                setSelectedStatus('ALL');
              }}
            >
              Reset filters
            </AdminButton>
          </div>
        )}
      </div>

      {editingNotesLead && (
        <AdminModal
          title={`Notes · ${editingNotesLead.name}`}
          onClose={() => setEditingNotesLead(null)}
        >
          <div className="p-5 space-y-4">
            <textarea
              rows={4}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Add follow-up or test drive notes..."
              className="adm-input w-full p-3 text-sm"
              autoFocus
            />

            <div className="flex items-center justify-end gap-2">
              <AdminButton variant="secondary" onClick={() => setEditingNotesLead(null)}>
                Cancel
              </AdminButton>
              <AdminButton variant="success" onClick={handleSaveNotes}>
                Save
              </AdminButton>
            </div>
          </div>
        </AdminModal>
      )}

      <AdminConfirmModal
        open={Boolean(deletingLead)}
        title={`Delete ${deletingLead?.name || 'lead'}?`}
        message="This removes the lead from Customer Leads."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDeleteLead}
        onCancel={() => setDeletingLead(null)}
      />
    </div>
  );
}
