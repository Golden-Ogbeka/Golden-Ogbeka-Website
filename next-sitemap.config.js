const fs = require('fs');
const path = require('path');
const { i18n } = require('./next-i18next.config.js');

const SITE_URL = 'https://www.goldenogbeka.com';
const LOCALES = i18n.locales;
const DEFAULT_LOCALE = i18n.defaultLocale;
const LOCALE_PREFIX = new RegExp(`^/(${LOCALES.join('|')})(?=/|$)`);

// Blog post dates, read from data/BlogPosts.ts (slug then date, in that order per entry),
// so each post's <lastmod> is its publish date rather than the build time.
const blogDates = (() => {
  const src = fs.readFileSync(path.join(__dirname, 'data/BlogPosts.ts'), 'utf8');
  const dates = {};
  const re = /slug:\s*'([^']+)'[\s\S]*?date:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(src))) dates[m[1]] = m[2];
  return dates;
})();
const newestPost = Object.values(blogDates).sort().pop();

const localized = (bare, locale) =>
  `${SITE_URL}${locale === DEFAULT_LOCALE ? '' : `/${locale}`}${bare === '/' ? '' : bare}`;

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  exclude: ['/404', '/*/404', '/500', '/*/500'],
  robotsTxtOptions: {
    policies: [{ userAgent: '*', allow: '/' }],
  },
  // Every URL lists its translations (hreflang), matching the <link rel="alternate"> tags in HeadElement.
  transform: async (config, loc) => {
    const bare = loc.replace(LOCALE_PREFIX, '') || '/';
    const depth = bare === '/' ? 0 : bare.split('/').length - 1;
    const slug = bare.startsWith('/blog/') ? bare.slice('/blog/'.length) : null;
    const lastmod = slug ? blogDates[slug] : bare === '/blog' ? newestPost : undefined;

    return {
      loc,
      priority: depth === 0 ? 1.0 : depth === 1 ? 0.8 : 0.6,
      lastmod: lastmod ? new Date(lastmod).toISOString() : undefined,
      alternateRefs: [
        ...LOCALES.map((locale) => ({ href: localized(bare, locale), hreflang: locale, hrefIsAbsolute: true })),
        { href: localized(bare, DEFAULT_LOCALE), hreflang: 'x-default', hrefIsAbsolute: true },
      ],
    };
  },
};
