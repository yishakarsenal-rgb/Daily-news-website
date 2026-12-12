const { getNewsService } = require('./_service');

module.exports = async function handler(req, res) {
  // Vercel Cron Jobs send GET requests; manual UI button sends POST.
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const service = await getNewsService();
    const reason = req.method === 'GET' ? 'vercel-daily-cron' : 'manual-ui-refresh';
    const state = await service.refreshAll({ reason });

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ok: true,
      editionDate: state.editionDate,
      updatedAt: state.updatedAt,
      mode: state.mode,
      stats: state.stats,
      feeds: state.feeds
    });
  } catch (err) {
    console.error('[api/refresh] Error:', err);
    res.status(500).json({ ok: false, error: err.message || 'Refresh failed' });
  }
};
