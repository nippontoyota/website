"use client";

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  Monitor,
  Pencil,
  Phone,
  Smartphone,
  Upload,
  Check,
  Link2,
} from 'lucide-react';
import type {
  CampaignSettings,
  HeroActionCard,
  SiteContentConfig,
  SocialLink,
  VehicleModel,
} from '@/lib/types/admin';
import { formatVehicleTitle, getSwatchStyle } from '@/data/showcaseCatalog';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteContent';
import { toast } from '@/lib/toast';
import { AdminButton } from './AdminUI';
import SocialIcon from './SocialIcon';

interface VisualEditorProps {
  initialSiteContent: SiteContentConfig;
  initialHeroCards: HeroActionCard[];
  initialAnnouncement: CampaignSettings['announcementBar'];
  initialVehicles: VehicleModel[];
  initialSocials: SocialLink[];
}

interface EditableTextProps {
  value: string;
  onChange: (next: string) => void;
  multiline?: boolean;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  darkSurface?: boolean;
  label?: string;
}

function EditableText({
  value,
  onChange,
  multiline = false,
  className = '',
  inputClassName = '',
  placeholder = 'Click to edit...',
  darkSurface = false,
  label,
}: EditableTextProps) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    const sharedInputClass = `w-full rounded-lg px-2 py-1 outline-none ring-2 ring-[#e30a1e] transition-all ${
      darkSurface
        ? 'bg-zinc-900 text-white placeholder-zinc-400'
        : 'bg-white text-[#18181b] placeholder-zinc-400 shadow-sm'
    } ${inputClassName}`;

    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setEditing(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setEditing(false);
          }}
          placeholder={placeholder}
          className={sharedInputClass}
        />
      );
    }

    return (
      <input
        type="text"
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setEditing(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') setEditing(false);
        }}
        placeholder={placeholder}
        className={sharedInputClass}
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      title={label ? `Click to edit ${label}` : 'Click to edit inline'}
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setEditing(true);
        }
      }}
      className={`group/edit relative inline-block cursor-text rounded-md transition-all outline-1 outline-dashed outline-transparent hover:outline-[#e30a1e]/60 ${
        darkSurface ? 'hover:bg-white/10' : 'hover:bg-[#e30a1e]/[0.05]'
      } ${className}`}
    >
      {value || <span className="opacity-50 italic">{placeholder}</span>}
      <span className="pointer-events-none ml-1.5 inline-flex items-center opacity-0 group-hover/edit:opacity-100 transition-opacity align-middle">
        <Pencil size={10} className="text-[#e30a1e]" />
      </span>
    </span>
  );
}

export default function VisualEditor({
  initialSiteContent,
  initialHeroCards,
  initialAnnouncement,
  initialVehicles,
  initialSocials,
}: VisualEditorProps) {
  const [savedSnapshot, setSavedSnapshot] = useState({
    siteContent: initialSiteContent,
    heroCards: initialHeroCards,
    announcement: initialAnnouncement,
    vehicles: initialVehicles,
  });

  const [siteContent, setSiteContent] = useState<SiteContentConfig>(initialSiteContent);
  const [heroCards, setHeroCards] = useState<HeroActionCard[]>(initialHeroCards);
  const [announcement, setAnnouncement] =
    useState<CampaignSettings['announcementBar']>(initialAnnouncement);
  const [vehicles, setVehicles] = useState<VehicleModel[]>(initialVehicles);

  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [publishing, setPublishing] = useState(false);
  const [showHeroUrlBar, setShowHeroUrlBar] = useState(false);
  const [uploadingMediaKey, setUploadingMediaKey] = useState<string | null>(null);

  const isDirty = useMemo(() => {
    return (
      JSON.stringify(siteContent) !== JSON.stringify(savedSnapshot.siteContent) ||
      JSON.stringify(heroCards) !== JSON.stringify(savedSnapshot.heroCards) ||
      JSON.stringify(announcement) !== JSON.stringify(savedSnapshot.announcement) ||
      JSON.stringify(vehicles) !== JSON.stringify(savedSnapshot.vehicles)
    );
  }, [siteContent, heroCards, announcement, vehicles, savedSnapshot]);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const changedVehicles = vehicles.filter((v, i) => {
        const orig = savedSnapshot.vehicles[i];
        if (!orig) return true;
        return (
          v.name !== orig.name ||
          v.badge !== orig.badge ||
          v.exShowroomRange !== orig.exShowroomRange ||
          v.onRoadKochiRange !== orig.onRoadKochiRange ||
          v.image !== orig.image
        );
      });

      const res = await fetch('/api/admin/visual-editor', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteContent,
          heroCards,
          announcementBar: announcement,
          vehicleUpdates: changedVehicles.map((v) => ({
            id: v.id,
            name: v.name,
            badge: v.badge,
            exShowroomRange: v.exShowroomRange,
            onRoadKochiRange: v.onRoadKochiRange,
            image: v.image,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Publish failed');

      setSavedSnapshot({
        siteContent,
        heroCards,
        announcement,
        vehicles,
      });
      toast.success('Live website updated');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to publish changes');
    } finally {
      setPublishing(false);
    }
  };

  const uploadAsset = async (
    file: File,
    type: 'vehicles' | 'media',
    key: string,
    onSuccess: (url: string) => void
  ) => {
    setUploadingMediaKey(key);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Upload failed');
      }
      onSuccess(data.url);
      toast.success('Media ready — click Publish to save');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingMediaKey(null);
    }
  };

  const updateHeroCardField = (
    id: string,
    field: keyof HeroActionCard,
    val: string | boolean
  ) => {
    setHeroCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: val } : c))
    );
  };

  const updateVehicleField = (
    id: string,
    field: 'name' | 'badge' | 'exShowroomRange' | 'image',
    val: string | null
  ) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: val } : v))
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Studio Bar */}
      <div className="sticky -top-4 sm:-top-5 lg:-top-6 z-30 adm-surface rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--adm-fg)]">
          Visual Editor
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          {/* Desktop vs Mobile Toggle */}
          <div className="inline-flex items-center rounded-xl p-0.5 adm-surface-muted">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-[var(--adm-surface)] text-[var(--adm-fg)] shadow-xs border border-[var(--adm-border)]'
                  : 'text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
              }`}
            >
              <Monitor size={13} />
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-[var(--adm-surface)] text-[var(--adm-fg)] shadow-xs border border-[var(--adm-border)]'
                  : 'text-[var(--adm-fg-muted)] hover:text-[var(--adm-fg)]'
              }`}
            >
              <Smartphone size={13} />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          <AdminButton
            type="button"
            variant="success"
            onClick={handlePublish}
            disabled={publishing || !isDirty}
            className="text-xs sm:text-sm"
          >
            {publishing ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            <span>{publishing ? 'Publishing...' : 'Publish'}</span>
          </AdminButton>
        </div>
      </div>

      {/* Live Website Canvas Mirror */}
      <div
        className={`mx-auto rounded-2xl border border-[var(--adm-border-strong)] bg-white text-[#1d1d1f] overflow-hidden shadow-sm transition-all duration-200 ${
          viewport === 'mobile' ? 'max-w-[400px]' : 'w-full'
        }`}
      >
        {/* Top Announcement Strip (Editable Inline + Toggle) */}
        <div
          className={`px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 transition-colors ${
            announcement.enabled
              ? 'bg-[#e30a1e] text-white'
              : 'bg-zinc-100 text-zinc-600 border-b border-zinc-200'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2 flex-1 justify-center min-w-0">
            <span
              className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                announcement.enabled ? 'bg-white/20' : 'bg-zinc-200 text-zinc-700'
              }`}
            >
              <EditableText
                label="announcement badge"
                value={announcement.badge || 'OFFER'}
                onChange={(val) => setAnnouncement({ ...announcement, badge: val })}
                darkSurface={announcement.enabled}
              />
            </span>
            <EditableText
              label="announcement text"
              value={announcement.text}
              onChange={(val) => setAnnouncement({ ...announcement, text: val })}
              darkSurface={announcement.enabled}
              className="font-medium"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setAnnouncement({ ...announcement, enabled: !announcement.enabled })
            }
            className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
              announcement.enabled
                ? 'bg-black/20 hover:bg-black/30 text-white'
                : 'bg-zinc-800 text-white'
            }`}
          >
            {announcement.enabled ? 'Live' : 'Off'}
          </button>
        </div>

        {/* Simulated Storefront Navbar */}
        <div className="border-b border-zinc-200/80 px-5 py-3 flex items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-2">
            <Image
              src="/nippon-toyota.png"
              alt="Nippon Toyota"
              width={26}
              height={20}
              className="h-5 w-auto object-contain"
              unoptimized
            />
            <span className="font-display text-sm font-semibold text-[#18181b]">
              Nippon Toyota
            </span>
          </div>
          {viewport === 'desktop' && (
            <div className="hidden md:flex items-center gap-4 text-xs font-medium text-zinc-600">
              <span className="text-[#18181b] font-semibold">Lineup</span>
              <span>Services</span>
              <span>Used Cars</span>
              <span>About</span>
              <span>Contact</span>
            </div>
          )}
          <span className="rounded-xl bg-[#e30a1e] text-white px-3 py-1.5 text-xs font-medium">
            Test Drive
          </span>
        </div>

        {/* HERO SECTION */}
        <div className="p-4 sm:p-6 space-y-4 bg-white">
          <div className="group/hero relative w-full min-h-[340px] sm:min-h-[400px] rounded-2xl overflow-hidden bg-zinc-900 flex flex-col justify-end">
            <video
              key={siteContent.hero.videoUrl}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              poster={siteContent.hero.posterUrl || '/hero-poster.jpg'}
              className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none"
            >
              <source src={siteContent.hero.videoUrl || '/toyota-video.mp4'} type="video/mp4" />
            </video>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

            {/* Hover-Revealed Inline Hero Media Controls (Zero Popup) */}
            <div
              className={`absolute top-4 right-4 z-20 flex flex-col items-end gap-2 transition-opacity duration-150 ${
                showHeroUrlBar || uploadingMediaKey?.startsWith('hero-')
                  ? 'opacity-100'
                  : 'opacity-0 group-hover/hero:opacity-100 focus-within:opacity-100'
              }`}
            >
              <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-md p-1.5 shadow-lg ring-1 ring-black/10">
                <label
                  title="Choose MP4/WebM video directly from device"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#18181b] hover:bg-zinc-800 text-white px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors"
                >
                  {uploadingMediaKey === 'hero-video' ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Upload size={12} />
                  )}
                  <span>{uploadingMediaKey === 'hero-video' ? 'Uploading...' : 'Change Video'}</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    disabled={uploadingMediaKey === 'hero-video'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        uploadAsset(file, 'media', 'hero-video', (url) =>
                          setSiteContent((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, videoUrl: url },
                          }))
                        );
                      }
                      e.target.value = '';
                    }}
                  />
                </label>

                <label
                  title="Choose poster image directly from device"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-[#18181b] px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors"
                >
                  {uploadingMediaKey === 'hero-poster' ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <ImagePlus size={12} className="text-[#e30a1e]" />
                  )}
                  <span>{uploadingMediaKey === 'hero-poster' ? 'Uploading...' : 'Poster'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingMediaKey === 'hero-poster'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        uploadAsset(file, 'media', 'hero-poster', (url) =>
                          setSiteContent((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, posterUrl: url },
                          }))
                        );
                      }
                      e.target.value = '';
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowHeroUrlBar((o) => !o)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    showHeroUrlBar
                      ? 'bg-[#e30a1e] text-white'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                >
                  <Link2 size={12} />
                  <span>URL</span>
                </button>
              </div>

              {showHeroUrlBar && (
                <div className="w-72 sm:w-80 rounded-xl bg-white/95 backdrop-blur-md p-3 shadow-lg ring-1 ring-black/10 space-y-2 text-[#18181b]">
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-600 mb-1">
                      Video URL (MP4 / CDN)
                    </label>
                    <input
                      type="text"
                      value={siteContent.hero.videoUrl}
                      onChange={(e) =>
                        setSiteContent({
                          ...siteContent,
                          hero: { ...siteContent.hero, videoUrl: e.target.value },
                        })
                      }
                      placeholder="/toyota-video.mp4"
                      className="w-full rounded-lg bg-[#f6f6f8] border border-zinc-200 px-2.5 py-1.5 text-xs font-mono text-[#18181b] outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-600 mb-1">
                      Poster URL
                    </label>
                    <input
                      type="text"
                      value={siteContent.hero.posterUrl}
                      onChange={(e) =>
                        setSiteContent({
                          ...siteContent,
                          hero: { ...siteContent.hero, posterUrl: e.target.value },
                        })
                      }
                      placeholder="/hero-poster.jpg"
                      className="w-full rounded-lg bg-[#f6f6f8] border border-zinc-200 px-2.5 py-1.5 text-xs font-mono text-[#18181b] outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSiteContent((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            videoUrl: DEFAULT_SITE_CONTENT.hero.videoUrl,
                            posterUrl: DEFAULT_SITE_CONTENT.hero.posterUrl,
                          },
                        }))
                      }
                      className="text-[11px] font-medium text-zinc-500 hover:text-[#e30a1e] cursor-pointer"
                    >
                      Reset media
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowHeroUrlBar(false)}
                      className="text-[11px] font-semibold text-[#18181b] hover:text-[#e30a1e] cursor-pointer"
                    >
                      Hide
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative z-10 p-6 sm:p-8 max-w-2xl space-y-2.5">
              <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.025em] text-white leading-tight">
                <EditableText
                  label="hero headline"
                  value={siteContent.hero.headline}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      hero: { ...siteContent.hero, headline: val },
                    })
                  }
                  darkSurface
                  inputClassName="text-2xl sm:text-4xl font-semibold"
                />
              </h2>

              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-lg">
                <EditableText
                  label="hero subheadline"
                  value={siteContent.hero.subheadline}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      hero: { ...siteContent.hero, subheadline: val },
                    })
                  }
                  multiline
                  darkSurface
                />
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-xl bg-white text-[#1d1d1f] px-5 py-2.5 text-sm font-medium shadow-sm">
                  <EditableText
                    label="primary button label"
                    value={siteContent.hero.primaryCtaLabel}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        hero: { ...siteContent.hero, primaryCtaLabel: val },
                      })
                    }
                  />
                  <ArrowRight size={14} />
                </span>
                <span className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-md text-white px-5 py-2.5 text-sm font-medium ring-1 ring-white/25">
                  <EditableText
                    label="secondary button label"
                    value={siteContent.hero.secondaryCtaLabel}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        hero: { ...siteContent.hero, secondaryCtaLabel: val },
                      })
                    }
                    darkSurface
                  />
                </span>
              </div>
            </div>
          </div>

          {/* 4-COLUMN UTILITY STRIP */}
          <div
            className={`grid gap-0 rounded-2xl border border-zinc-200/85 bg-[#fafafa] overflow-hidden divide-zinc-200/80 ${
              viewport === 'mobile'
                ? 'grid-cols-1 divide-y'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x'
            }`}
          >
            {heroCards.map((card) => (
              <div
                key={card.id}
                className={`p-4 lg:p-5 flex flex-col justify-between gap-3 transition-opacity ${
                  card.enabled ? 'bg-[#fafafa] hover:bg-white' : 'bg-zinc-100/70 opacity-55'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium tracking-wide text-zinc-500">
                      <EditableText
                        label="card tag"
                        value={card.tag}
                        onChange={(val) => updateHeroCardField(card.id, 'tag', val)}
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => updateHeroCardField(card.id, 'enabled', !card.enabled)}
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                        card.enabled
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-zinc-200 text-zinc-600'
                      }`}
                    >
                      {card.enabled ? 'Live' : 'Hidden'}
                    </button>
                  </div>

                  <h3 className="font-display text-[15px] font-semibold text-[#18181b]">
                    <EditableText
                      label="card title"
                      value={card.title}
                      onChange={(val) => updateHeroCardField(card.id, 'title', val)}
                    />
                  </h3>

                  <p className="text-xs text-zinc-600 leading-snug">
                    <EditableText
                      label="card description"
                      value={card.description}
                      onChange={(val) => updateHeroCardField(card.id, 'description', val)}
                      multiline
                    />
                  </p>
                </div>

                <div className="text-xs font-medium text-[#18181b] inline-flex items-center gap-1">
                  <EditableText
                    label="card link text"
                    value={card.cta}
                    onChange={(val) => updateHeroCardField(card.id, 'cta', val)}
                  />
                  <ArrowRight size={12} className="text-[#e30a1e]" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MODEL LINEUP SECTION */}
        <div className="px-4 sm:px-6 py-6 border-t border-zinc-100 bg-white space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-zinc-200/70">
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1d1d1f]">
                <EditableText
                  label="lineup heading"
                  value={siteContent.lineup.heading}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      lineup: { ...siteContent.lineup, heading: val },
                    })
                  }
                />
              </h2>
              <span className="text-xs text-zinc-500">{vehicles.length} models</span>
            </div>

            <Link
              href="/team-portal/vehicles"
              className="text-xs font-medium text-zinc-600 hover:text-[#e30a1e]"
            >
              Specs &amp; trims →
            </Link>
          </div>

          <div
            className={`grid gap-3.5 ${
              viewport === 'mobile'
                ? 'grid-cols-1'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            }`}
          >
            {vehicles.map((v) => {
              const isUploading = uploadingMediaKey === `veh-${v.id}`;
              return (
                <div
                  key={v.id}
                  className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 flex flex-col justify-between hover:border-zinc-300 transition-colors group/card"
                >
                  <div>
                    {/* Vehicle Image + Hover Swap Button */}
                    <div className="relative w-full aspect-[16/10] mb-2 rounded-xl bg-[#fafafa] overflow-hidden flex items-center justify-center">
                      {v.badge !== null && v.badge !== '' && (
                        <span className="absolute top-2 left-2 z-10 rounded-md bg-rose-50 text-[#e30a1e] border border-rose-200/80 px-1.5 py-0.5 text-[10px] font-medium">
                          <EditableText
                            label="vehicle badge"
                            value={v.badge}
                            onChange={(val) => updateVehicleField(v.id, 'badge', val || null)}
                          />
                        </span>
                      )}

                      {v.image ? (
                        <Image
                          src={v.image}
                          alt={v.name}
                          fill
                          className="object-contain p-2"
                          unoptimized
                        />
                      ) : (
                        <span className="text-xs text-zinc-400">No image</span>
                      )}

                      <label
                        title="Replace vehicle photo"
                        className="absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 rounded-lg bg-white/95 hover:bg-white border border-zinc-200 px-2 py-1 text-[11px] font-medium text-[#18181b] shadow-sm opacity-0 group-hover/card:opacity-100 transition-opacity cursor-pointer"
                      >
                        {isUploading ? (
                          <Loader2 size={11} className="animate-spin" />
                        ) : (
                          <ImagePlus size={11} className="text-[#e30a1e]" />
                        )}
                        <span>{isUploading ? 'Uploading' : 'Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              uploadAsset(file, 'vehicles', `veh-${v.id}`, (url) =>
                                updateVehicleField(v.id, 'image', url)
                              );
                            }
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>

                    {v.colors?.length > 0 && (
                      <div className="flex items-center justify-center gap-1 mb-2">
                        {v.colors.slice(0, 6).map((c) => (
                          <span
                            key={c.id}
                            className="w-2.5 h-2.5 rounded-[3px] ring-1 ring-black/15"
                            style={getSwatchStyle(c)}
                          />
                        ))}
                      </div>
                    )}

                    <h3 className="font-display text-sm font-semibold text-[#1d1d1f]">
                      <EditableText
                        label="vehicle title"
                        value={formatVehicleTitle(v.name)}
                        onChange={(val) => updateVehicleField(v.id, 'name', val)}
                      />
                    </h3>

                    <div className="mt-0.5 flex items-baseline gap-1.5 text-xs">
                      <EditableText
                        label="ex-showroom price range"
                        value={v.exShowroomRange}
                        onChange={(val) => updateVehicleField(v.id, 'exShowroomRange', val)}
                        className="font-medium text-[#1d1d1f] tabular-nums"
                      />
                      <span className="text-[11px] text-zinc-500">Ex-Showroom</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* REQUEST A CALLBACK BAND */}
        <div className="bg-[#16161a] text-white px-5 sm:px-8 py-10">
          <div
            className={`grid gap-8 items-start ${
              viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
            }`}
          >
            <div className={viewport === 'mobile' ? '' : 'lg:col-span-5'}>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                <EditableText
                  label="callback heading"
                  value={siteContent.callback.heading}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      callback: { ...siteContent.callback, heading: val },
                    })
                  }
                  darkSurface
                />
              </h2>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                <EditableText
                  label="callback subheadline"
                  value={siteContent.callback.subheadline}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      callback: { ...siteContent.callback, subheadline: val },
                    })
                  }
                  multiline
                  darkSurface
                />
              </p>

              <div className="mt-5 pt-4 border-t border-zinc-800 space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5 text-white font-medium">
                  <Phone size={14} className="text-zinc-400" />
                  <EditableText
                    label="sales phone"
                    value={siteContent.callback.phone}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        callback: { ...siteContent.callback, phone: val },
                      })
                    }
                    darkSurface
                  />
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300">
                  <Clock size={14} className="text-zinc-400" />
                  <EditableText
                    label="showroom hours"
                    value={siteContent.callback.hours}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        callback: { ...siteContent.callback, hours: val },
                      })
                    }
                    darkSurface
                  />
                </div>
                <div className="flex items-center gap-2.5 text-zinc-200 font-medium">
                  <MapPin size={14} className="text-zinc-400" />
                  <EditableText
                    label="branches link label"
                    value={siteContent.callback.branchesLabel}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        callback: { ...siteContent.callback, branchesLabel: val },
                      })
                    }
                    darkSurface
                  />
                </div>
              </div>
            </div>

            <div className={viewport === 'mobile' ? '' : 'lg:col-span-7 space-y-3'}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#222227] border border-zinc-700/80 px-4 py-2.5 text-xs text-zinc-400">
                  Full Name input
                </div>
                <div className="rounded-xl bg-[#222227] border border-zinc-700/80 px-4 py-2.5 text-xs text-zinc-400">
                  +91 Mobile Number input
                </div>
              </div>
              <div className="rounded-xl bg-[#222227] border border-zinc-700/80 px-4 py-2.5 text-xs text-zinc-400">
                Select a model dropdown
              </div>
              <div className="w-full rounded-xl bg-[#e30a1e] text-white py-3 px-4 text-xs font-medium flex items-center justify-center gap-1.5">
                <EditableText
                  label="callback CTA button"
                  value={siteContent.callback.ctaLabel}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      callback: { ...siteContent.callback, ctaLabel: val },
                    })
                  }
                  darkSurface
                />
                <ArrowRight size={13} />
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER MIRROR */}
        <div className="bg-[#fafafa] text-[#1d1d1f] border-t border-zinc-200/70 px-5 sm:px-8 py-8">
          <div
            className={`grid gap-6 ${
              viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
            }`}
          >
            <div className={viewport === 'mobile' ? '' : 'md:col-span-6 space-y-2'}>
              <h3 className="font-display text-lg font-semibold text-[#1d1d1f]">
                <EditableText
                  label="footer title"
                  value={siteContent.footer.companyTitle}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      footer: { ...siteContent.footer, companyTitle: val },
                    })
                  }
                />
              </h3>
              <div className="text-xs text-zinc-700 space-y-1 leading-relaxed">
                <div className="font-semibold text-[#1d1d1f]">
                  <EditableText
                    label="legal entity name"
                    value={siteContent.footer.legalName}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        footer: { ...siteContent.footer, legalName: val },
                      })
                    }
                  />
                </div>
                <div>
                  <EditableText
                    label="address line 1"
                    value={siteContent.footer.addressLine1}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        footer: { ...siteContent.footer, addressLine1: val },
                      })
                    }
                  />
                </div>
                <div>
                  <EditableText
                    label="address line 2"
                    value={siteContent.footer.addressLine2}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        footer: { ...siteContent.footer, addressLine2: val },
                      })
                    }
                  />
                </div>
                <div className="pt-1 flex flex-wrap gap-3 font-medium text-[#1d1d1f]">
                  <EditableText
                    label="footer email"
                    value={siteContent.footer.email}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        footer: { ...siteContent.footer, email: val },
                      })
                    }
                  />
                  <EditableText
                    label="footer phone 1"
                    value={siteContent.footer.phone1}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        footer: { ...siteContent.footer, phone1: val },
                      })
                    }
                  />
                  <EditableText
                    label="footer phone 2"
                    value={siteContent.footer.phone2}
                    onChange={(val) =>
                      setSiteContent({
                        ...siteContent,
                        footer: { ...siteContent.footer, phone2: val },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className={viewport === 'mobile' ? '' : 'md:col-span-6 flex flex-col justify-between gap-4'}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#1d1d1f]">Connected Channels</span>
                  <Link
                    href="/team-portal/socials"
                    className="text-[11px] font-medium text-[#e30a1e] hover:underline"
                  >
                    Manage Social URLs →
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {initialSocials.map((s) => (
                    <span key={s.id} title={s.label} className="text-zinc-700">
                      <SocialIcon platform={s.platform} size={20} />
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-200/80 text-xs text-zinc-600">
                <EditableText
                  label="bottom copyright line"
                  value={siteContent.footer.bottomBarText}
                  onChange={(val) =>
                    setSiteContent({
                      ...siteContent,
                      footer: { ...siteContent.footer, bottomBarText: val },
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
