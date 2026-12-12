import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { type Metadata } from 'next';
import AgentsLanding from '@/components/agents/agents-landing';
import { getSEOAlternates, localeTags, siteMetadata, type SiteLocale } from '@/lib/site-metadata';

type Props = {
  params: { locale: string };
};

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'agentsPage' });
  const alternates = getSEOAlternates(locale as SiteLocale, '/agents');

  const title = t('metaTitle');
  const description = t('metaDescription');

  return {
    title,
    description,
    keywords: [
      'AI agent sandbox',
      'sandbox for AI agents',
      'computer use agent sandbox',
      'browser agent sandbox',
      'cloud desktop for AI agents',
      'isolated environment for AI agents',
      'human in the loop AI agents',
      'run AI agents in the cloud',
      'AI agent infrastructure',
      'Linux desktop API',
    ],
    openGraph: {
      title,
      description,
      type: 'website',
      locale: localeTags[locale as SiteLocale].replace('-', '_'),
      url: `https://cyqle.in/${locale}/agents`,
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

export default function AgentsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  return <AgentsLanding locale={locale} variant="agents" />;
}

export function generateStaticParams() {
  return siteMetadata.locales.map((locale) => ({ locale }));
}
