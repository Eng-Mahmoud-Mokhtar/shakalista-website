// Builds the production copy of the site into dist/.
// Usage: node scripts/build.mjs
// - copies the pages, js/ and every asset the site actually references
// - minifies the CSS (comments and whitespace)
// - fails if a page points to a file that does not exist
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname, extname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const pages = ['index.html', 'travel.html', 'digital.html', 'story.html', 'contact.html'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// 1. pages + scripts as they are
pages.forEach(p => cpSync(join(root, p), join(out, p)));
cpSync(join(root, 'js'), join(out, 'js'), { recursive: true });

// 2. CSS, minified
const minifyCss = css => css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{}:;,>])\s*/g, '$1')
  .replace(/;}/g, '}')
  .trim();
mkdirSync(join(out, 'css'), { recursive: true });
let cssBefore = 0; let cssAfter = 0;
for (const f of readdirSync(join(root, 'css')).filter(f => f.endsWith('.css'))) {
  const src = readFileSync(join(root, 'css', f), 'utf8');
  const min = minifyCss(src);
  cssBefore += src.length; cssAfter += min.length;
  writeFileSync(join(out, 'css', f), min);
}

// 3. only the assets that the pages, CSS and JS reference
const text = [...pages.map(p => readFileSync(join(root, p), 'utf8')),
  ...readdirSync(join(root, 'css')).map(f => readFileSync(join(root, 'css', f), 'utf8')),
  ...readdirSync(join(root, 'js')).filter(f => f.endsWith('.js')).map(f => readFileSync(join(root, 'js', f), 'utf8'))].join('\n');
const refs = new Set();
// quoted paths may contain spaces ("Shakalista Egypt Logo Portrait.webp"); unquoted url(...) paths may not
for (const m of text.matchAll(/["'](?:\.\.\/)?(assets\/[^"'?#]+)/g)) refs.add(decodeURIComponent(m[1]));
for (const m of text.matchAll(/url\((?:\.\.\/)?(assets\/[^"'()\s?#]+)\)/g)) refs.add(decodeURIComponent(m[1]));
// the map builds thumbnail paths from destination ids
if (existsSync(join(root, 'assets/thumbs'))) readdirSync(join(root, 'assets/thumbs')).forEach(f => refs.add(`assets/thumbs/${f}`));

const missing = [];
let assetBytes = 0;
for (const ref of refs) {
  if (ref.includes('${')) continue; // template strings handled above
  const src = join(root, ref);
  if (!existsSync(src) || !statSync(src).isFile()) { missing.push(ref); continue; }
  const dest = join(out, ref);
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest);
  assetBytes += statSync(src).size;
}
writeFileSync(join(out, '.nojekyll'), '');
// clean addresses (/digital instead of /digital.html) on Apache hosts
if (existsSync(join(root, '.htaccess'))) cpSync(join(root, '.htaccess'), join(out, '.htaccess'));

if (missing.length) {
  console.error('Missing files referenced by the site:\n  ' + missing.join('\n  '));
  process.exit(1);
}
const kb = n => `${Math.round(n / 1024)}KB`;
console.log(`dist/ ready: ${pages.length} pages, ${refs.size} assets (${kb(assetBytes)}), CSS ${kb(cssBefore)} -> ${kb(cssAfter)}`);
