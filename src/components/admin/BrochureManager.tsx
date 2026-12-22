"use client";

import { useState } from 'react';
import Image from 'next/image';
import {
  Upload,
  Check,
  Search,
  Eye,
  ExternalLink,
  Trash2,
  FileText,
} from 'lucide-react';
import { VehicleModel } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminModal, AdminPageHeader } from './AdminUI';

interface BrochureManagerProps {
  initialVehicles: VehicleModel[];
}

export default function BrochureManager({ initialVehicles }: BrochureManagerProps) {
  const [vehicles, setVehicles] = useState<VehicleModel[]>(initialVehicles);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [viewingVehicle, setViewingVehicle] = useState<VehicleModel | null>(null);
  const [viewerStatus, setViewerStatus] = useState<'loading' | 'ready' | 'missing'>('ready');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  const filtered = vehicles.filter(
    (v) =>
      v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.category.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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

      const nextUrl = uploadData.url;
      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicleId ? { ...v, brochureUrl: nextUrl } : v))
      );
      if (viewingVehicle?.id === vehicleId) {
        setViewingVehicle((prev) => (prev ? { ...prev, brochureUrl: nextUrl } : null));
        setViewerStatus('ready');
      }
      toast.success(`Brochure uploaded for ${updateData.vehicle?.name || 'vehicle'}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingId(null);
    }
  };

  const handleRemoveBrochure = async (vehicle: VehicleModel) => {
    setRemoving(true);
    try {
      const updateRes = await fetch('/api/admin/brochures', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleId: vehicle.id, brochureUrl: '' }),
      });

      if (!updateRes.ok) throw new Error('Failed to remove brochure');

      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicle.id ? { ...v, brochureUrl: undefined } : v))
      );
      setViewingVehicle(null);
      setConfirmRemove(false);
      toast.success(`Removed brochure from ${vehicle.name}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove brochure');
    } finally {
      setRemoving(false);
    }
  };

  const openViewer = async (vehicle: VehicleModel) => {
    if (!vehicle.brochureUrl) return;
    setConfirmRemove(false);
    setViewingVehicle(vehicle);

    if (vehicle.brochureUrl.startsWith('/')) {
      setViewerStatus('loading');
      try {
        const res = await fetch(vehicle.brochureUrl, { method: 'HEAD' });
        setViewerStatus(res.ok ? 'ready' : 'missing');
      } catch {
        setViewerStatus('missing');
      }
    } else {
      setViewerStatus('ready');
    }
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Brochures"
        actions={
          <div className="relative w-52 sm:w-64">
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
        }
      />

      {/* Clean Car Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filtered.map((v) => {
          const isUploaded = Boolean(v.brochureUrl);
          const isUploading = uploadingId === v.id;

          return (
            <div
              key={v.id}
              className="adm-surface rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-[var(--adm-border-strong)] transition-colors"
            >
              <div>
                <div className="w-full h-28 relative mb-3 flex items-center justify-center overflow-hidden">
                  {v.image ? (
                    <Image
                      src={v.image}
                      alt={v.name}
                      fill
                      className="object-contain p-1.5"
                      unoptimized
                    />
                  ) : (
                    <span className="text-xs text-[var(--adm-fg-subtle)]">No image</span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-[var(--adm-fg)] truncate text-center">
                  {v.name}
                </h3>
              </div>

              <div className="pt-2.5 border-t border-[var(--adm-border)] flex items-center gap-2">
                <label
                  title={isUploaded ? 'Click to replace PDF' : 'Upload PDF brochure'}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isUploaded
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'border border-[var(--adm-border-strong)] bg-[var(--adm-surface-muted)] hover:bg-[var(--adm-hover)] text-[var(--adm-fg)]'
                  } ${isUploading ? 'opacity-60 pointer-events-none' : ''}`}
                >
                  {isUploaded ? <Check size={13} /> : <Upload size={13} />}
                  <span>
                    {isUploading ? 'Uploading...' : isUploaded ? 'Uploaded' : 'Upload Brochure'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(v.id, file);
                      e.target.value = '';
                    }}
                    className="hidden"
                    disabled={isUploading}
                  />
                </label>

                {isUploaded && (
                  <button
                    type="button"
                    onClick={() => openViewer(v)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] px-2.5 py-2 text-xs font-medium text-[var(--adm-fg)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Eye size={13} />
                    <span>View Brochure</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Clean Scrollable Brochure Modal */}
      {viewingVehicle && viewingVehicle.brochureUrl && (
        <AdminModal
          title={`${viewingVehicle.name} · Brochure`}
          onClose={() => setViewingVehicle(null)}
          maxWidth="max-w-4xl"
        >
          <div className="flex flex-col">
            <div className="px-5 py-2.5 border-b border-[var(--adm-border)] flex flex-wrap items-center justify-between gap-2 bg-[var(--adm-surface-muted)]">
              <span className="text-xs font-mono text-[var(--adm-fg-muted)] truncate max-w-md">
                {viewingVehicle.brochureUrl}
              </span>

              <div className="flex items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors">
                  <Upload size={12} />
                  <span>{uploadingId === viewingVehicle.id ? 'Uploading...' : 'Replace PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(viewingVehicle.id, file);
                      e.target.value = '';
                    }}
                    className="hidden"
                    disabled={uploadingId === viewingVehicle.id}
                  />
                </label>

                {viewerStatus === 'ready' && (
                  <a
                    href={viewingVehicle.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--adm-border-strong)] bg-[var(--adm-surface)] hover:bg-[var(--adm-hover)] px-2.5 py-1.5 text-xs font-medium text-[var(--adm-fg)]"
                  >
                    <ExternalLink size={12} />
                    <span>Open</span>
                  </a>
                )}

                <button
                  type="button"
                  disabled={removing}
                  onClick={() => {
                    if (confirmRemove) {
                      handleRemoveBrochure(viewingVehicle);
                    } else {
                      setConfirmRemove(true);
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                    confirmRemove
                      ? 'border-transparent bg-red-600 hover:bg-red-700 text-white'
                      : 'border-red-500/25 bg-red-500/10 hover:bg-red-500/20 text-red-600'
                  }`}
                >
                  <Trash2 size={12} />
                  <span>
                    {removing ? 'Removing...' : confirmRemove ? 'Confirm Remove' : 'Remove'}
                  </span>
                </button>
              </div>
            </div>

            <div className="h-[72vh] overflow-y-auto bg-[var(--adm-bg)]">
              {viewerStatus === 'loading' ? (
                <div className="h-full flex items-center justify-center text-sm text-[var(--adm-fg-muted)]">
                  Loading brochure...
                </div>
              ) : viewerStatus === 'missing' ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                  <FileText size={32} className="text-[var(--adm-fg-subtle)]" />
                  <div className="text-sm font-medium text-[var(--adm-fg)]">
                    PDF file not uploaded yet
                  </div>
                  <p className="text-xs text-[var(--adm-fg-muted)] max-w-sm">
                    Use <strong>Replace PDF</strong> above to upload the brochure for{' '}
                    {viewingVehicle.name}.
                  </p>
                </div>
              ) : (
                <iframe
                  src={viewingVehicle.brochureUrl}
                  title={`${viewingVehicle.name} Brochure`}
                  className="w-full h-full border-0"
                />
              )}
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
