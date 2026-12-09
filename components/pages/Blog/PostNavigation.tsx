import Link from 'next/link';
import FittedImage from '../../reusable/FittedImage/FittedImage';
import { useTranslation } from 'next-i18next/pages';
import BlogPosts, { BlogPostType } from '../../../data/BlogPosts';
import { trackEvent } from '../../../utils/analytics';

/** Posts in publishing order (oldest first); posts with the same date keep their data order. */
function chronological(): BlogPostType[] {
  return BlogPosts.map((post, i) => ({ post, i }))
    .sort((a, b) => new Date(a.post.date).getTime() - new Date(b.post.date).getTime() || b.i - a.i)
    .map(({ post }) => post);
}

/**
 * The posts either side of this one in publishing order: `previous` is older, `next` is newer.
 * `pages/blog/[slug].tsx` uses this too, to keep their titles in the trimmed translation store.
 */
export function getAdjacentPosts(slug: string): { previous?: BlogPostType; next?: BlogPostType } {
  const ordered = chronological();
  const i = ordered.findIndex((p) => p.slug === slug);
  if (i < 0) return {};
  return { previous: ordered[i - 1], next: ordered[i + 1] };
}

function Arrow({ direction }: { direction: 'previous' | 'next' }) {
  return (
    <svg
      className={`w-4 h-4 transition-transform ${
        direction === 'previous' ? 'rotate-180 rtl:rotate-0 group-hover:-translate-x-0.5' : 'rtl:rotate-180 group-hover:translate-x-0.5'
      }`}
      fill='none'
      stroke='currentColor'
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 12h14m-6-6 6 6-6 6' />
    </svg>
  );
}

function NavCard({ post, direction }: { post: BlogPostType; direction: 'previous' | 'next' }) {
  const { t } = useTranslation(['blog']);
  const isNext = direction === 'next';
  return (
    <Link
      href={`/blog/${post.slug}`}
      rel={isNext ? 'next' : 'prev'}
      onClick={() => trackEvent('click', 'blog_post_nav', direction)}
      className={`minimal-card group flex items-center gap-4 p-4 ${isNext ? 'sm:flex-row-reverse sm:text-end sm:col-start-2' : ''}`}
    >
      <div className='relative w-20 sm:w-24 aspect-video shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800'>
        <FittedImage src={post.image} alt='' sizes='96px' />
      </div>
      <div className='min-w-0'>
        <p className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-accent mb-1 ${isNext ? 'sm:justify-end' : ''}`}>
          {!isNext && <Arrow direction='previous' />}
          {t(isNext ? 'blog:postNav.next' : 'blog:postNav.previous')}
          {isNext && <Arrow direction='next' />}
        </p>
        <p className='font-display text-lg leading-snug line-clamp-2 group-hover:text-accent transition-colors'>
          {t(`blog:post.${post.slug}.title`, post.slug)}
        </p>
      </div>
    </Link>
  );
}

/** Previous (older) and next (newer) post links, shown after the author card. */
export default function PostNavigation({ slug }: { slug: string }) {
  const { t } = useTranslation(['blog']);
  const { previous, next } = getAdjacentPosts(slug);
  if (!previous && !next) return null;

  return (
    <nav aria-label={t('blog:postNav.label')} className='mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4'>
      {previous && <NavCard post={previous} direction='previous' />}
      {next && <NavCard post={next} direction='next' />}
    </nav>
  );
}
