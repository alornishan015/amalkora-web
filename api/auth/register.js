const { getDb, hashPassword, signToken, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { name, email, password } = req.body || {};
    if (!email || !password || password.length < 6) {
      return res.status(400).json({ error: 'সঠিক ইমেইল ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const db = await getDb();
    const existing = await db.collection('users').findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট তৈরি করা আছে' });
    }

    const username = cleanEmail.split('@')[0].replace(/[^a-z0-9_]/g, '') + Math.floor(100 + Math.random() * 900);
    const doc = {
      name: (name || cleanEmail.split('@')[0]).trim(),
      username,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      points: 0,
      bio: '',
      createdAt: new Date(),
    };
    const r = await db.collection('users').insertOne(doc);
    const token = signToken({ uid: r.insertedId.toString(), email: cleanEmail });
    return res.status(201).json({
      token,
      user: { id: r.insertedId.toString(), name: doc.name, username: doc.username, email: doc.email, points: 0 },
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
