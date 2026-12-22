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
import { AdminBadge, AdminButton, AdminConfirmModal, AdminPageHeader, AdminSelect } from './AdminUI';

interface VehicleListProps {
  initialVehicles: VehicleModel[];
}

const CATEGORIES = ['All', 'SUV', 'Hybrid', 'MPV', 'Sedan', '4x4', 'EV'];
const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'AVAILABLE', label: 'Available', dotColor: '#10b981' },
  { value: 'UPCOMING', label: 'Upcoming', dotColor: '#f59e0b' },
  { value: 'BOOKINGS_OPEN', label: 'Bookings open', dotColor: '#0284c7' },
];

export default function VehicleList({ initialVehicles }: VehicleListProps) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<VehicleModel[]>(initialVehicles);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleModel | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<VehicleModel | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const handleDelete = (v: VehicleModel) => {
    setDeletingVehicle(v);
  };

  const confirmDelete = async () => {
    if (!deletingVehicle) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/vehicles?id=${encodeURIComponent(deletingVehicle.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete vehicle');

      setVehicles((prev) => prev.filter((item) => item.id !== deletingVehicle.id));
      toast.success(`Removed ${deletingVehicle.name}`);
      setDeletingVehicle(null);
    } catch (err) {
      console.error('Delete error:', err);
      toast.error(`Could not remove ${deletingVehicle.name}`);
    } finally {
      setDeleting(false);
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
    <div className="space-y-4">
      <AdminPageHeader
        title={`Vehicles (${vehicles.length})`}
        actions={
          <AdminButton onClick={handleAddNew}>
            <Plus size={15} />
            <span>Add Vehicle</span>
          </AdminButton>
        }
      />

      {/* Compact Search + Status + Category Filter Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--adm-fg-subtle)]"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search models..."
              className="adm-input w-full pl-9 pr-3 py-1.5 text-sm"
            />
          </div>

          <AdminSelect
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={STATUS_OPTIONS}
            className="sm:w-44 py-1.5"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--adm-fg)] text-[var(--adm-surface)] border-transparent shadow-xs'
                    : 'bg-[var(--adm-surface)] text-[var(--adm-fg-muted)] border-[var(--adm-border)] hover:text-[var(--adm-fg)] hover:border-[var(--adm-border-strong)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dense 4-Column Vehicle Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredVehicles.map((v) => (
          <div
            key={v.id}
            onClick={() => handleEdit(v)}
            className="adm-surface adm-card-interactive rounded-2xl p-4 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-[11px] font-medium text-[var(--adm-fg-subtle)] uppercase truncate">
                  {v.category.slice(0, 2).join(' · ')}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleStatus(v);
                  }}
                  title="Switch availability"
                  className="cursor-pointer shrink-0"
                >
                  <AdminBadge tone={statusTone(v.status)}>
                    {statusLabel(v.status)}
                  </AdminBadge>
                </button>
              </div>

              <div className="adm-surface-muted w-full h-28 rounded-xl relative mb-3 flex items-center justify-center overflow-hidden">
                {v.image ? (
                  <Image
                    key={`${v.id}-${v.image}`}
                    src={v.image}
                    alt={v.name}
                    fill
                    className="object-contain p-2.5"
                    unoptimized
                  />
                ) : (
                  <span className="text-xs text-[var(--adm-fg-subtle)]">No photo</span>
                )}
              </div>

              <div className="flex items-center gap-1.5 mb-2.5">
                <h3 className="text-sm font-semibold text-[var(--adm-fg)] truncate">
                  {v.name}
                </h3>
                {v.badge && (
                  <span className="rounded-md px-1.5 py-0.5 text-[10px] font-medium adm-badge-danger border shrink-0">
                    {v.badge}
                  </span>
                )}
              </div>

              <div className="space-y-1 py-2 border-y border-[var(--adm-border)] text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--adm-fg-subtle)]">Ex-Showroom</span>
                  <span className="font-semibold text-[var(--adm-fg)]">{v.basePrice}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--adm-fg-subtle)]">On-Road Kochi</span>
                  <span className="font-medium text-emerald-600">{v.onRoadKochiRange}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2.5 text-[11px] text-[var(--adm-fg-subtle)]">
                <span className="inline-flex items-center gap-1">
                  <Layers size={12} />
                  {v.variants.length} trims
                </span>
                <span className="inline-flex items-center gap-1">
                  <Palette size={12} />
                  {v.colors.length} colors
                </span>
                {v.brochureUrl && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                    <FileText size={12} />
                    PDF
                  </span>
                )}
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-[var(--adm-border)] flex items-center justify-between">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(v);
                }}
                className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                title="Remove model"
              >
                <Trash2 size={15} />
              </button>

              <span className="text-xs font-medium text-[var(--adm-fg-subtle)] group-hover:text-[var(--adm-fg)] inline-flex items-center gap-1.5 transition-colors">
                <Edit3 size={12} />
                <span>Edit</span>
              </span>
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

      <AdminConfirmModal
        open={Boolean(deletingVehicle)}
        title={`Remove ${deletingVehicle?.name || 'vehicle'}?`}
        message="This removes the model from the showroom catalog."
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingVehicle(null)}
      />
    </div>
  );
}
