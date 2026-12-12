const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { PORT } = require('./src/config');
const { NewsService } = require('./src/newsService');

const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

async function serveStaticFile(res, urlPath) {
  const safePath = path.normalize(urlPath === '/' ? '/index.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    const content = await fs.readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300'
    });
    res.end(content);
  } catch {
    // SPA fallback for client routes
    try {
      const indexHtml = await fs.readFile(path.join(PUBLIC_DIR, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(indexHtml);
    } catch {
      res.writeHead(404);
      res.end('Not Found');
    }
  }
}

function createAppServer(newsService) {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && reqUrl.pathname === '/api/health') {
      const data = newsService.getEdition();
      return sendJson(res, 200, {
        status: 'ok',
        editionDate: data.meta.editionDate,
        updatedAt: data.meta.updatedAt,
        mode: data.meta.mode
      });
    }

    if (req.method === 'GET' && reqUrl.pathname === '/api/news') {
      // Automatically trigger daily refresh if the date rolled over while running
      if (newsService.needsRefresh()) {
        await newsService.refreshAll({ reason: 'auto-daily-rollover' });
      }
      const category = reqUrl.searchParams.get('category') || 'all';
      const query = reqUrl.searchParams.get('q') || '';
      const limit = reqUrl.searchParams.get('limit') || '60';
      return sendJson(res, 200, newsService.getEdition({ category, query, limit }));
    }

    if (req.method === 'POST' && reqUrl.pathname === '/api/refresh') {
      const state = await newsService.refreshAll({ reason: 'manual-ui-refresh' });
      return sendJson(res, 200, {
        ok: true,
        editionDate: state.editionDate,
        updatedAt: state.updatedAt,
        mode: state.mode,
        stats: state.stats,
        feeds: state.feeds
      });
    }

    if (req.method === 'GET') {
      return serveStaticFile(res, reqUrl.pathname);
    }

    res.writeHead(405);
    res.end('Method Not Allowed');
  });
}

async function start() {
  const newsService = new NewsService();
  await newsService.init();
  newsService.startDailyScheduler();

  const server = createAppServer(newsService);
  server.listen(PORT, () => {
    console.log(`Meridian Daily News running at http://localhost:${PORT}`);
    console.log(`Active Edition: ${newsService.state.editionDate} (${newsService.state.mode})`);
  });

  return { server, newsService };
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = {
  createAppServer,
  start
};
