const { getDb, verifyPassword, signToken, cors } = require('../_db');

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'ইমেইল ও পাসওয়ার্ড দিন' });

    const db = await getDb();
    const user = await db.collection('users').findOne({ email: email.trim().toLowerCase() });
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'ইমেইল বা পাসওয়ার্ড ভুল হয়েছে' });
    }

    const token = signToken({ uid: user._id.toString(), email: user.email });
    return res.status(200).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        email: user.email,
        points: user.points || 0,
      },
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
