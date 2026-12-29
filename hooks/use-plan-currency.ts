'use client';

import { useEffect, useState } from 'react';
import type { Currency, PricingData } from '@/lib/pricing';

const INDIA_ZONES = ['Asia/Kolkata', 'Asia/Calcutta'];

// The currency to show plan prices in: rupees on Indian time, once they are on
// sale. The pages are built once for everyone, so the visitor's clock decides
// after load.
export function usePlanCurrency({ plans }: PricingData): Currency {
  const [inIndia, setInIndia] = useState(false);

  useEffect(() => {
    setInIndia(INDIA_ZONES.includes(Intl.DateTimeFormat().resolvedOptions().timeZone));
  }, []);

  return inIndia && plans.lite.monthlyInr > 0 ? 'inr' : 'usd';
}
