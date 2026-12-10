// Production server for the admin site. Zero dependencies.
// - Serves the built files in ./dist, with index.html for client-side routes.
// - Forwards /api/* to API_TARGET and adds the API key on the server side, so the
//   key never reaches the browser. This mirrors the dev proxy in vite.config.ts.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./dist/', import.meta.url)));
const apiTarget = process.env.API_TARGET;
const apiKey = process.env.API_KEY;
const port = Number(process.env.PORT ?? 8080);

if (!apiTarget || !apiKey) {
  console.error('API_TARGET and API_KEY must be set.');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

// Request headers passed on to the API. Everything else is dropped.
const FORWARD_HEADERS = ['content-type', 'accept', 'accept-language', 'authorization'];

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolveBody(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function proxyApi(req, res, url) {
  const path = url.pathname.replace(/^\/api/, '') + url.search;
  const headers = { 'x-api-key': apiKey };
  for (const name of FORWARD_HEADERS) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }
  const hasBody = !['GET', 'HEAD'].includes(req.method);
  const body = hasBody ? await readBody(req) : undefined;

  try {
    const upstream = await fetch(new URL(path, apiTarget), {
      method: req.method,
      headers,
      body,
      redirect: 'manual',
    });
    res.writeHead(upstream.status, {
      'content-type': upstream.headers.get('content-type') ?? 'application/json',
    });
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('API request failed:', error);
    res.writeHead(502, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ message: 'The API is unavailable.' }));
  }
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

async function serveStatic(res, pathname) {
  const candidate = resolve(root, '.' + pathname);
  if (candidate !== root && !candidate.startsWith(root + sep)) {
    res.writeHead(403).end();
    return;
  }

  let target = candidate;
  if (!(await isFile(target))) {
    // Files with an extension that don't exist are real 404s. Anything else is a
    // client-side route, so it gets index.html.
    if (extname(pathname)) {
      res.writeHead(404).end();
      return;
    }
    target = join(root, 'index.html');
  }

  const isAsset = target.includes(`${sep}assets${sep}`);
  res.writeHead(200, {
    'content-type': TYPES[extname(target)] ?? 'application/octet-stream',
    'cache-control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  res.end(await readFile(target));
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/healthz') {
      res.writeHead(200, { 'content-type': 'text/plain' }).end('ok');
      return;
    }
    if (pathname === '/api' || pathname.startsWith('/api/')) {
      await proxyApi(req, res, url);
      return;
    }
    await serveStatic(res, pathname);
  } catch (error) {
    console.error('Request failed:', error);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Admin server listening on port ${port}`);
});

// Fly sends SIGTERM when it stops the machine. Close cleanly.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
