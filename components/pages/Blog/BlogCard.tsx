import Link from 'next/link';
import FittedImage from '../../reusable/FittedImage/FittedImage';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next/pages';
import { BlogPostType } from '../../../data/BlogPosts';
import { trackEvent } from '../../../utils/analytics';

interface BlogCardProps {
  post: BlogPostType;
  index: number;
  /** Shown next to the date when known (the listing page computes it at build time). */
  readingMinutes?: number;
  /** Heading level for the card title, so it fits the page's heading hierarchy. */
  headingLevel?: 'h2' | 'h3';
}

/** Category pill shown over a post's cover image. */
export function CategoryPill({ category }: { category: BlogPostType['category'] }) {
  const { t } = useTranslation(['blog']);
  return (
    <span className='absolute top-3 start-3 z-10 rounded-full bg-white/90 dark:bg-darkBg/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-accent backdrop-blur-sm'>
      {t(`blog:category.${category}`)}
    </span>
  );
}

/**
 * Card used in the blog grid and related posts. Cover images often have the title printed on them,
 * so the image is decorative (empty alt) and the card leads with category, title and summary.
 */
function BlogCard({ post, index, readingMinutes, headingLevel = 'h2' }: BlogCardProps) {
  const { t } = useTranslation(['blog']);
  const { locale } = useRouter();
  const Heading = headingLevel;

  return (
    <Link
      href={`/blog/${post.slug}`}
      className='minimal-card flex flex-col group overflow-hidden animate-fade-in-up'
      style={{ animationDelay: `${Math.min(index, 6) * 0.06}s` }}
      onClick={() => trackEvent('click', 'blog_card', post.slug)}
    >
      <div className='relative w-full aspect-video bg-zinc-100 dark:bg-zinc-800 overflow-hidden border-b border-zinc-200 dark:border-zinc-800'>
        <CategoryPill category={post.category} />
        <FittedImage
          src={post.image}
          alt=''
          sizes='(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'
          className='transform group-hover:scale-105 transition-transform duration-500'
          priority={index < 3}
        />
      </div>
      <div className='p-5 sm:p-6 flex-1 flex flex-col'>
        <Heading className='text-xl sm:text-2xl leading-snug mb-2 group-hover:text-accent transition-colors'>
          {t(`blog:post.${post.slug}.title`, post.slug)}
        </Heading>
        <p className='text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 mb-4'>{t(`blog:post.${post.slug}.summary`, post.slug)}</p>
        <p className='mt-auto text-xs text-zinc-500 dark:text-zinc-400'>
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString(locale || 'en', { year: 'numeric', month: 'short', day: 'numeric' })}
          </time>
          {readingMinutes ? (
            <>
              <span aria-hidden='true'> · </span>
              <span>{t('blog:readingTime', { count: readingMinutes })}</span>
            </>
          ) : null}
        </p>
      </div>
    </Link>
  );
}

export default BlogCard;
