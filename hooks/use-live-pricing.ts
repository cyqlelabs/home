'use client';

import { useEffect, useState } from 'react';
import { fetchPricing, type PricingData } from '@/lib/pricing';

// One request per visit, however many price blocks a page has.
let current: Promise<PricingData> | undefined;

// The page is built ahead of time, so its prices can be older than today's: they
// show first, and stay if the platform can't be reached.
export function useLivePricing(built: PricingData): PricingData {
  const [pricing, setPricing] = useState(built);

  useEffect(() => {
    current ??= fetchPricing();
    current.then(setPricing, () => {});
  }, []);

  return pricing;
}
