// Bundles code, fonts and the 3D engine into dist/index.html, and adds the app files (icons, manifest, offline support)
import { build } from 'esbuild';
import { readFileSync as r, writeFileSync as w, mkdirSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
const f = (pkg, sub, wt) => r(`node_modules/@fontsource/${pkg}/files/${pkg}-${sub}-${wt}-normal.woff2`).toString('base64');
const AR = 'U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FEFC';
const face = (fam, pkg, sub, wt) => `@font-face{font-family:'${fam}';font-weight:${wt};font-display:swap;src:url(data:font/woff2;base64,${f(pkg, sub, wt)}) format('woff2')${sub === 'arabic' ? `;unicode-range:${AR}` : ''}}`;
const fonts = [
  ['Aref Ruqaa', 'aref-ruqaa', 'latin', 400], ['Aref Ruqaa', 'aref-ruqaa', 'arabic', 400],
  ['Readex Pro', 'readex-pro', 'latin', 400], ['Readex Pro', 'readex-pro', 'arabic', 400],
  ['Readex Pro', 'readex-pro', 'latin', 700], ['Readex Pro', 'readex-pro', 'arabic', 700],
  ['Special Elite', 'special-elite', 'latin', 400], ['Mrs Saint Delafield', 'mrs-saint-delafield', 'latin', 400],
].map(a => face(...a)).join('\n');
const js = (await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2020', write: false, legalComments: 'none' })).outputFiles[0].text;
const css = (await build({ entryPoints: ['src/style.css'], minify: true, write: false })).outputFiles[0].text;
mkdirSync('dist', { recursive: true });
const html = r('src/index.html', 'utf8')
  .replace('/*CSS*/', () => fonts + css)
  .replace('/*JS*/', () => js.replaceAll('</script', '<\\/script'));
w('dist/index.html', html);
cpSync('public', 'dist', { recursive: true });
w('dist/sw.js', r('src/sw.js', 'utf8').replace('BUILD', createHash('sha256').update(html).digest('hex').slice(0, 10)));
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
