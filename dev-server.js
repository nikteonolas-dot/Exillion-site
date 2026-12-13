import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dailyResults from './api/daily-results.js';
import * as rooms from './api/rooms.js';
import * as questions from './api/questions.js';

const apiRoutes = { '/api/daily-results': dailyResults, '/api/rooms': rooms, '/api/questions': questions };

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 3000;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

async function toWebRequest(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  return new Request(`http://${req.headers.host}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: hasBody ? Buffer.concat(chunks) : undefined
  });
}

http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const apiModule = apiRoutes[pathname];
    if (apiModule) {
      const handler = apiModule[req.method];
      const response = handler
        ? await handler(await toWebRequest(req))
        : new Response('Method Not Allowed', { status: 405 });
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }

    const filePath = path.join(root, pathname === '/' ? 'index.html' : pathname);
    if (!filePath.startsWith(root + path.sep) || filePath.includes(`${path.sep}api${path.sep}`)) {
      res.writeHead(404).end('Not found');
      return;
    }
    const data = await readFile(filePath);
    res.writeHead(200, { 'content-type': types[path.extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, '0.0.0.0', () => console.log(`Exillion dev server on http://localhost:${port}`));
