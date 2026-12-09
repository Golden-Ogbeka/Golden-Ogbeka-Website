import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next/pages';
import AppLayout from '../../components/layout/AppLayout';
import HeadElement, { PERSON_ID } from '../../components/layout/HeadElement';
import PageHeader from '../../components/reusable/PageHeader/PageHeader';
import ValuePillars from '../../components/pages/Home/ValuePillars';
import ProjectsData from '../../data/Projects';
import OpenSourceData from '../../data/OpenSource';
import Portrait from '../../public/brand/golden-ogbeka.jpg';
import { reveal } from '../../functions/animation';
import { trackEvent } from '../../utils/analytics';
import { CALENDLY_URL, getLocalizedUrl, SITE_URL } from '../../utils/site';

const sectionLabel =
  'text-xs font-sans font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400';

export default function About() {
  const { t } = useTranslation(['common', 'home', 'about']);
  const router = useRouter();

  useEffect(() => {
    window.addEventListener('scroll', reveal, { passive: true });
    reveal();
    return () => window.removeEventListener('scroll', reveal);
  }, []);

  const story = t('about:story.paragraphs', { returnObjects: true, defaultValue: [] }) as string[];
  const pageUrl = getLocalizedUrl('/about', router.locale, router.defaultLocale);

  // Facts reuse the homepage ledger labels so the two pages never disagree.
  const facts = [
    { label: t('about:glance.location'), value: t('home:hero.location') },
    { label: t('home:statement.row.years.label'), value: '7+' },
    { label: t('home:statement.row.banks.label'), value: '3' },
    { label: t('home:statement.row.projects.label'), value: String(ProjectsData.length) },
    { label: t('about:glance.openSource'), value: String(OpenSourceData.length) },
  ];

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: t('common:seo.about.title'),
    description: t('common:seo.about.description'),
    url: pageUrl,
    mainEntity: {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Golden Ogbeka',
      url: SITE_URL,
      image: `${SITE_URL}/brand/golden-ogbeka.jpg`,
      jobTitle: 'Senior Software Engineer',
      address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Covenant University' },
      sameAs: ['https://www.linkedin.com/in/goldenogbeka/', 'https://github.com/Golden-Ogbeka'],
    },
  };

  return (
    <AppLayout>
      <HeadElement
        pageTitle={t('common:seo.about.title')}
        description={t('common:seo.about.description')}
        siteLink={pageUrl}
        breadcrumb={[
          { name: 'Golden Ogbeka', url: '/' },
          { name: t('common:nav.about'), url: '/about' },
        ]}
        overrideSchemas={[aboutSchema]}
      />
      <div className='min-h-screen'>
        <PageHeader
          eyebrow={t('about:eyebrow')}
          title={t('about:title')}
          highlight={t('about:highlight')}
          subtitle={t('about:subtitle')}
        >
          <div className='flex flex-wrap gap-3 mt-8'>
            <a
              href={CALENDLY_URL}
              target='_blank'
              rel='noopener noreferrer'
              onClick={() => trackEvent('click', 'contact', 'Book a call (about)')}
              className='inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-accent transition-colors'
            >
              {t('common:footer.bookCall')}
              <svg className='w-4 h-4 rtl:-scale-x-100' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 12h14m-6-6 6 6-6 6' />
              </svg>
            </a>
            <a
              href='/brand/Golden%20Ogbeka%20Resume.pdf'
              target='_blank'
              rel='noopener noreferrer'
              download='Golden_Ogbeka_Resume'
              onClick={() => trackEvent('download', 'engagement', 'About - Resume Download')}
              className='inline-flex items-center px-6 py-3.5 rounded-full border border-zinc-300 dark:border-zinc-700 font-medium hover:border-zinc-900 dark:hover:border-zinc-100 focus-visible:ring-2 focus-visible:ring-accent transition-colors'
            >
              {t('home:hero.ctaCv')}
            </a>
          </div>
        </PageHeader>

        <div className='grid grid-cols-1 md:grid-cols-[0.8fr_1.4fr] gap-10 md:gap-16 items-start'>
          <aside className='md:sticky md:top-28 animate-fade-in-up'>
            <figure className='max-w-sm'>
              <div className='relative w-full aspect-[4/5] rounded-[20px] overflow-hidden bg-zinc-100 dark:bg-zinc-800'>
                <Image
                  src={Portrait}
                  alt={t('home:hero.photoAlt')}
                  fill
                  className='object-cover object-[50%_20%]'
                  placeholder='blur'
                  priority
                  sizes='(max-width: 768px) 90vw, 360px'
                />
              </div>
            </figure>
            <section aria-labelledby='glance-heading' className='mt-8 max-w-sm'>
              <h2 id='glance-heading' className={sectionLabel}>
                {t('about:glance.heading')}
              </h2>
              <dl className='mt-2 border-t border-zinc-200 dark:border-zinc-800'>
                {facts.map((fact) => (
                  <div key={fact.label} className='flex items-baseline justify-between gap-4 py-3 border-b border-zinc-200 dark:border-zinc-800'>
                    <dt className='text-sm text-zinc-600 dark:text-zinc-400'>{fact.label}</dt>
                    <dd className='text-sm font-medium text-zinc-900 dark:text-zinc-100 tabular-nums text-end'>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </aside>

          <section aria-labelledby='story-heading' className='animate-fade-in-up' style={{ animationDelay: '0.1s' }}>
            <h2 id='story-heading' className={sectionLabel}>
              {t('about:story.heading')}
            </h2>
            <div className='prose prose-zinc dark:prose-invert prose-lg max-w-none mt-4'>
              {Array.isArray(story) && story.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)}
            </div>
          </section>
        </div>

        <ValuePillars />

        <section aria-labelledby='beyond-heading' className='reveal pt-24 md:pt-32'>
          <div className='soft-card p-7 md:p-10 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 md:gap-10 items-end'>
            <div>
              <h2 id='beyond-heading' className='text-3xl md:text-4xl font-light leading-tight'>
                {t('about:beyond.heading')}
              </h2>
              <p className='mt-4 text-zinc-600 dark:text-zinc-400 text-base md:text-lg leading-relaxed max-w-2xl'>
                {t('about:beyond.body')}
              </p>
            </div>
            <div className='flex flex-wrap gap-3'>
              <Link
                href='/blog'
                onClick={() => trackEvent('click', 'navigation', 'About - Blog')}
                className='inline-flex items-center gap-2 px-5 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 font-medium hover:border-zinc-900 dark:hover:border-zinc-100 focus-visible:ring-2 focus-visible:ring-accent transition-colors'
              >
                {t('about:beyond.blog')}
              </Link>
              <Link
                href='/open-source'
                onClick={() => trackEvent('click', 'navigation', 'About - Open source')}
                className='inline-flex items-center gap-2 px-5 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 font-medium hover:border-zinc-900 dark:hover:border-zinc-100 focus-visible:ring-2 focus-visible:ring-accent transition-colors'
              >
                {t('about:beyond.openSource')}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

export async function getStaticProps({ locale }: { locale: string }) {
  const fs = require('fs');
  const path = require('path');

  function loadNs(ns: string): Record<string, unknown> {
    const fp = path.resolve(process.cwd(), `public/locales/${locale}/${ns}.json`);
    return JSON.parse(fs.readFileSync(fp, 'utf8'));
  }

  const initialI18nStore: Record<string, Record<string, unknown>> = {};
  initialI18nStore[locale] = {
    common: loadNs('common'),
    home: loadNs('home'),
    about: loadNs('about'),
  };

  return {
    props: {
      _nextI18Next: {
        initialI18nStore,
        initialLocale: locale,
        ns: ['common', 'home', 'about'],
        userConfig: {
          i18n: { defaultLocale: 'en', locales: ['en', 'zh', 'fr', 'de', 'es', 'ja', 'ko', 'pt', 'ru', 'ar'] },
        },
      },
    },
  };
}
