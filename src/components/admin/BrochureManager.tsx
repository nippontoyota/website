"use client";

import { useState } from 'react';
import Image from 'next/image';
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
  Search,
  Trash2,
  Link as LinkIcon,
} from 'lucide-react';
import { VehicleModel } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminBadge, AdminButton, AdminPageHeader } from './AdminUI';

interface BrochureManagerProps {
  initialVehicles: VehicleModel[];
}

export default function BrochureManager({ initialVehicles }: BrochureManagerProps) {
  const [vehicles, setVehicles] = useState<VehicleModel[]>(initialVehicles);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [editingUrlId, setEditingUrlId] = useState<string | null>(null);
  const [urlInputValue, setUrlInputValue] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.category.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const linkedCount = vehicles.filter((v) => Boolean(v.brochureUrl)).length;

  const handleFileUpload = async (vehicleId: string, file: File) => {
    if (!file) return;
    setUploadingId(vehicleId);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'brochures');

      const uploadRes = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const uploadText = await uploadRes.text();
      let uploadData: { url?: string; error?: string } = {};
      try {
        uploadData = JSON.parse(uploadText);
      } catch {
        if (uploadRes.status === 413) {
          throw new Error('Brochure PDF is too large. Keep PDFs under 4.5MB.');
        }
        throw new Error(`Upload error (${uploadRes.status})`);
      }

      if (!uploadRes.ok || !uploadData.url) throw new Error(uploadData.error || 'Upload failed');

      const updateRes = await fetch('/api/admin/brochures', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId, brochureUrl: uploadData.url }),
      });

      const updateData = await updateRes.json();
      if (!updateRes.ok) throw new Error(updateData.error || 'Failed to link brochure');

      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicleId ? { ...v, brochureUrl: uploadData.url } : v))
      );
      toast.success(`Brochure linked to ${updateData.vehicle?.name || 'vehicle'}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingId(null);
    }
  };

  const handleSaveUrl = async (vehicleId: string) => {
    try {
      const updateRes = await fetch('/api/admin/brochures', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId, brochureUrl: urlInputValue }),
      });

      const updateData = await updateRes.json();
      if (!updateRes.ok) throw new Error(updateData.error || 'Failed to update URL');

      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicleId ? { ...v, brochureUrl: urlInputValue } : v))
      );
      setEditingUrlId(null);
      toast.success('Brochure link saved');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleRemoveBrochure = async (vehicleId: string, name: string) => {
    if (!window.confirm(`Remove brochure from ${name}?`)) return;

    try {
      const updateRes = await fetch('/api/admin/brochures', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId, brochureUrl: '' }),
      });

      if (!updateRes.ok) throw new Error('Failed to unlink brochure');

      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicleId ? { ...v, brochureUrl: undefined } : v))
      );
      toast.success(`Removed brochure from ${name}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove brochure');
    }
  };

  const handleCopy = (id: string, url: string) => {
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    toast.success('Copied link');
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Brochures"
        actions={
          <div className="flex items-center gap-2.5">
            <div className="relative w-48 sm:w-64">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--adm-fg-subtle)]"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search model..."
                className="adm-input w-full pl-8 pr-3 py-1.5 text-xs sm:text-sm"
              />
            </div>
            <AdminBadge tone="success">
              {linkedCount}/{vehicles.length} linked
            </AdminBadge>
          </div>
        }
      />

      {/* Compact 4-Column Brochures Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filtered.map((v) => {
          const isLinked = Boolean(v.brochureUrl);
          const isUploading = uploadingId === v.id;
          const isEditing = editingUrlId === v.id;
          const isCopied = copiedId === v.id;

          return (
            <div
              key={v.id}
              className="adm-surface rounded-xl p-4 flex flex-col justify-between hover:bg-[var(--adm-hover)] hover:border-[var(--adm-border-strong)] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[11px] font-medium text-[var(--adm-fg-subtle)] uppercase truncate">
                    {v.category.slice(0, 2).join(' · ')}
                  </span>
                  <AdminBadge tone={isLinked ? 'success' : 'warning'}>
                    {isLinked ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
                    <span>{isLinked ? 'Ready' : 'No PDF'}</span>
                  </AdminBadge>
                </div>

                <div className="adm-surface-muted w-full h-24 rounded-lg relative mb-2.5 flex items-center justify-center overflow-hidden">
                  {v.image ? (
                    <Image src={v.image} alt={v.name} fill className="object-contain p-2" unoptimized />
                  ) : (
                    <span className="text-xs text-[var(--adm-fg-subtle)]">No image</span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-[var(--adm-fg)] mb-2 truncate">{v.name}</h3>

                {isEditing ? (
                  <div className="space-y-2 mb-2.5">
                    <input
                      type="text"
                      value={urlInputValue}
                      onChange={(e) => setUrlInputValue(e.target.value)}
                      placeholder="/brochures/model.pdf"
                      className="adm-input w-full px-2.5 py-1.5 text-xs font-mono"
                    />
                    <div className="flex items-center gap-1.5">
                      <AdminButton
                        variant="success"
                        className="py-1 px-2.5 text-xs"
                        onClick={() => handleSaveUrl(v.id)}
                      >
                        Save
                      </AdminButton>
                      <AdminButton
                        variant="ghost"
                        className="py-1 px-2 text-xs"
                        onClick={() => setEditingUrlId(null)}
                      >
                        Cancel
                      </AdminButton>
                    </div>
                  </div>
                ) : (
                  <div className="adm-surface-muted rounded-lg mb-2.5 py-1.5 px-2.5 text-[11px] font-mono text-[var(--adm-fg-muted)] flex items-center justify-between gap-2">
                    <span className="truncate">{v.brochureUrl || 'Not linked'}</span>
                    {v.brochureUrl && (
                      <button
                        type="button"
                        onClick={() => handleCopy(v.id, v.brochureUrl!)}
                        className="text-[var(--adm-fg-subtle)] hover:text-[var(--adm-fg)] shrink-0 cursor-pointer"
                        title="Copy link"
                      >
                        {isCopied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-[var(--adm-border)] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] px-2.5 py-1 text-xs font-medium text-[var(--adm-fg)] cursor-pointer transition-colors">
                    <Upload size={12} />
                    <span>{isUploading ? 'Uploading...' : 'Upload PDF'}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(v.id, file);
                      }}
                      className="hidden"
                      disabled={isUploading}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingUrlId(v.id);
                      setUrlInputValue(v.brochureUrl || '');
                    }}
                    className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)] cursor-pointer"
                    title="Paste URL"
                  >
                    <LinkIcon size={13} />
                  </button>
                </div>

                {isLinked && (
                  <div className="flex items-center gap-1">
                    <a
                      href={v.brochureUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)]"
                      title="Open PDF"
                    >
                      <ExternalLink size={13} />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveBrochure(v.id, v.name)}
                      className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                      title="Unlink PDF"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
