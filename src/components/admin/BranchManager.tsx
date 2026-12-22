"use client";

import { useState } from 'react';
import {
  MapPin,
  Phone,
  MessageSquare,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Search,
} from 'lucide-react';
import { BranchLocation } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminBadge, AdminButton, AdminConfirmModal, AdminModal, AdminPageHeader, AdminSelect } from './AdminUI';

interface BranchManagerProps {
  initialBranches: BranchLocation[];
}

const CITIES = ['All', 'Kochi', 'Trivandrum', 'Thrissur', 'Kozhikode', 'Kottayam', 'Kollam'];

export default function BranchManager({ initialBranches }: BranchManagerProps) {
  const [branches, setBranches] = useState<BranchLocation[]>(initialBranches);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchLocation | null>(null);

  const [name, setName] = useState('');
  const [type, setType] = useState<'3S_FACILITY' | 'SHOWROOM' | 'SERVICE'>('3S_FACILITY');
  const [city, setCity] = useState('Kochi');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [timing, setTiming] = useState('Mon–Sat: 9:00 AM – 7:00 PM | Sun: 10:00 AM – 5:00 PM');
  const [mapUrl, setMapUrl] = useState('');
  const [isMainBranch, setIsMainBranch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingBranch, setDeletingBranch] = useState<BranchLocation | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openAddModal = () => {
    setEditingBranch(null);
    setName('');
    setType('3S_FACILITY');
    setCity('Kochi');
    setAddress('');
    setPhone('');
    setWhatsapp('');
    setTiming('Mon–Sat: 9:00 AM – 7:00 PM | Sun: 10:00 AM – 5:00 PM');
    setMapUrl('');
    setIsMainBranch(false);
    setIsModalOpen(true);
  };

  const openEditModal = (b: BranchLocation) => {
    setEditingBranch(b);
    setName(b.name);
    setType(b.type);
    setCity(b.city);
    setAddress(b.address);
    setPhone(b.phone);
    setWhatsapp(b.whatsapp);
    setTiming(b.timing);
    setMapUrl(b.mapUrl);
    setIsMainBranch(b.isMainBranch ?? false);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !city || !phone) {
      toast.error('Branch name, city, and phone are required.');
      return;
    }

    setSaving(true);
    const payload: BranchLocation = {
      id: editingBranch?.id || `branch-${Date.now().toString().slice(-5)}`,
      name,
      type,
      city,
      address,
      phone,
      whatsapp,
      timing,
      mapUrl: mapUrl || `https://maps.google.com/?q=${encodeURIComponent(name + ' ' + city)}`,
      isMainBranch,
    };

    try {
      const res = await fetch('/api/admin/branches', {
        method: editingBranch ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save branch');

      if (editingBranch) {
        setBranches((prev) => prev.map((b) => (b.id === payload.id ? payload : b)));
        toast.success(`Updated ${payload.name}`);
      } else {
        setBranches((prev) => [...prev, payload]);
        toast.success(`Added ${payload.name}`);
      }

      setIsModalOpen(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (b: BranchLocation) => {
    setDeletingBranch(b);
  };

  const confirmDelete = async () => {
    if (!deletingBranch) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/branches?id=${encodeURIComponent(deletingBranch.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete branch');

      setBranches((prev) => prev.filter((item) => item.id !== deletingBranch.id));
      toast.success(`Removed ${deletingBranch.name}`);
      setDeletingBranch(null);
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove branch');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = branches.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.address.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCity = selectedCity === 'All' || b.city.toLowerCase() === selectedCity.toLowerCase();
    return matchesSearch && matchesCity;
  });

  const typeLabel = (t: BranchLocation['type']) => {
    if (t === '3S_FACILITY') return '3S Facility';
    if (t === 'SHOWROOM') return 'Showroom';
    return 'Service Center';
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={`Branches (${branches.length})`}
        actions={
          <AdminButton onClick={openAddModal}>
            <Plus size={15} />
            <span>Add Branch</span>
          </AdminButton>
        }
      />

      {/* Compact Search & City Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--adm-fg-subtle)]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search branch or city..."
            className="adm-input w-full pl-9 pr-3 py-1.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 items-center">
          {CITIES.map((c) => {
            const isSelected = selectedCity === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCity(c)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--adm-fg)] text-[var(--adm-surface)] border-transparent shadow-xs'
                    : 'bg-[var(--adm-surface)] text-[var(--adm-fg-muted)] border-[var(--adm-border)] hover:text-[var(--adm-fg)] hover:border-[var(--adm-border-strong)]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filtered.map((b) => (
          <div
            key={b.id}
            onClick={() => openEditModal(b)}
            className="adm-surface adm-card-interactive rounded-2xl p-4 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <AdminBadge tone="neutral">{typeLabel(b.type)}</AdminBadge>
                {b.isMainBranch && <AdminBadge tone="danger">HQ</AdminBadge>}
              </div>

              <h3 className="text-sm font-semibold text-[var(--adm-fg)] mb-1">
                {b.name}
              </h3>
              <p className="text-xs text-[var(--adm-fg-muted)] leading-relaxed mb-3 line-clamp-2">
                {b.address}
              </p>

              <div className="space-y-1.5 py-2.5 border-y border-[var(--adm-border)] text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--adm-fg-subtle)]">Phone</span>
                  <a
                    href={`tel:${b.phone}`}
                    onClick={(e) => e.stopPropagation()}
                    className="font-medium text-[var(--adm-fg)] hover:text-[#eb0a1e] inline-flex items-center gap-1"
                  >
                    <Phone size={11} />
                    <span>{b.phone}</span>
                  </a>
                </div>

                {b.whatsapp && (
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--adm-fg-subtle)]">WhatsApp</span>
                    <a
                      href={`https://wa.me/${b.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="font-medium text-emerald-600 hover:underline inline-flex items-center gap-1"
                    >
                      <MessageSquare size={11} />
                      <span>{b.whatsapp}</span>
                    </a>
                  </div>
                )}

                <div className="text-[11px] text-[var(--adm-fg-subtle)] truncate">{b.timing}</div>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between text-xs">
              <a
                href={b.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] inline-flex items-center gap-1 font-medium"
              >
                <MapPin size={12} className="text-[#eb0a1e]" />
                <span>Map</span>
                <ExternalLink size={11} />
              </a>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-[var(--adm-fg-subtle)] group-hover:text-[var(--adm-fg)] inline-flex items-center gap-1 transition-colors">
                  <Edit3 size={12} />
                  <span>Edit</span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(b);
                  }}
                  className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                  title="Remove branch"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <AdminModal
          title={editingBranch ? `Edit ${editingBranch.name}` : 'Add Branch'}
          onClose={() => setIsModalOpen(false)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Branch Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kochi — Kalamassery"
                className="adm-input w-full px-3.5 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Facility Type
                </label>
                <AdminSelect
                  value={type}
                  onChange={(val) => setType(val as '3S_FACILITY' | 'SHOWROOM' | 'SERVICE')}
                  options={[
                    { value: '3S_FACILITY', label: '3S Facility (Sales + Service)' },
                    { value: 'SHOWROOM', label: 'Showroom Only' },
                    { value: 'SERVICE', label: 'Service Center Only' },
                  ]}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Kochi"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Full Address
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, landmark, city, PIN code"
                className="adm-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Phone *
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 484 255 5555"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  WhatsApp
                </label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+91 98470 12345"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Working Hours
              </label>
              <input
                type="text"
                value={timing}
                onChange={(e) => setTiming(e.target.value)}
                className="adm-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Google Maps Link
              </label>
              <input
                type="text"
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                placeholder="https://maps.google.com/?q=..."
                className="adm-input w-full px-3.5 py-2 text-xs font-mono"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-[var(--adm-fg)] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isMainBranch}
                onChange={(e) => setIsMainBranch(e.target.checked)}
                className="w-4 h-4 accent-[#eb0a1e]"
              />
              <span>Mark as main headquarters</span>
            </label>

            <div className="pt-4 border-t border-[var(--adm-border)] flex items-center justify-end gap-2.5">
              <AdminButton type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </AdminButton>
              <AdminButton type="submit" variant="success" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </AdminButton>
            </div>
          </form>
        </AdminModal>
      )}

      <AdminConfirmModal
        open={Boolean(deletingBranch)}
        title={`Remove ${deletingBranch?.name || 'branch'}?`}
        message="Customers will no longer see this branch on the website."
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingBranch(null)}
      />
    </div>
  );
}
