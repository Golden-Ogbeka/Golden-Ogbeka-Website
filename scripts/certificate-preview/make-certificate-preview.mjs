#!/usr/bin/env node
/**
 * Makes the preview image shown for a certificate on the site.
 *
 *   npm run cert:preview -- public/certificates/my-cert.pdf [--rotate 90]
 *
 * Takes a certificate in public/certificates/ (PDF, PNG or JPG), renders its first page and
 * writes a compressed WebP to public/images/Certificates/<same-name>.webp
 * (1200px wide for landscape, 900px for portrait).
 *
 * --rotate <deg>  Rotate clockwise, e.g. 90 for a landscape certificate stored sideways.
 *
 * PDFs are rendered with Windows' built-in PDF engine on Windows, or `pdftoppm`
 * (poppler-utils) elsewhere.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const outDir = path.join(root, 'public/images/Certificates');

const args = process.argv.slice(2);
const input = args.find((a) => !a.startsWith('--') && !/^-?\d+$/.test(a));
const rotateAt = args.indexOf('--rotate');
const rotate = rotateAt >= 0 ? Number(args[rotateAt + 1]) : 0;

if (!input || !existsSync(input)) {
  console.error('Usage: npm run cert:preview -- public/certificates/<file>.pdf|png|jpg [--rotate 90]');
  process.exit(1);
}

const ext = path.extname(input).toLowerCase();
const name = path.basename(input, ext);
const temp = mkdtempSync(path.join(tmpdir(), 'cert-preview-'));

function renderPdf(pdf) {
  const png = path.join(temp, 'page.png');
  if (process.platform === 'win32') {
    execFileSync('powershell.exe', [
      '-NoProfile', '-ExecutionPolicy', 'Bypass',
      '-File', path.join(here, 'render-pdf-page.ps1'),
      '-Pdf', path.resolve(pdf), '-Out', png,
    ], { stdio: 'inherit' });
  } else {
    execFileSync('pdftoppm', ['-png', '-r', '200', '-singlefile', '-f', '1', '-l', '1', pdf, path.join(temp, 'page')], { stdio: 'inherit' });
  }
  return png;
}

try {
  const source = ext === '.pdf' ? renderPdf(input) : input;
  const rotated = await sharp(source).rotate(rotate).toBuffer();
  const { width, height } = await sharp(rotated).metadata();
  const target = width >= height ? 1200 : 900;
  const out = path.join(outDir, `${name}.webp`);
  const info = await sharp(rotated)
    .resize({ width: Math.min(target, width) })
    .flatten({ background: '#ffffff' })
    .webp({ quality: 80, effort: 6 })
    .toFile(out);
  console.log(`Wrote ${path.relative(root, out)} (${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB)`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
