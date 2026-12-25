const { getDb, verifyToken, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  const claims = verifyToken(req);
  if (!claims) return res.status(401).json({ error: 'অনুগ্রহ করে আবার লগইন করুন' });

  try {
    const db = await getDb();
    const doc = await db.collection('user_sync').findOne({ userId: claims.uid });
    if (!doc) return res.status(200).json({ found: false });
    return res.status(200).json({ found: true, backupJson: doc.backupJson, updatedAt: doc.updatedAt });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
