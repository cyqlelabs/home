'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { PRIMARY, planSignup, KEY_SIGNUP } from '@/components/linux-api/links';
import TrackedLink from '@/components/tracked-link';
import { fetchPricing, fmtMoney, type PlanKey, type PricingData } from '@/lib/pricing';

export interface CostLabels {
  size: string;
  sizeOption: string;
  jobs: string;
  minutes: string;
  hours: string;
  perMonth: string;
  free: string;
  metered: string;
  monthly: string;
  machines: string;
  ctaFree: string;
  ctaMetered: string;
  ctaMonthly: string;
}

type PaidPlan = Exclude<PlanKey, 'free'>;

// Each size's plan, under the id the app's plan picker knows it by.
const TIERS: Record<PaidPlan, string> = {
  lite: 'lite',
  standard: 'pro-standard',
  turbo: 'pro-turbo',
  max: 'pro-max',
};
const SIZES = Object.keys(TIERS) as PaidPlan[];
const DAYS = 30;
// A plan runs one machine at a time, so this is all the hours it can sell.
const HOURS_PER_MACHINE = DAYS * 24;

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));

type Quote = { kind: 'free' | 'metered' | 'monthly'; total: number; machines: number };

function quote(hours: number, plan: PaidPlan, pricing: PricingData): Quote {
  const { monthly, creditPrice } = pricing.plans[plan];
  const machines = Math.max(1, Math.ceil(hours / HOURS_PER_MACHINE));
  if (plan === 'lite' && hours <= pricing.plans.free.monthlyMinutes / 60) {
    return { kind: 'free', total: 0, machines };
  }
  const metered = (hours * creditPrice) / pricing.creditHours;
  const flat = monthly * machines;
  return metered < flat
    ? { kind: 'metered', total: metered, machines }
    : { kind: 'monthly', total: flat, machines };
}

export default function CostCalculator({
  pricing: builtPricing,
  labels,
}: {
  pricing: PricingData;
  labels: CostLabels;
}) {
  const locale = useLocale();
  const [pricing, setPricing] = useState(builtPricing);
  const [plan, setPlan] = useState<PaidPlan>('lite');
  const [jobs, setJobs] = useState(20);
  const [minutes, setMinutes] = useState(4);

  // The page is built ahead of time, so its prices can be older than today's.
  useEffect(() => {
    fetchPricing().then(setPricing, () => {});
  }, []);

  const hours = (jobs * minutes * DAYS) / 60;
  const { kind, total, machines } = quote(hours, plan, pricing);
  const { monthly, creditPrice, vcpu, ramGB } = pricing.plans[plan];
  const values = {
    price: fmtMoney(monthly, 'usd', locale),
    hourly: fmtMoney(creditPrice / pricing.creditHours, 'usd', locale),
    freeHours: pricing.plans.free.monthlyMinutes / 60,
    count: machines,
  };
  const href =
    kind === 'free'
      ? KEY_SIGNUP
      : planSignup(TIERS[plan], kind === 'metered' ? 'metered' : 'monthly');
  const cta = { free: labels.ctaFree, metered: labels.ctaMetered, monthly: labels.ctaMonthly }[
    kind
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
      <div className="space-y-9">
        <fieldset>
          <legend className="mb-3 text-lg font-extrabold">{labels.size}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SIZES.map((option) => {
              const spec = pricing.plans[option];
              return (
                <label key={option} className="cursor-pointer">
                  <input
                    type="radio"
                    name="size"
                    value={option}
                    checked={plan === option}
                    onChange={() => setPlan(option)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-14 items-center justify-center rounded-xl border-[3px] border-[#07172b] px-2 text-center text-[0.95rem] font-bold leading-tight peer-checked:bg-[#07172b] peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#07172b]">
                    {fill(labels.sizeOption, { vcpu: spec.vcpu, ram: spec.ramGB })}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <Slider id="jobs" label={labels.jobs} value={jobs} max={300} onChange={setJobs} />
        <Slider
          id="minutes"
          label={labels.minutes}
          value={minutes}
          max={60}
          onChange={setMinutes}
        />
      </div>

      <div
        aria-live="polite"
        className="flex flex-col rounded-2xl border-[3px] border-[#07172b] bg-white p-7 shadow-[8px_8px_0_#07172b] sm:p-8"
      >
        <p className="font-semibold">
          {fill(labels.hours, { hours: Math.round(hours * 10) / 10, vcpu, ram: ramGB })}
        </p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-6xl font-black tabular-nums tracking-[-0.05em] sm:text-7xl">
          {fmtMoney(total, 'usd', locale)}
          <span className="text-xl font-bold tracking-tight">{labels.perMonth}</span>
        </p>
        <p className="mb-7 mt-4 text-lg leading-relaxed">
          {fill(labels[kind], values)}
          {machines > 1 && ` ${fill(labels.machines, values)}`}
        </p>
        <TrackedLink
          href={href}
          trackingKey={kind === 'free' ? 'linuxApiCostKey' : 'linuxApiCostPlan'}
          className={`${PRIMARY} mt-auto`}
        >
          {cta}
        </TrackedLink>
      </div>
    </div>
  );
}

function Slider({
  id,
  label,
  value,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-lg font-extrabold">
          {label}
        </label>
        <output htmlFor={id} className="text-2xl font-black tabular-nums">
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={1}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full cursor-pointer accent-[#07172b] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#07172b]"
      />
    </div>
  );
}
