const { getDb, verifyToken, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const claims = verifyToken(req);
  const cleanDev = typeof (req.query && req.query.deviceId) === 'string' ? req.query.deviceId.trim() : '';
  const syncKey = claims ? claims.uid : (cleanDev.length >= 8 ? `device:${cleanDev}` : '');

  if (!syncKey) return res.status(401).json({ error: 'অনুগ্রহ করে লগইন করুন অথবা ডিভাইস আইডি দিন' });

  try {
    const db = await getDb();
    let doc = await db.collection('user_sync').findOne({ userId: syncKey });
    if (!doc && claims && cleanDev.length >= 8) {
      doc = await db.collection('user_sync').findOne({ userId: `device:${cleanDev}` });
    }
    if (!doc) return res.status(200).json({ found: false });
    return res.status(200).json({ found: true, backupJson: doc.backupJson, updatedAt: doc.updatedAt });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
