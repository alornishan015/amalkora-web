const { getDb, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const db = await getDb();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [totalInstalls, activeToday, totalUsers] = await Promise.all([
      db.collection('devices').countDocuments(),
      db.collection('devices').countDocuments({ lastSeenAt: { $gte: since } }),
      db.collection('users').countDocuments(),
    ]);

    return res.status(200).json({
      totalInstalls,
      activeToday,
      totalUsers,
      updatedAt: new Date().toISOString(),
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
