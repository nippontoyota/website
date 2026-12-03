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
  Save,
  Search,
} from 'lucide-react';
import { BranchLocation } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminBadge, AdminButton, AdminModal, AdminPageHeader } from './AdminUI';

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

  const handleDelete = async (b: BranchLocation) => {
    if (!window.confirm(`Remove ${b.name}?`)) return;

    try {
      const res = await fetch(`/api/admin/branches?id=${encodeURIComponent(b.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete branch');

      setBranches((prev) => prev.filter((item) => item.id !== b.id));
      toast.success(`Removed ${b.name}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove branch');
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
    <div className="space-y-6">
      <AdminPageHeader
        title={`Branches (${branches.length})`}
        description="Manage dealership addresses, helplines, WhatsApp desks, and map links."
        actions={
          <AdminButton onClick={openAddModal}>
            <Plus size={16} />
            <span>Add Branch</span>
          </AdminButton>
        }
      />

      {/* Search & City Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--adm-fg-subtle)]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search branches by city or street..."
            className="adm-input w-full pl-10 pr-4 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {CITIES.map((c) => {
            const isSelected = selectedCity === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCity(c)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#eb0a1e] text-white border-[#eb0a1e]'
                    : 'bg-[var(--adm-surface)] text-[var(--adm-fg-muted)] border-[var(--adm-border)] hover:text-[var(--adm-fg)]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((b) => (
          <div
            key={b.id}
            className="adm-surface rounded-xl p-5 flex flex-col justify-between hover:border-[var(--adm-border-strong)] transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <AdminBadge tone="neutral">{typeLabel(b.type)}</AdminBadge>
                {b.isMainBranch && <AdminBadge tone="danger">HQ</AdminBadge>}
              </div>

              <h3 className="text-base font-semibold text-[var(--adm-fg)] mb-1.5">
                {b.name}
              </h3>
              <p className="text-xs text-[var(--adm-fg-muted)] leading-relaxed mb-4">
                {b.address}
              </p>

              <div className="space-y-2 py-3 border-y border-[var(--adm-border)] text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--adm-fg-subtle)]">Phone</span>
                  <a
                    href={`tel:${b.phone}`}
                    className="font-medium text-[var(--adm-fg)] hover:text-[#eb0a1e] inline-flex items-center gap-1"
                  >
                    <Phone size={12} />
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
                      className="font-medium text-emerald-600 hover:underline inline-flex items-center gap-1"
                    >
                      <MessageSquare size={12} />
                      <span>{b.whatsapp}</span>
                    </a>
                  </div>
                )}

                <div className="text-[var(--adm-fg-subtle)] pt-1">{b.timing}</div>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between text-xs">
              <a
                href={b.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)] inline-flex items-center gap-1 font-medium"
              >
                <MapPin size={13} className="text-[#eb0a1e]" />
                <span>Map</span>
                <ExternalLink size={11} />
              </a>

              <div className="flex items-center gap-1.5">
                <AdminButton variant="secondary" className="py-1 px-2.5 text-xs" onClick={() => openEditModal(b)}>
                  <Edit3 size={12} />
                  <span>Edit</span>
                </AdminButton>
                <button
                  type="button"
                  onClick={() => handleDelete(b)}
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
          subtitle="Updates apply directly to dealership listings."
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
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as '3S_FACILITY' | 'SHOWROOM' | 'SERVICE')}
                  className="adm-input w-full px-3 py-2 text-sm"
                >
                  <option value="3S_FACILITY">3S Facility (Sales + Service)</option>
                  <option value="SHOWROOM">Showroom Only</option>
                  <option value="SERVICE">Service Center Only</option>
                </select>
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
              <AdminButton type="submit" disabled={saving}>
                <Save size={14} />
                <span>{saving ? 'Saving...' : 'Save Branch'}</span>
              </AdminButton>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
