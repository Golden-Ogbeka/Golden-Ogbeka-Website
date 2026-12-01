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
- Reusable layout pieces: `SectionHeader` (homepage section title + optional action), `PageHeader` (inner page title), `ViewAllLink` (the standard "view all" link: label, count pill and arrow circle; render it in the header on desktop and below the section on mobile), `HighlightedText`.
- Homepage order: Intro (hero + photo) → CareerSignal → StatementOfValue → ValuePillars → FeaturedProjects → ExperienceSection → OpenSourceSection → CertificationsSection (Education & certifications) → FeaturedBlogPosts. Homepage copy for the hero, ledger and pillars lives in `data/StatementOfValue.ts`, `data/ValuePillars.ts`, `data/CareerMilestones.ts` with translations in the `home` namespace.
- Typography plugin (`@tailwindcss/typography`) is installed — use `prose prose-zinc dark:prose-invert` for rich text content (blog posts). Use `prose-lg` for larger body text.

### State Management
- Redux slices live in `app/slices/`. Only three exist: `darkMode`, `alert`, `loadingIndicator`.
- Use `useAppDispatch` and `useAppSelector` from `app/hooks.ts` (typed wrappers).

### Component Patterns
- Components are in `components/layout/`, `components/pages/<SectionName>/`, or `components/reusable/`.
- Use `Link` from `next/link` and put `className`, `onClick`, `aria-*` etc. directly on `<Link>` — it renders the `<a>` itself. Never nest an `<a>` inside `<Link>`.
- Use `Image` from `next/image` for optimized images (modern API: `fill` instead of `layout='fill'`, and Tailwind `object-*` classes instead of `objectFit`/`objectPosition` props).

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
- Certification data lives in `data/Certifications.ts` — exports `CertificationType[]` with `title`, `organization`, `date`, optional `link`, optional `featured`, and a **required** `benefits` field.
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

### Blog Post Images
- Blog post images MUST be high quality but optimized for web. Follow these rules:
  - **Minimum resolution**: 1200x630px (OG image minimum for social media).
  - **Recommended resolution**: 1920x1080px or wider (16:9 aspect ratio preferred).
  - **Format**: PNG for diagrams/screenshots with text, WebP for photos/illustrations (Next.js serves AVIF/WebP automatically via `next/image`).
  - **File size**: Keep original files under 500KB. Use tools like TinyPNG, Squoosh, or Sharp to compress before adding to `public/images/Blog/`.
  - **Never use blurry or pixelated images.** If an image looks blurry at `aspect-video` (16:9), the source resolution is too low — use a higher resolution original.
  - **Always use `next/image`** with responsive `sizes` attribute. For blog hero images use `priority` and `sizes='(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 720px'`. For card thumbnails use `sizes='(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'`.
  - **OG images** (`ogImagePath`): use the direct path to the original file in `public/` (e.g., `/images/Blog/my-post/hero.png`), NOT a Next.js optimized URL. Social media crawlers cannot fetch `_next/image` URLs.
  - Store blog images in `public/images/Blog/{post-slug}/` directories.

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
