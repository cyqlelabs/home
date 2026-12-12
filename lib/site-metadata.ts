export const siteMetadata = {
  name: 'Cyqle',
  siteUrl: 'https://cyqle.in',
  defaultLocale: 'en',
  locales: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'uk', 'ja', 'zh'] as const,
  title: "Cyqle | Your AI Agent's Own Cloud Computer",
  description:
    'Give Claude Code, Codex or any AI agent its own cloud desktop, away from your laptop. Watch it work live and take over at a login or 2FA code. Free to start, no card.',
  keywords: [
    'cloud computer for ai agents',
    'ai agent sandbox',
    'sandbox for ai agents',
    'computer use agent',
    'cloud desktop for ai agents',
    'claude code cloud desktop',
    'remote desktop for ai agents',
    'human in the loop ai agents',
    'browser automation',
    'linux desktop api',
    'cloud desktop',
    'computadora en la nube para agentes de ia',
  ],
  socialImage: '/og-image.png',
  socialSquareImage: '/social-square.png',
  themeColor: '#0b6a6c',
  backgroundColor: '#03121b',
  twitter: '@cyqle',
};

export type SiteLocale = (typeof siteMetadata.locales)[number];

export const localeTags: Record<SiteLocale, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-BR',
  ru: 'ru-RU',
  uk: 'uk-UA',
  ja: 'ja-JP',
  zh: 'zh-CN',
};

export const siteIcons = {
  icon: [
    { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    { url: '/favicon/favicon.ico' },
  ],
  apple: [{ url: '/favicon/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  shortcut: ['/favicon/favicon.ico'],
  other: [
    { rel: 'mask-icon', url: '/favicon/safari-pinned-tab.svg', color: siteMetadata.themeColor },
  ],
};

export const robotsConfig = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-video-preview': -1,
    'max-image-preview': 'large',
    'max-snippet': -1,
  },
} as const;

export const formatDetection = {
  email: false,
  address: false,
  telephone: false,
};

export const languageAlternates: Record<string, string> = {
  'x-default': '/en/',
  ...Object.fromEntries(siteMetadata.locales.map((l) => [localeTags[l], `/${l}/`])),
};

export const getCanonicalPath = (locale?: SiteLocale) => {
  if (!locale) {
    return '/';
  }

  return `/${locale}/`;
};

export const getSEOAlternates = (locale: SiteLocale, path: string = '') => {
  const cleanPath = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;

  const languages: Record<string, string> = {
    'x-default': `/en${cleanPath}`,
  };

  siteMetadata.locales.forEach((l) => {
    languages[localeTags[l]] = `/${l}${cleanPath}`;
  });

  return {
    canonical: `/${locale}${cleanPath}`,
    languages,
  };
};
