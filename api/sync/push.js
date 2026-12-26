const { ObjectId } = require('mongodb');
const { getDb, verifyToken, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const claims = verifyToken(req);
  const { backupJson, points, deviceId } = req.body || {};
  const cleanDev = typeof deviceId === 'string' ? deviceId.trim() : '';
  const syncKey = claims ? claims.uid : (cleanDev.length >= 8 ? `device:${cleanDev}` : '');

  if (!syncKey) return res.status(401).json({ error: 'অনুগ্রহ করে লগইন করুন অথবা ডিভাইস আইডি দিন' });
  if (!backupJson) return res.status(400).json({ error: 'backupJson required' });

  try {
    const db = await getDb();
    await db.collection('user_sync').updateOne(
      { userId: syncKey },
      { $set: { userId: syncKey, deviceId: cleanDev || null, backupJson, updatedAt: new Date() } },
      { upsert: true }
    );
    if (claims && typeof points === 'number' && points >= 0) {
      await db.collection('users').updateOne(
        { _id: new ObjectId(claims.uid) },
        { $max: { points } }
      );
    }
    return res.status(200).json({ ok: true, syncKey, updatedAt: new Date().toISOString() });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
