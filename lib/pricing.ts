// Single source of truth for all monetization/financial figures shown on the
// site. Everything is read from the platform's public monetization endpoint
// (the same admin-managed config the app uses); numbers must never be hardcoded
// in components or i18n. The FALLBACK below is only used when the endpoint is
// unreachable at build/revalidate time.

const API_BASE = process.env.CYQLE_API_URL || 'https://api.cyqle.in';
const PUBLIC_TIERS_URL = `${API_BASE}/subscriptions/public/tiers`;

// Home groups the platform's five tiers into three display plans; "pro" fans
// out into the standard/turbo/max power tiers.
export type PlanKey = 'free' | 'lite' | 'standard' | 'turbo' | 'max';

const TIER_TO_PLAN: Record<string, PlanKey> = {
  free: 'free',
  lite: 'lite',
  'pro-standard': 'standard',
  'pro-turbo': 'turbo',
  'pro-max': 'max',
};

export interface PlanData {
  monthly: number; // USD / month
  yearly: number; // USD / year, 0 => not sold yearly
  monthlyInr: number; // INR / month with tax, 0 => sold in USD only
  yearlyInr: number; // INR / year with tax
  creditPrice: number; // USD / credit (pay-as-you-go)
  vcpu: number;
  ramGB: number;
  storageGB: number; // 0 => no persistence
  bandwidthMbps: number;
  powerMultiplier: number;
  monthlyMinutes: number; // running minutes per UTC month; -1 => unlimited
  aiCreditsPerMonth: number; // In-House AI Agent credits included / month
  apiAccess: boolean;
  snapshots: boolean;
  persistence: boolean;
  aiAgent: boolean; // In-House AI Agent available on this plan
}

export interface CreditPack {
  id: string;
  priceUSD: number;
  userCredits: number; // credits shown to the user (meter cents / centsPerCredit)
  approxTasks: number | null;
  highlight: boolean;
}

export interface PricingData {
  plans: Record<PlanKey, PlanData>;
  creditPacks: CreditPack[];
  creditHours: number; // desktop hours per credit (creditMinutes / 60)
}

export type Currency = 'usd' | 'inr';

// $6, but $4.50; French and German put the sign last in a sentence. Rupees have
// no paise, so ₹374.25 shows as ₹375.
export function fmtMoney(amount: number, currency: Currency, locale?: string): string {
  if (currency === 'inr') return `₹${Math.ceil(amount).toLocaleString('en-IN')}`;
  return dollars(amount.toFixed(Number.isInteger(amount) ? 0 : 2), locale);
}

// What an hour costs on a plan. It can include a fraction of a cent: $0.02, but $0.077.
export function fmtHourly(plan: PlanData, creditHours: number, locale?: string): string {
  return dollars((plan.creditPrice / creditHours).toFixed(3).replace(/0$/, ''), locale);
}

const dollars = (price: string, locale?: string) =>
  locale === 'fr' || locale === 'de' ? `${price} $` : `$${price}`;

// The plans with their monthly and yearly prices in one currency.
export function plansIn(currency: Currency, plans: PricingData['plans']): PricingData['plans'] {
  if (currency === 'usd') return plans;
  const inRupees = (p: PlanData) => ({ ...p, monthly: p.monthlyInr, yearly: p.yearlyInr });
  const { free, lite, standard, turbo, max } = plans;
  return {
    free: inRupees(free),
    lite: inRupees(lite),
    standard: inRupees(standard),
    turbo: inRupees(turbo),
    max: inRupees(max),
  };
}

// Baked from the platform config; used verbatim only if the endpoint fails.
export const FALLBACK_PRICING: PricingData = {
  plans: {
    free: {
      monthly: 0,
      yearly: 0,
      monthlyInr: 0,
      yearlyInr: 0,
      creditPrice: 0,
      vcpu: 1,
      ramGB: 2,
      storageGB: 0,
      bandwidthMbps: 1000,
      powerMultiplier: 1,
      monthlyMinutes: 300,
      aiCreditsPerMonth: 0,
      apiAccess: true,
      snapshots: false,
      persistence: false,
      aiAgent: false,
    },
    lite: {
      monthly: 6,
      yearly: 54,
      monthlyInr: 499,
      yearlyInr: 4491,
      creditPrice: 0.2,
      vcpu: 1,
      ramGB: 2,
      storageGB: 20,
      bandwidthMbps: 1000,
      powerMultiplier: 1,
      monthlyMinutes: -1,
      aiCreditsPerMonth: 9,
      apiAccess: true,
      snapshots: true,
      persistence: true,
      aiAgent: true,
    },
    standard: {
      monthly: 12,
      yearly: 108,
      monthlyInr: 999,
      yearlyInr: 8991,
      creditPrice: 0.4,
      vcpu: 2,
      ramGB: 4,
      storageGB: 40,
      bandwidthMbps: 1000,
      powerMultiplier: 1,
      monthlyMinutes: -1,
      aiCreditsPerMonth: 18,
      apiAccess: true,
      snapshots: true,
      persistence: true,
      aiAgent: true,
    },
    turbo: {
      monthly: 23,
      yearly: 207,
      monthlyInr: 1899,
      yearlyInr: 17091,
      creditPrice: 0.77,
      vcpu: 4,
      ramGB: 8,
      storageGB: 60,
      bandwidthMbps: 1000,
      powerMultiplier: 2,
      monthlyMinutes: -1,
      aiCreditsPerMonth: 34.5,
      apiAccess: true,
      snapshots: true,
      persistence: true,
      aiAgent: true,
    },
    max: {
      monthly: 45,
      yearly: 405,
      monthlyInr: 3699,
      yearlyInr: 33291,
      creditPrice: 1.51,
      vcpu: 8,
      ramGB: 16,
      storageGB: 120,
      bandwidthMbps: 1000,
      powerMultiplier: 4,
      monthlyMinutes: -1,
      aiCreditsPerMonth: 67.5,
      apiAccess: true,
      snapshots: true,
      persistence: true,
      aiAgent: true,
    },
  },
  creditPacks: [
    { id: 'starter', priceUSD: 5, userCredits: 10, approxTasks: 8, highlight: false },
    { id: 'plus', priceUSD: 15, userCredits: 35, approxTasks: 28, highlight: true },
    { id: 'power', priceUSD: 40, userCredits: 100, approxTasks: 80, highlight: false },
  ],
  creditHours: 10,
};

interface RawTier {
  id: string;
  pricing?: {
    monthly?: number;
    yearly?: number;
    monthlyInr?: number;
    yearlyInr?: number;
    creditMinutes?: number;
    creditPrice?: number;
  };
  limits?: {
    monthlyMinutes?: number;
    maxStorageGB?: number;
    hasApiAccess?: boolean;
    hasSnapshotAccess?: boolean;
    powerMultiplier?: number;
    vcpu?: number;
    memoryGB?: number;
    bandwidthDownlink?: string;
    llmMonthlyCostCents?: number;
  };
  features?: { persistence?: boolean; apiAccess?: boolean; browserAgent?: boolean };
}

interface RawPack {
  id: string;
  priceUSD?: number;
  creditsCents?: number;
  approxTasks?: number | null;
  highlight?: boolean;
}

function mbps(bandwidth: string | undefined): number {
  const n = parseInt(String(bandwidth ?? ''), 10);
  return Number.isFinite(n) ? n : 0;
}

function mapTier(tier: RawTier, centsPerCredit: number, fallback: PlanData): PlanData {
  const p = tier.pricing ?? {};
  const l = tier.limits ?? {};
  const f = tier.features ?? {};
  const llmMonthlyCents = l.llmMonthlyCostCents ?? 0;
  return {
    monthly: p.monthly ?? 0,
    yearly: p.yearly ?? 0,
    monthlyInr: p.monthlyInr ?? 0,
    yearlyInr: p.yearlyInr ?? 0,
    creditPrice: p.creditPrice ?? 0,
    vcpu: l.vcpu ?? 0,
    ramGB: l.memoryGB ?? 0,
    storageGB: l.maxStorageGB ?? 0,
    bandwidthMbps: mbps(l.bandwidthDownlink),
    powerMultiplier: l.powerMultiplier ?? 1,
    monthlyMinutes: l.monthlyMinutes ?? fallback.monthlyMinutes,
    aiCreditsPerMonth: centsPerCredit > 0 ? llmMonthlyCents / centsPerCredit : 0,
    apiAccess: f.apiAccess ?? l.hasApiAccess ?? false,
    snapshots: l.hasSnapshotAccess ?? false,
    persistence: f.persistence ?? (l.maxStorageGB ?? 0) > 0,
    aiAgent: f.browserAgent ?? false,
  };
}

/** The platform's current prices. Throws when it can't be reached. */
export async function fetchPricing(): Promise<PricingData> {
  const res = await fetch(PUBLIC_TIERS_URL, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const data = json?.data;
  const rawTiers: RawTier[] = data?.tiers ?? [];
  if (!rawTiers.length) throw new Error('no tiers');

  const centsPerCredit = data?.parity?.centsPerCredit ?? 20;

  const plans = { ...FALLBACK_PRICING.plans };
  for (const tier of rawTiers) {
    const key = TIER_TO_PLAN[tier.id];
    if (key) plans[key] = mapTier(tier, centsPerCredit, plans[key]);
  }

  const rawPacks: RawPack[] = data?.creditPacks ?? [];
  const creditPacks: CreditPack[] = rawPacks.length
    ? rawPacks.map((pack) => ({
        id: pack.id,
        priceUSD: pack.priceUSD ?? 0,
        userCredits: centsPerCredit > 0 ? Math.round((pack.creditsCents ?? 0) / centsPerCredit) : 0,
        approxTasks: pack.approxTasks ?? null,
        highlight: !!pack.highlight,
      }))
    : FALLBACK_PRICING.creditPacks;

  // creditMinutes is uniform across tiers; read it off the first that has one.
  const creditMinutes = rawTiers.find((t) => t.pricing?.creditMinutes)?.pricing?.creditMinutes;

  return {
    plans,
    creditPacks,
    creditHours: creditMinutes ? creditMinutes / 60 : FALLBACK_PRICING.creditHours,
  };
}

/**
 * The prices for a page, read when the site is built. If the platform is
 * unavailable, a local build uses the shipped defaults and a published one
 * fails, which keeps the last good site up.
 */
export async function getPricing(): Promise<PricingData> {
  try {
    return await fetchPricing();
  } catch (error) {
    if (process.env.CI) throw error;
    return FALLBACK_PRICING;
  }
}
