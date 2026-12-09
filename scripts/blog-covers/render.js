#!/usr/bin/env node
/**
 * Renders blog covers from scripts/blog-covers/covers.json (see PHILOSOPHY.md for the direction).
 *
 *   npm run blog:covers                 # every cover in covers.json
 *   npm run blog:covers -- <slug> ...   # only these posts
 *   npm run blog:covers -- --preview    # write PNGs to scripts/blog-covers/out/ only, touch nothing in public/
 *
 * For each post it writes:
 *   public/images/Blog/<slug>/hero.webp  1920x1080, the photo with the cover type (site hero and cards)
 *   public/images/Blog/<slug>/og.jpg     1200x630, the same cover for social sharing (ogImagePath)
 *
 * Needs Microsoft Edge or Google Chrome (headless screenshot) and sharp.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..', '..');
const DIR = __dirname;
const covers = JSON.parse(fs.readFileSync(path.join(DIR, 'covers.json'), 'utf8'));

const args = process.argv.slice(2);
const preview = args.includes('--preview');
const only = args.filter((a) => !a.startsWith('--'));

const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const browser = BROWSERS.find((b) => fs.existsSync(b));
if (!browser) throw new Error('Needs Edge or Chrome for headless rendering.');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The emphasised word (if any) is set in italic gold, as on the site's headings.
const titleHtml = (title, em) => {
  const safe = esc(title);
  if (!em) return safe;
  const i = safe.toLowerCase().lastIndexOf(em.toLowerCase());
  if (i < 0) return safe;
  return `${safe.slice(0, i)}<em>${safe.slice(i, i + em.length)}</em>${safe.slice(i + em.length)}`;
};

function html(cover, photoUrl) {
  const { title, emphasis, kicker, focus = 'center', layout = 'split' } = cover;
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;1,9..144,300&family=Inter:wght@500&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; background: #15110c; }
  .frame { position: relative; width: 1920px; height: 1080px; display: grid;
           grid-template-columns: ${layout === 'split' ? '760px 1fr' : '1fr'}; }
  .photo { position: relative; overflow: hidden; ${layout === 'split' ? '' : 'grid-area: 1 / 1;'} }
  .photo img { width: 100%; height: 100%; object-fit: cover; object-position: ${focus};
               filter: sepia(.14) saturate(.82) contrast(.94) brightness(1.03); }
  /* Warm, lifted shadows: a soft brown wash multiplied over the photo. */
  .photo::after { content: ''; position: absolute; inset: 0; background: #3a2a14; mix-blend-mode: soft-light; opacity: .35; }
  .panel { position: relative; padding: 0 96px 112px; display: flex; flex-direction: column; justify-content: flex-end;
           background: #15110c; color: #f3ece0; ${layout === 'split' ? '' : 'grid-area: 1 / 1; background: linear-gradient(to top, rgba(21,17,12,.92) 0%, rgba(21,17,12,.55) 38%, rgba(21,17,12,0) 62%); width: 1100px;'} }
  .kicker { font: 500 22px/1 Inter, sans-serif; letter-spacing: .28em; text-transform: uppercase; color: #d4a84a; margin-bottom: 44px; }
  h1 { font: 300 104px/1.02 Fraunces, serif; font-variation-settings: 'opsz' 144; letter-spacing: -.02em; }
  h1 em { font-style: italic; color: #d4a84a; }
  .rule { width: 72px; height: 2px; background: #d4a84a; margin-top: 56px; }
  .grain { position: absolute; inset: 0; pointer-events: none; opacity: .09; mix-blend-mode: overlay;
           background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
</style></head><body>
<div class="frame">
  ${layout === 'split' ? '' : `<div class="photo"><img src="${photoUrl}"></div>`}
  <div class="panel">
    ${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}
    <h1>${titleHtml(title, emphasis)}</h1>
    <div class="rule"></div>
  </div>
  ${layout === 'split' ? `<div class="photo"><img src="${photoUrl}"></div>` : ''}
  <div class="grain"></div>
</div></body></html>`;
}

(async () => {
  const outDir = path.join(DIR, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'covers-'));

  for (const [slug, cover] of Object.entries(covers)) {
    if (only.length && !only.includes(slug)) continue;
    const photo = path.join(DIR, 'photos', cover.photo);
    // Source photos are not committed; fetch a missing one from its Unsplash page (credit URL).
    if (!fs.existsSync(photo)) {
      const res = await fetch(`${cover.credit}/download?w=2400`);
      if (!res.ok) throw new Error(`Could not download the photo for ${slug}: HTTP ${res.status}`);
      fs.mkdirSync(path.dirname(photo), { recursive: true });
      fs.writeFileSync(photo, Buffer.from(await res.arrayBuffer()));
    }
    const page = path.join(tmp, `${slug}.html`);
    fs.writeFileSync(page, html(cover, 'file:///' + photo.replace(/\\/g, '/')));
    const shot = path.join(outDir, `${slug}.png`);
    fs.rmSync(shot, { force: true });
    // A separate profile stops the call from handing off to an already-open browser and returning early.
    execFileSync(browser, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      `--user-data-dir=${path.join(tmp, 'profile')}`, '--no-first-run',
      '--allow-file-access-from-files', '--virtual-time-budget=8000',
      '--window-size=1920,1080', `--screenshot=${shot}`, 'file:///' + page.replace(/\\/g, '/'),
    ], { stdio: 'ignore', timeout: 90000 });
    for (let i = 0; i < 60 && !fs.existsSync(shot); i++) await new Promise((r) => setTimeout(r, 500));
    if (!fs.existsSync(shot)) throw new Error(`No screenshot for ${slug}`);

    if (preview) { console.log('preview', path.relative(ROOT, shot)); continue; }

    const dest = path.join(ROOT, 'public', 'images', 'Blog', slug);
    fs.mkdirSync(dest, { recursive: true });
    await sharp(shot).webp({ quality: 82 }).toFile(path.join(dest, 'hero.webp'));
    await sharp(shot).resize(1200, 630, { fit: 'cover', position: 'left' }).jpeg({ quality: 86, mozjpeg: true })
      .toFile(path.join(dest, 'og.jpg'));
    console.log('wrote', slug);
  }
})();
