"use client";

import { useState } from 'react';
import {
  Search,
  Download,
  MessageSquare,
  Phone,
  Trash2,
  Edit2,
} from 'lucide-react';
import { LeadRecord, LeadStatus } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminButton, AdminModal, AdminPageHeader } from './AdminUI';

interface LeadsManagerProps {
  initialLeads: LeadRecord[];
}

const STATUS_CONFIG: Record<LeadStatus, { label: string; tone: 'danger' | 'warning' | 'info' | 'success' | 'neutral' }> = {
  NEW: { label: 'New', tone: 'danger' },
  CONTACTED: { label: 'Contacted', tone: 'warning' },
  TEST_DRIVE_SCHEDULED: { label: 'Drive Set', tone: 'info' },
  BOOKED: { label: 'Booked', tone: 'success' },
  LOST: { label: 'Closed', tone: 'neutral' },
};

const LEAD_TYPES = [
  { key: 'ALL', label: 'All' },
  { key: 'TEST_DRIVE', label: 'Test Drive' },
  { key: 'EXCHANGE', label: 'Exchange' },
  { key: 'PRICE_LIST', label: 'Price Sheet' },
  { key: 'BROCHURE', label: 'Brochure' },
  { key: 'EXIT_OFFER', label: 'Offer' },
  { key: 'SERVICE', label: 'Service' },
];

export default function LeadsManager({ initialLeads }: LeadsManagerProps) {
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const [editingNotesLead, setEditingNotesLead] = useState<LeadRecord | null>(null);
  const [notesText, setNotesText] = useState('');

  const handleStatusChange = async (id: string, newStatus: LeadStatus) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));

    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update lead status');
      toast.success(`Updated to ${STATUS_CONFIG[newStatus].label}`);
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

  const handleDeleteLead = async (id: string, name: string) => {
    if (!window.confirm(`Delete lead for ${name}?`)) return;

    try {
      const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete lead');

      setLeads((prev) => prev.filter((l) => l.id !== id));
      toast.success(`Deleted ${name}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete lead');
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
  const inProgressCount = leads.filter((l) =>
    ['CONTACTED', 'TEST_DRIVE_SCHEDULED'].includes(l.status)
  ).length;
  const bookedCount = leads.filter((l) => l.status === 'BOOKED').length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Customer Leads (${totalCount})`}
        description="Track inquiries from test drives, trade-ins, price sheets, and brochures."
        actions={
          <AdminButton variant="secondary" onClick={handleExportCSV}>
            <Download size={15} />
            <span>Export CSV ({filteredLeads.length})</span>
          </AdminButton>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="adm-surface rounded-xl p-4">
          <span className="text-xs font-medium text-[var(--adm-fg-muted)] block mb-1">
            Total Leads
          </span>
          <span className="text-2xl font-semibold text-[var(--adm-fg)]">{totalCount}</span>
        </div>

        <div className="adm-surface rounded-xl p-4">
          <span className="text-xs font-medium text-[#eb0a1e] block mb-1">New</span>
          <span className="text-2xl font-semibold text-[#eb0a1e]">{newCount}</span>
        </div>

        <div className="adm-surface rounded-xl p-4">
          <span className="text-xs font-medium text-amber-600 block mb-1">In Follow-Up</span>
          <span className="text-2xl font-semibold text-amber-600">{inProgressCount}</span>
        </div>

        <div className="adm-surface rounded-xl p-4">
          <span className="text-xs font-medium text-emerald-600 block mb-1">Booked</span>
          <span className="text-2xl font-semibold text-emerald-600">{bookedCount}</span>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--adm-fg-subtle)]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer name, phone, car, or branch..."
            className="adm-input w-full pl-10 pr-4 py-2 text-sm"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="adm-input px-3.5 py-2 text-sm sm:w-44 cursor-pointer"
        >
          <option value="ALL">All statuses</option>
          <option value="NEW">New</option>
          <option value="CONTACTED">Contacted</option>
          <option value="TEST_DRIVE_SCHEDULED">Drive Set</option>
          <option value="BOOKED">Booked</option>
          <option value="LOST">Closed</option>
        </select>
      </div>

      {/* Inquiry Type Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {LEAD_TYPES.map((t) => {
          const isSelected = selectedType === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setSelectedType(t.key)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#eb0a1e] text-white border-[#eb0a1e]'
                  : 'bg-[var(--adm-surface)] text-[var(--adm-fg-muted)] border-[var(--adm-border)] hover:text-[var(--adm-fg)]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Leads Table */}
      <div className="adm-surface rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--adm-border)] text-xs font-medium text-[var(--adm-fg-subtle)] bg-[var(--adm-surface-muted)]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Model</th>
                <th className="py-3 px-4">Request</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {filteredLeads.map((lead) => {
                const statusInfo = STATUS_CONFIG[lead.status] || STATUS_CONFIG.NEW;
                const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
                const waUrl = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}?text=${encodeURIComponent(
                  `Hello ${lead.name}, thank you for contacting Nippon Toyota regarding the ${lead.targetCar || 'Toyota range'}. How can we assist you today?`
                )}`;

                return (
                  <tr key={lead.id} className="hover:bg-[var(--adm-hover)] transition-colors">
                    <td suppressHydrationWarning className="py-3.5 px-4 text-xs text-[var(--adm-fg-subtle)] whitespace-nowrap">
                      <div className="font-medium text-[var(--adm-fg-muted)]">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </div>
                      <div suppressHydrationWarning>
                        {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[var(--adm-fg)]">{lead.name}</div>
                      {lead.location && (
                        <div className="text-xs text-[var(--adm-fg-subtle)]">{lead.location}</div>
                      )}
                      {lead.notes && (
                        <div className="text-xs text-[var(--adm-fg-muted)] italic truncate max-w-xs mt-0.5">
                          &ldquo;{lead.notes}&rdquo;
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <a
                        href={`tel:${lead.phone}`}
                        className="text-sm text-[var(--adm-fg)] hover:text-[#eb0a1e] inline-flex items-center gap-1.5"
                      >
                        <Phone size={13} className="text-[var(--adm-fg-subtle)]" />
                        <span>{lead.phone}</span>
                      </a>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[var(--adm-fg)]">
                        {lead.targetCar || 'General Inquiry'}
                      </div>
                      {lead.currentCar && (
                        <div className="text-xs text-[var(--adm-fg-subtle)]">
                          Trade-in: {lead.currentCar}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[var(--adm-fg-muted)] capitalize whitespace-nowrap">
                      {lead.leadType.toLowerCase().replace('_', ' ')}
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium border outline-none cursor-pointer adm-badge-${statusInfo.tone === 'neutral' ? 'neutral' : statusInfo.tone}`}
                      >
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="TEST_DRIVE_SCHEDULED">Drive Set</option>
                        <option value="BOOKED">Booked</option>
                        <option value="LOST">Closed</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium adm-badge-success border hover:opacity-90 transition-opacity"
                          title="Open WhatsApp Chat"
                        >
                          <MessageSquare size={13} />
                          <span>WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingNotesLead(lead);
                            setNotesText(lead.notes || '');
                          }}
                          className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] cursor-pointer"
                          title="Edit notes"
                        >
                          <Edit2 size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead.id, lead.name)}
                          className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                          title="Delete lead"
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
          <div className="text-center py-12 px-4">
            <p className="text-sm text-[var(--adm-fg-muted)] mb-3">
              No leads match your filters.
            </p>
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
          title={`Notes for ${editingNotesLead.name}`}
          subtitle="Record test drive schedule, follow-up reminders, or trade-in notes."
          onClose={() => setEditingNotesLead(null)}
        >
          <div className="p-6 space-y-4">
            <textarea
              rows={4}
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="e.g. Requested doorstep test drive Saturday 11 AM in Kakkanad."
              className="adm-input w-full p-3 text-sm"
              autoFocus
            />

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <AdminButton variant="secondary" onClick={() => setEditingNotesLead(null)}>
                Cancel
              </AdminButton>
              <AdminButton onClick={handleSaveNotes}>Save Notes</AdminButton>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
