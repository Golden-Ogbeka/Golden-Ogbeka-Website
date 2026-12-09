import Link from 'next/link';
import FittedImage from '../../reusable/FittedImage/FittedImage';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next/pages';
import { BlogPostType } from '../../../data/BlogPosts';
import { trackEvent } from '../../../utils/analytics';
import { CategoryPill } from './BlogCard';

interface FeaturedPostProps {
  post: BlogPostType;
  readingMinutes?: number;
}

/**
 * Wide lead card at the top of the blog listing: the newest post, image beside a large serif title.
 * Set apart from the grid with a gold-tinted panel, gold border and a "Latest post" badge.
 */
export default function FeaturedPost({ post, readingMinutes }: FeaturedPostProps) {
  const { t } = useTranslation(['blog']);
  const { locale } = useRouter();

  return (
    <Link
      href={`/blog/${post.slug}`}
      className='group grid grid-cols-1 md:grid-cols-[1.15fr_1fr] overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/[0.07] via-lightBg to-lightBg dark:from-accent/[0.12] dark:via-darkCard dark:to-darkCard hover:border-accent/70 transition-colors duration-300 animate-fade-in-up'
      onClick={() => trackEvent('click', 'blog_featured', post.slug)}
    >
      <div className='relative aspect-video md:aspect-auto md:min-h-[340px] bg-zinc-100 dark:bg-zinc-800 overflow-hidden border-b md:border-b-0 md:border-e border-zinc-200 dark:border-zinc-800'>
        <CategoryPill category={post.category} />
        <FittedImage
          src={post.image}
          alt=''
          priority
          coverLandscape
          sizes='(max-width: 768px) 100vw, 55vw'
          className='object-left transition-transform duration-700 group-hover:scale-105 origin-left'
        />
      </div>
      <div className='p-6 sm:p-8 md:p-10 flex flex-col justify-center'>
        <p className='self-start mb-5 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white dark:text-darkBg'>
          <svg className='w-3.5 h-3.5' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
            <path d='m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7Z' />
          </svg>
          {t('blog:featured.label')}
        </p>
        <h2 className='text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.08] mb-4 group-hover:text-accent transition-colors'>
          {t(`blog:post.${post.slug}.title`, post.slug)}
        </h2>
        <p className='text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3 mb-6'>{t(`blog:post.${post.slug}.summary`, post.slug)}</p>
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <p className='text-sm text-zinc-500 dark:text-zinc-400'>
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString(locale || 'en', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
            {readingMinutes ? (
              <>
                <span aria-hidden='true'> · </span>
                <span>{t('blog:readingTime', { count: readingMinutes })}</span>
              </>
            ) : null}
          </p>
          <span className='inline-flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100'>
            <span className='link-underline'>{t('blog:readMore')}</span>
            <svg className='w-4 h-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 12h14m-6-6 6 6-6 6' />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
