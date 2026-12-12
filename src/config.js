const PORT = Number(process.env.PORT) || 3000;
const TIMEZONE = process.env.NEWS_TIMEZONE || 'Africa/Addis_Ababa';
const REFRESH_INTERVAL_MS = Number(process.env.REFRESH_INTERVAL_MS) || 6 * 60 * 60 * 1000; // Every 6 hours + midnight rollover
const FETCH_TIMEOUT_MS = Number(process.env.FETCH_TIMEOUT_MS) || 8000;
const MAX_ARTICLES_PER_CATEGORY = 18;

const CATEGORIES = [
  {
    id: 'main',
    label: 'Main',
    headline: 'Top Stories & Daily Edition',
    description: 'Curated front-page headlines across Ethiopia, global affairs, technology, sports, and health.',
    accent: '#b91c1c'
  },
  {
    id: 'ethiopia',
    label: 'Ethiopian News',
    headline: 'Ethiopia & Horn of Africa',
    description: 'National reporting, economy, Addis Ababa updates, diplomacy, and regional developments.',
    accent: '#15803d'
  },
  {
    id: 'sports',
    label: 'Sports',
    headline: 'Sports & Athletics',
    description: 'Athletics, Ethiopian Premier League, global football, tournaments, and match analysis.',
    accent: '#1d4ed8'
  },
  {
    id: 'tech',
    label: 'Tech',
    headline: 'Technology & Innovation',
    description: 'Artificial intelligence, software engineering, startups, digital infrastructure, and science.',
    accent: '#6d28d9'
  },
  {
    id: 'health',
    label: 'Health',
    headline: 'Health & Medicine',
    description: 'Public health, clinical breakthroughs, nutrition, wellness, and medical research.',
    accent: '#0f766e'
  },
  {
    id: 'github',
    label: 'GitHub Top 25',
    headline: 'Daily Trending Top 25 GitHub Repositories',
    description: 'Fastest-growing open-source repositories and developer tools on GitHub today.',
    accent: '#0f172a'
  }
];

/**
 * Reputable public RSS / Atom news feeds per category.
 * The aggregator fetches these automatically each day and gracefully falls back
 * if any external feed is unreachable.
 */
const FEED_SOURCES = {
  main: [
    { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { name: 'NPR News', url: 'https://feeds.npr.org/1001/rss.xml' },
    { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' }
  ],
  ethiopia: [
    { name: 'Addis Standard', url: 'https://addisstandard.com/feed/' },
    { name: 'Borkena', url: 'https://borkena.com/feed/' },
    { name: 'Capital Ethiopia', url: 'https://www.capitalethiopia.com/feed/' },
    { name: 'BBC Africa', url: 'https://feeds.bbci.co.uk/news/world/africa/rss.xml', keywordFilter: ['ethiopia', 'addis', 'ababa', 'horn of africa', 'tigray', 'amhara', 'oromia', 'ethiopian'] }
  ],
  sports: [
    { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
    { name: 'ESPN Top Headlines', url: 'https://www.espn.com/espn/rss/news' }
  ],
  tech: [
    { name: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
    { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' },
    { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' }
  ],
  health: [
    { name: 'Medical News Today', url: 'https://www.medicalnewstoday.com/newsfeeds/rss/medical_news_today.xml' },
    { name: 'NPR Health', url: 'https://feeds.npr.org/1128/rss.xml' },
    { name: 'BBC Health', url: 'https://feeds.bbci.co.uk/news/health/rss.xml' }
  ]
};

module.exports = {
  PORT,
  TIMEZONE,
  REFRESH_INTERVAL_MS,
  FETCH_TIMEOUT_MS,
  MAX_ARTICLES_PER_CATEGORY,
  CATEGORIES,
  FEED_SOURCES
};
