import { type Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import AgentsLanding from '@/components/agents/agents-landing';
import { getSEOAlternates, siteMetadata, type SiteLocale } from '@/lib/site-metadata';

type Props = {
  params: { locale: string };
};

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return {
    alternates: getSEOAlternates(locale as SiteLocale, '/'),
  };
}

export default function Home({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  return <AgentsLanding locale={locale} variant="home" />;
}

export async function generateStaticParams() {
  return siteMetadata.locales.map((locale) => ({ locale }));
}
