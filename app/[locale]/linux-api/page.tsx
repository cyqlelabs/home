import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { type Metadata } from 'next';
import LinuxApiLanding from '@/components/linux-api/linux-api-landing';
import { getSEOAlternates, localeTags, siteMetadata, type SiteLocale } from '@/lib/site-metadata';

type Props = {
  params: { locale: string };
};

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'linuxApiPage' });
  const alternates = getSEOAlternates(locale as SiteLocale, '/linux-api');

  const title = t('metaTitle');
  const description = t('metaDescription');

  return {
    title,
    description,
    keywords: [
      'Linux machine API',
      'run shell commands via API',
      'execute command API',
      'n8n execute command',
      'run a script in the cloud',
      'on-demand Linux server',
      'disposable Linux machine',
      'run AI generated code',
    ],
    openGraph: {
      title,
      description,
      type: 'website',
      locale: localeTags[locale as SiteLocale].replace('-', '_'),
      url: `https://cyqle.in/${locale}/linux-api`,
      siteName: 'Cyqle',
      images: [{ url: siteMetadata.socialImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [siteMetadata.socialImage],
    },
    alternates,
  };
}

export default function LinuxApiPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  return <LinuxApiLanding locale={locale} />;
}

export function generateStaticParams() {
  return siteMetadata.locales.map((locale) => ({ locale }));
}
