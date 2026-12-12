const { getNewsService } = require('./_service');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const service = await getNewsService();
    if (service.needsRefresh()) {
      await service.refreshAll({ reason: 'vercel-auto-daily-rollover' });
    }

    const reqUrl = new URL(req.url || '/api/news', `http://${req.headers?.host || 'localhost'}`);
    const category = reqUrl.searchParams.get('category') || 'all';
    const query = reqUrl.searchParams.get('q') || '';
    const limit = reqUrl.searchParams.get('limit') || '60';

    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400');
    res.status(200).json(service.getEdition({ category, query, limit }));
  } catch (err) {
    console.error('[api/news] Error:', err);
    res.status(500).json({ error: err.message || 'Failed to load news edition' });
  }
};
