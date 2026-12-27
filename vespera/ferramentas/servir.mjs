// Servidor estático mínimo para desenvolvimento: node ferramentas/servir.mjs [porta]
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.wav': 'audio/wav' };
const porta = Number(process.argv[2]) || 5173;

http.createServer(async (req, res) => {
  try {
    const pedido = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let caminho = normalize(join(RAIZ, pedido));
    if (caminho !== RAIZ && !caminho.startsWith(RAIZ.endsWith(sep) ? RAIZ : RAIZ + sep)) throw new Error('fora da raiz');
    if ((await stat(caminho)).isDirectory()) caminho = join(caminho, 'index.html');
    const corpo = await readFile(caminho);
    res.writeHead(200, { 'content-type': `${TIPOS[extname(caminho)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' });
    res.end(corpo);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Não encontrado');
  }
}).listen(porta, '127.0.0.1', () => console.log(`Véspera em http://127.0.0.1:${porta}`));
