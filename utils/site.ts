// Canonical origin of the site. Must match the primary domain configured on
// Vercel (the apex domain redirects to www), otherwise canonical, hreflang and
// sitemap URLs point at a redirect and Google ignores them.
export const SITE_URL = 'https://www.goldenogbeka.com';

// Public booking page for calls.
export const CALENDLY_URL = 'https://calendly.com/goldenogbeka';
export const CONTACT_EMAIL = 'ogbekagolden@gmail.com';

// Absolute, locale-prefixed URL for a path ('' or '/...') without query or hash.
export const getLocalizedUrl = (
  path: string,
  locale: string | undefined,
  defaultLocale: string | undefined,
) => {
  const cleanPath = path === '/' ? '' : path;
  return !locale || locale === defaultLocale
    ? `${SITE_URL}${cleanPath}`
    : `${SITE_URL}/${locale}${cleanPath}`;
};
