const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {
  CATEGORIES,
  FEED_SOURCES,
  FETCH_TIMEOUT_MS,
  MAX_ARTICLES_PER_CATEGORY,
  REFRESH_INTERVAL_MS,
  TIMEZONE
} = require('./config');
const { parseFeedXml } = require('./rssParser');
const { buildFallbackArticles } = require('./seedData');
const { fetchGithubTrending, buildFallbackGithubTrending } = require('./githubTrending');

function resolveDefaultCacheFile() {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return path.join(os.tmpdir(), 'meridian-news-cache.json');
  }
  return path.join(__dirname, '..', 'data', 'news-cache.json');
}

function getEditionDate(date = new Date(), timeZone = TIMEZONE) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

function normalizeTitleKey(title) {
  return (title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function deduplicateAndSort(articles, limit = MAX_ARTICLES_PER_CATEGORY) {
  const seenTitles = new Set();
  const seenUrls = new Set();
  const sorted = [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const unique = [];
  for (const item of sorted) {
    const titleKey = normalizeTitleKey(item.title);
    if (!titleKey || seenTitles.has(titleKey)) continue;
    if (item.url && seenUrls.has(item.url)) continue;
    seenTitles.add(titleKey);
    if (item.url) seenUrls.add(item.url);
    unique.push(item);
    if (unique.length >= limit) break;
  }
  return unique;
}

class NewsService {
  constructor(options = {}) {
    this.cacheFile = options.cacheFile || resolveDefaultCacheFile();
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
    this.timeZone = options.timeZone || TIMEZONE;
    this.refreshIntervalMs = options.refreshIntervalMs || REFRESH_INTERVAL_MS;
    this.state = null;
    this.activeRefresh = null;
    this.schedulerTimer = null;
  }

  async init() {
    await this.loadFromDisk();
    const today = getEditionDate(new Date(), this.timeZone);
    if (!this.state || this.state.editionDate !== today) {
      await this.refreshAll({ reason: 'startup-daily-edition' });
    }
    return this.state;
  }

  startDailyScheduler() {
    this.stopDailyScheduler();
    // Check every 30 minutes for either a new calendar day (midnight rollover) or interval expiry.
    const checkMs = 30 * 60 * 1000;
    this.schedulerTimer = setInterval(async () => {
      try {
        if (this.needsRefresh()) {
          await this.refreshAll({ reason: 'scheduled-daily-update' });
        }
      } catch (err) {
        console.error('[NewsScheduler] Refresh error:', err.message);
      }
    }, checkMs);

    if (typeof this.schedulerTimer.unref === 'function') {
      this.schedulerTimer.unref();
    }
  }

  stopDailyScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  needsRefresh(now = new Date()) {
    if (!this.state) return true;
    const today = getEditionDate(now, this.timeZone);
    if (this.state.editionDate !== today) return true;
    const updatedMs = new Date(this.state.updatedAt).getTime();
    if (!Number.isFinite(updatedMs)) return true;
    return now.getTime() - updatedMs >= this.refreshIntervalMs;
  }

  async loadFromDisk() {
    try {
      const raw = await fs.readFile(this.cacheFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.categories) {
        this.state = parsed;
      }
    } catch {
      this.state = null;
    }
  }

  async saveToDisk(state) {
    try {
      await fs.mkdir(path.dirname(this.cacheFile), { recursive: true });
      await fs.writeFile(this.cacheFile, JSON.stringify(state, null, 2), 'utf8');
    } catch (err) {
      console.warn('[NewsService] Cache write skipped:', err.message);
    }
  }

  async fetchSingleSource(category, source) {
    if (typeof this.fetchImpl !== 'function') {
      return { source: source.name, category, ok: false, count: 0, error: 'Fetch unavailable', articles: [] };
    }

    try {
      const response = await this.fetchImpl(source.url, {
        headers: {
          'User-Agent': 'MeridianDailyNewsBot/1.0 (+https://localhost)',
          Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8'
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
      });

      if (!response.ok) {
        return { source: source.name, category, ok: false, count: 0, error: `HTTP ${response.status}`, articles: [] };
      }

      const xml = await response.text();
      const articles = parseFeedXml(xml, {
        category,
        sourceName: source.name,
        keywordFilter: source.keywordFilter
      });

      return { source: source.name, category, ok: true, count: articles.length, articles };
    } catch (err) {
      return {
        source: source.name,
        category,
        ok: false,
        count: 0,
        error: err.name === 'TimeoutError' ? 'Request timed out' : (err.message || 'Network error'),
        articles: []
      };
    }
  }

  async refreshAll({ reason = 'manual' } = {}) {
    if (this.activeRefresh) {
      return this.activeRefresh;
    }

    this.activeRefresh = this.#executeRefresh(reason).finally(() => {
      this.activeRefresh = null;
    });

    return this.activeRefresh;
  }

  async #executeRefresh(reason) {
    const now = new Date();
    const editionDate = getEditionDate(now, this.timeZone);
    const fallbackPool = buildFallbackArticles(now);

    const feedTasks = [];
    for (const cat of CATEGORIES) {
      const sources = FEED_SOURCES[cat.id] || [];
      for (const source of sources) {
        feedTasks.push(this.fetchSingleSource(cat.id, source));
      }
    }

    const [feedResults, githubResult] = await Promise.all([
      Promise.all(feedTasks),
      fetchGithubTrending({ fetchImpl: this.fetchImpl })
    ]);
    const byCategory = {};
    for (const cat of CATEGORIES) {
      if (cat.id === 'github') continue;
      byCategory[cat.id] = [];
    }

    for (const result of feedResults) {
      if (result.ok && result.articles.length > 0 && byCategory[result.category]) {
        byCategory[result.category].push(...result.articles);
      }
    }

    // Supplement any sparse or offline category with curated baseline stories for today's edition
    for (const cat of CATEGORIES) {
      if (cat.id === 'github') continue;
      const liveUnique = deduplicateAndSort(byCategory[cat.id], MAX_ARTICLES_PER_CATEGORY);
      if (liveUnique.length < 4) {
        const fallbackForCat = fallbackPool.filter((item) => item.category === cat.id);
        byCategory[cat.id] = deduplicateAndSort([...liveUnique, ...fallbackForCat], MAX_ARTICLES_PER_CATEGORY);
      } else {
        byCategory[cat.id] = liveUnique;
      }
    }

    // Enrich 'main' front page with leading highlights from Ethiopia, Sports, Tech, and Health
    const crossCategoryHighlights = ['ethiopia', 'sports', 'tech', 'health']
      .flatMap((catId) => (byCategory[catId] || []).slice(0, 2).map((item) => ({
        ...item,
        originCategory: catId
      })));

    const mainDedicated = (byCategory.main || []).map((item) => ({
      ...item,
      originCategory: item.originCategory || 'main'
    }));

    byCategory.main = deduplicateAndSort(
      [...mainDedicated, ...crossCategoryHighlights],
      MAX_ARTICLES_PER_CATEGORY
    );

    const feedReport = feedResults.map(({ articles, ...summary }) => summary);
    const liveFeedSuccesses = feedReport.filter((f) => f.ok && f.count > 0).length;
    const totalLiveArticles = Object.values(byCategory)
      .flat()
      .filter((a) => a.isLive).length;

    const nextState = {
      editionDate,
      timeZone: this.timeZone,
      updatedAt: now.toISOString(),
      reason,
      nextScheduledRefreshAt: new Date(now.getTime() + this.refreshIntervalMs).toISOString(),
      mode: liveFeedSuccesses > 0 ? 'live-hybrid' : 'curated-fallback',
      stats: {
        feedsAttempted: feedReport.length,
        feedsSucceeded: liveFeedSuccesses,
        totalLiveArticles
      },
      feeds: feedReport,
      categories: byCategory,
      githubTrending: githubResult.repos,
      githubTrendingMode: githubResult.mode
    };

    this.state = nextState;
    await this.saveToDisk(nextState);
    return nextState;
  }

  getEdition({ category = 'all', query = '', limit = 50 } = {}) {
    const state = this.state || {
      editionDate: getEditionDate(new Date(), this.timeZone),
      timeZone: this.timeZone,
      updatedAt: new Date().toISOString(),
      mode: 'curated-fallback',
      stats: { feedsAttempted: 0, feedsSucceeded: 0, totalLiveArticles: 0 },
      feeds: [],
      categories: {},
      githubTrending: buildFallbackGithubTrending(),
      githubTrendingMode: 'curated-fallback'
    };

    const normalizedQuery = query.trim().toLowerCase();
    const validIds = new Set(CATEGORIES.map((c) => c.id));

    let items = [];
    if (category === 'all' || !validIds.has(category)) {
      const allMap = new Map();
      for (const cat of CATEGORIES) {
        for (const article of state.categories[cat.id] || []) {
          if (!allMap.has(article.id)) {
            allMap.set(article.id, article);
          }
        }
      }
      items = [...allMap.values()].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    } else {
      items = state.categories[category] || [];
    }

    if (normalizedQuery) {
      items = items.filter((item) => {
        const hay = `${item.title} ${item.summary} ${item.source} ${(item.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(normalizedQuery);
      });
    }

    const boundedLimit = Math.max(1, Math.min(100, Number(limit) || 50));
    return {
      meta: {
        editionDate: state.editionDate,
        timeZone: state.timeZone,
        updatedAt: state.updatedAt,
        nextScheduledRefreshAt: state.nextScheduledRefreshAt,
        mode: state.mode,
        stats: state.stats,
        categories: CATEGORIES
      },
      articles: items.slice(0, boundedLimit),
      categories: state.categories,
      githubTrending: state.githubTrending || buildFallbackGithubTrending(),
      githubTrendingMode: state.githubTrendingMode || 'curated-fallback',
      feeds: state.feeds
    };
  }
}

module.exports = {
  NewsService,
  getEditionDate
};
