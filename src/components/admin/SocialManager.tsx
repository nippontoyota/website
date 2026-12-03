"use client";

import { useState } from 'react';
import {
  Plus,
  Trash2,
  ExternalLink,
  Share2,
} from 'lucide-react';
import { SocialLink, SocialPlatform } from '@/lib/types/admin';
import SocialIcon, { PLATFORM_CONFIG } from './SocialIcon';
import { toast } from '@/lib/toast';
import { AdminButton, AdminConfirmModal, AdminModal, AdminPageHeader } from './AdminUI';

interface SocialManagerProps {
  initialSocialLinks: SocialLink[];
}

const AVAILABLE_PLATFORMS: SocialPlatform[] = [
  'instagram',
  'facebook',
  'youtube',
  'whatsapp',
  'x',
  'linkedin',
  'threads',
  'custom',
];

export default function SocialManager({ initialSocialLinks }: SocialManagerProps) {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(initialSocialLinks);
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  // Add New Channel Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [platform, setPlatform] = useState<SocialPlatform>('instagram');
  const [label, setLabel] = useState('Instagram');
  const [url, setUrl] = useState(PLATFORM_CONFIG.instagram.placeholder);
  const [handle, setHandle] = useState('@nippon.toyota');
  const [adding, setAdding] = useState(false);
  const [deletingLink, setDeletingLink] = useState<SocialLink | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openAddModal = () => {
    setPlatform('instagram');
    setLabel('Instagram');
    setUrl(PLATFORM_CONFIG.instagram.placeholder);
    setHandle('@nippon.toyota');
    setIsAddOpen(true);
  };

  const handlePlatformChange = (p: SocialPlatform) => {
    setPlatform(p);
    const cfg = PLATFORM_CONFIG[p];
    setLabel(cfg.name);
    setUrl(cfg.placeholder);
    if (p === 'whatsapp') setHandle('+91 99461 01111');
    else if (p === 'facebook') setHandle('Nippon Toyota Kerala');
    else if (p === 'linkedin') setHandle('Nippon Toyota');
    else setHandle('@nippon.toyota');
  };

  const handleToggle = async (link: SocialLink) => {
    const nextEnabled = !link.enabled;
    const updated = { ...link, enabled: nextEnabled };
    setSocialLinks((prev) => prev.map((s) => (s.id === link.id ? updated : s)));

    try {
      const res = await fetch('/api/admin/socials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: link.id, enabled: nextEnabled }),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(nextEnabled ? `${link.label} enabled` : `${link.label} hidden`);
    } catch (err) {
      console.error(err);
      toast.error(`Failed to update ${link.label}`);
      setSocialLinks(socialLinks);
    }
  };

  const handleInlineSave = async (link: SocialLink) => {
    const nextUrl = (draftUrls[link.id] ?? link.url).trim();
    if (!nextUrl) {
      toast.error('Please enter a valid URL');
      return;
    }

    setSavingId(link.id);
    try {
      const res = await fetch('/api/admin/socials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: link.id, url: nextUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');

      setSocialLinks((prev) =>
        prev.map((s) => (s.id === link.id ? (data.socialLink || { ...s, url: nextUrl }) : s))
      );
      setDraftUrls((prev) => {
        const next = { ...prev };
        delete next[link.id];
        return next;
      });
      toast.success(`Saved ${link.label}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Could not save ${link.label}`);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = (link: SocialLink) => {
    setDeletingLink(link);
  };

  const confirmDelete = async () => {
    if (!deletingLink) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/socials?id=${encodeURIComponent(deletingLink.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to remove');

      setSocialLinks((prev) => prev.filter((s) => s.id !== deletingLink.id));
      toast.success(`Removed ${deletingLink.label}`);
      setDeletingLink(null);
    } catch (err) {
      console.error(err);
      toast.error(`Could not remove ${deletingLink.label}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast.error('URL is required.');
      return;
    }

    setAdding(true);
    try {
      const res = await fetch('/api/admin/socials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform,
          label: label || PLATFORM_CONFIG[platform].name,
          url: url.trim(),
          handle,
          enabled: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add');

      setSocialLinks((prev) => [...prev, data.socialLink]);
      toast.success(`Added ${label}`);
      setIsAddOpen(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setAdding(false);
    }
  };

  const activeCount = socialLinks.filter((s) => s.enabled).length;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={`Social Links (${activeCount}/${socialLinks.length} live)`}
        actions={
          <AdminButton onClick={openAddModal}>
            <Plus size={15} />
            <span>Add Channel</span>
          </AdminButton>
        }
      />

      {socialLinks.length === 0 ? (
        <div className="adm-surface rounded-xl p-12 text-center space-y-2">
          <Share2 size={28} className="mx-auto text-[var(--adm-fg-subtle)]" />
          <h3 className="text-base font-semibold text-[var(--adm-fg)]">No Social Links</h3>
          <p className="text-sm text-[var(--adm-fg-muted)] max-w-sm mx-auto">
            Add Instagram, WhatsApp, Facebook, or YouTube links to display on the website.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {socialLinks.map((link) => {
            const cfg = PLATFORM_CONFIG[link.platform] || PLATFORM_CONFIG.custom;
            const currentUrl = draftUrls[link.id] ?? link.url;
            const isDirty = currentUrl.trim() !== link.url;
            const isSaving = savingId === link.id;

            return (
              <form
                key={link.id}
                onSubmit={(e) => {
                  e.preventDefault();
                  handleInlineSave(link);
                }}
                className="adm-surface rounded-xl p-4 flex flex-col justify-between gap-3.5 hover:border-[var(--adm-border-strong)] transition-colors"
              >
                <div className="space-y-3">
                  {/* Top Row: Icon + Name + Green Switch */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 text-[var(--adm-fg)]">
                      <SocialIcon platform={link.platform} size={26} />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[var(--adm-fg)] truncate">
                          {link.label}
                        </h3>
                        {link.label.trim().toLowerCase() !== cfg.name.toLowerCase() && (
                          <span className="text-[11px] text-[var(--adm-fg-subtle)] block truncate">
                            {cfg.name}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggle(link)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors p-0.5 ${
                        link.enabled ? 'bg-emerald-500' : 'bg-[var(--adm-border-strong)]'
                      }`}
                      title={link.enabled ? 'Turn off' : 'Turn on'}
                      role="switch"
                      aria-checked={link.enabled}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          link.enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Direct Inline URL Input */}
                  <div>
                    <input
                      type="url"
                      required
                      value={currentUrl}
                      onChange={(e) =>
                        setDraftUrls((prev) => ({ ...prev, [link.id]: e.target.value }))
                      }
                      placeholder={cfg.placeholder}
                      className="adm-input w-full px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Bottom Bar: Open + Delete + Green Save */}
                <div className="pt-2.5 border-t border-[var(--adm-border)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-[var(--adm-fg)] hover:bg-[var(--adm-hover)]"
                      title="Open link"
                    >
                      <ExternalLink size={13} />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(link)}
                      className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                      title="Delete channel"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className={`inline-flex items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-medium text-white transition-all cursor-pointer disabled:opacity-50 ${
                      isDirty
                        ? 'bg-emerald-600 hover:bg-emerald-700 shadow-xs'
                        : 'bg-emerald-600/85 hover:bg-emerald-600'
                    }`}
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            );
          })}
        </div>
      )}

      {/* Simple Add Channel Modal */}
      {isAddOpen && (
        <AdminModal
          title="Add Social Link"
          onClose={() => setIsAddOpen(false)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleAddChannel} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-2">
                Platform
              </label>
              <div className="grid grid-cols-4 gap-2">
                {AVAILABLE_PLATFORMS.map((p) => {
                  const isSelected = platform === p;
                  const cfg = PLATFORM_CONFIG[p];
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePlatformChange(p)}
                      className={`p-2 rounded-lg border text-xs font-medium flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                          : 'border-[var(--adm-border)] text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
                      }`}
                    >
                      <SocialIcon platform={p} size={20} />
                      <span className="text-[11px] truncate max-w-full">{cfg.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                URL
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={PLATFORM_CONFIG[platform]?.placeholder || 'https://...'}
                className="adm-input w-full px-3.5 py-2.5 text-sm font-mono"
                autoFocus
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <AdminButton type="button" variant="secondary" onClick={() => setIsAddOpen(false)}>
                Cancel
              </AdminButton>
              <AdminButton type="submit" variant="success" disabled={adding}>
                {adding ? 'Saving...' : 'Save'}
              </AdminButton>
            </div>
          </form>
        </AdminModal>
      )}

      <AdminConfirmModal
        open={Boolean(deletingLink)}
        title={`Remove ${deletingLink?.label || 'channel'}?`}
        message="This channel will be removed from your social links."
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingLink(null)}
      />
    </div>
  );
}
