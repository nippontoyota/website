import type { RegionalRTOConfig } from '@/lib/types/admin';

const DEFAULT_RTO_FALLBACK: Pick<
  RegionalRTOConfig,
  | 'taxSlabs'
  | 'evTaxPercent'
  | 'tcsPercent'
  | 'fastagFee'
  | 'registrationFee'
  | 'defaultInsurancePercent'
  | 'emiInterestRate'
  | 'emiTenureMonths'
> = {
  taxSlabs: [
    { id: 'slab-1', minPriceLakhs: 0, maxPriceLakhs: 5, taxPercent: 9, label: 'Up to ₹5L' },
    { id: 'slab-2', minPriceLakhs: 5, maxPriceLakhs: 10, taxPercent: 11, label: '₹5L – ₹10L' },
    { id: 'slab-3', minPriceLakhs: 10, maxPriceLakhs: 15, taxPercent: 13, label: '₹10L – ₹15L' },
    { id: 'slab-4', minPriceLakhs: 15, maxPriceLakhs: 20, taxPercent: 17, label: '₹15L – ₹20L' },
    { id: 'slab-5', minPriceLakhs: 20, maxPriceLakhs: 9999, taxPercent: 21, label: 'Above ₹20L' },
  ],
  evTaxPercent: 5,
  tcsPercent: 1,
  fastagFee: 500,
  registrationFee: 1500,
  defaultInsurancePercent: 3.6,
  emiInterestRate: 8.9,
  emiTenureMonths: 60,
};

export function parseVariantPriceToLakhs(price?: string): number | null {
  if (!price) return null;
  const normalized = price.replace(/,/g, '').trim();
  const match = normalized.match(/([\d.]+)/);
  if (!match) return null;
  const val = parseFloat(match[1]);
  if (!Number.isFinite(val) || val <= 0) return null;
  if (/crore|cr\b/i.test(normalized)) {
    return val * 100;
  }
  return val;
}

export function formatLakhsPrice(lakhs: number): string {
  if (!Number.isFinite(lakhs) || lakhs <= 0) return 'TBA';
  if (lakhs >= 100) {
    return `₹${(lakhs / 100).toFixed(2)} Cr`;
  }
  return `₹${lakhs.toFixed(2)} L`;
}

export function computeKeralaOnRoadLakhs(
  exLakhs: number,
  isEV = false,
  rtoConfig?: Partial<RegionalRTOConfig> | null
): number {
  const cfg = { ...DEFAULT_RTO_FALLBACK, ...rtoConfig };
  const exRupees = exLakhs * 100000;

  let taxPercent = 21;
  if (isEV) {
    taxPercent = cfg.evTaxPercent;
  } else {
    const slab = cfg.taxSlabs.find(
      (s) => exLakhs >= s.minPriceLakhs && exLakhs < s.maxPriceLakhs
    );
    if (slab) taxPercent = slab.taxPercent;
  }

  const roadTax = (exRupees * taxPercent) / 100;
  const insurance = (exRupees * cfg.defaultInsurancePercent) / 100;
  const tcs = exLakhs > 10 ? (exRupees * cfg.tcsPercent) / 100 : 0;
  const fees = cfg.registrationFee + cfg.fastagFee + 1000;

  return (exRupees + roadTax + insurance + tcs + fees) / 100000;
}

export function computeEstimatedEmi(
  principalLakhs: number,
  rtoConfig?: Partial<RegionalRTOConfig> | null
): number {
  const cfg = { ...DEFAULT_RTO_FALLBACK, ...rtoConfig };
  const loanAmount = principalLakhs * 100000 * 0.8;
  const monthlyRate = cfg.emiInterestRate / 12 / 100;
  const totalMonths = cfg.emiTenureMonths || 60;
  if (loanAmount <= 0 || monthlyRate <= 0) return 0;

  return Math.round(
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
      (Math.pow(1 + monthlyRate, totalMonths) - 1)
  );
}

export function formatInrMonthly(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '';
  return `₹${new Intl.NumberFormat('en-IN').format(amount)}/mo`;
}
