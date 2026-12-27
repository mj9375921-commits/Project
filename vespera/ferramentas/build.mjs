// Junta o jogo inteiro (código, estilos e fontes) em um só arquivo: vespera.html
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
let esbuild;
try { esbuild = await import('esbuild'); } catch {
  console.error('Falta o empacotador. Rode "npm install" dentro da pasta vespera e tente de novo.');
  process.exit(1);
}

let html = await readFile(join(RAIZ, 'index.html'), 'utf8');

for (const [tag, href] of [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">\n?/g)].map((m) => [m[0], m[1]])) {
  const arquivo = join(RAIZ, href);
  let css = await readFile(arquivo, 'utf8');
  for (const [uso, url] of [...css.matchAll(/url\('([^')]+\.woff2)'\)/g)].map((m) => [m[0], m[1]])) {
    const fonte = await readFile(join(dirname(arquivo), url));
    css = css.replaceAll(uso, `url(data:font/woff2;base64,${fonte.toString('base64')})`);
  }
  html = html.replace(tag, () => `<style>\n${css}</style>\n`);
}

const pacote = await esbuild.build({ entryPoints: [join(RAIZ, 'src/main.js')], bundle: true, write: false, format: 'iife', target: ['es2021', 'safari16'], charset: 'utf8', legalComments: 'none' });
const codigo = pacote.outputFiles[0].text.replaceAll('</script', '<\\/script').replaceAll('<!--', '<\\!--');
html = html.replace(/<script type="module" src="[^"]+"><\/script>/, () => `<script>\n${codigo}</script>`);

const destino = join(RAIZ, 'vespera.html');
await writeFile(destino, html);
console.log(`vespera.html: ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
