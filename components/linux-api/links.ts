// The app opens the Connect screen on "My own code", with a script that holds
// the visitor's new key.
const NEXT = `next=${encodeURIComponent('/agents?agent=code')}`;

export const KEY_SIGNUP = `https://app.cyqle.in/signup?${NEXT}`;

export type Billing = 'metered' | 'monthly';

// The same screen, with this plan's checkout before the key.
export const planSignup = (tier: string, billing: Billing) =>
  `https://app.cyqle.in/signup?upgrade=${tier}&billing=${billing}&${NEXT}`;

export const DOCS = 'https://api.cyqle.in/docs/';

export const PRIMARY =
  'inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-[#07172b] bg-[#fd7600] px-6 py-3 text-center text-lg font-extrabold leading-tight tracking-tight text-[#07172b] shadow-[5px_5px_0_#07172b] transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#07172b] active:translate-x-[5px] active:translate-y-[5px] active:shadow-none motion-reduce:transition-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#07172b]';
