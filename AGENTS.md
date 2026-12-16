# Golden Ogbeka Portfolio — Agent Rules

## Project Overview
- Personal portfolio for Golden Ogbeka, built with **Next.js 16 (Pages Router)**, **TypeScript**, **Tailwind CSS**, and **Redux Toolkit**.
- All content is data-driven from TypeScript arrays in `data/`.
- Dark mode is persisted via `localStorage` and managed through Redux (`darkModeSlice`).

## Code Conventions

### Framework & Routing
- Use Next.js **Pages Router** (`pages/` directory), not App Router.
- Dynamic routes use `getStaticPaths` + `getStaticProps` with `fallback: false`.
- Every page wraps its content in `<AppLayout>` and includes `<HeadElement>` for SEO.

### Styling
- **Primary**: Tailwind CSS utility classes (no styled-components, no Emotion).
- **Secondary**: CSS Modules only for complex reusable components (Tooltip, Alert, etc.).
- Dark mode uses the `dark:` prefix — never write imperative dark mode logic in styles.
- Use theme colors from `tailwind.config.js`: `primary`, `secondary`, `accent`, `darkBg`, `darkCard`, `darkText`, `lightBg`, `lightCard`, `lightText`.
- `accent` is a gold driven by the `--accent` CSS variable in `styles/globals.css` (light `#8C6414`, dark `#D4A84A`, both WCAG AA for text). Do not hardcode other accent colours. Text on `bg-accent` needs `text-white dark:text-darkBg`. Note `zinc-950` does not exist in Tailwind 3.1 — use `darkBg`.
- Fonts: `font-sans` (Inter) for body, `font-display` (Fraunces serif) for headings. Headings use light/normal weight; emphasis is an italic gold word via `HighlightedText` (`.display-em`), not bold.
- Font `@font-face` rules live in `pages/_document.tsx` and must be injected with `dangerouslySetInnerHTML` (React escapes quotes in `<style>` children, which silently breaks the fonts).
- Available utility classes: `glass-panel`, `minimal-card` (white bordered card), `soft-card` (zinc-50 card), `reveal`/`reveal.active` (only hidden when `html.js` is set), `link-underline` (animated underline inside a `group`), `signal-bar`, `text-start`/`text-end` (logical alignment for RTL).
- Reusable layout pieces: `SectionHeader` (homepage section title + optional action), `PageHeader` (inner page title), `ViewAllLink` (the standard "view all" link: label, count pill and arrow circle; render it in the header on desktop and below the section on mobile), `HighlightedText`, `DeviceShowcase` (project thumbnails), `CertificatePreview` (certificate thumbnails), `FittedImage` (uncropped image on a blurred self-backdrop; used for blog images).
- Homepage order: Intro (hero + photo) → CareerSignal → StatementOfValue → ValuePillars → FeaturedProjects → ExperienceSection → OpenSourceSection → CertificationsSection (Education & certifications) → FeaturedBlogPosts. Homepage copy for the hero, ledger and pillars lives in `data/StatementOfValue.ts`, `data/ValuePillars.ts`, `data/CareerMilestones.ts` with translations in the `home` namespace.
- Typography plugin (`@tailwindcss/typography`) is installed — use `prose prose-zinc dark:prose-invert` for rich text content (blog posts). Use `prose-lg` for larger body text.

### State Management
- Redux slices live in `app/slices/`. Only three exist: `darkMode`, `alert`, `loadingIndicator`.
- Use `useAppDispatch` and `useAppSelector` from `app/hooks.ts` (typed wrappers).

### Component Patterns
- Components are in `components/layout/`, `components/pages/<SectionName>/`, or `components/reusable/`.
- Use `Link` from `next/link` and put `className`, `onClick`, `aria-*` etc. directly on `<Link>` — it renders the `<a>` itself. Never nest an `<a>` inside `<Link>`.
- Use `Image` from `next/image` for optimized images (modern API: `fill` instead of `layout='fill'`, and Tailwind `object-*` classes instead of `objectFit`/`objectPosition` props).

### Festive Days
- `utils/occasion.ts` maps dates to an `Occasion`: `birthday` (18 December) and `christmas` (19 December to 4 January, both included), every year, by the visitor's own clock. Christmas copy also wishes a happy New Year because it runs into January. `useOccasion()` returns today's occasion or `null`; it is always `null` in the static HTML, so nothing festive is ever cached.
- **Preview**: add `?celebrate=birthday` or `?celebrate=christmas` to any URL. It lasts for the browser session; `?celebrate=off` ends it.
- Pieces, all in `components/layout/Festive/`: `FestiveBanner` (ribbon + `Garland`, under the navbar), `FestiveHat` (navbar avatar), `FestiveFall` (confetti or snow canvas, mounted in `_app.tsx`, runs once per session and on `startShower()`). `Footer` swaps its call to action, and `CareerSignal` turns its gold bars into candles or a tree.
- Copy is in the `common` namespace under `birthday.*` and `christmas.*`, which have the same keys. A new occasion needs a date and type in `occasion.ts`, the same keys in all 10 locales, and a look in each piece above.
- The green and red `--festive-*` colours in `globals.css` are for decorations only, never text or controls. All festive motion must respect `prefers-reduced-motion`.

### Projects Section
- Project data lives in `data/Projects.ts` (`ProjectType[]`); the homepage subset is `data/FeaturedProjects.ts`.
- Thumbnails are never a bare cropped image: `components/reusable/DeviceShowcase/` frames them in a **desktop monitor** (web projects) or a **fan of three phones** (mobile apps) on a designed backdrop. It is used by `ProjectCard.tsx` and the homepage `FeaturedProjects.tsx` (which looks up the full project by slug so it gets all screenshots).
- `ProjectType.platform?: 'web' | 'mobile'` picks the frame; omitted means `'web'`. **Set `platform: 'mobile'` on every new mobile app project.**
- `projectScreens()` chooses the screenshots that fit the frame: portrait screens for mobile (skipping landscape banners), landscape screens for web (skipping tall full-page captures). Put a good representative screen first in `screenshots`.
- Each device screen takes the aspect ratio of its screenshot (monitor clamped to 4:3–2.3:1, phone to 0.42–0.56), so screenshots are not cropped. Standard captures are ~1920×940 for web and 1080×2400 for mobile.
- The listing's filter chips are a curated list of headline technologies (`FILTER_TOOLS` in `components/pages/Project/ProjectsExplorer.tsx`), most significant first — not ranked by usage count. Keep supporting libraries (Axios, Formik, etc.) out of it; add a technology there when it becomes a headline skill.

### Experience Section
- Experience data is in `data/Experiences.ts` — exports `ExperienceType[]`.
- `ExperienceType` has optional fields: `companyLink`, `invertCompanyLogoInDarkMode`, `logoDarkBackground`.
- `logoDarkBackground: true` adds `bg-zinc-800` to the logo container (for white logos on transparent backgrounds that need a dark background in light mode). Only set this for specific companies; default is `bg-zinc-100 dark:bg-zinc-800`.
- `invertCompanyLogoInDarkMode: true` adds `dark:invert` to the logo image (for dark logos that need to be inverted in dark mode).
- Logo + company name are always wrapped in a single clickable `<a>` tag when `companyLink` exists, or a non-clickable `<div>` when it doesn't.
- Company logos are stored in `public/images/Experiences/` — one PNG or JPEG per company.
- Components: `ExperienceSection.tsx` in `components/pages/Home/` (homepage rows) and `pages/experiences/index.tsx` (timeline). `ExperienceCard.tsx` in `components/layout/ExperienceCard/` is currently unused.
- Page: `pages/experiences/index.tsx` (full listing).
- Translation key pattern: `experience.{slugified-role}-{slugified-company}.{field}` (e.g., `experience.software-engineer-abbey-bank-plc.role`).
- The `slugify()` and `slugifyCompany()` functions generate the key prefix from role and company names.

### Data & i18n
- All content (projects, experiences, blog posts, etc.) is in TypeScript arrays in `data/`.
- Never import data directly from external sources — only from `data/` files.
- Translations are split into namespaces in `public/locales/{locale}/*.json`. Use `useTranslation('namespace')` from `next-i18next`. Interpolation is native (e.g., `t('key', { var: val })`).
- The `t()` function supports full i18n objects and standard interpolations.
- Never hardcode UI text; always use `t()` for all user-facing strings.
- When adding or modifying data in `data/` files (projects, experiences, open source, certifications, education, blog posts), you MUST add/update the corresponding translations in ALL 10 locale files (`en`, `fr`, `de`, `es`, `pt`, `zh`, `ja`, `ko`, `ru`, `ar`). Use your multilingual capabilities to generate accurate translations. Use the English locale as the source of truth; the locale key format is `{section}.{slug}.{field}` (e.g., `project.my-slug.title`). For slugs containing dots (e.g. `switch3.0`), use the literal dot in the locale key (e.g., `project.switch3.0.title`).
- **Brand names MUST NOT be translated.** This includes: company names, organization names, institution names, technology names (React, Next.js, etc.), project/repo names, university names, and certification program names. Only translate descriptive content that the user reads (role titles, task descriptions, feature lists, UI chrome, project descriptions, repo descriptions). Check `data/` files to identify which fields are descriptive vs. brand names before translating.

### Certifications Section
- Certification data lives in `data/Certifications.ts` — exports `CertificationType[]` with `title`, `organization`, `date`, optional `link`, optional `preview`, optional `featured`, and a **required** `benefits` field.
- Certificate files (PDF/PNG/JPG) live in `public/certificates/`; `link` points at the file.
- **Every certificate with a file MUST have a preview image.** When adding a certificate:
  1. Put the file in `public/certificates/<slug>.pdf` (or `.png`/`.jpg`).
  2. Run `npm run cert:preview -- public/certificates/<slug>.pdf`. It renders the first page to `public/images/Certificates/<slug>.webp` (1200px wide landscape / 900px portrait, WebP). On Windows it uses the built-in PDF engine; elsewhere it needs `pdftoppm` (poppler-utils).
  3. Open the generated WebP and check it is upright and legible. If a landscape certificate came out sideways, rerun with `--rotate 90` (or `270`).
  4. Import it at the top of `data/Certifications.ts` and set `preview: <import>` on the entry.
- `components/reusable/CertificatePreview/` shows the preview as a tilted sheet of paper on a warm backdrop. Entries without `preview` (e.g. in-progress qualifications) get a designed placeholder sheet with a seal, the organization, the title and an "In progress" badge — no image needed.
- On `pages/certifications/index.tsx` the preview sits at the top of each card and opens the certificate on click (it is `aria-hidden` with `tabIndex={-1}`; the labelled "View Certificate" link is the accessible route). The homepage `CertificationsSection` shows a small thumbnail beside each featured credential.
- `benefits` is a `CertificationBenefits` object: `{ intro: string; points: string[] }` — a 1-sentence intro plus 3-4 concise bullet points describing the value impact of that certification (what it adds to Golden's skills, career, and service). Every certification MUST have this field.
- When adding a new certification, research the credential and write genuine, specific benefit content (not generic filler). Match the concise tone of existing entries.
- The Value Impact modal (`components/reusable/ValueImpactModal/`) reads translated overrides with the data file as fallback: translation keys are `certification.{index}.benefit.intro` and `certification.{index}.benefit.points` (array) in the `certifications` namespace. Indexes are array positions in `data/Certifications.ts` — keep them in sync.
- UI chrome keys in the `certifications` namespace: `viewCertificate`, `viewValueImpact`, `benefitHeading`, `close`.
- The "View Value Impact (Benefit)" link and modal appear only on `pages/certifications/index.tsx` (not the homepage).

### Blog Section
- Blog data lives in `data/BlogPosts.ts` — exports `BlogPostType[]` with `slug`, `category`, `image`, `ogImagePath`, `date`, and optional `featured`.
- Featured blog subset lives in `data/FeaturedBlogPosts.ts` — exports the posts shown on the homepage.
- Categories are: `ai`, `society`, `growth`, `family`, `faith`, `discipleship`, `love`. The `BlogCategory` type and the display order `BLOG_CATEGORIES` are exported from `data/BlogPosts.ts`. Adding a category means adding it there and its label (`blog:category.{id}`) in all 10 locales.
- Blog post content (title, summary, paragraphs) lives entirely in the `blog` translation namespace (`public/locales/{locale}/blog.json`).
- Translation key pattern for blog posts: `blog:post.{slug}.title`, `blog:post.{slug}.summary`, `blog:post.{slug}.paragraphs` (array).
- Category labels: `blog:category.{category}` (e.g., `blog:category.tech`).
- Page-level keys: `blog:page.title`, `blog:page.subtitle`, `blog:page.noPosts`.
- The `paragraphs` key is an array of strings in translations, rendered with `mb-6 leading-relaxed` spacing.
- Components: `BlogCard.tsx`, `BlogDetail.tsx`, `RelatedPosts.tsx` in `components/pages/Blog/`. The blog and projects listings share `components/reusable/ListingToolbar` (filter rail + result count + grid/index switch; grid is the default) and `components/reusable/PreviewIndexList` (numbered index with hover preview).
- Pages: `pages/blog/index.tsx` (listing with client-side category filter) and `pages/blog/[slug].tsx` (detail with `getStaticPaths`).
- The blog detail page uses the same translation trimming pattern as project detail — only the current post's keys are kept in the i18n store.
- Related posts: shown after blog content, prioritizes same-category posts, falls back to top 4 posts.
- Featured blog posts on homepage use the same i18n cherry-picking pattern as featured projects.
- Related posts are chosen by `getRelatedPosts()` in `RelatedPosts.tsx`; `pages/blog/[slug].tsx` must use the same function so it keeps the right translation keys.
- **Listing (`pages/blog/index.tsx`)**:
  - `FeaturedPost.tsx` shows the newest post as a wide lead card. It only appears in grid view, with "All" categories, newest-first sort, no search query and more than one post. It is set apart from the grid by a gold-tinted panel, gold border and a solid "Latest post" badge (`blog:featured.label`). A "More posts" divider (`blog:moreHeading`) follows it. Keep that distinction when restyling.
  - Pagination is "load more", not page numbers: 9 posts per batch, a "Show more posts" button (`blog:loadMore`) and an `aria-live` count (`blog:showingCount` with `{shown, total}`). `?page=n` means n batches are shown. Focus moves to the first newly shown card.
  - `BlogCard` exports `CategoryPill` (the pill over the image). The card image is decorative (`alt=''`) because the title is the link text. Pass `headingLevel='h3'` when cards sit under an `h2` (e.g. related posts).
- **Post page (`BlogDetail.tsx`)**: the header and the reading column (max `48rem`) are centred under the cover image. On `lg` and up, a 3-column grid puts the sticky share rail (`<ShareButtons variant='rail'>`) in the left margin. Below `lg` only the share row after the post is shown. After the body come the share row, `AuthorCard` and `PostNavigation`. `ReadingProgress` is a fixed gold bar tracking the body.
  - The summary is shown as an italic serif standfirst with a gold left border.
  - Opening letter: only for `DROP_CAP_LOCALES` (`en`, `fr`, `de`, `es`, `pt`, `ru`), not for CJK or Arabic. A first paragraph of at least `DROP_CAP_MIN_CHARS` (260) characters gets the three-line `.drop-cap`. A shorter one gets `.raised-cap`, which sits on the first line, because a drop cap would hang into the next paragraph and leave a gap. Both classes are in `styles/globals.css`.
  - **Pull quote**: optional `blog:post.{slug}.pullQuote`. It must be a sentence copied verbatim from that post's paragraphs (in each locale, the matching translated sentence), short and quotable (roughly 45–150 characters). It shows mid-post as an `aria-hidden` figure, since the text is already in the body, and only for posts with 3 or more paragraphs. Every post currently has one. Add one in all 10 locales when you add a post.
  - `getAdjacentPosts(slug)` in `PostNavigation.tsx` returns the chronologically `previous` (older) and `next` (newer) posts. `[slug].tsx` keeps the title and summary keys for related and adjacent posts when trimming translations. If you change either function, keep that page in sync.
  - Author card keys: `blog:author.label`, `blog:author.bio`, `blog:author.about`. Post nav keys: `blog:postNav.label`, `.previous`, `.next`.

### Blog Post Images
- **Every post cover is generated** by `scripts/blog-covers/` in one house style ("Quiet Gold", see `PHILOSOPHY.md`): a warm-dark panel on the left with a gold kicker, a Fraunces title with one gold italic word and a short gold rule, and a graded photo on the right. Don't hand-make covers or bake other text into them.
  - To add or change a cover: add an entry to `covers.json` (`photo` (file name in `photos/`), `credit` (the Unsplash photo URL; a missing photo is downloaded from it at 2400px, so `photos/` is gitignored), `kicker` (the scripture reference or the category), `title` (the English title), `emphasis` (one word of the title), optional `focus` as a CSS `object-position` like `"70% 40%"`), then run `npm run blog:covers -- <slug>`. Add `--preview` to render only to `scripts/blog-covers/out/` for checking.
  - It needs Edge or Chrome (headless screenshot) and writes `public/images/Blog/<slug>/hero.webp` (1920x1080) and `og.jpg` (1200x630, the left of the cover so the title survives). Import `hero.webp` in `data/BlogPosts.ts` and set `ogImagePath` to `/images/Blog/<slug>/og.jpg`.
  - Check the result at thumbnail size: the title must read at ~360px wide and the photo's subject must not be cut by the panel. Fix with `focus`, not by editing the template per post.
- Blog post images MUST be high quality but optimized for web. Follow these rules:
  - **Minimum resolution**: 1200x630px (OG image minimum for social media).
  - **Recommended resolution**: 1920x1080px or wider (16:9 aspect ratio preferred).
  - **Format**: WebP for new images. Images are served exactly as stored, with no automatic conversion or resizing.
  - **File size**: Keep original files under 500KB. Use tools like TinyPNG, Squoosh, or Sharp to compress before adding to `public/images/Blog/`.
  - **Never use blurry or pixelated images.** If an image looks blurry at `aspect-video` (16:9), the source resolution is too low — use a higher resolution original.
  - **Always use `next/image`** (lazy loading, reserved space) with responsive `sizes` attribute. For blog hero images use `priority` and `sizes='(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 720px'`. For card thumbnails use `sizes='(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'`.
  - **OG images** (`ogImagePath`): use the direct path to the original file in `public/` (e.g., `/images/Blog/my-post/hero.png`), not the hashed URL of a static import.
  - Store blog images in `public/images/Blog/{post-slug}/` directories.
  - Every blog image box (cards, featured post, hero, post nav, homepage list, index preview) renders through `components/reusable/FittedImage`. It shows the whole image with `object-contain` over a blurred copy of itself, so non-16:9 images (square, A4 certificates) are never cropped. Use it for any new blog image slot instead of a bare `object-cover` `Image`. The featured card's image box grows with its text, so it passes `coverLandscape`: landscape images (3:2 or wider) fill it with `object-cover` instead of showing blurred bars.

## SEO
- `components/layout/HeadElement.tsx` renders title, description, canonical, hreflang (all 10 locales + `x-default`), Open Graph, Twitter and JSON-LD. Titles stay under ~60 characters and descriptions between ~110 and 160 (keys `common:seo.*`, all 10 locales).
- The person schema has a stable `@id` (`PERSON_ID`, exported from HeadElement). Other schemas (BlogPosting author/publisher, AboutPage, SoftwareApplication) reference it instead of repeating the person. Breadcrumbs are always added, even when a page passes `overrideSchemas`.
- `og:image:width`/`height` are only emitted when known: the default `/og-image.png` is 1200x630, blog posts pass 1200x630 for their generated `og.jpg` (otherwise the hero's own size). Social sites cannot show SVG, so never use an SVG as `ogImagePath`.
- `next-sitemap.config.js` (runs on `postbuild`) adds hreflang alternates to every URL, sets priority by depth and uses each post's `date` from `data/BlogPosts.ts` as its `<lastmod>`. Commit the regenerated `public/sitemap*.xml` with the change.
- `next.config.js` sets `images.unoptimized: true`: every image is served as the static file itself, with no Vercel image transformations (the free tier's 5,000 a month ran out in December 2026 and images start to error). Do not turn the optimizer back on. Visitors download the files in `public/` as they are, so new images must already be web-sized: WebP, at most 1920px wide (1080px for portrait), ideally under 200KB. Many older project screenshots are still PNG. Do not bulk-convert them on the work laptop: Sophos treats mass rewrites as ransomware, rolls them back and blocks Node.

## Accessibility (Must Maintain 100%)
- All interactive elements must have visible focus indicators (`focus-visible:ring-2` or equivalent).
- All icon-only buttons and links must have descriptive `aria-label` attributes.
- All images must have meaningful `alt` text (empty `alt=""` only for decorative images with `aria-hidden="true"`).
- Maintain proper heading hierarchy (`h1` → `h2` → `h3`, no skipping levels).
- All form inputs must have associated labels with unique `id`/`htmlFor` pairs.
- Error messages must use `role="alert"` or `aria-live="polite"`.
- Skip-to-content link must be the first focusable element on every page.
- Clickable elements must be semantic (`<button>`, `<a>`) or have `role="button"`, `tabIndex`, and `onKeyDown`.
- Color contrast must meet WCAG AA (3:1 for large text, 4.5:1 for normal text).

## Before Making Changes
- Understand the surrounding code conventions first.
- Check existing similar components for patterns.
- Run `npm run lint` and `npm run type:check` after changes.

## Build & Verify
```bash
npm run lint        # ESLint
npm run type:check  # TypeScript strict check
npm run build       # Full production build
```
