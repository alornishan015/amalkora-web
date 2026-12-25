# Amal Kora — Vercel Website + MongoDB Atlas Backend

## ১. Vercel-এ ডিপ্লয় করার ধাপ (২ মিনিট)
1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)-এ ফ্রি ক্লাস্টার (`M0`) তৈরি করে Connection String (`MONGODB_URI`) কপি করুন।
2. GitHub-এ আপনার APK রিলিজের জন্য একটি রিপোজিটরি তৈরি করুন (যেমন: `username/amalkora-releases`)।
   - নতুন আপডেট দিতে চাইলে GitHub Releases-এ ট্যাগ দিন `v1.0.1+14` এবং `.apk` ফাইলটি আপলোড করুন।
   - আপলোড করা মাত্রই সব ইউজারের অ্যাপ আপডেট নোটিশ দেখাবে!
3. এই `vercel_backend` ফোল্ডারটি Vercel-এ ইম্পোর্ট করুন এবং নিচের Environment Variables যোগ করুন:
   - `MONGODB_URI` = আপনার MongoDB Atlas URI
   - `MONGODB_DB` = `amalkora`
   - `JWT_SECRET` = যেকোনো গোপন লম্বা টেক্সট
   - `GITHUB_REPO` = `username/amalkora-releases`
   - `FORCE_UPDATE` = `true`
4. ডিপ্লয় হওয়ার পর আপনার Vercel URL (যেমন: `https://amalkora.vercel.app`) অ্যাপের `lib/cloud_service.dart`-এর `apiBaseUrl`-এ বসিয়ে রিলিজ APK বিল্ড করুন:
   ```
   flutter build apk --release --dart-define=API_URL=https://amalkora.vercel.app
   ```
