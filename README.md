# عهدة كيم تيك (v2)

تطبيق PWA لتسجيل مصاريف العهدة (مواصلات / إفطار / أخرى) وعمل كشف تصفية للمحاسبين، مع لوحة إدارة.
Vanilla JS + Firebase (Auth + Firestore) — بدون build، يترفع على Vercel مباشرة.

## الإعداد (مرة واحدة)
1. Firebase → Authentication → فعّل **Email/Password** و **Google**.
2. Firestore Database → Rules → الصق محتوى `firestore.rules` → **Publish** (مهم: القواعد اتغيرت في v2).
3. `firebase-config.js` فيه إعدادات مشروعك.
4. Authentication → Settings → Authorized domains → ضيف دومين Vercel.

## لوحة الأدمن
الأدمن تلقائياً = `mahmoudabdelaalaboalsaoud@gmail.com` (ادخل بزر **الدخول بحساب جوجل** علشان الإيميل يكون مؤكَّد).
لإضافة أدمن تاني: حط إيميله في `firestore.rules` و`ADMIN_EMAILS` في `app.js`، أو استخدم الطريقة اليدوية تحت.

طريقة يدوية: الأدمن = حساب له مستند في مجموعة `admins`.
1. افتح التطبيق بحسابك → الإعدادات → اضغط على سطر **معرّف الحساب** لنسخ الـ UID.
2. Firebase Console → Firestore → **Start collection** → Collection ID: `admins`.
3. Document ID: الصق الـ UID. أضف أي حقل (مثلاً `role` = `admin`) → Save.
4. اقفل التطبيق وافتحه تاني: هيظهر تبويب **الإدارة**.

اللوحة بتعرض كل الموظفين اللي سجّلوا دخول، أرصدتهم، توزيع المصروفات، والكشوف اللي منتظرة الاعتماد (فتح الكشف → **اعتماد**).
الموظف الجديد بيظهر بعد أول تسجيل دخول له بعد التحديث.

## الرفع
```bash
git add . && git commit -m "v2" && git push
```
Vercel بيعمل Deploy لوحده.

## التحديثات
مع كل تعديل في الملفات غيّر رقم النسخة `V` في `sw.js` (مثلاً `kt-custody-v4`). المستخدمين هيظهرلهم تنبيه «في نسخة جديدة — تحديث».
