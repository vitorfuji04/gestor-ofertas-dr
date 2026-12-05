// Servidor local de desenvolvimento: serve os arquivos estáticos e imita /api/data em memória.
// Uso: npm run dev   (senha local: "teste", ou defina APP_PASSWORD)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 5178;
const PASSWORD = process.env.APP_PASSWORD || 'teste';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml' };
let state = null; // { offers, version }

const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/data') {
    if ((req.headers['x-app-key'] || '') !== PASSWORD) return send(res, 401, { error: 'unauthorized' });
    if (req.method === 'GET') return send(res, 200, state ? { offers: state.offers, version: state.version } : { offers: null, version: 0 });
    if (req.method === 'PUT') {
      let raw = ''; for await (const c of req) raw += c;
      const body = JSON.parse(raw || '{}');
      if (!Array.isArray(body.offers)) return send(res, 400, { error: 'bad_request' });
      const cur = state ? state.version : 0;
      if ((Number(body.version) || 0) !== cur) return send(res, 409, { offers: state ? state.offers : null, version: cur });
      state = { offers: body.offers, version: cur + 1 };
      return send(res, 200, { version: state.version });
    }
    return send(res, 405, { error: 'method_not_allowed' });
  }
  const file = normalize(join(ROOT, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname)));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(404); res.end('not found'); }
}).listen(PORT, () => console.log(`Gestor local em http://localhost:${PORT} (senha: ${PASSWORD})`));
