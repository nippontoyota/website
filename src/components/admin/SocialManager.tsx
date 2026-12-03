"use client";

import { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Save,
  Share2,
} from 'lucide-react';
import { SocialLink, SocialPlatform } from '@/lib/types/admin';
import SocialIcon, { PLATFORM_CONFIG } from './SocialIcon';
import { toast } from '@/lib/toast';
import { AdminBadge, AdminButton, AdminModal, AdminPageHeader } from './AdminUI';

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

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<SocialLink | null>(null);

  const [platform, setPlatform] = useState<SocialPlatform>('instagram');
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [handle, setHandle] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const openAddModal = () => {
    setEditingLink(null);
    setPlatform('instagram');
    setLabel('Instagram');
    setUrl(PLATFORM_CONFIG.instagram.placeholder);
    setHandle('@nippon.toyota');
    setEnabled(true);
    setIsModalOpen(true);
  };

  const openEditModal = (link: SocialLink) => {
    setEditingLink(link);
    setPlatform(link.platform);
    setLabel(link.label);
    setUrl(link.url);
    setHandle(link.handle || '');
    setEnabled(link.enabled);
    setIsModalOpen(true);
  };

  const handlePlatformChange = (p: SocialPlatform) => {
    setPlatform(p);
    if (!editingLink) {
      const cfg = PLATFORM_CONFIG[p];
      setLabel(cfg.name);
      setUrl(cfg.placeholder);
      if (p === 'whatsapp') setHandle('+91 99461 01111');
      else if (p === 'facebook') setHandle('Nippon Toyota Kerala');
      else if (p === 'linkedin') setHandle('Nippon Toyota');
      else setHandle('@nippon.toyota');
    }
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

  const handleDelete = async (link: SocialLink) => {
    if (!window.confirm(`Remove ${link.label}?`)) return;

    try {
      const res = await fetch(`/api/admin/socials?id=${encodeURIComponent(link.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to remove');

      setSocialLinks((prev) => prev.filter((s) => s.id !== link.id));
      toast.success(`Removed ${link.label}`);
    } catch (err) {
      console.error(err);
      toast.error(`Could not remove ${link.label}`);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !url.trim()) {
      toast.error('Label and URL are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingLink) {
        const res = await fetch('/api/admin/socials', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingLink.id,
            platform,
            label,
            url,
            handle,
            enabled,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update');

        setSocialLinks((prev) =>
          prev.map((s) => (s.id === editingLink.id ? data.socialLink : s))
        );
        toast.success(`Updated ${label}`);
      } else {
        const res = await fetch('/api/admin/socials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            platform,
            label,
            url,
            handle,
            enabled,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add');

        setSocialLinks((prev) => [...prev, data.socialLink]);
        toast.success(`Added ${label}`);
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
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

            return (
              <div
                key={link.id}
                onClick={() => openEditModal(link)}
                className="adm-surface adm-card-interactive rounded-xl p-4 sm:p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg adm-surface-muted flex items-center justify-center text-[var(--adm-fg)] shrink-0">
                        <SocialIcon platform={link.platform} size={20} />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs text-[var(--adm-fg-subtle)] block">
                          {cfg.name}
                        </span>
                        <h3 className="text-sm font-semibold text-[var(--adm-fg)] truncate">
                          {link.label}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggle(link);
                      }}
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

                  <div className="adm-surface-muted rounded-lg p-3 space-y-1 mb-3.5 text-xs">
                    {link.handle && (
                      <div className="font-medium text-[var(--adm-fg)] truncate">
                        {link.handle}
                      </div>
                    )}
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[var(--adm-fg-muted)] hover:text-[#eb0a1e] hover:underline flex items-center gap-1 truncate"
                    >
                      <span className="truncate">{link.url}</span>
                      <ExternalLink size={11} className="shrink-0" />
                    </a>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--adm-border)] flex items-center justify-between">
                  <AdminBadge tone={link.enabled ? 'success' : 'neutral'}>
                    {link.enabled ? 'Live' : 'Hidden'}
                  </AdminBadge>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-[var(--adm-fg-subtle)] group-hover:text-[var(--adm-fg)] inline-flex items-center gap-1 transition-colors">
                      <Edit3 size={12} />
                      <span>Edit</span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(link);
                      }}
                      className="p-1.5 rounded-lg text-[var(--adm-fg-subtle)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                      title="Delete channel"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <AdminModal
          title={editingLink ? `Edit ${editingLink.label}` : 'Add Social Channel'}
          subtitle="Link will appear in the website footer when enabled."
          onClose={() => setIsModalOpen(false)}
        >
          <form onSubmit={handleSave} className="p-6 space-y-4">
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
                      className={`p-2.5 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#eb0a1e] bg-[var(--adm-nav-active-bg)] text-[#eb0a1e]'
                          : 'border-[var(--adm-border)] text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
                      }`}
                    >
                      <SocialIcon platform={p} size={17} />
                      <span className="text-[11px] truncate max-w-full">{cfg.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Label *
                </label>
                <input
                  type="text"
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Instagram"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Handle
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="@nippon.toyota"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                URL *
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={PLATFORM_CONFIG[platform]?.placeholder || 'https://...'}
                className="adm-input w-full px-3.5 py-2 text-xs font-mono"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[var(--adm-fg)] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#eb0a1e]"
              />
              <span>Show on live website</span>
            </label>

            <div className="pt-4 border-t border-[var(--adm-border)] flex items-center justify-end gap-2.5">
              <AdminButton type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </AdminButton>
              <AdminButton type="submit" disabled={saving}>
                <Save size={14} />
                <span>{saving ? 'Saving...' : editingLink ? 'Save Channel' : 'Add Channel'}</span>
              </AdminButton>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
