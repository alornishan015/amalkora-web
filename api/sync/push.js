const { ObjectId } = require('mongodb');
const { getDb, verifyToken, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const claims = verifyToken(req);
  if (!claims) return res.status(401).json({ error: 'অনুগ্রহ করে আবার লগইন করুন' });

  try {
    const { backupJson, points } = req.body || {};
    if (!backupJson) return res.status(400).json({ error: 'backupJson required' });

    const db = await getDb();
    await db.collection('user_sync').updateOne(
      { userId: claims.uid },
      { $set: { userId: claims.uid, backupJson, updatedAt: new Date() } },
      { upsert: true }
    );
    if (typeof points === 'number' && points >= 0) {
      await db.collection('users').updateOne(
        { _id: new ObjectId(claims.uid) },
        { $max: { points } }
      );
    }
    return res.status(200).json({ ok: true, updatedAt: new Date().toISOString() });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
