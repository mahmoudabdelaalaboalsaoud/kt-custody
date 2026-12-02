// Service Worker — التطبيق يفتح فوراً وبدون إنترنت
// ⚠ غيّر رقم النسخة تحت مع كل تحديث للملفات علشان الكاش يتجدد ويظهر تنبيه "نسخة جديدة"
const V = 'kt-custody-v13';
// كاش مكتبات فايربيس منفصل ومبيتمسحش مع تحديثات التطبيق (علشان يفضل يفتح أوفلاين بعد أي تحديث)
const SDKC = 'kt-sdk-10.14.1';
const SHELL = [
  '/vendor/html2canvas.min.js', '/vendor/xlsx.mini.min.js',
  '/', '/index.html', '/styles.css', '/app.js', '/fb.js', '/firebase-config.js',
  '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png',
  '/fonts/cairo-arabic-wght-normal.woff2', '/fonts/cairo-latin-wght-normal.woff2'
];
const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const SDK = ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => FB + f);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL);
    // مكتبات فايربيس: لو فشلت دلوقتي هتتخزن لما تتطلب أول مرة
    const sc = await caches.open(SDKC);
    await Promise.all(SDK.map(async u => { if (!(await sc.match(u))) await sc.add(u).catch(() => {}); }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V && k !== SDKC).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // مكتبات فايربيس من gstatic: كاش أولاً
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) {
    e.respondWith((async () => {
      const c = await caches.open(SDKC);
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    })());
    return;
  }

  // أي طلب خارجي تاني (Firestore / Auth) نسيبه يعدي
  if (url.origin !== location.origin) return;

  // ملفات التطبيق: من الكاش فوراً وبنحدّث في الخلفية
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = (await c.match(req, { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? await c.match('/index.html') : undefined);
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  })());
});
