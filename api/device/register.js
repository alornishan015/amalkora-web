const { getDb, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { deviceId, platform = 'android', appVersion = '1.0.0', buildNumber = 13 } = req.body || {};
    if (!deviceId || typeof deviceId !== 'string') {
      return res.status(400).json({ error: 'deviceId is required' });
    }

    const db = await getDb();
    const now = new Date();
    await db.collection('devices').updateOne(
      { deviceId },
      {
        $set: { platform, appVersion, buildNumber, lastSeenAt: now },
        $setOnInsert: { deviceId, firstInstalledAt: now },
      },
      { upsert: true }
    );

    const totalInstalls = await db.collection('devices').countDocuments();
    return res.status(200).json({ ok: true, totalInstalls });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
