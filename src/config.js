const PORT = Number(process.env.PORT) || 3000;
const TIMEZONE = process.env.NEWS_TIMEZONE || 'UTC';
const REFRESH_INTERVAL_MS = Number(process.env.REFRESH_INTERVAL_MS) || 6 * 60 * 60 * 1000; // Every 6 hours + midnight rollover
const FETCH_TIMEOUT_MS = Number(process.env.FETCH_TIMEOUT_MS) || 8000;
const ARTICLES_PER_CATEGORY = 15;

const TECH_PARTITIONS = [
  { id: 'hacking', label: 'Hacking & Cybersecurity' },
  { id: 'ai', label: 'New AI Models' },
  { id: 'software', label: 'Software & Cloud' },
  { id: 'hardware', label: 'Hardware & Startups' }
];

const CATEGORIES = [
  {
    id: 'main',
    label: 'Main',
    headline: 'Top Stories & Daily Edition',
    description: 'Curated front-page headlines across global affairs, technology, sports, and health.',
    accent: '#b91c1c'
  },
  {
    id: 'sports',
    label: 'Sports',
    headline: 'Sports & Athletics',
    description: 'Global football, athletics, basketball, tournaments, and match analysis.',
    accent: '#1d4ed8'
  },
  {
    id: 'tech',
    label: 'Tech',
    headline: 'Technology, AI & Cybersecurity',
    description: 'Partitioned across Hacking & Cybersecurity, New AI Models, Software & Cloud, and Hardware & Startups.',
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
 * Reputable public RSS / Atom news feeds per category (and per Tech partition).
 * The aggregator fetches these automatically each day and gracefully falls back
 * to ensure 15 articles per section/partition.
 */
const FEED_SOURCES = {
  main: [
    { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { name: 'NPR News', url: 'https://feeds.npr.org/1001/rss.xml' },
    { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' }
  ],
  sports: [
    { name: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
    { name: 'ESPN Top Headlines', url: 'https://www.espn.com/espn/rss/news' },
    { name: 'Sky Sports', url: 'https://www.skysports.com/rss/12040' }
  ],
  tech: {
    hacking: [
      { name: 'The Hacker News', url: 'https://feeds.feedburner.com/TheHackersNews' },
      { name: 'BleepingComputer', url: 'https://www.bleepingcomputer.com/feed/' },
      { name: 'Krebs on Security', url: 'https://krebsonsecurity.com/feed/' }
    ],
    ai: [
      { name: 'Hugging Face Blog', url: 'https://huggingface.co/blog/feed.xml' },
      { name: 'MIT Tech Review AI', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed' },
      { name: 'VentureBeat AI', url: 'https://venturebeat.com/category/ai/feed/' }
    ],
    software: [
      { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' },
      { name: 'InfoQ', url: 'https://feed.infoq.com/' },
      { name: 'Hacker News', url: 'https://hnrss.org/frontpage' }
    ],
    hardware: [
      { name: 'TechCrunch', url: 'https://techcrunch.com/feed/' },
      { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
      { name: 'Wired', url: 'https://www.wired.com/feed/rss' }
    ]
  },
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
  ARTICLES_PER_CATEGORY,
  MAX_ARTICLES_PER_CATEGORY: ARTICLES_PER_CATEGORY,
  TECH_PARTITIONS,
  CATEGORIES,
  FEED_SOURCES
};
