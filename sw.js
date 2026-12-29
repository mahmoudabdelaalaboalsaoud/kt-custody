// Service Worker — التطبيق يفتح فوراً وبدون إنترنت
// ⚠ غيّر رقم النسخة تحت مع كل تحديث للملفات علشان الكاش يتجدد ويظهر تنبيه "نسخة جديدة"
const V = 'kt-custody-v30';
// كاش مكتبات فايربيس منفصل ومبيتمسحش مع تحديثات التطبيق (علشان يفضل يفتح أوفلاين بعد أي تحديث)
const SDKC = 'kt-sdk-10.14.1';
const SHELL = [
  '/vendor/html2canvas.min.js', '/vendor/xlsx.mini.min.js',
  '/', '/index.html', '/styles.css', '/app.js', '/fb.js', '/firebase-config.js',
  '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png',
  '/fonts/cairo-arabic-wght-normal.woff2', '/fonts/cairo-latin-wght-normal.woff2'
];
// الرد اللي جاي من redirect مينفعش يتقدّم لطلب تنقّل (بيطلع صفحة "لا يتوفر اتصال") — فبنعيد تغليفه
const clean = async res => res.redirected
  ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res;
const OFFLINE_HTML = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body dir="rtl" style="font-family:sans-serif;background:#0b1220;color:#fff;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><h2>لازم تفتح التطبيق بنت مرة واحدة</h2><p>بعدها هيشتغل بدون إنترنت</p></div>';
let slowUntil = 0;
const FB = 'https://www.gstatic.com/firebasejs/10.14.1/';
const SDK = ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => FB + f);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    // ملفات التشغيل الأساسية لازم تتخزن كلها (غير كده التثبيت يفشل ويتعاد)، والباقي (مكتبات التصدير والخطوط) بنحاول وما نفشلش بسببها
    const must = u => !/\/(vendor|fonts|icons)\//.test(u);
    await Promise.all(SHELL.map(async u => {
      try { const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(u); await c.put(u, await clean(r)); }
      catch (err) { if (must(u)) throw err; }
    }));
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

  // ملفات التطبيق (الصفحة + js + css): الشبكة أولاً علشان النسخة الجديدة تنزل علطول،
  // ولو مفيش نت (أو النت بطيء أكتر من 3 ثواني) بنفتح من الكاش فوراً — فالأوفلاين شغال زي ما هو
  if (req.mode === 'navigate' || /\.(js|css|html|webmanifest)$/.test(url.pathname) || url.pathname === '/') {
    e.respondWith((async () => {
      const nav = req.mode === 'navigate', key = nav ? '/' : req;
      const c = await caches.open(V);
      const net = fetch(nav ? '/' : req, { cache: 'no-cache' }).then(async r => {
        if (r.ok) await c.put(key, await clean(r.clone()));
        return r;
      });
      const bg = net.catch(() => null);
      // لو كاش النسخة الحالية فاضي لأي سبب نجرّب أي كاش تاني للتطبيق قبل ما نقول «مفيش نت»
      const hit = nav ? ((await c.match('/')) || (await c.match('/index.html')) || (await caches.match('/')) || (await caches.match('/index.html')))
        : ((await c.match(req, { ignoreSearch: true })) || (await caches.match(req, { ignoreSearch: true })));
      if (!hit) {
        const r = await bg;
        return r || (nav ? new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }) : Response.error());
      }
      e.waitUntil(bg);
      // لو الشبكة بطيئة (مفيش رد في 2.5 ثانية) نفتح من الكاش، وباقي الملفات في الـ 30 ثانية الجاية من الكاش علطول من غير انتظار
      const ms = Date.now() < slowUntil ? 0 : 2500;
      const r = await Promise.race([bg, new Promise(res => setTimeout(() => res(null), ms))]);
      if (!r) slowUntil = Date.now() + 30000;
      return r && r.ok ? (nav ? clean(r) : r) : hit;
    })());
    return;
  }

  // باقي الملفات (خطوط / أيقونات / مكتبات): من الكاش فوراً وبنحدّث في الخلفية
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(async res => { if (res.ok) await c.put(req, await clean(res)); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  })());
});
