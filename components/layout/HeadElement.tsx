import Head from 'next/head';
import { useRouter } from 'next/router';
import { SITE_URL, getLocalizedUrl as buildLocalizedUrl } from '../../utils/site';
const LOCALES = ['en', 'zh', 'fr', 'de', 'es', 'ja', 'ko', 'pt', 'ru', 'ar'];

const OG_LOCALE_MAP: Record<string, string> = {
  en: 'en_US', zh: 'zh_CN', fr: 'fr_FR', de: 'de_DE', es: 'es_ES',
  ja: 'ja_JP', ko: 'ko_KR', pt: 'pt_PT', ru: 'ru_RU', ar: 'ar_AR',
};

// Stable @id so other schemas (BlogPosting, SoftwareApplication) can point at the same person.
export const PERSON_ID = `${SITE_URL}/#person`;

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Golden Ogbeka',
  url: SITE_URL,
  image: `${SITE_URL}/brand/golden-ogbeka.jpg`,
  jobTitle: 'Senior Software Engineer',
  address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Covenant University' },
  sameAs: [
    'https://www.linkedin.com/in/goldenogbeka/',
    'https://github.com/Golden-Ogbeka',
  ],
  description:
    'Senior Software Engineer focused on IT governance and technology leadership, building secure, well-governed banking software.',
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: SITE_URL,
  name: 'Golden Ogbeka',
  description:
    'Senior Software Engineer focused on IT governance and technology leadership, building secure, well-governed banking software.',
  publisher: { '@id': PERSON_ID },
  inLanguage: LOCALES,
};

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface SoftwareApplicationSchema {
  name: string;
  description: string;
  url: string;
  image?: string;
  applicationCategory?: string;
}

function HeadElement({
  pageTitle = 'Golden Ogbeka | Senior Software Engineer',
  description = 'Senior Software Engineer focused on IT governance and technology leadership, building secure, well-governed banking software.',
  noIndex = false,
  siteLink,
  ogImage = '/og-image.png',
  ogImageWidth,
  ogImageHeight,
  ogType = 'website',
  articlePublishedTime,
  articleAuthor,
  articleTags,
  breadcrumb,
  softwareApplication,
  overrideSchemas,
}: {
  pageTitle?: string;
  description?: string;
  noIndex?: boolean;
  siteLink?: string;
  ogImage?: string;
  /** Pixel size of ogImage. Omit when unknown: wrong values are worse than none. */
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogType?: 'website' | 'article';
  articlePublishedTime?: string;
  articleAuthor?: string;
  articleTags?: string[];
  breadcrumb?: BreadcrumbItem[];
  softwareApplication?: SoftwareApplicationSchema;
  overrideSchemas?: Record<string, unknown>[];
}) {
  const router = useRouter();
  const fullOgImageUrl = ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`;
  // The default share image is 1200x630; other images pass their own size.
  const isDefaultOg = ogImage === '/og-image.png';
  const ogWidth = ogImageWidth ?? (isDefaultOg ? 1200 : undefined);
  const ogHeight = ogImageHeight ?? (isDefaultOg ? 630 : undefined);

  // asPath can carry ?query / #hash (e.g. blog filters); those variants are
  // duplicates of the clean URL, so drop them from canonical and hreflang.
  const pathWithoutLocale =
    router.asPath
      .split(/[?#]/)[0]
      .replace(new RegExp(`^/${router.locale}(?=/|$)`), '') || '/';

  const getLocalizedUrl = (locale: string) =>
    buildLocalizedUrl(pathWithoutLocale, locale, router.defaultLocale);

  // Every page is self-canonical in its own locale unless a page overrides it.
  const canonicalUrl = siteLink ?? getLocalizedUrl(router.locale || 'en');

  const breadcrumbSchema = breadcrumb
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumb.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: item.name,
          item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
        })),
      }
    : null;

  const softwareSchema = softwareApplication
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: softwareApplication.name,
        description: softwareApplication.description,
        url: softwareApplication.url.startsWith('http')
          ? softwareApplication.url
          : `${SITE_URL}${softwareApplication.url}`,
        image: softwareApplication.image?.startsWith('http')
          ? softwareApplication.image
          : `${SITE_URL}${softwareApplication.image}`,
        applicationCategory: softwareApplication.applicationCategory || 'WebApplication',
        operatingSystem: 'Web',
        author: { '@id': PERSON_ID },
      }
    : null;

  // Breadcrumbs are kept even when a page overrides the main schemas.
  const schemas = [...(overrideSchemas ?? [personSchema, websiteSchema, softwareSchema]), breadcrumbSchema].filter(Boolean);

  return (
    <Head>
      {/* Essential Meta Tags */}
      <meta charSet='utf-8' />
      <meta name='viewport' content='width=device-width, initial-scale=1' />
      <meta name='theme-color' content='#000000' />
      <meta name='google' content='notranslate' />
      <link rel='icon' href='/favicon.ico' sizes='any' />
      <link rel='icon' type='image/png' sizes='32x32' href='/icons/favicon-32.png' />
      <link rel='apple-touch-icon' href='/icons/apple-touch-icon.png' />
      <meta name='author' content='Golden Ogbeka' />

      {/* Primary SEO Tags */}
      <title>{pageTitle}</title>
      <meta name='description' content={description} />
      <link rel='canonical' href={canonicalUrl} />

      {/* Internationalization - Hreflang */}
      <link rel='alternate' hrefLang='x-default' href={getLocalizedUrl('en')} />
      {LOCALES.map((locale) => (
        <link key={locale} rel='alternate' hrefLang={locale} href={getLocalizedUrl(locale)} />
      ))}

      {/* Open Graph / Facebook */}
      <meta property='og:type' content={ogType} />
      <meta property='og:site_name' content='Golden Ogbeka' />
      <meta property='og:locale' content={OG_LOCALE_MAP[router.locale || 'en'] || 'en_US'} />
      {LOCALES.filter((l) => l !== (router.locale || 'en')).map((l) => (
        <meta key={l} property='og:locale:alternate' content={OG_LOCALE_MAP[l]} />
      ))}
      <meta property='og:url' content={canonicalUrl} />
      <meta property='og:title' content={pageTitle} />
      <meta property='og:description' content={description} />
      <meta property='og:image' content={fullOgImageUrl} />
      <meta property='og:image:alt' content={pageTitle} />
      {ogWidth && <meta property='og:image:width' content={String(ogWidth)} />}
      {ogHeight && <meta property='og:image:height' content={String(ogHeight)} />}
      {ogType === 'article' && articlePublishedTime && (
        <meta property='article:published_time' content={articlePublishedTime} />
      )}
      {ogType === 'article' && articleAuthor && (
        <meta property='article:author' content={articleAuthor} />
      )}
      {ogType === 'article' && articleTags?.map((tag) => (
        <meta key={tag} property='article:tag' content={tag} />
      ))}

      {/* Twitter / X */}
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:url' content={canonicalUrl} />
      <meta name='twitter:title' content={pageTitle} />
      <meta name='twitter:description' content={description} />
      <meta name='twitter:image' content={fullOgImageUrl} />
      <meta name='twitter:image:alt' content={pageTitle} />

      {/* Schema.org Structured Data */}
      {schemas.map((schema, i) => (
        <script
          key={i}
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      {noIndex && <meta name='robots' content='noindex, nofollow' />}
    </Head>
  );
}

export default HeadElement;
