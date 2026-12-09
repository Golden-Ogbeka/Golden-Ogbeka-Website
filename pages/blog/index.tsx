import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import AppLayout from '../../components/layout/AppLayout';
import HeadElement from '../../components/layout/HeadElement';
import { getLocalizedUrl } from '../../utils/site';
import BlogPosts, { BLOG_CATEGORIES, BlogCategory, BlogPostType } from '../../data/BlogPosts';
import BlogCard from '../../components/pages/Blog/BlogCard';
import FeaturedPost from '../../components/pages/Blog/FeaturedPost';
import PageHeader from '../../components/reusable/PageHeader/PageHeader';
import ListingToolbar, { ListingView } from '../../components/reusable/ListingToolbar/ListingToolbar';
import PreviewIndexList from '../../components/reusable/PreviewIndexList/PreviewIndexList';
import { useTranslation } from 'next-i18next/pages';
import { trackEvent } from '../../utils/analytics';
import { matchesQuery, readingMinutes } from '../../utils/text';

/** Posts revealed per "Show more posts" click. `?page=n` in the URL means n batches are shown. */
const POSTS_PER_PAGE = 9;
const VIEW_KEY = 'blog-view';
const VALID_CATEGORIES: BlogCategory[] = BLOG_CATEGORIES;

type SortOrder = 'newest' | 'oldest';

function sortPosts(posts: BlogPostType[], order: SortOrder): BlogPostType[] {
  const sorted = [...posts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  return order === 'newest' ? sorted.reverse() : sorted;
}

interface BlogProps {
  /** Minutes to read each post in this locale, keyed by slug. */
  readingTimes: Record<string, number>;
}

export default function Blog({ readingTimes }: BlogProps) {
  const { t } = useTranslation(['common', 'blog']);
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<BlogCategory | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<ListingView>('grid');
  const hasInitialized = useRef(false);

  // Remember the visitor's preferred view (convenience only).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === 'index' || saved === 'grid') setView(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);
  const chooseView = (v: ListingView) => {
    setView(v);
    trackEvent('click', 'blog_view', v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* storage unavailable */
    }
  };

  // Only offer categories that have posts, in the configured order.
  const availableCategories = useMemo(() => {
    const cats = new Set<BlogCategory>(BlogPosts.map((p) => p.category));
    return BLOG_CATEGORIES.filter((c) => cats.has(c));
  }, []);

  useEffect(() => {
    if (!router.isReady || hasInitialized.current) return;
    hasInitialized.current = true;
    const { category, sort, page, q } = router.query;
    if (q && typeof q === 'string') setQuery(q);
    if (category && typeof category === 'string' && VALID_CATEGORIES.includes(category as BlogCategory)) {
      setActiveCategory(category as BlogCategory);
    }
    if (sort && (sort === 'newest' || sort === 'oldest')) {
      setSortOrder(sort);
    }
    if (page && typeof page === 'string') {
      const p = parseInt(page, 10);
      if (p > 0) setCurrentPage(p);
    }
  }, [router.isReady, router.query]);

  const filteredAndSorted = useMemo(() => {
    const filtered = BlogPosts.filter(
      (post) =>
        (activeCategory === 'all' || post.category === activeCategory) &&
        matchesQuery(query, [
          t(`blog:post.${post.slug}.title`, post.slug),
          t(`blog:post.${post.slug}.summary`, ''),
          t(`blog:category.${post.category}`),
        ]),
    );
    return sortPosts(filtered, sortOrder);
  }, [activeCategory, sortOrder, query, t]);

  // The newest post leads as a wide featured card on the default, unfiltered grid view.
  const showFeatured =
    view === 'grid' && activeCategory === 'all' && sortOrder === 'newest' && !query.trim() && filteredAndSorted.length > 1;
  const featuredPost = showFeatured ? filteredAndSorted[0] : null;
  const listPosts = showFeatured ? filteredAndSorted.slice(1) : filteredAndSorted;

  const totalPages = Math.max(1, Math.ceil(listPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const shownPosts = listPosts.slice(0, safePage * POSTS_PER_PAGE);
  const listRef = useRef<HTMLDivElement>(null);

  const syncUrl = useCallback(
    (cat: BlogCategory | 'all', sort: SortOrder, page: number, search: string) => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (cat !== 'all') params.set('category', cat);
      if (sort !== 'newest') params.set('sort', sort);
      if (page > 1) params.set('page', String(page));
      const qs = params.toString();
      const href = qs ? `/blog?${qs}` : '/blog';
      router.replace(href, undefined, { shallow: true });
    },
    [router],
  );

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setCurrentPage(1);
    syncUrl(activeCategory, sortOrder, 1, value);
  };

  const handleCategoryChange = (cat: BlogCategory | 'all') => {
    setActiveCategory(cat);
    setCurrentPage(1);
    syncUrl(cat, sortOrder, 1, query);
  };

  const handleSortChange = (order: SortOrder) => {
    setSortOrder(order);
    setCurrentPage(1);
    syncUrl(activeCategory, order, 1, query);
  };

  const handleShowMore = () => {
    const firstNew = shownPosts.length;
    const page = safePage + 1;
    setCurrentPage(page);
    syncUrl(activeCategory, sortOrder, page, query);
    trackEvent('click', 'blog_show_more', String(page));
    // Move keyboard focus to the first newly shown post.
    requestAnimationFrame(() => {
      listRef.current?.querySelectorAll<HTMLAnchorElement>('a[href^="/blog/"]')[firstNew]?.focus();
    });
  };

  const blogUrl = getLocalizedUrl('/blog', router.locale, router.defaultLocale);

  const blogListingSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: t('blog:page.title'),
    description: t('blog:page.subtitle'),
    url: blogUrl,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: filteredAndSorted.slice(0, shownPosts.length + (featuredPost ? 1 : 0)).map((post, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${blogUrl}/${post.slug}`,
        item: {
          '@type': 'BlogPosting',
          headline: t(`blog:post.${post.slug}.title`, post.slug),
          description: t(`blog:post.${post.slug}.summary`, post.slug),
          datePublished: post.date,
          url: `${blogUrl}/${post.slug}`,
        },
      })),
    },
  };

  return (
    <AppLayout>
      <HeadElement
        pageTitle={t('common:seo.blog.title')}
        description={t('common:seo.blog.description')}
        siteLink={blogUrl}
        breadcrumb={[
          { name: 'Golden Ogbeka', url: '/' },
          { name: t('common:nav.blog'), url: '/blog' },
        ]}
        overrideSchemas={[blogListingSchema]}
      />
      <div className='min-h-screen'>
        <PageHeader
          eyebrow={t('blog:page.count', { count: BlogPosts.length })}
          title={t('blog:page.title')}
          highlight={t('blog:page.titleHighlight')}
          subtitle={t('blog:page.subtitle')}
        />

        <ListingToolbar
          filterLabel={t('blog:category.label')}
          options={[
            { value: 'all', label: t('blog:category.all') },
            ...availableCategories.map((c) => ({ value: c, label: t(`blog:category.${c}`) })),
          ]}
          active={activeCategory}
          onFilter={(value) => handleCategoryChange(value as BlogCategory | 'all')}
          view={view}
          onView={chooseView}
          viewGroupLabel={t('blog:view.label')}
          gridLabel={t('blog:view.grid')}
          indexLabel={t('blog:view.index')}
          resultText={t('blog:page.count', { count: filteredAndSorted.length })}
          search={{
            id: 'blog-search',
            value: query,
            onChange: handleSearchChange,
            label: t('blog:search.label'),
            placeholder: t('blog:search.placeholder'),
            clearLabel: t('blog:search.clear'),
          }}
          extra={
            <button
              type='button'
              onClick={() => handleSortChange(sortOrder === 'newest' ? 'oldest' : 'newest')}
              aria-label={`${t('blog:sort.label')}: ${sortOrder === 'newest' ? t('blog:sort.newest') : t('blog:sort.oldest')}`}
              title={sortOrder === 'newest' ? t('blog:sort.newest') : t('blog:sort.oldest')}
              className='h-10 inline-flex items-center gap-1.5 px-3 rounded-full text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors'
            >
              <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
                {sortOrder === 'newest' ? (
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.75} d='M4 6h10M4 12h7M4 18h4m11-3-3 3-3-3m3 3V6' />
                ) : (
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.75} d='M4 6h4M4 12h7M4 18h10m5-9-3-3-3 3m3-3v12' />
                )}
              </svg>
              <span className='hidden sm:inline'>{sortOrder === 'newest' ? t('blog:sort.newest') : t('blog:sort.oldest')}</span>
            </button>
          }
        />

        {featuredPost && (
          <>
            <FeaturedPost post={featuredPost} readingMinutes={readingTimes[featuredPost.slug]} />
            <div className='mt-14 mb-6 flex items-center gap-4' aria-hidden='true'>
              <span className='text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400'>{t('blog:moreHeading')}</span>
              <span className='h-px flex-1 bg-zinc-200 dark:bg-zinc-800' />
            </div>
          </>
        )}

        <div ref={listRef}>
          {view === 'index' ? (
            <PreviewIndexList
              items={shownPosts.map((post) => ({
                key: post.slug,
                href: `/blog/${post.slug}`,
                title: t(`blog:post.${post.slug}.title`, post.slug),
                meta: `${t(`blog:category.${post.category}`)} · ${new Date(post.date).toLocaleDateString(router.locale || 'en', {
                  year: 'numeric',
                  month: 'short',
                })} · ${t('blog:readingTime', { count: readingTimes[post.slug] ?? 1 })}`,
                image: post.image,
                onClick: () => trackEvent('click', 'blog_card', post.slug),
              }))}
            />
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
              {shownPosts.map((post, index) => (
                <BlogCard key={post.slug} post={post} index={index % POSTS_PER_PAGE} readingMinutes={readingTimes[post.slug]} />
              ))}
            </div>
          )}
        </div>

        {filteredAndSorted.length === 0 && (
          <p className='text-zinc-500 dark:text-zinc-400 text-center py-16'>
            {query.trim() ? t('blog:search.noResults') : t('blog:page.noPosts')}
          </p>
        )}

        {shownPosts.length < listPosts.length && (
          <div className='mt-10 md:mt-14 flex flex-col items-center gap-3'>
            <button
              type='button'
              onClick={handleShowMore}
              className='inline-flex items-center gap-2 px-6 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 text-sm font-medium text-zinc-900 dark:text-zinc-100 hover:border-zinc-900 dark:hover:border-zinc-100 focus-visible:ring-2 focus-visible:ring-accent transition-colors'
            >
              {t('blog:loadMore')}
              <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='m6 9 6 6 6-6' />
              </svg>
            </button>
            <p className='text-xs text-zinc-500 dark:text-zinc-400' aria-live='polite'>
              {t('blog:showingCount', {
                shown: shownPosts.length + (featuredPost ? 1 : 0),
                total: filteredAndSorted.length,
              })}
            </p>
          </div>
        )}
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

  // The listing only shows titles and summaries, so drop each post's paragraphs from the page data.
  const blog = loadNs('blog');
  const posts = (blog.post || {}) as Record<string, { title?: string; summary?: string; paragraphs?: string[] }>;
  const listingPosts: Record<string, { title?: string; summary?: string }> = {};
  const readingTimes: Record<string, number> = {};
  for (const slug of Object.keys(posts)) {
    listingPosts[slug] = { title: posts[slug].title, summary: posts[slug].summary };
    readingTimes[slug] = readingMinutes(posts[slug].paragraphs, locale);
  }

  const initialI18nStore: Record<string, Record<string, unknown>> = {};
  initialI18nStore[locale] = {
    common: loadNs('common'),
    blog: { ...blog, post: listingPosts },
  };

  return {
    props: {
      readingTimes,
      _nextI18Next: {
        initialI18nStore,
        initialLocale: locale,
        ns: ['common', 'blog'],
        userConfig: {
          i18n: { defaultLocale: 'en', locales: ['en', 'zh', 'fr', 'de', 'es', 'ja', 'ko', 'pt', 'ru', 'ar'] },
        },
      },
    },
  };
}
