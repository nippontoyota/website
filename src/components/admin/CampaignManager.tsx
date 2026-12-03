"use client";

import { useState } from 'react';
import {
  Save,
  Megaphone,
  Gift,
  LayoutGrid,
  Gauge,
  ShieldCheck,
  FileSpreadsheet,
  FileText,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import { HeroActionCard, CampaignSettings } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminBadge, AdminButton, AdminPageHeader } from './AdminUI';

interface CampaignManagerProps {
  initialHeroCards: HeroActionCard[];
  initialCampaigns: CampaignSettings;
}

const INTENT_ICONS: Record<string, LucideIcon> = {
  TEST_DRIVE: Gauge,
  EXCHANGE: ShieldCheck,
  PRICE_LIST: FileSpreadsheet,
  BROCHURE: FileText,
};

export default function CampaignManager({
  initialHeroCards,
  initialCampaigns,
}: CampaignManagerProps) {
  const [heroCards, setHeroCards] = useState<HeroActionCard[]>(initialHeroCards);
  const [campaigns, setCampaigns] = useState<CampaignSettings>(initialCampaigns);
  const [activeTab, setActiveTab] = useState<'hero' | 'announcement' | 'exit'>('hero');
  const [editingCardId, setEditingCardId] = useState<string>(heroCards[0]?.id || 'exchange');
  const [saving, setSaving] = useState(false);

  const currentCard = heroCards.find((c) => c.id === editingCardId) || heroCards[0];

  const updateCurrentCard = <K extends keyof HeroActionCard>(field: K, value: HeroActionCard[K]) => {
    setHeroCards((prev) =>
      prev.map((c) => (c.id === currentCard.id ? { ...c, [field]: value } : c))
    );
  };

  const handleSaveHeroCards = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'heroCards', heroCards }),
      });
      if (!res.ok) throw new Error('Failed to save hero cards');
      toast.success('Homepage hero cards updated');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save hero cards');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAnnouncement = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'announcementBar', announcementBar: campaigns.announcementBar }),
      });
      if (!res.ok) throw new Error('Failed to save announcement bar');
      toast.success('Top announcement bar saved');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save announcement bar');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveExitIntent = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'exitIntentOffer', exitIntentOffer: campaigns.exitIntentOffer }),
      });
      if (!res.ok) throw new Error('Failed to save exit offer');
      toast.success('Exit popup offer saved');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save exit offer');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAnnouncement = async (enabled: boolean) => {
    const nextAnnouncement = { ...campaigns.announcementBar, enabled };
    setCampaigns({ ...campaigns, announcementBar: nextAnnouncement });
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'announcementBar', announcementBar: nextAnnouncement }),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(enabled ? 'Announcement bar enabled' : 'Announcement bar hidden');
    } catch (err) {
      console.error(err);
      toast.error('Could not toggle announcement bar');
      setCampaigns(campaigns);
    }
  };

  const handleToggleExitIntent = async (enabled: boolean) => {
    const nextExit = { ...campaigns.exitIntentOffer, enabled };
    setCampaigns({ ...campaigns, exitIntentOffer: nextExit });
    try {
      const res = await fetch('/api/admin/campaigns', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'exitIntentOffer', exitIntentOffer: nextExit }),
      });
      if (!res.ok) throw new Error('Failed to update');
      toast.success(enabled ? 'Exit popup enabled' : 'Exit popup hidden');
    } catch (err) {
      console.error(err);
      toast.error('Could not toggle exit popup');
      setCampaigns(campaigns);
    }
  };

  const IconComponent = INTENT_ICONS[currentCard.intent] || Gauge;

  const saveAction =
    activeTab === 'hero'
      ? handleSaveHeroCards
      : activeTab === 'announcement'
      ? handleSaveAnnouncement
      : handleSaveExitIntent;

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Hero & Banners"
        actions={
          <AdminButton onClick={saveAction} disabled={saving}>
            <Save size={14} />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </AdminButton>
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--adm-border)] overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('hero')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'hero'
              ? 'border-[#eb0a1e] text-[#eb0a1e]'
              : 'border-transparent text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
          }`}
        >
          <LayoutGrid size={15} />
          <span>Hero Cards (4)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('announcement')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'announcement'
              ? 'border-[#eb0a1e] text-[#eb0a1e]'
              : 'border-transparent text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
          }`}
        >
          <Megaphone size={15} />
          <span>Top Announcement</span>
          <AdminBadge tone={campaigns.announcementBar.enabled ? 'success' : 'neutral'}>
            {campaigns.announcementBar.enabled ? 'Live' : 'Off'}
          </AdminBadge>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('exit')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'exit'
              ? 'border-[#eb0a1e] text-[#eb0a1e]'
              : 'border-transparent text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
          }`}
        >
          <Gift size={15} />
          <span>Exit Offer Popup</span>
          <AdminBadge tone={campaigns.exitIntentOffer.enabled ? 'success' : 'neutral'}>
            {campaigns.exitIntentOffer.enabled ? 'Live' : 'Off'}
          </AdminBadge>
        </button>
      </div>

      {/* TAB 1: HERO CARDS */}
      {activeTab === 'hero' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Card List */}
          <div className="lg:col-span-4 space-y-2.5">
            {heroCards.map((card) => {
              const isSelected = card.id === currentCard.id;
              const Icon = INTENT_ICONS[card.intent] || Gauge;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setEditingCardId(card.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-[#eb0a1e] bg-[var(--adm-nav-active-bg)]'
                      : 'adm-surface hover:border-[var(--adm-border-strong)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg adm-surface-muted flex items-center justify-center text-[#eb0a1e] shrink-0">
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--adm-fg)] truncate">
                        {card.title}
                      </div>
                      <div className="text-xs text-[var(--adm-fg-subtle)] truncate">
                        {card.tag}
                      </div>
                    </div>
                  </div>

                  <AdminBadge tone={card.enabled ? 'success' : 'neutral'}>
                    {card.enabled ? 'Live' : 'Hidden'}
                  </AdminBadge>
                </button>
              );
            })}
          </div>

          {/* Focused Editor + Live Preview */}
          <div className="lg:col-span-8 space-y-5">
            <div className="adm-surface rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--adm-border)]">
                <div className="flex items-center gap-2.5">
                  <IconComponent size={18} className="text-[#eb0a1e]" />
                  <h2 className="text-base font-semibold text-[var(--adm-fg)]">
                    Edit &ldquo;{currentCard.title}&rdquo;
                  </h2>
                </div>

                <label className="flex items-center gap-2 text-sm text-[var(--adm-fg)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentCard.enabled}
                    onChange={(e) => updateCurrentCard('enabled', e.target.checked)}
                    className="w-4 h-4 accent-[#eb0a1e]"
                  />
                  <span>Show on homepage</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                    Small Eyebrow Label
                  </label>
                  <input
                    type="text"
                    value={currentCard.tag}
                    onChange={(e) => updateCurrentCard('tag', e.target.value)}
                    placeholder="e.g. Toyota U-Trust"
                    className="adm-input w-full px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                    Card Title
                  </label>
                  <input
                    type="text"
                    value={currentCard.title}
                    onChange={(e) => updateCurrentCard('title', e.target.value)}
                    placeholder="e.g. Exchange & Upgrade"
                    className="adm-input w-full px-3.5 py-2 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Short Description (1 sentence shown on desktop)
                </label>
                <textarea
                  rows={2}
                  value={currentCard.description}
                  onChange={(e) => updateCurrentCard('description', e.target.value)}
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1.5">
                  Action Link Text
                </label>
                <input
                  type="text"
                  value={currentCard.cta}
                  onChange={(e) => updateCurrentCard('cta', e.target.value)}
                  placeholder="e.g. Request Valuation"
                  className="adm-input w-full px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            {/* Live Card Preview */}
            <div className="adm-surface-muted rounded-xl p-5">
              <span className="text-xs font-medium text-[var(--adm-fg-subtle)] block mb-3">
                Homepage Card Preview
              </span>
              <div className="max-w-xs rounded-2xl bg-zinc-950 text-white p-5 border border-white/15">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/50 mb-3">
                  <IconComponent size={16} className="text-white/80" />
                  <span>{currentCard.tag}</span>
                </div>
                <div className="text-base font-semibold tracking-tight">{currentCard.title}</div>
                <p className="text-xs text-white/60 mt-1.5 line-clamp-2">{currentCard.description}</p>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/80">
                  <span>{currentCard.cta}</span>
                  <ArrowRight size={13} className="text-[#eb0a1e]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENT BAR */}
      {activeTab === 'announcement' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 adm-surface rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--adm-border)]">
              <h2 className="text-sm font-semibold text-[var(--adm-fg)]">Top Announcement Bar</h2>

              <button
                type="button"
                onClick={() => handleToggleAnnouncement(!campaigns.announcementBar.enabled)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer p-0.5 ${
                  campaigns.announcementBar.enabled ? 'bg-emerald-500' : 'bg-[var(--adm-border-strong)]'
                }`}
                role="switch"
                aria-checked={campaigns.announcementBar.enabled}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    campaigns.announcementBar.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1">
                  Badge (optional)
                </label>
                <input
                  type="text"
                  value={campaigns.announcementBar.badge || ''}
                  onChange={(e) =>
                    setCampaigns({
                      ...campaigns,
                      announcementBar: { ...campaigns.announcementBar, badge: e.target.value },
                    })
                  }
                  placeholder="e.g. New Launch"
                  className="adm-input w-full px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1">
                  Link URL (optional)
                </label>
                <input
                  type="text"
                  value={campaigns.announcementBar.link || ''}
                  onChange={(e) =>
                    setCampaigns({
                      ...campaigns,
                      announcementBar: { ...campaigns.announcementBar, link: e.target.value },
                    })
                  }
                  placeholder="/contact"
                  className="adm-input w-full px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1">
                Message
              </label>
              <textarea
                rows={2}
                value={campaigns.announcementBar.text}
                onChange={(e) =>
                  setCampaigns({
                    ...campaigns,
                    announcementBar: { ...campaigns.announcementBar, text: e.target.value },
                  })
                }
                className="adm-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="lg:col-span-5 adm-surface-muted rounded-xl p-5 space-y-3">
            <span className="text-xs font-medium text-[var(--adm-fg-subtle)] block">
              Live Preview ({campaigns.announcementBar.enabled ? 'Visible' : 'Hidden'})
            </span>
            <div className="rounded-lg py-2.5 px-4 bg-[#eb0a1e] text-white text-xs flex items-center justify-center gap-2 text-center">
              {campaigns.announcementBar.badge && (
                <span className="px-1.5 py-0.5 rounded bg-black/25 font-semibold uppercase text-[10px]">
                  {campaigns.announcementBar.badge}
                </span>
              )}
              <span>{campaigns.announcementBar.text}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXIT OFFER */}
      {activeTab === 'exit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 adm-surface rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--adm-border)]">
              <h2 className="text-sm font-semibold text-[var(--adm-fg)]">Exit Offer Popup</h2>

              <button
                type="button"
                onClick={() => handleToggleExitIntent(!campaigns.exitIntentOffer.enabled)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer p-0.5 ${
                  campaigns.exitIntentOffer.enabled ? 'bg-emerald-500' : 'bg-[var(--adm-border-strong)]'
                }`}
                role="switch"
                aria-checked={campaigns.exitIntentOffer.enabled}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    campaigns.exitIntentOffer.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1">
                  Offer Amount
                </label>
                <input
                  type="text"
                  value={campaigns.exitIntentOffer.voucherAmount}
                  onChange={(e) =>
                    setCampaigns({
                      ...campaigns,
                      exitIntentOffer: { ...campaigns.exitIntentOffer, voucherAmount: e.target.value },
                    })
                  }
                  placeholder="₹25,000"
                  className="adm-input w-full px-3 py-2 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={campaigns.exitIntentOffer.headline}
                  onChange={(e) =>
                    setCampaigns({
                      ...campaigns,
                      exitIntentOffer: { ...campaigns.exitIntentOffer, headline: e.target.value },
                    })
                  }
                  className="adm-input w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)] mb-1">
                Subtitle
              </label>
              <textarea
                rows={2}
                value={campaigns.exitIntentOffer.subheadline}
                onChange={(e) =>
                  setCampaigns({
                    ...campaigns,
                    exitIntentOffer: { ...campaigns.exitIntentOffer, subheadline: e.target.value },
                  })
                }
                className="adm-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[var(--adm-fg-muted)]">
                Key Bullet Points
              </label>
              {campaigns.exitIntentOffer.perkDetails.map((perk, pIdx) => (
                <input
                  key={pIdx}
                  type="text"
                  value={perk}
                  onChange={(e) => {
                    const next = [...campaigns.exitIntentOffer.perkDetails];
                    next[pIdx] = e.target.value;
                    setCampaigns({
                      ...campaigns,
                      exitIntentOffer: { ...campaigns.exitIntentOffer, perkDetails: next },
                    });
                  }}
                  className="adm-input w-full px-3 py-1.5 text-sm"
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 adm-surface-muted rounded-xl p-5 space-y-3">
            <span className="text-xs font-medium text-[var(--adm-fg-subtle)] block">
              Popup Preview ({campaigns.exitIntentOffer.enabled ? 'Active' : 'Hidden'})
            </span>
            <div className="rounded-xl bg-zinc-950 text-white p-5 border border-white/15 space-y-2">
              <span className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[#eb0a1e]">
                {campaigns.exitIntentOffer.voucherAmount}
              </span>
              <h3 className="text-base font-semibold">{campaigns.exitIntentOffer.headline}</h3>
              <p className="text-xs text-white/65">{campaigns.exitIntentOffer.subheadline}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
