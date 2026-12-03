"use client";

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  Palette,
  Layers,
  FileText,
} from 'lucide-react';
import { VehicleModel, VehicleStatus } from '@/lib/types/admin';
import VehicleEditorModal from './VehicleEditorModal';
import { toast } from '@/lib/toast';
import { AdminBadge, AdminButton, AdminPageHeader } from './AdminUI';

interface VehicleListProps {
  initialVehicles: VehicleModel[];
}

const CATEGORIES = ['All', 'SUV', 'Hybrid', 'MPV', 'Sedan', '4x4', 'EV'];
const STATUSES = [
  { key: 'ALL', label: 'All statuses' },
  { key: 'AVAILABLE', label: 'Available' },
  { key: 'UPCOMING', label: 'Upcoming' },
  { key: 'BOOKINGS_OPEN', label: 'Bookings open' },
];

export default function VehicleList({ initialVehicles }: VehicleListProps) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<VehicleModel[]>(initialVehicles);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleModel | null>(null);

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.category.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All' || v.category.includes(selectedCategory.toLowerCase());

    const matchesStatus = selectedStatus === 'ALL' || v.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleAddNew = () => {
    setEditingVehicle(null);
    setIsModalOpen(true);
  };

  const handleEdit = (v: VehicleModel) => {
    setEditingVehicle(v);
    setIsModalOpen(true);
  };

  const handleDelete = async (v: VehicleModel) => {
    if (!window.confirm(`Remove "${v.name}" from the showroom catalog?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/vehicles?id=${encodeURIComponent(v.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete vehicle');

      setVehicles((prev) => prev.filter((item) => item.id !== v.id));
      toast.success(`Removed ${v.name}`);
    } catch (err) {
      console.error('Delete error:', err);
      toast.error(`Could not remove ${v.name}`);
    }
  };

  const handleSaved = (saved: VehicleModel) => {
    setVehicles((prev) => {
      const index = prev.findIndex((item) => item.id === saved.id || item.slug === saved.slug);
      if (index >= 0) {
        const next = [...prev];
        next[index] = { ...saved };
        return next;
      }
      return [{ ...saved }, ...prev];
    });
    router.refresh();
  };

  const handleToggleStatus = async (v: VehicleModel) => {
    const nextStatus: VehicleStatus = v.status === 'AVAILABLE' ? 'UPCOMING' : 'AVAILABLE';
    const updated = { ...v, status: nextStatus };

    setVehicles((prev) => prev.map((item) => (item.id === v.id ? updated : item)));

    try {
      const res = await fetch('/api/admin/vehicles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error('Failed to update status');
      toast.success(`${v.name} marked as ${nextStatus === 'AVAILABLE' ? 'Available' : 'Upcoming'}`);
    } catch (err) {
      console.error('Status toggle error:', err);
      setVehicles((prev) => prev.map((item) => (item.id === v.id ? v : item)));
      toast.error(`Could not update ${v.name}`);
    }
  };

  const statusTone = (status: VehicleStatus) => {
    if (status === 'AVAILABLE') return 'success';
    if (status === 'BOOKINGS_OPEN') return 'info';
    return 'warning';
  };

  const statusLabel = (status: VehicleStatus) => {
    if (status === 'AVAILABLE') return 'Available';
    if (status === 'BOOKINGS_OPEN') return 'Bookings open';
    if (status === 'WAITING_LIST') return 'Waitlist';
    return 'Upcoming';
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Vehicles (${vehicles.length})`}
        description="Manage showroom models, display photos, color options, and trims."
        actions={
          <AdminButton onClick={handleAddNew}>
            <Plus size={16} />
            <span>Add Vehicle</span>
          </AdminButton>
        }
      />

      {/* Search & Filters */}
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
            placeholder="Search models (e.g. Hycross, Fortuner, Glanza)..."
            className="adm-input w-full pl-10 pr-4 py-2 text-sm"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="adm-input px-3.5 py-2 text-sm sm:w-44 cursor-pointer"
        >
          {STATUSES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#eb0a1e] text-white border-[#eb0a1e]'
                  : 'bg-[var(--adm-surface)] text-[var(--adm-fg-muted)] border-[var(--adm-border)] hover:text-[var(--adm-fg)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Vehicle Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVehicles.map((v) => (
          <div
            key={v.id}
            className="adm-surface rounded-xl p-5 flex flex-col justify-between hover:border-[var(--adm-border-strong)] transition-colors group"
          >
            <div>
              {/* Top Status Row */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium text-[var(--adm-fg-subtle)] uppercase">
                  {v.category.slice(0, 3).join(' · ')}
                </span>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(v)}
                  title="Click to switch availability"
                  className="cursor-pointer"
                >
                  <AdminBadge tone={statusTone(v.status)}>
                    {statusLabel(v.status)}
                  </AdminBadge>
                </button>
              </div>

              {/* Car Preview */}
              <div className="adm-surface-muted w-full h-36 rounded-lg relative mb-4 flex items-center justify-center overflow-hidden">
                {v.image ? (
                  <Image
                    key={`${v.id}-${v.image}`}
                    src={v.image}
                    alt={v.name}
                    fill
                    className="object-contain p-3 group-hover:scale-[1.03] transition-transform duration-300"
                    unoptimized
                  />
                ) : (
                  <span className="text-xs text-[var(--adm-fg-subtle)]">No image uploaded</span>
                )}
              </div>

              {/* Title & Tagline */}
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-semibold text-[var(--adm-fg)] truncate">
                  {v.name}
                </h3>
                {v.badge && (
                  <span className="rounded-md px-1.5 py-0.5 text-[10px] font-medium adm-badge-danger border shrink-0">
                    {v.badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--adm-fg-muted)] line-clamp-2 mb-4 min-h-[2rem]">
                {v.tagline || v.fullName}
              </p>

              {/* Pricing Summary */}
              <div className="space-y-1.5 py-3 border-y border-[var(--adm-border)] text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--adm-fg-subtle)]">Starting Ex-Showroom</span>
                  <span className="font-semibold text-[var(--adm-fg)]">{v.basePrice}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--adm-fg-subtle)]">On-Road Kochi</span>
                  <span className="font-medium text-emerald-600">{v.onRoadKochiRange}</span>
                </div>
              </div>

              {/* Quick Meta */}
              <div className="flex items-center gap-4 pt-3 text-xs text-[var(--adm-fg-subtle)]">
                <span className="inline-flex items-center gap-1">
                  <Layers size={13} />
                  {v.variants.length} trims
                </span>
                <span className="inline-flex items-center gap-1">
                  <Palette size={13} />
                  {v.colors.length} colors
                </span>
                {v.brochureUrl && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                    <FileText size={13} />
                    PDF
                  </span>
                )}
              </div>
            </div>

            {/* Card Actions */}
            <div className="pt-4 mt-4 border-t border-[var(--adm-border)] flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleDelete(v)}
                className="p-2 rounded-lg text-[var(--adm-fg-subtle)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                title="Remove model"
              >
                <Trash2 size={16} />
              </button>

              <AdminButton variant="secondary" className="py-1.5 px-3 text-xs" onClick={() => handleEdit(v)}>
                <Edit3 size={13} />
                <span>Edit Model</span>
              </AdminButton>
            </div>
          </div>
        ))}
      </div>

      {filteredVehicles.length === 0 && (
        <div className="adm-surface rounded-xl text-center py-14 px-4">
          <p className="text-sm text-[var(--adm-fg-muted)] mb-3">
            No vehicles match your search or filter.
          </p>
          <AdminButton
            variant="secondary"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
              setSelectedStatus('ALL');
            }}
          >
            Reset filters
          </AdminButton>
        </div>
      )}

      {isModalOpen && (
        <VehicleEditorModal
          key={editingVehicle ? editingVehicle.id || editingVehicle.slug : 'new-model'}
          vehicle={editingVehicle}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingVehicle(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
