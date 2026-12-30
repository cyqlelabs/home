'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { trackCTA } from '@/lib/analytics';
import { appendUtmParams } from '@/components/tracked-link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, Users, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLivePricing } from '@/hooks/use-live-pricing';
import { usePlanCurrency } from '@/hooks/use-plan-currency';
import {
  fmtHourly,
  fmtMoney,
  plansIn,
  type Currency,
  type PlanData,
  type PricingData,
} from '@/lib/pricing';

type ProTier = 'standard' | 'turbo' | 'max';
type PlanId = 'free' | 'lite' | 'pro';
type PricingMode = 'monthly' | 'yearly' | 'payAsYouGo';

const PLAIN_CARD = 'border-gray-800 hover:border-gray-700';
const PLAN_STYLE: Record<PlanId, { card: string; button: string }> = {
  free: {
    card: PLAIN_CARD,
    button: 'bg-transparent border border-gray-700 text-white hover:bg-gray-800',
  },
  lite: {
    card: 'border-[#FF7600] bg-[radial-gradient(120%_45%_at_50%_0%,rgba(255,118,0,0.22),transparent)] shadow-[0_0_70px_-20px_rgba(255,118,0,0.55)] md:-my-4 md:py-4',
    button: 'bg-[#FF7600] hover:bg-[#FF7600]/90 text-white',
  },
  pro: { card: PLAIN_CARD, button: 'bg-white text-black hover:bg-gray-200' },
};

// The app's name for each paid plan and billing, for the signup link.
const APP_TIER: Record<ProTier | 'lite', string> = {
  lite: 'lite',
  standard: 'pro-standard',
  turbo: 'pro-turbo',
  max: 'pro-max',
};
const APP_BILLING: Record<PricingMode, string> = {
  monthly: 'monthly',
  yearly: 'yearly',
  payAsYouGo: 'metered',
};

// Reaches past the button's edges, to 44px, so it is easy to tap.
const TAP_AREA = 'relative after:absolute after:inset-x-0';

const MODE_TAB =
  TAP_AREA +
  ' after:-inset-y-1 h-full shrink-0 rounded-full px-2.5 text-xs text-gray-400 hover:text-white sm:px-5 sm:text-sm data-[state=active]:bg-[#FF7600] data-[state=active]:text-white';

// Credits can be fractional (e.g. 34.5); keep the dot-decimal the rest of the
// pricing UI uses rather than a locale-formatted number.
const fmtCredits = (n: number) => String(n);

export default function PricingSection({ pricing: builtPricing }: { pricing: PricingData }) {
  const pricing = useLivePricing(builtPricing);
  const t = useTranslations('pricing');
  const locale = useLocale();
  const currency = usePlanCurrency(pricing);
  const planData = plansIn(currency, pricing.plans);
  const [proTier, setProTier] = useState<ProTier>('standard');
  const [pricingMode, setPricingMode] = useState<PricingMode>('monthly');
  const yearlyTab = useRef<HTMLButtonElement>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quoteSeats, setQuoteSeats] = useState('');
  const [quoteStatus, setQuoteStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleQuoteClose = (open: boolean) => {
    setQuoteOpen(open);
    if (!open) {
      setTimeout(() => {
        setQuoteEmail('');
        setQuoteSeats('');
        setQuoteStatus('idle');
      }, 200);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteStatus('sending');
    trackCTA.customQuoteSubmit(quoteSeats);

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
          subject: `Custom Quote Request - ${quoteSeats} seats`,
          from_name: 'Cyqle Website',
          email: quoteEmail,
          seats: quoteSeats,
          message: `Custom quote request:\n\nSeats needed: ${quoteSeats}\nContact email: ${quoteEmail}`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setQuoteStatus('sent');
      } else {
        setQuoteStatus('error');
      }
    } catch {
      setQuoteStatus('error');
    }
  };

  const plans: PlanId[] = ['free', 'lite', 'pro'];

  // The effective figures for a card: "pro" resolves to the selected power tier.
  const planDataFor = (plan: PlanId): PlanData =>
    plan === 'pro' ? planData[proTier] : planData[plan];

  // Yearly shows only when every paid plan has a yearly price. The tag names the
  // smallest saving, in whole months, that every plan gives.
  const paidPlans = Object.values(planData).filter((p) => p.monthly > 0);
  const sellsYearly = paidPlans.every((p) => p.yearly > 0);
  const monthsFree = Math.floor(Math.min(...paidPlans.map((p) => 12 - p.yearly / p.monthly)));

  // The link that calls this disappears with it, so focus moves to the tab.
  const showYearly = () => {
    setPricingMode('yearly');
    yearlyTab.current?.focus({ preventScroll: true });
  };

  // The app opens its plan picker on the plan chosen here, once signed up.
  const signupHref = (plan: PlanId) => {
    const base = 'https://app.cyqle.in/signup';
    if (plan === 'free') return base;
    const tier = APP_TIER[plan === 'pro' ? proTier : 'lite'];
    return `${base}?upgrade=${tier}&billing=${APP_BILLING[pricingMode]}`;
  };

  return (
    <div className="container mx-auto px-4">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('title')}</h2>
        <p className="text-xl text-gray-400 mb-8">
          {pricingMode === 'monthly' &&
            t('descriptionMonthly', {
              from: fmtMoney(planData.lite.monthly, currency, locale),
            })}
          {pricingMode === 'yearly' &&
            t('descriptionYearly', {
              from: fmtMoney(planData.lite.yearly / 12, currency, locale),
            })}
          {pricingMode === 'payAsYouGo' &&
            t('descriptionPayAsYouGo', {
              from: fmtHourly(pricing.plans.lite, pricing.creditHours, locale),
            })}
        </p>

        {/* Pricing Mode Toggle */}
        <Tabs
          value={pricingMode}
          onValueChange={(v) => setPricingMode(v as PricingMode)}
          className={`mb-12 ${sellsYearly ? 'mt-14' : ''}`}
        >
          <TabsList className="h-12 max-w-full rounded-full border border-gray-800 bg-gray-900">
            <TabsTrigger value="monthly" className={MODE_TAB}>
              {t('monthlyLabel')}
            </TabsTrigger>
            {sellsYearly && (
              <TabsTrigger value="yearly" ref={yearlyTab} className={MODE_TAB}>
                {t('yearlyLabel')}
                {monthsFree > 0 && (
                  <span className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-full bg-green-400 px-2.5 py-0.5 text-xs font-bold text-green-950 after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-green-400">
                    {t('yearlySaving', { months: monthsFree })}
                  </span>
                )}
              </TabsTrigger>
            )}
            <TabsTrigger
              value="payAsYouGo"
              className={`${MODE_TAB} shrink whitespace-normal leading-tight sm:whitespace-nowrap`}
            >
              {t('payAsYouGoLabel')}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Every card spans the same four rows, so prices, features and buttons line up. */}
      <div className="grid grid-cols-1 gap-8 max-w-6xl mx-auto mb-14 md:grid-cols-3 md:gap-x-6 md:gap-y-0">
        {plans.map((plan) => (
          <Card
            key={plan}
            className={`flex flex-col rounded-2xl bg-gray-900/50 transition-colors duration-300 md:row-span-4 md:grid md:grid-rows-subgrid ${PLAN_STYLE[plan].card}`}
          >
            <CardHeader>
              <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <CardTitle className="text-2xl text-white">{t(`plans.${plan}.name`)}</CardTitle>
                {plan === 'pro' && (
                  <Tabs value={proTier} onValueChange={(v) => setProTier(v as ProTier)}>
                    <TabsList className="h-9 rounded-full border border-gray-800 bg-black/40">
                      {(['standard', 'turbo', 'max'] as ProTier[]).map((tierKey) => (
                        <TabsTrigger
                          key={tierKey}
                          value={tierKey}
                          className={`${TAP_AREA} after:-inset-y-2 h-7 rounded-full px-3 text-xs text-gray-400 hover:text-white data-[state=active]:bg-white data-[state=active]:text-black`}
                        >
                          {t(`powerTiers.tiers.${tierKey}.name`)}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                )}
              </div>
              <CardDescription className="text-gray-400">
                {t(`plans.${plan}.description`)}
              </CardDescription>
            </CardHeader>

            {plan === 'free' ? (
              <CardContent>
                <span className={PRICE}>{fmtMoney(0, currency)}</span>
                <p className="mt-4 text-sm text-gray-400">{t('noCard')}</p>
              </CardContent>
            ) : (
              <CardContent className="min-h-36">
                <PaidPrice
                  t={t}
                  mode={pricingMode}
                  currency={currency}
                  planData={planDataFor(plan)}
                  creditHours={pricing.creditHours}
                  monthsFree={monthsFree}
                  onYearly={sellsYearly ? showYearly : undefined}
                />
              </CardContent>
            )}

            <CardContent className="flex-1">
              <FeatureList plan={plan} t={t} planData={planDataFor(plan)} />
            </CardContent>

            <CardFooter>
              <Button
                asChild
                className={`h-11 w-full rounded-lg text-base ${PLAN_STYLE[plan].button}`}
              >
                <a
                  href={signupHref(plan)}
                  onClick={(e) => {
                    trackCTA.pricingPlan(plan, pricingMode, plan === 'pro' ? proTier : undefined);
                    // Carry the ad's UTMs to signup, as TrackedLink does; the browser
                    // follows the href as it stands once this handler returns.
                    e.currentTarget.href = appendUtmParams(signupHref(plan));
                  }}
                >
                  {t(`plans.${plan}.cta`)}
                </a>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* AI Credit Packs */}
      <div className="max-w-6xl mx-auto mb-10 rounded-2xl border border-gray-800 bg-gray-900/30 p-6 sm:p-8">
        <div className="text-center mb-6">
          <h3 className="text-xl font-semibold text-white mb-2">{t('creditPacks.title')}</h3>
          <p className="text-sm text-gray-400 max-w-2xl mx-auto">{t('creditPacks.description')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          {pricing.creditPacks.map((pack) => (
            <div
              key={pack.id}
              className={`relative rounded-xl border p-5 text-center ${
                pack.highlight ? 'border-[#FF7600] bg-[#FF7600]/5' : 'border-gray-800 bg-black/30'
              }`}
            >
              {pack.highlight && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FF7600] text-white hover:bg-[#FF7600]/90">
                  {t('creditPacks.bestValue')}
                </Badge>
              )}
              <p className="text-sm text-gray-400 mb-1">{t(`creditPacks.packs.${pack.id}.name`)}</p>
              <p className="text-2xl font-bold text-white">
                {t('creditPacks.packPrice', { price: pack.priceUSD })}
              </p>
              <p className="text-sm text-[#FF7600] font-semibold">
                {t('creditPacks.packCredits', { credits: pack.userCredits })}
              </p>
              {pack.approxTasks != null && (
                <p className="text-xs text-gray-400">
                  {t('creditPacks.packTasks', { tasks: pack.approxTasks })}
                </p>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 text-center">{t('creditPacks.note')}</p>
      </div>

      {/* Custom Quote CTA */}
      <div className="max-w-6xl mx-auto mb-20 flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl border border-dashed border-gray-700 bg-gray-900/30 p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FF7600]/10">
            <Users className="h-6 w-6 text-[#FF7600]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{t('customQuote.heading')}</h3>
            <p className="text-sm text-gray-400">{t('customQuote.description')}</p>
          </div>
        </div>
        <Button
          onClick={() => {
            setQuoteOpen(true);
            trackCTA.customQuoteOpen();
          }}
          className="bg-transparent border border-[#FF7600] text-[#FF7600] hover:bg-[#FF7600]/10 shrink-0"
        >
          {t('customQuote.cta')}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Custom Quote Dialog */}
      <Dialog open={quoteOpen} onOpenChange={handleQuoteClose}>
        <DialogContent className="bg-gray-950 border-gray-800 sm:max-w-md">
          {quoteStatus === 'sent' ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
              <DialogHeader className="items-center">
                <DialogTitle className="text-white">{t('customQuote.successTitle')}</DialogTitle>
                <DialogDescription>{t('customQuote.successDescription')}</DialogDescription>
              </DialogHeader>
              <Button
                onClick={() => handleQuoteClose(false)}
                className="mt-2 bg-white text-black hover:bg-gray-200"
              >
                {t('customQuote.close')}
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-white">{t('customQuote.dialogTitle')}</DialogTitle>
                <DialogDescription>{t('customQuote.dialogDescription')}</DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  void handleQuoteSubmit(e);
                }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="seats" className="text-gray-300">
                    {t('customQuote.seatsLabel')}
                  </Label>
                  <Input
                    id="seats"
                    type="number"
                    min="1"
                    required
                    value={quoteSeats}
                    onChange={(e) => setQuoteSeats(e.target.value)}
                    placeholder={t('customQuote.seatsPlaceholder')}
                    className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quote-email" className="text-gray-300">
                    {t('customQuote.emailLabel')}
                  </Label>
                  <Input
                    id="quote-email"
                    type="email"
                    required
                    value={quoteEmail}
                    onChange={(e) => setQuoteEmail(e.target.value)}
                    placeholder={t('customQuote.emailPlaceholder')}
                    className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500"
                  />
                </div>
                {quoteStatus === 'error' && (
                  <p className="text-sm text-red-400">{t('customQuote.errorMessage')}</p>
                )}
                <Button
                  type="submit"
                  disabled={quoteStatus === 'sending'}
                  className="w-full bg-[#FF7600] hover:bg-[#FF7600]/90 text-white"
                >
                  {quoteStatus === 'sending' ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t('customQuote.sending')}
                    </>
                  ) : (
                    t('customQuote.submit')
                  )}
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

type PaidPriceProps = {
  t: ReturnType<typeof useTranslations>;
  mode: PricingMode;
  currency: Currency;
  planData: PlanData;
  creditHours: number;
  monthsFree: number;
  onYearly?: () => void;
};

const PRICE = 'text-5xl font-bold tracking-tight tabular-nums text-white';

function PaidPrice(props: PaidPriceProps) {
  const { t, mode, currency, planData, creditHours } = props;
  const price = {
    monthly: fmtMoney(planData.monthly, currency),
    yearly: fmtMoney(planData.yearly / 12, currency),
    payAsYouGo: fmtHourly(planData, creditHours),
  }[mode];

  return (
    <>
      <div className="flex flex-wrap items-end gap-x-3">
        <span className={PRICE}>{price}</span>
        <span className="pb-0.5 text-sm leading-tight text-gray-400">
          {mode === 'yearly' && (
            <del className="mr-1.5">{fmtMoney(planData.monthly, currency)}</del>
          )}
          {mode === 'payAsYouGo' ? (
            t('hour')
          ) : (
            <>
              {t('monthly')}
              <span className="block">
                {t(currency === 'inr' ? 'perDesktopTaxIncluded' : 'perDesktop')}
              </span>
            </>
          )}
        </span>
      </div>
      <PriceNote {...props} />
    </>
  );
}

// The lines under a paid plan's price. A yearly plan shows its twelve months as
// bars, the free ones in green.
function PriceNote(props: PaidPriceProps) {
  const { t, mode, currency, planData, creditHours, monthsFree, onYearly } = props;
  const { monthly, yearly } = planData;
  const locale = useLocale();

  if (mode === 'payAsYouGo') {
    return (
      <div className="mt-4 text-sm">
        <p className="font-semibold text-green-400">
          {t('creditEqualsHours', {
            price: fmtMoney(planData.creditPrice, 'usd'),
            hours: creditHours,
          })}
        </p>
        <p className="mt-1 text-gray-400">{t('billingLegend')}</p>
      </div>
    );
  }

  if (mode === 'monthly') {
    if (!onYearly) return null;
    return (
      <button
        type="button"
        onClick={onYearly}
        className="mt-1 py-3 text-left text-sm font-medium text-green-400 underline decoration-green-400/40 underline-offset-4 transition-colors hover:decoration-green-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
      >
        {t('yearlyNudge', {
          total: fmtMoney(yearly, currency, locale),
          perMonth: fmtMoney(yearly / 12, currency, locale),
        })}
      </button>
    );
  }

  return (
    <>
      <div className="mt-5 flex gap-1" aria-hidden="true">
        {Array.from({ length: 12 }, (_, month) => {
          const isFree = month >= 12 - monthsFree;
          return (
            <span
              key={month}
              className={`h-2 flex-1 rounded-full ${
                isFree
                  ? 'bg-green-400 fill-mode-backwards motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-0'
                  : 'bg-white/20'
              }`}
              style={isFree ? { animationDelay: `${(month - 12 + monthsFree) * 90}ms` } : undefined}
            />
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm">
        <span className="text-gray-300">
          {t('billedYearly', { total: fmtMoney(yearly, currency, locale) })}
        </span>
        <span className="font-semibold text-green-400">
          {t('saveAmount', { amount: fmtMoney(monthly * 12 - yearly, currency, locale) })}
        </span>
      </div>
      <p className="mt-1 text-sm text-gray-400">{t('yearlyRefund')}</p>
    </>
  );
}

function FeatureList({
  plan,
  t,
  planData,
}: {
  plan: PlanId;
  t: ReturnType<typeof useTranslations>;
  planData: PlanData;
}) {
  let features: Record<string, unknown> = {};
  try {
    features = t.raw(`plans.${plan}.features`) as Record<string, unknown>;
  } catch (e) {
    return null;
  }

  // Numbers come from the platform config (planData); the per-plan key list and
  // wording come from i18n. Every row receives the full bag — templates use what
  // they need, static strings ignore the rest.
  const bag = {
    hours: planData.monthlyMinutes / 60,
    vcpu: planData.vcpu,
    ram: planData.ramGB,
    gbps: planData.bandwidthMbps / 1000,
    gb: planData.storageGB,
    credits: fmtCredits(planData.aiCreditsPerMonth),
  };

  const checkClass = `h-4 w-4 shrink-0 ${plan === 'lite' ? 'text-[#FF7600]' : 'text-gray-400'}`;
  const hasCredits = 'aiCredits' in features;

  return (
    <ul className="space-y-3">
      {Object.keys(features).map((feature) => {
        // The monthly credit allowance is shown as a badge on the agent row so
        // it's unambiguous the credits belong to the In-House AI Agent; the
        // standalone credits line is dropped.
        if (feature === 'aiCredits') return null;

        const content = t(`plans.${plan}.features.${feature}`, bag);

        if (feature === 'aiAgent' && hasCredits) {
          return (
            <li key={feature} className="flex items-start gap-3 text-gray-300">
              <Check className={`mt-1 ${checkClass}`} />
              <div className="relative flex flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span>{content}</span>
                <CreditBadge
                  label={t(`plans.${plan}.features.aiCredits`, bag)}
                  tip={t('aiCreditsTooltip')}
                />
              </div>
            </li>
          );
        }

        return (
          <li key={feature} className="flex items-center gap-3 text-gray-300">
            <Check className={checkClass} />
            <span>{content}</span>
          </li>
        );
      })}
    </ul>
  );
}

// Credit allowance shown as a badge on the agent row. Opens the explainer on
// hover, keyboard focus, and click/tap (click also toggles for touch, where
// hover doesn't exist); closes on outside click or Escape.
function CreditBadge({ label, tip }: { label: string; tip: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <span
      ref={ref}
      className="inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="inline-flex cursor-pointer items-center rounded-full border border-[#FF7600]/40 bg-[#FF7600]/10 px-2 py-0.5 text-xs font-semibold text-[#FF7600] transition-colors hover:bg-[#FF7600]/20 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF7600]"
      >
        {label}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute inset-x-0 bottom-full z-50 mb-2 rounded-md border border-gray-700 bg-gray-950 px-3 py-2 text-left text-xs font-normal leading-relaxed text-gray-200 shadow-lg"
        >
          {tip}
        </span>
      )}
    </span>
  );
}
