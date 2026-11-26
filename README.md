# عهدة كيم تيك

تطبيق PWA لتسجيل مصاريف العهدة (مواصلات / إفطار / أخرى) وعمل كشف تصفية للمحاسبين.
Vanilla JS + Firebase (Auth + Firestore) — بدون build، يترفع على Vercel مباشرة.

## 1) فايربيس
1. أنشئ مشروع في Firebase Console.
2. Authentication → Sign-in method → فعّل **Email/Password**.
3. Firestore Database → Create database (production mode)، وبعدين Rules → الصق محتوى `firestore.rules` → Publish.
4. Project settings → Your apps → Web (`</>`) → انسخ `firebaseConfig` والصقه في `firebase-config.js`.

## 2) الرفع من Termux
```bash
cd ~/kt-custody
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/USERNAME/kt-custody.git
git push -u origin main
```

## 3) Vercel
Add New → Project → اختار الريبو → Framework Preset: **Other** (من غير Build Command) → Deploy.

## 4) التثبيت
افتح الرابط من كروم → قائمة ⋮ → **Add to Home screen / Install app**.

## التحديث
عدّل الملفات وارفع بـ git. لو غيّرت ملفات التطبيق غيّر رقم `V` في `sw.js` (مثلاً `kt-custody-v2`) علشان الكاش يتجدد.
