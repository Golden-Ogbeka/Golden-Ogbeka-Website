import type { NextPage } from 'next';
import Link from 'next/link';
import React from 'react';
import AppLayout from '../components/layout/AppLayout';
import HeadElement from '../components/layout/HeadElement';
import HighlightedText from '../components/reusable/HighlightedText/HighlightedText';
import LostSignal from '../components/pages/NotFound/LostSignal';
import { useTranslation } from 'next-i18next/pages';
import { trackEvent } from '../utils/analytics';

const DESTINATIONS = [
  { href: '/projects', key: 'nav.projects', track: 'Projects' },
  { href: '/experiences', key: 'nav.experience', track: 'Experience' },
  { href: '/blog', key: 'nav.blog', track: 'Blog' },
  { href: '/about', key: 'nav.about', track: 'About' },
];

const Custom404: NextPage = () => {
  const { t } = useTranslation(['common']);
  return (
    <AppLayout>
      <HeadElement
        pageTitle={t('common:seo.404.title')}
        description={t('common:seo.404.description')}
        noIndex
      />

      <div className='pt-10 sm:pt-14 pb-20 md:pb-28'>
        <LostSignal className='h-48 sm:h-64 lg:h-[21rem] animate-fade-in-up' />

        <div className='mt-10 md:mt-14 grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-12 md:gap-16'>
          <div>
            <p className='text-sm text-zinc-500 dark:text-zinc-400 animate-fade-in-up' style={{ animationDelay: '0.08s' }}>
              {t('page404.eyebrow')}
            </p>
            <h1 className='mt-4 text-5xl sm:text-6xl lg:text-7xl font-light leading-[1.02] tracking-tight animate-fade-in-up' style={{ animationDelay: '0.12s' }}>
              <HighlightedText text={t('page404.title')} highlight={t('page404.titleHighlight')} />
            </h1>
            <p className='mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-lg animate-fade-in-up' style={{ animationDelay: '0.2s' }}>
              {t('page404.message')}
            </p>
            <div className='mt-9 animate-fade-in-up' style={{ animationDelay: '0.28s' }}>
              <Link href='/'
                className='inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors'
                onClick={() => trackEvent('click', 'navigation', '404 - Home')}
              >
                <svg className='w-4 h-4 rtl:-scale-x-100' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 12H5m6 6-6-6 6-6' />
                </svg>
                {t('page404.backHome')}
              </Link>
            </div>
          </div>

          <nav aria-labelledby='page404-links' className='animate-fade-in-up' style={{ animationDelay: '0.36s' }}>
            <h2 id='page404-links' className='font-sans tracking-normal text-sm text-zinc-500 dark:text-zinc-400'>
              {t('page404.linksHeading')}
            </h2>
            <ul className='mt-4 border-t border-zinc-200 dark:border-zinc-800'>
              {DESTINATIONS.map(({ href, key, track }, i) => (
                <li key={href} className='border-b border-zinc-200 dark:border-zinc-800'>
                  <Link href={href}
                    className='group grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 py-4 rounded-sm'
                    onClick={() => trackEvent('click', 'navigation', `404 - ${track}`)}
                  >
                    <span aria-hidden='true' className='font-display font-light tabular-nums text-zinc-500 dark:text-zinc-400 group-hover:text-accent transition-colors'>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className='font-display text-2xl font-light leading-tight transition-transform duration-300 group-hover:translate-x-2 rtl:group-hover:-translate-x-2'>
                      {t(key)}
                    </span>
                    <svg className='w-5 h-5 text-zinc-400 group-hover:text-accent transition-colors duration-300 rtl:-scale-x-100' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.75} d='M7 17 17 7M9 7h8v8' />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </AppLayout>
  );
};

export default Custom404;

export async function getStaticProps({ locale }: { locale: string }) {
  const fs = require('fs');
  const path = require('path');

  const fp = path.resolve(process.cwd(), `public/locales/${locale}/common.json`);
  const common = JSON.parse(fs.readFileSync(fp, 'utf8'));

  const initialI18nStore: Record<string, Record<string, unknown>> = {};
  initialI18nStore[locale] = { common };

  return {
    props: {
      _nextI18Next: {
        initialI18nStore,
        initialLocale: locale,
        ns: ['common'],
        userConfig: {
          i18n: { defaultLocale: 'en', locales: ['en', 'zh', 'fr', 'de', 'es', 'ja', 'ko', 'pt', 'ru', 'ar'] },
        },
      },
    },
  };
}
