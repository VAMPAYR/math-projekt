// Rebuilds vendor/ from pinned npm packages: npm install && npm run vendor
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const nm = p => path.join(root, 'node_modules', p);
const out = p => path.join(root, 'vendor', p);
const copy = (from, to) => { fs.mkdirSync(path.dirname(out(to)), { recursive: true }); fs.copyFileSync(nm(from), out(to)); };

for (const [entry, globalName, file] of [
  ['three-entry.js', 'THREE', 'three.min.js'],
  ['motion-entry.js', 'Motion', 'motion.min.js']
]) {
  esbuild.buildSync({
    entryPoints: [path.join(__dirname, entry)], outfile: out(file), bundle: true, minify: true,
    format: 'iife', globalName, legalComments: 'inline'
  });
}
copy('katex/dist/katex.min.js', 'katex/katex.min.js');
copy('katex/LICENSE', 'katex/LICENSE');
for (const font of fs.readdirSync(nm('katex/dist/fonts')).filter(f => f.endsWith('.woff2'))) copy(`katex/dist/fonts/${font}`, `katex/fonts/${font}`);
/* Every supported browser reads woff2, so the older fallbacks are dropped. */
fs.writeFileSync(out('katex/katex.min.css'), fs.readFileSync(nm('katex/dist/katex.min.css'), 'utf8')
  .replace(/,url\(fonts\/[^)]+\.(woff|ttf)\) format\("(woff|truetype)"\)/g, ''));
const fonts = [
  ['@fontsource-variable/gabarito', 'gabarito-latin-wght-normal.woff2', 'OFL-gabarito.txt'],
  ['@fontsource-variable/atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-normal.woff2', 'OFL-atkinson-hyperlegible-next.txt'],
  ['@fontsource-variable/atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-italic.woff2', null],
  ['@fontsource/atkinson-hyperlegible-mono', 'atkinson-hyperlegible-mono-latin-400-normal.woff2', 'OFL-atkinson-hyperlegible-mono.txt'],
  ['@fontsource/atkinson-hyperlegible-mono', 'atkinson-hyperlegible-mono-latin-700-normal.woff2', null]
];
for (const [pkg, file, license] of fonts) {
  copy(`${pkg}/files/${file}`, `fonts/${file}`);
  if (license) copy(`${pkg}/LICENSE`, `fonts/${license}`);
}
copy('three/LICENSE', 'LICENSE-three.txt');
copy('motion/LICENSE.md', 'LICENSE-motion.txt');
console.log('vendor/ rebuilt');
