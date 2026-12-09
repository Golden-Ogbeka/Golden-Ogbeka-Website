import { Fragment, useRef } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next/pages';
import { BlogPostType } from '../../../data/BlogPosts';
import { readingMinutes } from '../../../utils/text';
import AuthorCard from './AuthorCard';
import PostNavigation from './PostNavigation';
import ReadingProgress from './ReadingProgress';
import ShareButtons from './ShareButtons';
import FittedImage from '../../reusable/FittedImage/FittedImage';

/** Scripts where a drop cap reads well. CJK and Arabic skip it. */
const DROP_CAP_LOCALES = ['en', 'fr', 'de', 'es', 'pt', 'ru'];
/** A drop cap spans about three lines; a shorter opening paragraph gets a raised cap instead. */
const DROP_CAP_MIN_CHARS = 260;

interface BlogDetailProps {
  post: BlogPostType;
  /** Absolute URL of this post, used for sharing. */
  shareUrl: string;
}

/** Index of the paragraph the pull quote follows: the middle of the post. */
function pullQuoteAfter(count: number) {
  return Math.max(0, Math.ceil(count / 2) - 1);
}

function BlogDetail({ post, shareUrl }: BlogDetailProps) {
  const { t } = useTranslation(['blog']);
  const { locale } = useRouter();
  const bodyRef = useRef<HTMLDivElement>(null);

  const paragraphs = t(`blog:post.${post.slug}.paragraphs`, {
    returnObjects: true,
    defaultValue: [],
  }) as string[];
  const title = t(`blog:post.${post.slug}.title`, post.slug);
  // Optional, per post and per locale: blog:post.{slug}.pullQuote. Missing means no pull quote.
  const pullQuote = t(`blog:post.${post.slug}.pullQuote`, { defaultValue: '' }) as string;
  const showPullQuote = Boolean(pullQuote) && Array.isArray(paragraphs) && paragraphs.length >= 3;
  const quoteAfter = pullQuoteAfter(Array.isArray(paragraphs) ? paragraphs.length : 0);
  const firstParagraph = Array.isArray(paragraphs) ? String(paragraphs[0] ?? '') : '';
  // Long opening paragraph: classic three-line drop cap. Short one: a raised cap on the first line, so nothing hangs into the next paragraph.
  const capClass = !DROP_CAP_LOCALES.includes(locale || 'en') ? '' : firstParagraph.length >= DROP_CAP_MIN_CHARS ? 'drop-cap' : 'raised-cap';

  return (
    <article>
      <ReadingProgress target={bodyRef} />

      <header className='mb-10 max-w-3xl mx-auto animate-fade-in-up'>
        <p className='text-sm mb-5 text-zinc-500 dark:text-zinc-400'>
          <span className='font-semibold uppercase tracking-[0.1em] text-accent text-xs'>{t(`blog:category.${post.category}`)}</span>
          <span aria-hidden='true'> · </span>
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString(locale || 'en', { year: 'numeric', month: 'long', day: 'numeric' })}
          </time>
          <span aria-hidden='true'> · </span>
          <span>{t('blog:readingTime', { count: readingMinutes(paragraphs, locale) })}</span>
        </p>
        <h1 className='text-4xl sm:text-5xl md:text-6xl font-light leading-[1.05] tracking-tight mb-6'>{title}</h1>
        <p className='font-display italic font-light text-xl sm:text-2xl text-zinc-600 dark:text-zinc-400 leading-snug border-s-2 border-accent ps-5'>
          {t(`blog:post.${post.slug}.summary`, post.slug)}
        </p>
      </header>

      <div
        className='relative w-full aspect-video rounded-2xl overflow-hidden mb-8 md:mb-12 bg-zinc-200 dark:bg-zinc-800 animate-fade-in-up'
        style={{ animationDelay: '0.1s' }}
      >
        <FittedImage src={post.image} alt={title} sizes='(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1200px' priority />
      </div>

      {/* Reading column centred under the cover image; on large screens the share rail sits in the left margin. */}
      <div className='lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,48rem)_minmax(0,1fr)] lg:gap-8'>
        <div className='hidden lg:flex lg:justify-end'>
          <ShareButtons url={shareUrl} title={title} variant='rail' />
        </div>

        <div ref={bodyRef} className='min-w-0 max-w-3xl mx-auto w-full'>
          <div
            className={`prose prose-zinc dark:prose-invert prose-lg max-w-3xl animate-fade-in-up ${capClass}`}
            style={{ animationDelay: '0.2s' }}
          >
            {Array.isArray(paragraphs) &&
              paragraphs.map((paragraph: string, idx: number) => (
                <Fragment key={idx}>
                  <p>{paragraph}</p>
                  {showPullQuote && idx === quoteAfter && (
                    // Repeats a line from the text, so screen readers skip it.
                    <figure aria-hidden='true' className='not-prose my-10 md:my-12 border-y border-zinc-200 dark:border-zinc-800 py-8 md:py-10'>
                      <span className='block font-display text-6xl leading-none text-accent h-8 select-none'>&ldquo;</span>
                      <blockquote className='font-display italic font-light text-2xl sm:text-3xl leading-snug text-zinc-900 dark:text-zinc-100'>
                        {pullQuote}
                      </blockquote>
                    </figure>
                  )}
                </Fragment>
              ))}
          </div>

          <ShareButtons url={shareUrl} title={title} />
          <AuthorCard />
          <PostNavigation slug={post.slug} />
        </div>
      </div>
    </article>
  );
}

export default BlogDetail;
