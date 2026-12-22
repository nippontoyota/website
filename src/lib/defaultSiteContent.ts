import type { SiteContentConfig } from '@/lib/types/admin';

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  hero: {
    headline: 'Drive Beyond Ordinary.',
    subheadline:
      "Kerala's Toyota lineup with transparent on-road pricing and doorstep test drives.",
    primaryCtaLabel: 'Explore Lineup',
    secondaryCtaLabel: 'Book Test Drive',
    videoUrl: '/toyota-video.mp4',
    posterUrl: '/hero-poster.jpg',
  },
  lineup: {
    heading: 'Model Lineup',
  },
  callback: {
    heading: 'Request a Callback',
    subheadline:
      'Kochi & Kerala advisors for on-road pricing, test drives, and trade-ins.',
    phone: '+91 484 717 0000',
    hours: 'Mon – Sat · 9:00 AM – 7:00 PM',
    branchesLabel: '7 showrooms across Kerala',
    ctaLabel: 'Request Callback',
  },
  footer: {
    companyTitle: 'Nippon Toyota',
    legalName: 'Nippon Motor Corporation (P) Ltd.',
    addressLine1: 'XIX/9C, Nippon Towers, NH-544, HMT Junction,',
    addressLine2: 'Kalamassery, Kochi – 683104, Kerala, India',
    email: 'nippon@nippontoyota.com',
    phone1: '+91 48471 70000',
    phone2: '+91 97447 12345',
    bottomBarText: 'Nippon Motor Corporation (P) Ltd. · Official Toyota Dealership, Kerala',
  },
};

export function mergeSiteContent(partial?: Partial<SiteContentConfig> | null): SiteContentConfig {
  return {
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(partial?.hero || {}) },
    lineup: { ...DEFAULT_SITE_CONTENT.lineup, ...(partial?.lineup || {}) },
    callback: { ...DEFAULT_SITE_CONTENT.callback, ...(partial?.callback || {}) },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...(partial?.footer || {}) },
  };
}
