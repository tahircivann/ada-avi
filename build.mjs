// src/ altındaki kaynakları tek dosyalık, çevrimdışı çalışan index.html'e derler.
import {readFileSync, writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {buildSync} from 'esbuild';

const root = fileURLToPath(new URL('.', import.meta.url));
const src = f => readFileSync(root + 'src/' + f, 'utf8');
const mod = (f, enc = 'utf8') => readFileSync(root + 'node_modules/' + f, enc);

// Oyun kodu: lab.js, app.js ile aynı kapsamı paylaştığı için ikisi birleştirilip derlenir.
const bundle = buildSync({
  stdin: {contents: src('app.js') + '\n' + src('lab.js'), resolveDir: root + 'src', sourcefile: 'app+lab.js'},
  bundle: true, minify: true, target: 'es2020', write: false,
}).outputFiles[0].text;

// Kod atölyesinin Python worker'ı: Pyodide, runner.py ve worker.js tek gzip paketinde.
const pyodide = ['pyodide.js', 'pyodide.asm.js']
  .map(f => mod('pyodide/' + f).replace(/^\/\/# sourceMappingURL=.*/gm, '')).join('\n;\n');
const embedded = Object.fromEntries(['pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
  .map(f => [f, mod('pyodide/' + f, 'base64')]));
const worker = gzipSync(pyodide + '\n;const embedded=' + JSON.stringify(embedded)
  + ';\nconst harness=' + JSON.stringify(src('runner.py')) + ';\n' + src('worker.js'), {level: 7}).toString('base64');

const fonts = [
  {pkg: '@fontsource-variable/manrope', family: 'Manrope', weight: '200 800', file: 'wght'},
  {pkg: '@fontsource/ibm-plex-mono', family: 'IBM', weight: '500', file: '500'},
];
const fontCss = fonts.flatMap(({pkg, family, weight, file}) => ['latin-ext', 'latin'].map(lang => {
  const data = mod(`${pkg}/files/${pkg.split('/')[1]}-${lang}-${file}-normal.woff2`, 'base64');
  const range = lang === 'latin-ext' ? 'unicode-range:U+0100-024F,U+1E00-1EFF;' : '';
  return `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format("woff2");${range}}\n`;
})).join('');

const licenses = ['three', ...fonts.map(f => f.pkg)].map(p => mod(p + '/LICENSE')).join('\n')
  + ('Pyodide 0.27.5, https://github.com/pyodide/pyodide, Apache-2.0. Embedded for offline use.\n'
  + src('licenses/apache-2.0.txt') + '\nCPython 3.12\n' + src('licenses/cpython.txt')).replaceAll('-->', '-- >');

const out = src('index.html')
  .replace('<!--LAB-->', () => src('lab.html'))
  .replace('PYSOURCE', () => worker)
  .replace('/*STYLE*/', () => fontCss + src('ui.css') + src('lab.css'))
  .replace('/*BUNDLE*/', () => bundle.replace(/<\/script/gi, '<\\/script'))
  .replace('</html>', () => '<!--\n' + licenses + '-->\n</html>');

writeFileSync(root + 'index.html', out);
console.log(`index.html yazıldı (${(Buffer.byteLength(out) / 1e6).toFixed(1)} MB)`);
