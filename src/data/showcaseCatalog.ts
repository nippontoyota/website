import { carDetails, type CarColor, type CarVariant, type CarSpec, type CarFeature } from '@/data/carDetails';

export const cars = [
  {
    id: 'glanza',
    name: 'GLANZA',
    highlight: 'Premium hatchback, 1.2L DualJet petrol/CNG, 360-degree camera, HUD, touchscreen.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹6.73L – ₹9.99L' },
      { label: 'On-Road Kochi (Est.)', value: '₹8.37L – ₹12.20L' },
    ],
    image: '/glanza.png',
  },
  {
    id: 'taisor',
    name: 'URBAN CRUISER TAISOR',
    highlight: 'Sub-4m crossover, 1.2L NA & 1.0L Turbo petrol, aggressive styling, wireless Android Auto/CarPlay.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹7.74L – ₹13.04L' },
      { label: 'On-Road Kochi (Est.)', value: '₹9.20L – ₹15.80L' },
    ],
    image: '/taisor.png',
  },
  {
    id: 'rumion',
    name: 'RUMION',
    highlight: '7-seater MPV, 1.5L K-Series engine with CNG option, high fuel efficiency, comfortable 3-row seating.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹10.44L – ₹13.73L' },
      { label: 'On-Road Kochi (Est.)', value: '₹12.09L – ₹17.67L' },
    ],
    image: '/rumion.png',
  },
  {
    id: 'hyryder',
    name: 'URBAN CRUISER HYRYDER',
    highlight: 'Mid-size SUV, Neo Drive (Mild) & Self-Charging Strong Hybrid (27.97 km/l), AWD option available.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹11.14L – ₹20.19L' },
      { label: 'On-Road Kochi (Est.)', value: '₹13.50L – ₹24.80L' },
    ],
    image: '/hyryder.png',
  },
  {
    id: 'ebella',
    name: 'URBAN CRUISER EBELLA',
    highlight: 'All-electric EV SUV concept/upcoming release. Detailed specs pending official dealer launch.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: 'TBA' },
      { label: 'On-Road Kochi (Est.)', value: 'TBA' },
    ],
    image: '/ebella.png',
  },
  {
    id: 'crysta',
    name: 'INNOVA CRYSTA',
    highlight: 'Premium utility MPV, 2.4L Diesel engine, proven durability, ladder-frame chassis, 7/8 seater.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹19.99L – ₹26.30L' },
      { label: 'On-Road Kochi (Est.)', value: '₹24.50L – ₹32.80L' },
    ],
    image: '/crysta.png',
  },
  {
    id: 'hycross',
    name: 'INNOVA HYCROSS',
    highlight: 'Modern monocoque MPV, 2.0L Petrol & 2.0L Strong Hybrid, Panoramic Sunroof, ADAS, Ottoman seats.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹18.92L – ₹30.68L' },
      { label: 'On-Road Kochi (Est.)', value: '₹22.82L – ₹38.45L' },
    ],
    image: '/hycross.png',
  },
  {
    id: 'hilux',
    name: 'HILUX',
    highlight: 'Heavy-duty pickup truck, 2.8L Diesel engine (500 Nm torque), 4x4 with high/low range, 700mm water wading capacity.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹30.40L – ₹37.90L' },
      { label: 'On-Road Kochi (Est.)', value: '₹38.00L – ₹47.50L' },
    ],
    image: '/hilux.png',
  },
  {
    id: 'fortuner',
    name: 'FORTUNER',
    highlight: 'Iconic 7-seater SUV, 2.7L Petrol & 2.8L Diesel, 4x2 / 4x4 options, high resale value.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹33.43L – ₹51.44L' },
      { label: 'On-Road Kochi (Est.)', value: '₹41.50L – ₹63.50L' },
    ],
    image: '/fortuner-v2.png',
  },
  {
    id: 'legender',
    name: 'LEGENDER',
    highlight: 'Sportier Fortuner variant, sharp LED headlamps, dual-tone exterior, wireless charging, sequential turn signals.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹43.66L – ₹50.09L' },
      { label: 'On-Road Kochi (Est.)', value: '₹54.65L – ₹62.68L' },
    ],
    image: '/legender.png',
  },
  {
    id: 'camry',
    name: 'CAMRY',
    highlight: 'Executive luxury sedan, 2.5L Self-Charging Strong Hybrid, recliner rear seats, 9-speaker JBL audio.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹46.17L – ₹48.50L' },
      { label: 'On-Road Kochi (Est.)', value: '₹57.20L – ₹60.50L' },
    ],
    image: '/camry.png',
  },
  {
    id: 'vellfire',
    name: 'VELLFIRE',
    highlight: 'Ultra-luxury MPV, VIP lounge seating, Executive Lounge package, 2.5L Strong Hybrid, dual sunroofs.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹1.22 Cr – ₹1.32 Cr' },
      { label: 'On-Road Kochi (Est.)', value: '₹1.52 Cr – ₹1.65 Cr' },
    ],
    image: '/vellfire.png',
  },
  {
    id: 'lc300',
    name: 'LAND CRUISER 300',
    highlight: 'Flagship luxury off-road SUV built on GA-F platform. Features a 3.3L Twin-Turbo V6 Diesel engine, Multi-Terrain Select, and E-KDSS.',
    stats: [
      { label: 'Ex-Showroom (Est.)', value: '₹2.10 Crore' },
      { label: 'On-Road Kochi (Est.)', value: '₹2.60 Cr – ₹2.70 Cr' },
    ],
    image: '/land-cruiser-300.png',
  },
];

export interface ShowcaseVehicle {
  id: string;
  name: string;
  fullName: string;
  tagline: string;
  category: string[];
  badge: string | null;
  exShowroomRange: string;
  onRoadKochiRange: string;
  image: string;
  brochureUrl?: string;
  colors: CarColor[];
  variants: CarVariant[];
  specs: CarSpec[];
  features: CarFeature[];
  disclaimer?: string;
}

export interface StoreVehiclePayload {
  id?: string;
  slug?: string;
  name: string;
  fullName?: string;
  tagline?: string;
  category?: string[];
  badge?: string | null;
  exShowroomRange?: string;
  onRoadKochiRange?: string;
  basePrice?: string;
  image?: string;
  brochureUrl?: string;
  colors?: CarColor[];
  variants?: CarVariant[];
  specs?: CarSpec[];
  features?: CarFeature[];
}

export const DETAIL_KEY_ALIAS: Record<string, string> = {
  taisor: 'urban-cruiser-taisor',
  hyryder: 'urban-cruiser-hyryder',
  ebella: 'urban-cruiser-ebella',
  crysta: 'innova-crysta',
  hycross: 'innova-hycross',
  lc300: 'land-cruiser-300',
  'land-cruiser-500': 'land-cruiser-300',
};

export function resolveVehicleSlug(rawSlug: string): string {
  const normalized = rawSlug.trim().toLowerCase();
  const aliasEntry = Object.entries(DETAIL_KEY_ALIAS).find(([, target]) => target === normalized);
  return aliasEntry ? aliasEntry[0] : normalized;
}

export function formatVehicleTitle(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (/^[0-9]+$/.test(word)) return word;
      if (word.includes('-')) {
        return word
          .split('-')
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
          .join('-');
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function formatVariantPrice(rawPrice?: string): string {
  if (!rawPrice) return 'Contact Dealer';
  const trimmed = rawPrice.trim().replace(/Lakhs\*/i, 'L').replace(/Crore\*/i, ' Cr');
  return trimmed.startsWith('₹') ? trimmed : `₹${trimmed}`;
}

export function formatCompactMetric(spec: CarSpec): { value: string; label: string } {
  const raw = spec.value.trim();
  const label = spec.label.replace(/\(.*\)/g, '').trim();

  const powerMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:bhp|ps|hp)/i);
  if (/power/i.test(label) && powerMatch) {
    return { value: `${powerMatch[1]} bhp`, label: 'Power' };
  }
  const mileageMatch = raw.match(/(\d+(?:\.\d+)?)\s*km\/l/i);
  if (/efficiency|mileage/i.test(label) && mileageMatch) {
    return { value: `${mileageMatch[1]} km/l`, label: 'Mileage' };
  }
  const seatMatch = raw.match(/^(\d+)/);
  if (/seating|seats/i.test(label) && seatMatch) {
    return { value: `${seatMatch[1]} Seats`, label: 'Capacity' };
  }
  const dispMatch = raw.match(/^(\d+\.\d+L|\d+\s*cc|Electric)/i);
  if (/engine/i.test(label) && dispMatch) {
    return { value: dispMatch[1], label };
  }
  const firstPart = raw.split(',')[0].split('@')[0].trim();
  return {
    value: firstPart.length > 16 ? firstPart.slice(0, 16) : firstPart,
    label,
  };
}

export function parseBasePriceLakhs(raw?: string): number {
  if (!raw || /tba|contact/i.test(raw)) return Number.POSITIVE_INFINITY;
  const match = raw.match(/(\d+(?:\.\d+)?)\s*(cr|crore|l|lakh|lakhs)?/i);
  if (!match) return Number.POSITIVE_INFINITY;
  const val = parseFloat(match[1]);
  const unit = (match[2] || '').toLowerCase();
  if (unit.startsWith('cr')) return val * 100;
  return val;
}

export function stripToyotaPrefix(raw: string): string {
  return raw.trim().replace(/^(?:All-New\s+)?Toyota\s+/i, '');
}

export function mapStoreVehicle(v: StoreVehiclePayload): ShowcaseVehicle {
  const id = resolveVehicleSlug(v.slug || v.id || v.name.toLowerCase().replace(/[^a-z0-9]/g, '-'));
  const fallbackDetail = carDetails[DETAIL_KEY_ALIAS[id] || id];
  const rawFullName = v.fullName || fallbackDetail?.fullName || formatVehicleTitle(v.name);
  return {
    id,
    name: v.name.toUpperCase(),
    fullName: stripToyotaPrefix(rawFullName),
    tagline: v.tagline || fallbackDetail?.tagline || 'Built for Kerala roads with Toyota reliability.',
    category: v.category?.length ? v.category : fallbackDetail?.category || ['cars'],
    badge: v.badge ?? fallbackDetail?.badge ?? null,
    exShowroomRange: v.exShowroomRange || v.basePrice || 'TBA',
    onRoadKochiRange: v.onRoadKochiRange || 'Contact Dealer',
    image: v.image || fallbackDetail?.image || '/hycross.png',
    brochureUrl: v.brochureUrl,
    colors: v.colors?.length ? v.colors : fallbackDetail?.colors || [],
    variants: v.variants?.length ? v.variants : fallbackDetail?.variants || [],
    specs: v.specs?.length ? v.specs : fallbackDetail?.specs || [],
    features: v.features?.length ? v.features : fallbackDetail?.features || [],
    disclaimer: fallbackDetail?.disclaimer,
  };
}

export const INITIAL_SHOWCASE: ShowcaseVehicle[] = cars.map((c) => {
  const detail = carDetails[DETAIL_KEY_ALIAS[c.id] || c.id];
  const rawFullName = detail?.fullName || formatVehicleTitle(c.name);
  return {
    id: c.id,
    name: c.name,
    fullName: stripToyotaPrefix(rawFullName),
    tagline: detail?.tagline || c.highlight,
    category: detail?.category || ['cars'],
    badge: detail?.badge || null,
    exShowroomRange: c.stats[0]?.value || 'TBA',
    onRoadKochiRange: c.stats[1]?.value || 'Contact Dealer',
    image: c.image,
    colors: detail?.colors || [],
    variants: detail?.variants || [],
    specs: detail?.specs || [],
    features: detail?.features || [],
    disclaimer: detail?.disclaimer,
  };
});

export function getSwatchStyle(c: CarColor): { background?: string; backgroundColor?: string } {
  if (c.secondaryHex) {
    return {
      background: `linear-gradient(135deg, ${c.hex} 50%, ${c.secondaryHex} 50%)`,
    };
  }
  return { backgroundColor: c.hex };
}

export function getHeadlineMetrics(specs: CarSpec[]): { value: string; label: string }[] {
  const preferredOrder = [
    'Power',
    'Fuel Efficiency',
    'Diesel Engine',
    'Petrol Engine',
    'Engine',
    'Seating',
    'Drive System',
    'Transmission',
    'Ground Clearance',
  ];
  const picked: { value: string; label: string }[] = [];
  for (const target of preferredOrder) {
    const spec = specs.find((s) => s.label.toLowerCase().includes(target.toLowerCase()));
    if (spec) {
      const formatted = formatCompactMetric(spec);
      if (!picked.some((p) => p.label === formatted.label)) {
        picked.push(formatted);
      }
    }
    if (picked.length === 3) break;
  }
  return picked;
}
