import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import Footer from '@/components/footer';
import LanguageSwitcher from '@/components/language-switcher';
import TrackedLink from '@/components/tracked-link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import CodeRun, { type CodeRunLabels } from '@/components/linux-api/code-run';
import CostCalculator, { type CostLabels } from '@/components/linux-api/cost-calculator';
import { DOCS, KEY_SIGNUP, PRIMARY } from '@/components/linux-api/links';
import { fmtHourly, getPricing } from '@/lib/pricing';

const WRAP = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const H2 =
  'text-balance [word-break:auto-phrase] text-4xl font-black leading-[1.02] tracking-[-0.04em] sm:text-5xl';
const TEXT_LINK =
  'font-bold underline decoration-2 underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current';

export default async function LinuxApiLanding({ locale }: { locale: string }) {
  const t = await getTranslations('linuxApiPage');
  const pricing = await getPricing();
  const { free, lite, max } = pricing.plans;
  const hourly = lite.creditPrice / pricing.creditHours;

  const values = {
    hours: free.monthlyMinutes / 60,
    hourly: fmtHourly(lite, pricing.creditHours, locale),
    vcpu: max.vcpu,
    ram: max.ramGB,
    gbps: lite.bandwidthMbps / 1000,
  };
  const minuteCost = `$${(hourly / 60).toFixed(4)}`;
  const places = t.raw('places.items') as Array<{ where: string; limit: string; answer: string }>;
  const facts = [
    'installed',
    'root',
    'snapshot',
    'saved',
    'screen',
    'together',
    'size',
    'time',
  ] as const;
  const questions = ['parallel', 'crash', 'billing', 'speed', 'agent', 'need'] as const;

  return (
    <div className="min-h-screen bg-[#f1f5f7] text-[#07172b]">
      <main>
        <section className="bg-[#2bd2be]">
          <header className={`${WRAP} flex items-center justify-between gap-4 py-4`}>
            <Link
              href={`/${locale}`}
              className="flex min-h-11 items-center gap-2.5 text-2xl font-black tracking-tight"
            >
              <span className="rounded-lg bg-[#07172b] p-1.5">
                <img src="/logo-mid.png" alt="" className="h-6 w-6 object-contain" />
              </span>
              Cyqle
            </Link>
            <div className="flex items-center gap-4 sm:gap-6">
              <TrackedLink
                href={DOCS}
                trackingKey="linuxApiDocs"
                target="_blank"
                rel="noopener noreferrer"
                className={`${TEXT_LINK} hidden sm:inline`}
              >
                {t('docs')}
              </TrackedLink>
              <div className="rounded-lg bg-[#07172b]">
                <LanguageSwitcher />
              </div>
            </div>
          </header>

          <div
            className={`${WRAP} grid items-start gap-12 pb-16 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pb-24 lg:pt-14`}
          >
            <div>
              <h1 className="text-balance [word-break:auto-phrase] text-[2.75rem] font-black leading-[0.98] tracking-[-0.05em] sm:text-6xl lg:text-[4.25rem]">
                {t('hero.title')}
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg font-medium leading-relaxed sm:text-xl">
                {t('hero.subtitle')}
              </p>
              <TrackedLink
                href={KEY_SIGNUP}
                trackingKey="linuxApiHeroSignup"
                className={`${PRIMARY} mt-8`}
              >
                {t('hero.cta')}
              </TrackedLink>
              <p className="mt-5 font-semibold">{t('hero.note', values)}</p>
            </div>
            <div className="min-w-0">
              <CodeRun labels={t.raw('run') as CodeRunLabels} cost={minuteCost} />
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className={WRAP}>
            <h2 className={`${H2} max-w-3xl`}>{t('places.title')}</h2>
            <dl className="mt-12 border-t-[3px] border-[#07172b]">
              {places.map((place) => (
                <div
                  key={place.where}
                  className="grid gap-x-10 gap-y-2 border-b-[3px] border-[#07172b] py-7 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.2fr)] md:items-baseline"
                >
                  <dt className="text-2xl font-extrabold tracking-tight">{place.where}</dt>
                  <dd className="text-lg leading-relaxed text-[#3c4d60]">{place.limit}</dd>
                  <dd className="text-lg font-bold leading-relaxed">{place.answer}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm text-[#3c4d60]">{t('places.trademarks')}</p>
          </div>
        </section>

        <section id="cost" className="scroll-mt-6 bg-[#a689f9] py-20 sm:py-28">
          <div className={WRAP}>
            <h2 className={`${H2} max-w-3xl`}>{t('cost.title')}</h2>
            <p className="mb-12 mt-5 max-w-2xl text-lg font-medium leading-relaxed">
              {t('cost.intro', values)}
            </p>
            <CostCalculator pricing={pricing} labels={t.raw('cost.labels') as CostLabels} />
          </div>
        </section>

        <section className="bg-[#07172b] py-20 text-white sm:py-28">
          <div className={WRAP}>
            <h2 className={`${H2} max-w-3xl`}>{t('machine.title')}</h2>
            <dl className="mt-12 grid gap-x-14 gap-y-9 md:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact}>
                  <dt className="text-xl font-extrabold text-[#2bd2be]">
                    {t(`machine.${fact}.title`)}
                  </dt>
                  <dd className="mt-1.5 max-w-prose text-lg leading-relaxed text-white/85">
                    {t(`machine.${fact}.text`, values)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className={`${WRAP} grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]`}>
            <h2 className={H2}>{t('faq.title')}</h2>
            <Accordion
              type="single"
              collapsible
              defaultValue={questions[0]}
              className="border-t-[3px] border-[#07172b]"
            >
              {questions.map((q) => (
                <AccordionItem key={q} value={q} className="border-b-[3px] border-[#07172b]">
                  <AccordionTrigger className="py-5 text-left text-xl font-extrabold hover:no-underline">
                    {t(`faq.${q}.q`)}
                  </AccordionTrigger>
                  <AccordionContent className="max-w-prose pb-6 text-lg leading-relaxed text-[#24364a]">
                    {t(`faq.${q}.a`, values)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="bg-[#fd7600] py-20 sm:py-28">
          <div className={WRAP}>
            <h2 className={`${H2} max-w-4xl sm:text-6xl`}>{t('final.title')}</h2>
            <div className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <TrackedLink
                href={KEY_SIGNUP}
                trackingKey="linuxApiFinalSignup"
                className={`${PRIMARY} !bg-white`}
              >
                {t('hero.cta')}
              </TrackedLink>
              <TrackedLink
                href={DOCS}
                trackingKey="linuxApiDocs"
                target="_blank"
                rel="noopener noreferrer"
                className={TEXT_LINK}
              >
                {t('docs')}
              </TrackedLink>
            </div>
            <p className="mt-6 font-semibold">{t('hero.note', values)}</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
