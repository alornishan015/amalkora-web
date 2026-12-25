const { cors } = require('../_db');

let cache = { at: 0, data: null };

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const now = Date.now();
    if (cache.data && now - cache.at < 60 * 1000) {
      return res.status(200).json(cache.data);
    }

    const repo = process.env.GITHUB_REPO || ''; // যেমন: "username/amal-kora-releases"
    let latestVersion = process.env.LATEST_VERSION || '1.0.0';
    let latestBuild = parseInt(process.env.LATEST_BUILD || '13', 10);
    let apkUrl = process.env.APK_DOWNLOAD_URL || '';
    let releaseNotes = process.env.RELEASE_NOTES || 'নতুন আপডেট পাওয়া গেছে। আপনার সব আমল ও তাসবিহ অক্ষত রেখেই আপডেট করুন।';
    const forceUpdate = (process.env.FORCE_UPDATE || 'true') === 'true';

    if (repo) {
      const ghRes = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { 'User-Agent': 'AmalKora-Server' },
      });
      if (ghRes.ok) {
        const rel = await ghRes.json();
        const tag = (rel.tag_name || '').replace(/^v/i, '');
        // ট্যাগ ফরম্যাট যেমন: v1.0.1+14 অথবা v1.0.1
        if (tag.includes('+')) {
          const [v, b] = tag.split('+');
          latestVersion = v || latestVersion;
          latestBuild = parseInt(b, 10) || latestBuild;
        } else if (tag) {
          latestVersion = tag;
          const m = (rel.name || '').match(/\+(\d+)/);
          if (m) latestBuild = parseInt(m[1], 10);
        }
        const apkAsset = (rel.assets || []).find((a) => a.name && a.name.endsWith('.apk'));
        if (apkAsset) apkUrl = apkAsset.browser_download_url;
        if (rel.body) releaseNotes = rel.body;
      }
    }

    const data = { latestVersion, latestBuild, forceUpdate, apkUrl, releaseNotes };
    cache = { at: now, data };
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
