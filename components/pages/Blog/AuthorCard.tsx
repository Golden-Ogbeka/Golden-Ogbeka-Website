import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'next-i18next/pages';
import Portrait from '../../../public/brand/golden-ogbeka.jpg';
import { trackEvent } from '../../../utils/analytics';
import { CALENDLY_URL } from '../../../utils/site';

/** "Written by" card at the end of every blog post: portrait, one-line bio, booking and About links. */
export default function AuthorCard() {
  const { t } = useTranslation(['common', 'blog']);

  return (
    <aside
      aria-labelledby='author-heading'
      className='mt-12 soft-card p-6 sm:p-7 flex flex-col sm:flex-row gap-5 sm:gap-6 sm:items-center'
    >
      <div className='relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-full overflow-hidden ring-2 ring-accent/40 ring-offset-2 ring-offset-lightBg dark:ring-offset-darkBg'>
        <Image src={Portrait} alt='' fill sizes='80px' className='object-cover object-top' />
      </div>
      <div className='flex-1 min-w-0'>
        <p className='text-xs font-semibold uppercase tracking-[0.14em] text-accent mb-1'>{t('blog:author.label')}</p>
        <h2 id='author-heading' className='text-2xl leading-snug'>
          Golden Ogbeka
        </h2>
        <p className='mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed'>{t('blog:author.bio')}</p>
        <div className='mt-4 flex flex-wrap items-center gap-x-5 gap-y-2'>
          <a
            href={CALENDLY_URL}
            target='_blank'
            rel='noopener noreferrer'
            onClick={() => trackEvent('click', 'contact', 'Book a call (blog author)')}
            className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-accent transition-colors'
          >
            {t('common:footer.bookCall')}
          </a>
          <Link
            href='/about'
            onClick={() => trackEvent('click', 'navigation', 'About (blog author)')}
            className='group inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100 rounded-sm'
          >
            <span className='link-underline'>{t('blog:author.about')}</span>
            <svg className='w-4 h-4 rtl:-scale-x-100' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 12h14m-6-6 6 6-6 6' />
            </svg>
          </Link>
        </div>
      </div>
    </aside>
  );
}
