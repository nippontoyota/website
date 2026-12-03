"use client";

import { useState } from 'react';
import {
  Save,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Image from 'next/image';
import { VehicleModel, CarColor, CarVariant, CarSpec, VehicleStatus } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminButton, AdminModal } from './AdminUI';

interface VehicleEditorModalProps {
  vehicle: VehicleModel | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (vehicle: VehicleModel) => void;
}

const CATEGORY_OPTIONS = ['cars', 'suv', 'mpv', 'hybrid', 'sedan', '4x4', 'ev'];
const STATUS_OPTIONS: { value: VehicleStatus; label: string }[] = [
  { value: 'AVAILABLE', label: 'Available in showrooms' },
  { value: 'UPCOMING', label: 'Upcoming launch' },
  { value: 'BOOKINGS_OPEN', label: 'Bookings open' },
  { value: 'WAITING_LIST', label: 'Waiting list' },
];

export default function VehicleEditorModal({
  vehicle,
  isOpen,
  onClose,
  onSaved,
}: VehicleEditorModalProps) {
  const isNew = !vehicle;

  const [activeTab, setActiveTab] = useState<'general' | 'media' | 'colors' | 'variants' | 'specs'>('general');

  const [name, setName] = useState(vehicle?.name || '');
  const [slug, setSlug] = useState(vehicle?.slug || '');
  const [fullName, setFullName] = useState(vehicle?.fullName || '');
  const [tagline, setTagline] = useState(vehicle?.tagline || '');
  const [category, setCategory] = useState<string[]>(vehicle?.category || ['cars']);
  const [status, setStatus] = useState<VehicleStatus>(vehicle?.status || 'AVAILABLE');
  const [badge, setBadge] = useState(vehicle?.badge || '');
  const [basePrice, setBasePrice] = useState(vehicle?.basePrice || '');
  const [exShowroomRange, setExShowroomRange] = useState(vehicle?.exShowroomRange || '');
  const [onRoadKochiRange, setOnRoadKochiRange] = useState(vehicle?.onRoadKochiRange || '');
  const [image, setImage] = useState(vehicle?.image || '/hycross.png');
  const [brochureUrl, setBrochureUrl] = useState(vehicle?.brochureUrl || '');
  const [disclaimer, setDisclaimer] = useState(
    vehicle?.disclaimer || 'Ex-showroom price, Kochi. Prices subject to change.'
  );
  const [featured, setFeatured] = useState(vehicle?.featured ?? false);

  const [colors, setColors] = useState<CarColor[]>(
    vehicle?.colors ? JSON.parse(JSON.stringify(vehicle.colors)) : []
  );
  const [variants, setVariants] = useState<CarVariant[]>(
    vehicle?.variants ? JSON.parse(JSON.stringify(vehicle.variants)) : []
  );
  const [specs, setSpecs] = useState<CarSpec[]>(
    vehicle?.specs ? JSON.parse(JSON.stringify(vehicle.specs)) : []
  );

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBrochure, setUploadingBrochure] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (isNew && !slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
      );
    }
  };

  const toggleCategory = (cat: string) => {
    if (category.includes(cat)) {
      setCategory(category.filter((c) => c !== cat));
    } else {
      setCategory([...category, cat]);
    }
  };

  // Client-side image compression to prevent HTTP 413 "Request Entity Too Large"
  const compressImage = async (file: File): Promise<File> => {
    if (!file.type.startsWith('image/') || file.type.includes('svg')) {
      return file;
    }
    if (file.size <= 600 * 1024) {
      return file;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = document.createElement('img');
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1600;
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(file);
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve(file);
                return;
              }
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.webp'), {
                type: 'image/webp',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            },
            'image/webp',
            0.85
          );
        };
        img.onerror = () => resolve(file);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'vehicles' | 'brochures') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'vehicles') setUploadingImage(true);
    else setUploadingBrochure(true);

    try {
      let fileToUpload = file;
      if (type === 'vehicles') {
        try {
          fileToUpload = await compressImage(file);
        } catch (compErr) {
          console.warn('Image compression skipped, using original:', compErr);
        }
      }

      const formData = new FormData();
      formData.append('file', fileToUpload);
      formData.append('type', type);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const responseText = await res.text();
      let data: { success?: boolean; url?: string; error?: string } = {};
      try {
        data = JSON.parse(responseText);
      } catch {
        if (res.status === 413) {
          throw new Error('Image file is too large for upload. Please choose an image under 4MB.');
        }
        throw new Error(`Upload server error (${res.status}): ${responseText.slice(0, 100)}`);
      }

      if (!res.ok) throw new Error(data.error || 'Upload failed');

      if (type === 'vehicles' && data.url) {
        setImage(data.url);
        toast.success('Vehicle photo updated');
      } else if (data.url) {
        setBrochureUrl(data.url);
        toast.success('Brochure PDF uploaded');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      setError(msg);
      toast.error(msg);
    } finally {
      if (type === 'vehicles') setUploadingImage(false);
      else setUploadingBrochure(false);
    }
  };

  const addColor = () => {
    const id = `color-${Date.now().toString().slice(-4)}`;
    setColors([...colors, { id, name: '', hex: '#000000', dualTone: false }]);
  };

  const updateColor = (index: number, field: keyof CarColor, value: unknown) => {
    const next = [...colors];
    next[index] = { ...next[index], [field]: value };
    setColors(next);
  };

  const removeColor = (index: number) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const addVariant = () => {
    const id = `var-${Date.now().toString().slice(-4)}`;
    setVariants([...variants, { id, name: '', fuel: 'Petrol', transmission: 'AT', price: '' }]);
  };

  const updateVariant = (index: number, field: keyof CarVariant, value: string) => {
    const next = [...variants];
    next[index] = { ...next[index], [field]: value };
    setVariants(next);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const addSpec = () => {
    setSpecs([...specs, { label: '', value: '' }]);
  };

  const updateSpec = (index: number, field: keyof CarSpec, value: string) => {
    const next = [...specs];
    next[index] = { ...next[index], [field]: value };
    setSpecs(next);
  };

  const removeSpec = (index: number) => {
    setSpecs(specs.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) {
      setError('Model name and URL slug are required.');
      return;
    }

    setSaving(true);
    setError(null);

    const payload: VehicleModel = {
      id: vehicle?.id || slug,
      slug,
      name,
      fullName: fullName || `Toyota ${name}`,
      tagline,
      category,
      status,
      badge: badge.trim() || null,
      basePrice: basePrice || 'TBA',
      exShowroomRange: exShowroomRange || basePrice,
      onRoadKochiRange: onRoadKochiRange || 'Contact Dealer',
      image,
      brochureUrl: brochureUrl || undefined,
      colors,
      variants,
      specs,
      features: vehicle?.features || [],
      disclaimer,
      featured,
      order: vehicle?.order ?? 99,
    };

    try {
      const res = await fetch('/api/admin/vehicles', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const responseText = await res.text();
      let data: { success?: boolean; vehicle?: VehicleModel; error?: string } = {};
      try {
        data = JSON.parse(responseText);
      } catch {
        if (res.status === 413) {
          throw new Error('Payload too large. Please use a smaller image.');
        }
        throw new Error(`Server error (${res.status}): ${responseText.slice(0, 100)}`);
      }

      if (!res.ok) throw new Error(data.error || 'Failed to save model');

      toast.success(isNew ? `Added ${name}` : `Saved changes to ${name}`);
      onSaved(data.vehicle || payload);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Save failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const TABS = [
    { id: 'general', label: 'Details' },
    { id: 'media', label: 'Photo & PDF' },
    { id: 'colors', label: `Colors (${colors.length})` },
    { id: 'variants', label: `Trims (${variants.length})` },
    { id: 'specs', label: `Specs (${specs.length})` },
  ] as const;

  return (
    <AdminModal
      title={isNew ? 'Add New Vehicle' : `Edit ${vehicle?.name || name}`}
      subtitle="Changes update the live website showroom catalog immediately after saving."
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      {/* Tabs */}
      <div className="flex items-center gap-1 px-6 pt-3 border-b border-[var(--adm-border)] overflow-x-auto">
        {TABS.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-[#eb0a1e] text-[#eb0a1e]'
                  : 'border-transparent text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="p-6 space-y-5">
        {error && (
          <div className="p-3 rounded-lg adm-badge-danger border text-xs flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB 1: DETAILS */}
        {activeTab === 'general' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Model Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Innova Hycross"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  URL Slug *
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="e.g. innova-hycross"
                  className="adm-input w-full px-3.5 py-2 text-sm font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Full Display Title
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Toyota Innova Hycross"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Highlight Badge (optional)
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="e.g. Hybrid, New"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Short Description
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="One-line summary shown under the vehicle name"
                className="adm-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Availability Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                  className="adm-input w-full px-3.5 py-2 text-sm"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Categories
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_OPTIONS.map((cat) => {
                    const isSelected = category.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium uppercase border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#eb0a1e] text-white border-[#eb0a1e]'
                            : 'bg-[var(--adm-surface-muted)] text-[var(--adm-fg-muted)] border-[var(--adm-border)] hover:text-[var(--adm-fg)]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[var(--adm-border)]">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Starting Price
                </label>
                <input
                  type="text"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="₹18.92 Lakhs*"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Ex-Showroom Range
                </label>
                <input
                  type="text"
                  value={exShowroomRange}
                  onChange={(e) => setExShowroomRange(e.target.value)}
                  placeholder="₹18.92L – ₹30.68L"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  On-Road Kochi Range
                </label>
                <input
                  type="text"
                  value={onRoadKochiRange}
                  onChange={(e) => setOnRoadKochiRange(e.target.value)}
                  placeholder="₹22.82L – ₹38.45L"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                Price Disclaimer
              </label>
              <input
                type="text"
                value={disclaimer}
                onChange={(e) => setDisclaimer(e.target.value)}
                className="adm-input w-full px-3.5 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[var(--adm-fg)] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 rounded accent-[#eb0a1e]"
              />
              <span>Highlight this vehicle on the homepage</span>
            </label>
          </div>
        )}

        {/* TAB 2: PHOTO & PDF */}
        {activeTab === 'media' && (
          <div className="space-y-5">
            <div className="adm-surface-muted rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--adm-fg)]">Vehicle Photo</h3>
                  <p className="text-xs text-[var(--adm-fg-muted)]">
                    Transparent PNG or clean side profile image. Large images auto-compress before upload.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--adm-surface)] border border-[var(--adm-border-strong)] hover:bg-[var(--adm-hover)] px-3 py-1.5 text-xs font-medium text-[var(--adm-fg)] cursor-pointer shrink-0">
                  <Upload size={14} />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'vehicles')}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-48 h-28 rounded-lg bg-[var(--adm-surface)] border border-[var(--adm-border)] relative flex items-center justify-center p-2 shrink-0">
                  {image ? (
                    <Image src={image} alt="Preview" fill className="object-contain p-2" unoptimized />
                  ) : (
                    <span className="text-xs text-[var(--adm-fg-subtle)]">No photo</span>
                  )}
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1">
                    Or paste image URL
                  </label>
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="/hycross.png"
                    className="adm-input w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="adm-surface-muted rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--adm-fg)]">PDF Brochure</h3>
                  <p className="text-xs text-[var(--adm-fg-muted)]">
                    File downloaded when visitors request this model&apos;s brochure.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--adm-surface)] border border-[var(--adm-border-strong)] hover:bg-[var(--adm-hover)] px-3 py-1.5 text-xs font-medium text-[var(--adm-fg)] cursor-pointer shrink-0">
                  <Upload size={14} />
                  <span>{uploadingBrochure ? 'Uploading...' : 'Upload PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => handleFileUpload(e, 'brochures')}
                    className="hidden"
                    disabled={uploadingBrochure}
                  />
                </label>
              </div>

              <input
                type="text"
                value={brochureUrl}
                onChange={(e) => setBrochureUrl(e.target.value)}
                placeholder="/brochures/innova-hycross.pdf"
                className="adm-input w-full px-3 py-2 text-xs font-mono"
              />
              {brochureUrl && (
                <a
                  href={brochureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#eb0a1e] hover:underline"
                >
                  <CheckCircle2 size={13} />
                  <span>Open current PDF</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: COLORS */}
        {activeTab === 'colors' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--adm-fg)]">Exterior Colors</h3>
                <p className="text-xs text-[var(--adm-fg-muted)]">Paint swatches shown to customers.</p>
              </div>
              <AdminButton type="button" variant="secondary" className="py-1.5 px-3 text-xs" onClick={addColor}>
                <Plus size={14} />
                <span>Add Color</span>
              </AdminButton>
            </div>

            <div className="space-y-2.5">
              {colors.map((color, idx) => (
                <div key={color.id || idx} className="adm-surface-muted rounded-lg flex flex-wrap sm:flex-nowrap items-center gap-3 p-3">
                  <input
                    type="color"
                    value={color.hex || '#000000'}
                    onChange={(e) => updateColor(idx, 'hex', e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer bg-transparent shrink-0"
                  />
                  <input
                    type="text"
                    value={color.name}
                    onChange={(e) => updateColor(idx, 'name', e.target.value)}
                    placeholder="Color name (e.g. Super White)"
                    className="adm-input flex-1 min-w-[140px] px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={color.hex}
                    onChange={(e) => updateColor(idx, 'hex', e.target.value)}
                    placeholder="#FFFFFF"
                    className="adm-input w-24 px-2.5 py-1.5 text-xs font-mono"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-[var(--adm-fg-muted)] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={color.dualTone ?? false}
                      onChange={(e) => updateColor(idx, 'dualTone', e.target.checked)}
                      className="accent-[#eb0a1e]"
                    />
                    <span>Dual-tone</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => removeColor(idx)}
                    className="p-1.5 text-[var(--adm-fg-subtle)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {colors.length === 0 && (
                <p className="text-xs text-[var(--adm-fg-subtle)] text-center py-8">No colors added yet.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: TRIMS / VARIANTS */}
        {activeTab === 'variants' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--adm-fg)]">Trims & Variants</h3>
                <p className="text-xs text-[var(--adm-fg-muted)]">Add each grade with fuel, gearbox, and price.</p>
              </div>
              <AdminButton type="button" variant="secondary" className="py-1.5 px-3 text-xs" onClick={addVariant}>
                <Plus size={14} />
                <span>Add Trim</span>
              </AdminButton>
            </div>

            <div className="space-y-2.5">
              {variants.map((v, idx) => (
                <div key={v.id || idx} className="adm-surface-muted rounded-lg grid grid-cols-12 gap-2 p-3 items-center">
                  <div className="col-span-12 sm:col-span-4">
                    <input
                      type="text"
                      value={v.name}
                      onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                      placeholder="Trim name (e.g. ZX(O))"
                      className="adm-input w-full px-3 py-1.5 text-sm font-medium"
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-2">
                    <input
                      type="text"
                      value={v.fuel}
                      onChange={(e) => updateVariant(idx, 'fuel', e.target.value)}
                      placeholder="Fuel"
                      className="adm-input w-full px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-2">
                    <input
                      type="text"
                      value={v.transmission}
                      onChange={(e) => updateVariant(idx, 'transmission', e.target.value)}
                      placeholder="Gearbox"
                      className="adm-input w-full px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="col-span-10 sm:col-span-3">
                    <input
                      type="text"
                      value={v.price}
                      onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                      placeholder="₹29.99L"
                      className="adm-input w-full px-2.5 py-1.5 text-xs font-medium"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 text-right">
                    <button
                      type="button"
                      onClick={() => removeVariant(idx)}
                      className="p-1.5 text-[var(--adm-fg-subtle)] hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
              {variants.length === 0 && (
                <p className="text-xs text-[var(--adm-fg-subtle)] text-center py-8">No trims added yet.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SPECS */}
        {activeTab === 'specs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[var(--adm-fg)]">Key Specifications</h3>
                <p className="text-xs text-[var(--adm-fg-muted)]">Engine, power, mileage, and dimensions.</p>
              </div>
              <AdminButton type="button" variant="secondary" className="py-1.5 px-3 text-xs" onClick={addSpec}>
                <Plus size={14} />
                <span>Add Spec</span>
              </AdminButton>
            </div>

            <div className="space-y-2.5">
              {specs.map((spec, idx) => (
                <div key={idx} className="adm-surface-muted rounded-lg flex items-center gap-2.5 p-2.5">
                  <input
                    type="text"
                    value={spec.label}
                    onChange={(e) => updateSpec(idx, 'label', e.target.value)}
                    placeholder="Label (e.g. Engine)"
                    className="adm-input w-1/3 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={spec.value}
                    onChange={(e) => updateSpec(idx, 'value', e.target.value)}
                    placeholder="Value (e.g. 2.0L Strong Hybrid)"
                    className="adm-input flex-1 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeSpec(idx)}
                    className="p-1.5 text-[var(--adm-fg-subtle)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {specs.length === 0 && (
                <p className="text-xs text-[var(--adm-fg-subtle)] text-center py-8">No specs added yet.</p>
              )}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-5 border-t border-[var(--adm-border)] flex items-center justify-end gap-3">
          <AdminButton type="button" variant="secondary" onClick={onClose}>
            Cancel
          </AdminButton>
          <AdminButton type="submit" disabled={saving}>
            <Save size={15} />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </AdminButton>
        </div>
      </form>
    </AdminModal>
  );
}
