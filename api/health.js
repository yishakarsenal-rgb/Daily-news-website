const { getNewsService } = require('./_service');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const service = await getNewsService();
  const data = service.getEdition();
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    status: 'ok',
    editionDate: data.meta.editionDate,
    updatedAt: data.meta.updatedAt,
    mode: data.meta.mode
  });
};
