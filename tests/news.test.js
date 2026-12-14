const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs/promises');
const { parseFeedXml } = require('../src/rssParser');
const { parseGithubTrendingHtml, buildFallbackGithubTrending } = require('../src/githubTrending');
const { NewsService, getEditionDate } = require('../src/newsService');
const { createAppServer } = require('../server');

test('parseFeedXml parses RSS 2.0 items, decodes entities, extracts images, and rejects unsafe URLs', () => {
  const sampleRss = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
    <channel>
      <item>
        <title><![CDATA[Addis Ababa &amp; Regional Grid Expansion]]></title>
        <link>https://example.com/ethiopia-grid</link>
        <description><![CDATA[<p>New power interconnect &mdash; boosts capacity.</p>]]></description>
        <pubDate>Wed, 09 Dec 2026 08:00:00 GMT</pubDate>
        <media:content url="https://example.com/grid.jpg" />
        <category>Energy</category>
      </item>
      <item>
        <title>Unsafe Link Item</title>
        <link>javascript:alert(1)</link>
        <description>Should sanitize unsafe protocol</description>
      </item>
    </channel>
  </rss>`;

  const articles = parseFeedXml(sampleRss, {
    category: 'ethiopia',
    sourceName: 'Test Wire'
  });

  assert.equal(articles.length, 2);
  assert.equal(articles[0].title, 'Addis Ababa & Regional Grid Expansion');
  assert.equal(articles[0].url, 'https://example.com/ethiopia-grid');
  assert.equal(articles[0].imageUrl, 'https://example.com/grid.jpg');
  assert.match(articles[0].summary, /New power interconnect — boosts capacity\./);
  assert.deepEqual(articles[0].tags, ['Energy']);
  assert.equal(articles[1].url, '');
});

test('parseFeedXml applies keywordFilter for regional Ethiopian news filtering', () => {
  const sampleAtom = `<?xml version="1.0" encoding="UTF-8"?>
  <feed xmlns="http://www.w3.org/2005/Atom">
    <entry>
      <title>Addis Ababa hosts African tech summit</title>
      <link rel="alternate" href="https://example.com/addis-summit" />
      <summary>Delegates gather in Ethiopia.</summary>
      <updated>2026-12-09T10:00:00Z</updated>
    </entry>
    <entry>
      <title>Unrelated global shipping update</title>
      <link rel="alternate" href="https://example.com/shipping" />
      <summary>Pacific route adjustments.</summary>
      <updated>2026-12-09T09:00:00Z</updated>
    </entry>
  </feed>`;

  const articles = parseFeedXml(sampleAtom, {
    category: 'ethiopia',
    sourceName: 'Atom Wire',
    keywordFilter: ['ethiopia', 'addis']
  });

  assert.equal(articles.length, 1);
  assert.equal(articles[0].title, 'Addis Ababa hosts African tech summit');
});

test('NewsService refreshes all categories with 15 articles each, 15 per Tech partition, and detects rollover', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'meridian-news-test-'));
  const cacheFile = path.join(tmpDir, 'cache.json');

  let seq = 0;
  const mockFetch = async () => {
    const id = ++seq;
    return {
      ok: true,
      text: async () => `
        <rss version="2.0"><channel>
          <item>
            <title>Global Tech &amp; Health Dispatch #${id}</title>
            <link>https://example.com/story-${id}</link>
            <description>Daily live dispatch.</description>
            <pubDate>${new Date().toUTCString()}</pubDate>
          </item>
        </channel></rss>
      `
    };
  };

  const service = new NewsService({ cacheFile, fetchImpl: mockFetch });
  const state = await service.init();

  assert.equal(state.editionDate, getEditionDate(new Date(), service.timeZone));
  assert.equal(state.mode, 'live-hybrid');
  assert.equal(state.categories.ethiopia, undefined);
  assert.equal(state.categories.health, undefined);

  for (const cat of ['main', 'sports']) {
    assert.ok(Array.isArray(state.categories[cat]));
    assert.equal(state.categories[cat].length, 15, `Expected 15 articles for ${cat}`);
  }

  for (const part of ['hacking', 'ai', 'software', 'hardware']) {
    assert.ok(Array.isArray(state.techPartitions[part]));
    assert.equal(state.techPartitions[part].length, 15, `Expected 15 articles for tech partition ${part}`);
  }
  assert.equal(state.categories.tech.length, 60);

  // Simulate previous day's edition to verify automatic daily rollover trigger
  service.state.editionDate = '2020-01-01';
  assert.equal(service.needsRefresh(), true);

  await fs.rm(tmpDir, { recursive: true, force: true });
});

test('HTTP server serves /api/health, /api/news, /api/refresh, and static frontend', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'meridian-http-test-'));
  const cacheFile = path.join(tmpDir, 'cache.json');

  // Offline fetch stub to verify clean curated fallback mode over HTTP
  const offlineFetch = async () => {
    throw new Error('Offline test mode');
  };

  const service = new NewsService({ cacheFile, fetchImpl: offlineFetch });
  await service.init();

  const server = createAppServer(service);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.mode, 'curated-fallback');

    const newsRes = await fetch(`${baseUrl}/api/news?category=sports`);
    assert.equal(newsRes.status, 200);
    const newsJson = await newsRes.json();
    assert.equal(newsJson.articles.length, 15);
    assert.equal(newsJson.meta.categories.length, 4);
    assert.equal(newsJson.meta.techPartitions.length, 4);
    assert.equal(newsJson.githubTrending.length, 50);

    const refreshRes = await fetch(`${baseUrl}/api/refresh`, { method: 'POST' });
    assert.equal(refreshRes.status, 200);
    const refreshJson = await refreshRes.json();
    assert.equal(refreshJson.ok, true);

    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const htmlText = await htmlRes.text();
    assert.match(htmlText, /The Daily Meridian/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('Vercel serverless handlers serve /api/health, /api/news, and /api/refresh with /tmp cache', async () => {
  const prevVercel = process.env.VERCEL;
  process.env.VERCEL = '1';

  const makeRes = () => {
    const headers = {};
    let statusCode = 200;
    let body = null;
    return {
      headers,
      get statusCode() { return statusCode; },
      get body() { return body; },
      setHeader(k, v) { headers[k] = v; },
      status(code) { statusCode = code; return this; },
      json(payload) { body = payload; return this; }
    };
  };

  try {
    const healthHandler = require('../api/health');
    const newsHandler = require('../api/news');
    const refreshHandler = require('../api/refresh');

    const resHealth = makeRes();
    await healthHandler({ method: 'GET' }, resHealth);
    assert.equal(resHealth.statusCode, 200);
    assert.equal(resHealth.body.status, 'ok');

    const resNews = makeRes();
    await newsHandler({ method: 'GET', url: '/api/news?category=sports', headers: { host: 'localhost' } }, resNews);
    assert.equal(resNews.statusCode, 200);
    assert.ok(resNews.body.articles.length >= 3);

    const resRefresh = makeRes();
    await refreshHandler({ method: 'GET' }, resRefresh);
    assert.equal(resRefresh.statusCode, 200);
    assert.equal(resRefresh.body.ok, true);
  } finally {
    if (prevVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = prevVercel;
    }
  }
});

test('parseGithubTrendingHtml parses trending repo rows and fallback returns 50 repos', () => {
  const sampleHtml = `
    <article class="Box-row">
      <h2 class="h3 lh-condensed">
        <a href="/vercel/next.js">vercel / next.js</a>
      </h2>
      <p class="col-9 color-fg-muted my-1 pr-4">The React Framework</p>
      <span itemprop="programmingLanguage">TypeScript</span>
      <a href="/vercel/next.js/stargazers">131,000</a>
      <a href="/vercel/next.js/forks">28,100</a>
      <span>410 stars today</span>
    </article>
  `;

  const parsed = parseGithubTrendingHtml(sampleHtml);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].rank, 1);
  assert.equal(parsed[0].fullName, 'vercel/next.js');
  assert.equal(parsed[0].language, 'TypeScript');
  assert.equal(parsed[0].stars, 131000);
  assert.equal(parsed[0].forks, 28100);
  assert.equal(parsed[0].starsToday, 410);

  const fallback = buildFallbackGithubTrending();
  assert.equal(fallback.length, 50);
  assert.equal(fallback[0].rank, 1);
  assert.equal(fallback[49].rank, 50);
});

test('server.js default export is a callable Node (req, res) handler for Vercel', async () => {
  const serverHandler = require('../server');
  assert.equal(typeof serverHandler, 'function');

  let statusCode = 0;
  let body = '';
  const mockRes = {
    writeHead(code) { statusCode = code; },
    end(chunk) { body = chunk ? chunk.toString() : ''; }
  };

  await serverHandler({ method: 'GET', url: '/', headers: { host: 'localhost' } }, mockRes);
  assert.equal(statusCode, 200);
  assert.match(body, /The Daily Meridian/);
});
