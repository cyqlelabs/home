'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useLivePricing } from '@/hooks/use-live-pricing';
import { usePlanCurrency } from '@/hooks/use-plan-currency';
import { fmtMoney, plansIn, type PricingData } from '@/lib/pricing';

export function LitePrice({ pricing: builtPricing }: { pricing: PricingData }) {
  const pricing = useLivePricing(builtPricing);
  const t = useTranslations('agentsPage.pricing.paid');
  const tPlans = useTranslations('pricing');
  const locale = useLocale();
  const currency = usePlanCurrency(pricing);
  const { monthly, yearly } = plansIn(currency, pricing.plans).lite;

  return (
    <>
      <p className="mt-2 text-4xl font-bold text-white">
        {t('price', { from: fmtMoney(monthly, currency) })}
        <span className="mt-1 block text-base font-normal text-gray-400">{t('per')}</span>
      </p>
      {yearly > 0 && (
        <p className="mt-3 text-sm font-medium text-green-400">
          {tPlans('yearlyNudge', {
            total: fmtMoney(yearly, currency, locale),
            perMonth: fmtMoney(yearly / 12, currency, locale),
          })}
        </p>
      )}
    </>
  );
}

export function LiteNote({ pricing: builtPricing }: { pricing: PricingData }) {
  const pricing = useLivePricing(builtPricing);
  const t = useTranslations('agentsPage.finalCta');
  const currency = usePlanCurrency(pricing);
  const { monthly } = plansIn(currency, pricing.plans).lite;

  return <>{t('note', { from: fmtMoney(monthly, currency) })}</>;
}
