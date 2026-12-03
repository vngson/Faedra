import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore, ValidationError } from './lib/store.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8' };
export function createApp({ database = resolve(root, 'runtime/faedra.sqlite') } = {}) {
  const store = createStore(database);
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
    try {
      // Local-only until authentication and a deployment adapter are added.
      const host = req.headers.host;
      if (!host || !/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return send(403, { error: 'Host không được phép.' });
      if (req.headers['sec-fetch-site'] === 'cross-site' || (req.headers.origin && req.headers.origin !== `http://${host}`)) return send(403, { error: 'Yêu cầu phải đến từ Faedra.' });
      const url = new URL(req.url, `http://${host}`);
      if (url.pathname.startsWith('/api/')) {
        if (req.method === 'GET' && url.pathname === '/api/state') return send(200, store.snapshot());
        if (req.method === 'GET' && url.pathname === '/api/backup') {
          res.setHeader('Content-Disposition', `attachment; filename="faedra-${new Date().toISOString().slice(0, 10)}.json"`);
          return send(200, store.snapshot());
        }
        const match = url.pathname.match(/^\/api\/(tasks|apps)(?:\/([a-zA-Z0-9-]+))?$/);
        if (req.method === 'DELETE' && match?.[2]) return send(store.remove(match[1], match[2]) ? 200 : 404, { ok: true });
        if (['POST', 'PUT'].includes(req.method)) {
          if (!req.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'Cần dữ liệu JSON.' });
          const chunks = []; let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 2_000_000) return send(413, { error: 'Dữ liệu tối đa 2 MB.' });
            chunks.push(chunk);
          }
          let input;
          try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(400, { error: 'JSON không hợp lệ.' }); }
          if (url.pathname === '/api/restore' && req.method === 'POST') { store.restore(input); return send(200, store.snapshot()); }
          if (match && ((req.method === 'POST' && !match[2]) || (req.method === 'PUT' && match[2]))) {
            const id = match[1] === 'tasks' ? store.saveTask(input, match[2]) : store.saveApp(input, match[2]);
            return send(id ? 200 : 404, id ? { id } : { error: 'Mục này không còn tồn tại.' });
          }
        }
        return send(404, { error: 'Không tìm thấy chức năng.' });
      }
      if (!['GET', 'HEAD'].includes(req.method)) return send(405, { error: 'Phương thức không được hỗ trợ.' });
      const pathname = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
      if (!/^\/(index\.html|styles\.css|enhancements\.css|app\.js|assets\/[a-zA-Z0-9._/-]+)$/.test(pathname) || pathname.includes('..')) return send(404, { error: 'Không tìm thấy.' });
      const data = await readFile(resolve(root, 'public', `.${pathname}`));
      res.writeHead(200, { 'Content-Type': mime[extname(pathname)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch (error) {
      if (error.code === 'ENOENT') return send(404, { error: 'Không tìm thấy.' });
      if (!(error instanceof ValidationError)) console.error(error);
      send(error instanceof ValidationError ? 400 : 500, { error: error instanceof ValidationError ? error.message : 'Không thể lưu dữ liệu. Hãy thử lại.' });
    }
  });
  server.on('close', () => store.close());
  return server;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('PORT cần nằm trong 1024–65535.');
  const server = createApp();
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`Faedra: http://localhost:${port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
}
