// عهدة كيم تيك — الإصدار 2
import { configured, api } from './fb.js';

const APP_V = '2.18.0';
const ADMIN_EMAILS = ['mahmoudabdelaalaboalsaoud@gmail.com']; // للعرض فقط — الحماية الفعلية في firestore.rules

/* ============ أدوات صغيرة ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
const fmt = n => round2(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
// العلامة (+/−) جوه الـ span علشان ما تتلخبطش في الاتجاه RTL
const N = (n, pre = '') => `<span class="n">${pre}${fmt(n)}</span>`;
const dmy = s => { if (!s) return '—'; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const dm = s => { if (!s) return ''; const [, m, d] = s.split('-'); return `${d}/${m}`; };
const dmyTs = ts => { const d = new Date(ts || Date.now()); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
const hm = ts => new Date(ts).toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
const pad4 = n => String(n).padStart(4, '0');
const sn = n => `<bdi dir="ltr">#${pad4(n)}</bdi>`;
const dayLabel = s => {
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(y, m - 1, d).toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  return s === today() ? `اليوم · ${t}` : t;
};
const initials = n => String(n || '؟').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') || '؟';
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

function parseNum(v) {
  let s = String(v ?? '').replace(/[٠-٩۰-۹]/g, d => {
    const i = '٠١٢٣٤٥٦٧٨٩'.indexOf(d);
    return i >= 0 ? i : '۰۱۲۳۴۵۶۷۸۹'.indexOf(d);
  }).replace(/٫/g, '.').replace(/[٬،]/g, ',');
  s = s.replace(/[^\d.,\-]/g, '');
  s = /^\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
}

const ICONS = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  sliders: '<circle cx="16" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="14" cy="18" r="2"/><path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h8M16 18h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  printer: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
  cup: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 4h-2M7 3v2M11 3v2M14 3v2"/>',
  bag: '<path d="M6 7h12l1 13H5zM9 7a3 3 0 0 1 6 0"/>',
  wallet: '<path d="M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12v3M16 14h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-9 9"/>',
  pin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};
const ic = (n, s = 22) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

const TYPES = {
  trip: { label: 'مواصلات', short: 'مشوار', icon: 'route' },
  meal: { label: 'إفطار', short: 'إفطار', icon: 'cup' },
  other: { label: 'مصروف آخر', short: 'أخرى', icon: 'bag' },
  custody: { label: 'استلام عهدة', short: 'عهدة', icon: 'wallet' }
};
const TITLE_PRESETS = ['بنزين', 'شحن رصيد', 'ضيافة', 'طباعة / تصوير', 'بقشيش', 'بوفيه', 'مستلزمات'];
const DEF = { company: 'شركة كيم تيك', employee: '', mealPrice: 25, carry: 0, counter: 0, phone: '', routes: [] };

/* ============ الحالة ============ */
const S = {
  authReady: false, user: null, screen: '',
  entries: [], settings: {}, settlements: [],
  tab: 'home', filter: 'all', endDate: '', upTo: '',
  online: navigator.onLine,
  sync: { e: false, s: false, c: false, v: false }, lastSync: 0,
  visits: [], vDate: '', vRange: 'day', vFrom: '', vTo: '', editVisit: null, vGeo: null,
  adminPage: 'home', rep: { state: 'idle', ym: '', users: [], at: 0, err: '' }, restore: null,
  err: '', editId: null, stmt: null, settling: false,
  isAdmin: false, adminSel: null, admin: { state: 'idle', users: [], at: 0, err: '' },
  installEvt: null, profSynced: false, work: {}, days: [], dayT: null, wk: null,
  vPage: 'list', plans: {}, problems: {}, planWeek: '', probF: 'open', vPlan: null, planEdit: null, probId: null,
  clients: {}, cF: 'client', cQ: '', cKey: '',
  learned: {}, lrnLoaded: false, lrnQ: '', lrnId: ''
};
const cfgOf = s => ({ ...DEF, ...(s || {}) });
const cfg = () => cfgOf(S.settings);
const byDesc = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts || 0) - (a.ts || 0));
const byAsc = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.ts || 0) - (b.ts || 0));

function summarize(items, opening) {
  const r = { opening: Number(opening) || 0, received: 0, trip: 0, meal: 0, other: 0, nt: 0, nm: 0, no: 0 };
  for (const e of items) {
    const a = Number(e.amount) || 0;
    if (e.type === 'custody') r.received += a;
    else if (e.type === 'trip') { r.trip += a; r.nt++; }
    else if (e.type === 'meal') { r.meal += a; r.nm++; }
    else { r.other += a; r.no++; }
  }
  r.received = round2(r.received); r.trip = round2(r.trip); r.meal = round2(r.meal); r.other = round2(r.other);
  r.spent = round2(r.trip + r.meal + r.other);
  r.closing = round2(r.opening + r.received - r.spent);
  return r;
}
// الحركات المتصفّاة: لحد تاريخ، ولو اتحدد «لحد مصروف معين» (upTo) بنقطع عند الحركة دي بالترتيب (يوم + وقت التسجيل)
function cutItems(entries, end, upTo) {
  const all = entries.filter(e => e.date <= end).sort(byAsc);
  const i = upTo ? all.findIndex(e => e.id === upTo) : -1;
  return i < 0 ? all : all.slice(0, i + 1);
}
const periodItems = end => cutItems(S.entries, end, S.upTo);
const toItem = e => ({ date: e.date, type: e.type, from: e.from || (e.fromGeo ? 'موقع محدد' : ''), to: e.to || (e.toGeo ? 'موقع محدد' : ''), title: e.title || '', note: e.note || '', amount: e.amount });
const ptName = (n, g) => n || (g ? 'موقع محدد' : '؟');
const descText = e => e.type === 'trip' ? `${ptName(e.from, e.fromGeo)} ← ${ptName(e.to, e.toGeo)}`
  : e.type === 'meal' ? 'إفطار' : e.type === 'custody' ? 'استلام عهدة' : (e.title || 'مصروف');
const descHtml = e => e.type === 'trip'
  ? `<bdi>${esc(ptName(e.from, e.fromGeo))}</bdi> ← <bdi>${esc(ptName(e.to, e.toGeo))}</bdi>` : esc(descText(e));

function buildDraft(entries, c, end, upTo) {
  const items = cutItems(entries, end, upTo);
  return { number: null, createdAt: Date.now(), company: c.company, employee: c.employee,
    start: items[0]?.date || end, end, ...summarize(items, c.carry), items: items.map(toItem) };
}
const draftData = () => buildDraft(S.entries, cfg(), S.endDate || today(), S.upTo);

/* ============ المزامنة ============ */
const syncState = () => !S.online ? 'off' : (S.sync.e || S.sync.s || S.sync.c || S.sync.v) ? 'wait' : 'ok';
const syncBadge = () => {
  const k = syncState();
  const pend = Object.values(S.sync).some(Boolean);
  return `<button class="sync ${k}" data-act="syncnow" aria-label="حالة المزامنة"><i></i>${{ ok: 'متزامن', wait: 'جارٍ المزامنة…', off: pend ? 'أوفلاين · معلّق' : 'أوفلاين' }[k]}</button>`;
};
function noteSync(key, info) {
  S.sync[key] = !!info.pending;
  if (!info.pending && !info.cache && S.online) S.lastSync = Date.now();
}

/* ============ الشاشات ============ */
let raf = 0;
const renderSoon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };

function render() {
  const root = $('#app');
  if (!configured) { root.innerHTML = noConfigView(); S.screen = 'noconf'; return; }
  if (!S.authReady) return;
  if (!S.user) {
    if (S.screen !== 'login') { root.innerHTML = loginView(); S.screen = 'login'; }
    return;
  }
  const keep = S.screen === 'main' ? window.scrollY : 0;
  root.innerHTML = mainView();
  S.screen = 'main';
  if (keep) window.scrollTo(0, keep);
}

function noConfigView() {
  return `<div class="login wrap"><div class="logo">${ic('wallet', 38)}</div>
  <h1>لسه ناقص إعداد فايربيس</h1>
  <p class="mut">افتح ملف <b dir="ltr">firebase-config.js</b> والصق إعدادات مشروعك، وبعدين ارفع التعديل.</p></div>`;
}

function loginView() {
  return `<div class="login wrap">
  <div class="logo">${ic('wallet', 38)}</div>
  <h1>عهدة كيم تيك</h1>
  <p class="mut">سجّل دخولك علشان بياناتك تتحفظ وتتزامن على كل أجهزتك</p>
  <form id="loginForm" novalidate>
    <button class="btn block gbtn" type="button" data-act="google">
      <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
      الدخول بحساب جوجل</button>
    <div class="or"><span>أو بالإيميل</span></div>
    <input class="inp" type="email" id="lEmail" placeholder="الإيميل" autocomplete="username" inputmode="email" dir="ltr">
    <input class="inp" type="password" id="lPass" placeholder="كلمة السر" autocomplete="current-password" dir="ltr">
    <div id="lErr" class="err" hidden></div>
    <button class="btn pri block" type="submit">دخول</button>
    <button class="btn block" type="button" data-act="register">إنشاء حساب جديد</button>
    <button class="link" type="button" data-act="reset">نسيت كلمة السر؟</button>
  </form></div>`;
}

function mainView() {
  const c = cfg();
  const tabs = [['home', 'الرئيسية', 'home'], ['log', 'السجل', 'list'], ['visits', 'المهام', 'pin'], ['clients', 'العملاء', 'users'], ['settle', 'التصفية', 'receipt']];
  if (S.isAdmin) tabs.push(['admin', 'الإدارة', 'shield']);
  const body = S.tab === 'log' ? logView() : S.tab === 'visits' ? tasksView() : S.tab === 'clients' ? clientsView() : S.tab === 'settle' ? settleView()
    : S.tab === 'admin' && S.isAdmin ? adminView() : homeView();
  return `
  <header class="top"><div class="wrap">
    <div class="mark">${ic('wallet', 21)}</div>
    <div class="brand"><b>عهدة ${esc(c.company.replace(/^شركة\s*/, ''))}</b><small>${esc(c.employee || S.user.email || '')}</small></div>
    <div class="grow"></div>${syncBadge()}
    <button class="icon-btn" data-act="settings" aria-label="الإعدادات">${ic('sliders', 20)}</button>
  </div></header>
  <main class="content wrap">${S.err ? `<div class="notice bad">${esc(S.err)}</div>` : ''}${body}</main>
  ${S.tab === 'log' || S.tab === 'visits' || S.tab === 'clients' ? `<button class="fab" data-act="${S.tab === 'clients' ? 'cAdd' : S.tab === 'visits' ? ({ plan: 'pAddFab', prob: 'pbAdd' }[S.vPage] || 'vAdd') : 'add'}" data-type="trip" aria-label="إضافة">${ic('plus', 28)}</button>` : ''}
  <nav class="tabs"><div class="wrap" style="--n:${tabs.length}">${tabs.map(([k, l, i]) =>
    `<button data-act="tab" data-tab="${k}" class="${S.tab === k ? 'on' : ''}"><span class="p">${ic(i, 22)}</span><span>${l}</span></button>`).join('')}</div></nav>`;
}

function rowHtml(e, withDate, ro) {
  const t = TYPES[e.type] || TYPES.other, inc = e.type === 'custody';
  const sub = (withDate ? dm(e.date) + ' · ' : '') + (!ro && e.type !== 'custody' ? offTag(e.date) : '') + (tripOpen(e) ? '⚠ النهاية ناقصة' + (e.note ? ' · ' + e.note : '') : (e.note || t.label));
  const inner = `<span class="ico t-${e.type}">${ic(t.icon, 20)}</span>
    <span class="mid"><b>${descHtml(e)}</b><small>${esc(sub)}</small></span>
    <span class="amt ${inc ? 'in' : ''}">${N(e.amount, inc ? '+' : '')}</span>`;
  return ro ? `<div class="row">${inner}</div>` : `<button class="row" data-act="edit" data-id="${esc(e.id)}">${inner}</button>`;
}

function installBanner() {
  if (isStandalone() || lsGet('ktInstallDismiss')) return '';
  if (S.installEvt) {
    return `<div class="install"><span class="ib">${ic('phone', 22)}</span>
      <div class="grow"><b>ثبّت التطبيق</b><small>يفتح من الشاشة الرئيسية زي أي تطبيق وبيشتغل أوفلاين</small></div>
      <button class="btn pri sm" data-act="install">تثبيت</button>
      <button class="x" data-act="dismissInstall" aria-label="إخفاء">${ic('x', 18)}</button></div>`;
  }
  if (isIOS) {
    return `<div class="install"><span class="ib">${ic('phone', 22)}</span>
      <div class="grow"><b>ثبّت التطبيق</b><small>اضغط زر المشاركة في سفاري ثم «إضافة إلى الشاشة الرئيسية»</small></div>
      <button class="x" data-act="dismissInstall" aria-label="إخفاء">${ic('x', 18)}</button></div>`;
  }
  return '';
}

// عدد الأيام من أقدم حركة مفتوحة (غير متصفّاة)
function staleDays() {
  const ds = S.entries.filter(e => e.type !== 'custody' && e.date).map(e => e.date).sort();
  if (!ds.length) return 0;
  const [y, m, d] = ds[0].split('-').map(Number);
  return Math.floor((new Date() - new Date(y, m - 1, d)) / 864e5);
}

function homeView() {
  const c = cfg(), st = summarize(S.entries, c.carry), neg = st.closing < 0;
  const routes = (c.routes || []).slice(0, 6);
  const recent = [...S.entries].sort(byDesc).slice(0, 6);
  return `
  ${installBanner()}
  ${dayCardHtml()}
  ${dueFollowups().length ? `<button class="notice" data-act="tab" data-tab="visits">${ic('pin', 18)}<span>عندك ${dueFollowups().length} متابعة مستحقة أو متأخرة</span></button>` : ''}
  ${(() => { const n = planOf(weekStart(today())).items.filter(i => i.date === today() && !i.done && !i.r).length;
    return n ? `<button class="notice" data-act="goPage" data-p="plan">${ic('list', 18)}<span>عندك ${n} بند في خطة النهاردة</span></button>` : ''; })()}
  ${(() => { const n = probList().filter(probOverdue).length;
    return n ? `<button class="notice bad" data-act="goPage" data-p="prob">${ic('shield', 18)}<span>${n} مشكلة عدّت الموعد المناسب للحل</span></button>` : ''; })()}
  ${S.entries.some(tripOpen) ? `<button class="notice" data-act="tab" data-tab="log">${ic('route', 18)}<span>عندك ${S.entries.filter(tripOpen).length} مشوار ناقص نقطة النهاية</span></button>` : ''}
  ${staleDays() >= 7 ? `<button class="notice" data-act="tab" data-tab="settle">${ic('receipt', 18)}<span>أقدم حركة مفتوحة من ${staleDays()} يوم — وقت التصفية</span></button>` : ''}
  ${!c.employee ? `<button class="notice" data-act="settings">${ic('user', 18)}<span>اكتب اسمك في الإعدادات علشان يظهر في كشف التصفية</span></button>` : ''}
  <section class="bal ${neg ? 'neg' : ''}">
    <small>${neg ? 'مستحق لك عند الشركة' : 'المتبقي معاك من العهدة'}</small>
    <div class="big"><span class="n">${fmt(Math.abs(st.closing))}</span><em>ج.م</em></div>
    <div class="st3">
      <div><small>سابق</small><b>${N(st.opening)}</b></div>
      <div><small>عهدة</small><b>${N(st.received, '+')}</b></div>
      <div><small>مصروفات</small><b>${N(st.spent, '−')}</b></div>
    </div>
  </section>
  <button class="tile main" data-act="add" data-type="trip">
    <span class="ib">${ic('route', 26)}</span><span><b>مشوار جديد</b><small>من .. إلى .. والمبلغ</small></span></button>
  <div class="tiles3">
    <button class="tile" data-act="quickMeal"><span class="ib t-meal">${ic('cup', 22)}</span><span><b>إفطار</b><small>${N(c.mealPrice)} ج · لمسة</small></span></button>
    <button class="tile" data-act="add" data-type="other"><span class="ib t-other">${ic('bag', 22)}</span><span><b>مصروف آخر</b><small>بند وملاحظة</small></span></button>
    <button class="tile" data-act="add" data-type="custody"><span class="ib t-custody">${ic('wallet', 22)}</span><span><b>استلام عهدة</b><small>فلوس من الشركة</small></span></button>
  </div>
  <button class="tile" style="margin-top:10px" data-act="vAdd"><span class="ib rs-interested">${ic('pin', 22)}</span><span><b>سجّل مهمة / زيارة</b><small>زيارة · اتصال · واتساب · النتيجة</small></span></button>
  ${routes.length ? `<div class="sec"><span>مشاوير متكررة</span></div>
  <div class="chips">${routes.map((r, i) => `<button class="chip" data-act="route" data-i="${i}"><bdi>${esc(r.from)}</bdi> ← <bdi>${esc(r.to)}</bdi> <b>${N(r.amount)}</b></button>`).join('')}</div>` : ''}
  <div class="sec"><span>آخر الحركات</span>${S.entries.length ? '<button class="link" data-act="tab" data-tab="log">عرض الكل</button>' : ''}</div>
  ${recent.length ? `<div class="list">${recent.map(e => rowHtml(e, true)).join('')}</div>`
    : `<div class="empty">${ic('receipt', 40)}<div>مفيش حركات لسه — ابدأ بتسجيل أول مشوار</div></div>`}`;
}

function logView() {
  const f = S.filter;
  const list = [...S.entries].sort(byDesc).filter(e => f === 'all' || e.type === f);
  const groups = [];
  for (const e of list) {
    const g = groups[groups.length - 1];
    if (g && g.date === e.date) g.items.push(e); else groups.push({ date: e.date, items: [e] });
  }
  const filters = [['all', 'الكل'], ['trip', 'مواصلات'], ['meal', 'إفطار'], ['other', 'أخرى'], ['custody', 'عهدة']];
  return `
  <div class="chips">${filters.map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="filter" data-f="${k}">${l}</button>`).join('')}</div>
  ${groups.length ? groups.map(g => {
    const spent = g.items.filter(e => e.type !== 'custody').reduce((s, e) => s + (Number(e.amount) || 0), 0);
    return `<div class="day"><span>${esc(dayLabel(g.date))}</span><span>${spent ? N(spent) + ' ج' : ''}</span></div>
    <div class="list">${g.items.map(e => rowHtml(e, false)).join('')}</div>`;
  }).join('') : `<div class="empty">${ic('list', 40)}<div>مفيش حركات هنا</div></div>`}`;
}

const stPill = s => s.status === 'approved' ? '<span class="pill ok">معتمد</span>' : '<span class="pill wait">قيد المراجعة</span>';

function settleView() {
  const c = cfg(), end = S.endDate || today(), items = periodItems(end), st = summarize(items, c.carry);
  const later = S.entries.length - items.length, has = items.length > 0, neg = st.closing < 0;
  const cutE = S.upTo ? S.entries.find(e => e.id === S.upTo) : null;
  return `
  <div class="card">
    <h3>الفترة الحالية</h3>
    <label class="fld" style="margin-top:6px"><span>تصفية الحركات لحد تاريخ</span>
      <input class="inp" type="date" id="endDate" value="${end}"></label>
    ${cutE ? `<div class="cutsel"><span>التصفية لحد: <b>${descHtml(cutE)}</b> · ${dm(cutE.date)}</span><button class="link" data-act="clearCut">إلغاء</button></div>` : ''}
    <button class="btn block" style="margin-top:8px" data-act="cutOpen">${ic('route', 20)} ${cutE ? 'غيّر المصروف' : 'أو صفّي لحد مصروف معين'}</button>
    <div style="margin-top:10px">
      <div class="line"><span>رصيد سابق</span>${N(st.opening)}</div>
      <div class="line"><span>عهدة مستلمة</span>${N(st.received)}</div>
      <div class="line"><span>مواصلات <em>(${st.nt})</em></span>${N(st.trip)}</div>
      <div class="line"><span>إفطار <em>(${st.nm})</em></span>${N(st.meal)}</div>
      <div class="line"><span>مصروفات أخرى <em>(${st.no})</em></span>${N(st.other)}</div>
      <div class="line tot"><span>إجمالي المصروفات</span>${N(st.spent)}</div>
      <div class="line fin ${neg ? 'neg' : ''}"><span>${neg ? 'مستحق لك' : 'المتبقي معاك'}</span><span>${N(Math.abs(st.closing))} ج</span></div>
    </div>
    ${later > 0 ? `<p class="hint">${cutE ? `فيه ${later} حركة بعد المصروف ده` : `فيه ${later} حركة بتاريخ بعد ${dmy(end)}`} هتفضل مفتوحة للفترة الجاية.</p>` : ''}
  </div>
  <div class="btns">
    <button class="btn" data-act="preview" ${has ? '' : 'disabled'}>${ic('printer', 22)}<span>كشف / PDF</span></button>
    <button class="btn" data-act="img" ${has ? '' : 'disabled'}>${ic('image', 22)}<span>صورة</span></button>
    <button class="btn" data-act="wa" ${has ? '' : 'disabled'}>${ic('send', 22)}<span>واتساب</span></button>
    <button class="btn" data-act="csv" ${has ? '' : 'disabled'}>${ic('download', 22)}<span>Excel</span></button>
  </div>
  <button class="btn pri block" style="margin-top:12px" data-act="settle" ${has ? '' : 'disabled'}>${ic('check', 22)} تصفية وإقفال الفترة</button>
  <p class="hint">بعد الإقفال الحركات بتتنقل لكشف رقم جديد، والرصيد المتبقي بيترحّل تلقائي للفترة الجاية.</p>
  <div class="sec"><span>الكشوف السابقة</span></div>
  ${S.settlements.length ? `<div class="list">${S.settlements.map(s => `
    <button class="row" data-act="viewSt" data-id="${esc(s.id)}">
      <span class="ico t-custody">${ic('receipt', 20)}</span>
      <span class="mid"><b>كشف ${sn(s.number)}${stPill(s)}</b><small>${dm(s.start)} – ${dm(s.end)} · ${(s.items || []).length} حركة</small></span>
      <span class="amt">${N(s.spent)}</span></button>`).join('')}</div>`
    : '<div class="empty">لسه ما فيش كشوف سابقة</div>'}`;
}

/* ============ جدول العمل والإجازات ============ */
const WORK_DEF = { days: [6, 0, 1, 2, 3, 4], from: '09:00', to: '16:00', holidays: [] };   // السبت → الخميس، 9 ص – 4 م
const DAY_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const DAY_ORDER = [6, 0, 1, 2, 3, 4, 5];
const DAYKIND = { work: 'يوم عمل', off: 'إجازة أسبوعية', holiday: 'إجازة رسمية', sick: 'مرضي', leave: 'إجازة اعتيادية', errand: 'مشوار / مأمورية', travel: 'سفر' };
const DAYMARK = ['sick', 'leave', 'errand', 'travel'];   // الأنواع اللي الموظف/الأدمن بيعلّمها يدوي
const workCfg = () => ({ ...WORK_DEF, ...(S.work || {}), days: Array.isArray(S.work?.days) ? S.work.days : WORK_DEF.days, holidays: Array.isArray(S.work?.holidays) ? S.work.holidays : [] });
const marksOf = list => Object.fromEntries((list || []).map(d => [d.date, d]));
const wdayOf = date => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
function dayKindOf(date, marks, w) {
  const m = marks[date];
  if (m && DAYMARK.includes(m.type)) return m.type;
  if (w.holidays.some(h => h.date === date)) return 'holiday';
  return w.days.includes(wdayOf(date)) ? 'work' : 'off';
}
const holidayName = (date, w) => (w.holidays.find(h => h.date === date) || {}).name || '';
const hh = t => { const [h, m] = String(t || '').split(':').map(Number); if (Number.isNaN(h)) return ''; return `${h % 12 || 12}${m ? ':' + pad(m) : ''} ${h >= 12 ? 'م' : 'ص'}`; };
// علامة صغيرة على حركة أو زيارة اتسجلت في يوم مش يوم عمل
const offTag = date => { const k = dayKindOf(date, marksOf(S.days), workCfg()); return k === 'work' ? '' : `(${DAYKIND[k]}) `; };

function dayCardHtml() {
  const w = workCfg(), t = today(), k = dayKindOf(t, marksOf(S.days), w);
  const marked = DAYMARK.includes(k);
  const extra = k === 'holiday' ? holidayName(t, w) : marked ? (marksOf(S.days)[t]?.note || '') : '';
  const sub = k === 'work' ? `ساعات العمل ${hh(w.from)} – ${hh(w.to)}` : extra || 'مفيش شغل النهاردة';
  return `<div class="daycard k-${k}"><span class="dot"></span>
    <span class="mid"><b>النهاردة ${DAY_AR[wdayOf(t)]} — ${DAYKIND[k]}</b><small>${esc(sub)}</small></span>
    <span class="dact"><button class="link" data-act="dayOpen">${marked ? 'تعديل' : 'علّم يوم'}</button>
    <button class="link" data-act="dayCal">التقويم</button></span></div>`;
}

/* تقويم الشهر: دوس على أي يوم (قديم أو جاي) علشان تعدّل علامته */
function dayMarksOf(uid) { return uid === S.user.uid ? S.days : (adminUser(uid)?.days || []); }
function openDayCal(uid, ym) {
  ym = ym || ymNow();
  const own = uid === S.user.uid, w = workCfg(), marks = marksOf(dayMarksOf(uid)), t = today();
  S.dayT = { uid, type: 'sick', ym };
  const first = `${ym}-01`, end = ymEnd(ym), lead = DAY_ORDER.indexOf(wdayOf(first));
  const cells = Array(lead).fill('<span class="cal-e"></span>');
  const cnt = {};
  for (let d = first; d <= end; d = addDays(d, 1)) {
    const k = dayKindOf(d, marks, w);
    if (DAYMARK.includes(k)) cnt[k] = (cnt[k] || 0) + 1;
    cells.push(`<button type="button" class="cal-d k-${k} ${d === t ? 'today' : ''}" data-act="dayPick" data-d="${d}" aria-label="${dmy(d)} ${DAYKIND[k]}"><b>${+d.slice(8)}</b>${marks[d]?.note ? '<i></i>' : ''}</button>`);
  }
  const sum = DAYMARK.filter(k => cnt[k]).map(k => `${cnt[k]} ${DAYKIND[k]}`).join(' · ');
  showSheet(`
  <div class="sheet-h"><b>تقويم الأيام${own ? '' : ' — ' + esc(adminName(adminUser(uid) || {}))}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <div class="datebar"><button class="icon-btn" data-act="calMonth" data-d="-1" aria-label="الشهر اللي قبله">${ic('chev', 20)}</button>
    <b>${ymLabel(ym)}</b>
    <button class="icon-btn flip" data-act="calMonth" data-d="1" aria-label="الشهر اللي بعده">${ic('chev', 20)}</button></div>
  <div class="cal">${DAY_ORDER.map(d => `<span class="cal-h">${DAY_AR[d].replace('ال', '')}</span>`).join('')}${cells.join('')}</div>
  <div class="cal-leg">${['work', 'off', 'holiday', 'sick', 'leave', 'errand', 'travel'].map(k => `<span><i class="k-${k}"></i>${DAYKIND[k]}</span>`).join('')}</div>
  <p class="hint">${sum ? esc(sum) + ' — ' : ''}دوس على أي يوم تعدّل علامته (مرضي / إجازة / مشوار / سفر).</p>
  <div class="sheet-actions"><button class="btn block" type="button" data-act="dayRange">تعليم أكتر من يوم</button></div>`);
}

// date = يوم محدد للتعديل (بيتعبّى بعلامته الحالية)، fromCal = فتحناه من التقويم فنرجع له بعد الحفظ
function openDaySheet(uid, date, fromCal) {
  const own = uid === S.user.uid;
  const all = dayMarksOf(uid), list = all.slice(0, 8);
  const d0 = date || today(), cur = all.find(m => m.date === d0);
  const type0 = cur && DAYMARK.includes(cur.type) ? cur.type : 'sick';
  S.dayT = { uid, type: type0, ym: d0.slice(0, 7), fromCal: !!fromCal };
  showSheet(`
  <div class="sheet-h"><b>${cur ? 'تعديل يوم' : 'تعليم يوم'}${own ? '' : ' — ' + esc(adminName(adminUser(uid) || {}))}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="dayForm" autocomplete="off" novalidate>
    <div class="reschips">${[...DAYMARK.map(k => [k, DAYKIND[k]]), ['work', 'يوم عادي (شيل العلامة)']].map(([k, l]) =>
      `<button type="button" class="chip ${k === type0 ? 'on' : ''}" data-act="dayType" data-k="${k}">${l}</button>`).join('')}</div>
    <input type="hidden" name="dtype" value="${type0}">
    <div class="pair">
      <label class="fld"><span>من تاريخ</span><input class="inp" type="date" name="d1" value="${esc(d0)}"></label>
      <label class="fld"><span>إلى (لو أكتر من يوم)</span><input class="inp" type="date" name="d2" value=""></label>
    </div>
    <label class="fld"><span>ملاحظة (اختياري)</span><input class="inp" name="dnote" value="${esc(cur?.note || '')}" placeholder="مثلاً: مشوار بنك / سفر للقاهرة / تقرير طبي"></label>
    <p class="hint">تقدر تعلّم أي يوم قديم. «يوم عادي» بيشيل العلامة. الإجازات الرسمية والجمعة بتتحسب تلقائي.</p>
    ${list.length ? `<div class="sec"><span>آخر الأيام المعلّمة</span></div><div class="list">${list.map(m => `
      <div class="row"><span class="mid"><b>${dmy(m.date)} · ${DAY_AR[wdayOf(m.date)]}</b><small>${esc(DAYKIND[m.type] || m.type)}${m.note ? ' — ' + esc(m.note) : ''}</small></span>
        <button type="button" class="link" data-act="dayEdit" data-d="${esc(m.date)}">تعديل</button>
        <button type="button" class="link" data-act="dayDel" data-d="${esc(m.date)}">مسح</button></div>`).join('')}</div>` : ''}
    <div class="sheet-actions"><button class="btn pri block" type="submit">حفظ</button></div>
  </form>`);
}
function afterDayChange(uid) { if (uid !== S.user.uid) loadAdmin(); }
// تحديث فوري على الشاشة (قبل ما السيرفر يرد) — مهم للأوفلاين وعند الأدمن
function applyDayLocal(uid, dates, mark) {
  const set = new Set(dates), keep = x => !set.has(x.date);
  const upd = list => [...(list || []).filter(keep), ...(mark ? dates.map(d => ({ ...mark, date: d })) : [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (uid === S.user.uid) S.days = upd(S.days);
  else { const u = adminUser(uid); if (u) u.days = upd(u.days); }
}
function saveDayForm() {
  const f = $('#dayForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const { uid, fromCal, ym } = S.dayT, type = g('dtype'), d1 = g('d1'), d2 = g('d2') || d1;
  if (!d1) return toast('اختار التاريخ');
  if (d2 < d1) return toast('تاريخ النهاية قبل البداية');
  const dates = []; for (let d = d1; d <= d2 && dates.length < 62; d = addDays(d, 1)) dates.push(d);
  if (dates.length >= 62 && d2 > dates[61]) return toast('أقصى مدة 62 يوم في المرة');
  const note = g('dnote'), by = S.user.email || '', mark = type === 'work' ? null : { type, note, by, ts: Date.now() };
  applyDayLocal(uid, dates, mark);
  Promise.all(dates.map(d => mark ? api.saveDay(uid, d, mark) : api.removeDay(uid, d)))
    .then(() => afterDayChange(uid)).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  toast(!mark ? 'اتشالت العلامة ✓' : `اتعلّم ${dates.length > 1 ? dates.length + ' أيام' : 'اليوم'} ✓`);
  if (fromCal) openDayCal(uid, d1.slice(0, 7)); else requestClose();
  render();
}

/* إعدادات العمل (الأدمن) */
function openWorkSheet() {
  const w = workCfg();
  S.wk = { holidays: w.holidays.map(h => ({ ...h })) };
  showSheet(`
  <div class="sheet-h"><b>إعدادات العمل والإجازات</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="workForm" autocomplete="off" novalidate>
    <div class="fld" style="margin-top:0"><span>أيام العمل</span>
      <div class="reschips">${DAY_ORDER.map(d => `<label class="chip dchip"><input type="checkbox" name="wd" value="${d}" ${w.days.includes(d) ? 'checked' : ''}><span>${DAY_AR[d]}</span></label>`).join('')}</div></div>
    <div class="pair">
      <label class="fld"><span>بداية العمل</span><input class="inp" type="time" name="wfrom" value="${esc(w.from)}"></label>
      <label class="fld"><span>نهاية العمل</span><input class="inp" type="time" name="wto" value="${esc(w.to)}"></label>
    </div>
    <div class="sec"><span>الإجازات الرسمية</span></div>
    <div class="vadd"><input class="inp" type="date" name="hdate"><input class="inp" name="hname" placeholder="الاسم (مثلاً: عيد الأضحى)" data-add="holAdd">
      <button type="button" class="btn sm" data-act="holAdd" aria-label="إضافة">+</button></div>
    <div id="holList"></div>
    <div class="sheet-actions"><button class="btn pri block" type="submit">حفظ</button></div>
  </form>`);
  holRefresh();
}
function holRefresh() {
  const el = $('#holList'); if (!el || !S.wk) return;
  const list = [...S.wk.holidays].sort((a, b) => (a.date < b.date ? -1 : 1));
  el.innerHTML = list.length ? `<div class="list" style="margin-top:8px">${list.map(h => `
    <div class="row"><span class="mid"><b>${esc(h.name || 'إجازة رسمية')}</b><small>${dmy(h.date)} · ${DAY_AR[wdayOf(h.date)]}</small></span>
      <button type="button" class="link" data-act="holDel" data-d="${esc(h.date)}">مسح</button></div>`).join('')}</div>`
    : '<p class="hint">لسه ما فيش إجازات رسمية مسجّلة.</p>';
}
function saveWorkForm() {
  const f = $('#workForm'); vfHolFlush();
  const days = $$('[name=wd]:checked', f).map(x => +x.value);
  if (!days.length) return toast('اختار يوم عمل واحد على الأقل');
  const from = f.querySelector('[name=wfrom]').value || WORK_DEF.from, to = f.querySelector('[name=wto]').value || WORK_DEF.to;
  if (to <= from) return toast('نهاية العمل لازم تكون بعد البداية');
  api.saveWork({ days, from, to, holidays: S.wk.holidays, updatedAt: Date.now() })
    .catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  requestClose(); toast('اتحفظت إعدادات العمل ✓');
}
function vfHolFlush() {
  const f = $('#workForm'); if (!f || !S.wk) return;
  const date = f.querySelector('[name=hdate]').value, name = f.querySelector('[name=hname]').value.trim();
  if (date && !S.wk.holidays.some(h => h.date === date)) S.wk.holidays.push({ date, name });
}

/* ============ الزيارات (تقرير النشاط اليومي) ============ */
const RESULTS = { interested: 'مهتم', quote: 'طلب عرض سعر', won: 'تم البيع', later: 'مؤجل', lost: 'غير مهتم', other: 'أخرى' };
// اسم النتيجة: لو «أخرى» بنعرض اللي اتكتب بإيدك
const resLabel = v => v.result === 'other' ? (v.resultText || RESULTS.other) : ((RESULTS[v.result] || '') + (RESULTS[v.result] && v.resultText ? ' — ' + v.resultText : ''));
// نوع المهمة: الزيارة واحدة من المهام، وفيه اتصال هاتفي وواتساب ومهام تانية — القديم بدون kind = زيارة
const KINDS = { visit: 'زيارة', call: 'اتصال هاتفي', wa: 'واتساب', other: 'مهمة أخرى' };
const kindOf = v => KINDS[v.kind] ? v.kind : 'visit';
const kindLabel = v => KINDS[kindOf(v)];
const PURPOSES = ['زيارة تعريفية', 'عرض منتجات', 'متابعة عرض سعر', 'تحصيل', 'تسليم', 'شكوى / دعم'];

function addDays(s, n) {
  const [y, m, d] = s.split('-').map(Number), t = new Date(y, m - 1, d + n);
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
}
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const vSel = () => S.vDate || today();
function vRangeOf(date, range) {
  if (range === 'week') return [addDays(date, -6), date];
  if (range === 'month') return [date.slice(0, 8) + '01', date];
  if (range === 'custom') {
    const a = S.vFrom || today().slice(0, 8) + '01', b = S.vTo || today();
    return a <= b ? [a, b] : [b, a];
  }
  return [date, date];
}
const visitsIn = (list, a, b) => list.filter(v => v.date >= a && v.date <= b)
  .sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0) || (x.time || '').localeCompare(y.time || '') || (x.ts || 0) - (y.ts || 0));
const dueFollowups = () => S.visits.filter(v => v.followUp && !v.done && v.followUp <= today())
  .sort((a, b) => (a.followUp < b.followUp ? -1 : 1));

function visitRow(v, opt = {}) {
  const r = resLabel(v);
  const sub = [kindOf(v) === 'visit' ? '' : kindLabel(v), opt.date ? dm(v.date) : '', v.time, opt.ro ? '' : offTag(v.date).trim(), v.place, v.person].filter(Boolean).join(' · ');
  const inner = `<span class="ico rs-${v.result || 'none'}">${ic('pin', 20)}</span>
    <span class="mid"><b>${esc(v.client || '—')}</b><small>${esc(sub)}</small></span>
    ${r ? `<span class="pill rs-${v.result}">${r}</span>` : ''}`;
  return opt.ro ? `<div class="row">${inner}</div>` : `<button class="row" data-act="vEdit" data-id="${esc(v.id)}">${inner}</button>`;
}

// «5 مهام (3 زيارة · 1 اتصال هاتفي · 1 واتساب)»
function kindCountText(list) {
  const c = {}; list.forEach(v => { const k = kindOf(v); c[k] = (c[k] || 0) + 1; });
  const parts = Object.keys(KINDS).filter(k => c[k]).map(k => `${c[k]} ${KINDS[k]}`);
  return `${list.length} مهمة${parts.length > 1 ? ' (' + parts.join(' · ') + ')' : ''}`;
}

function visitsView() {
  const date = vSel(), [a, b] = vRangeOf(date, S.vRange), list = visitsIn(S.visits, a, b), due = dueFollowups();
  const names = { day: 'اليوم', week: 'الأسبوع', month: 'الشهر', custom: 'الفترة' };
  const cnt = {}; list.forEach(v => { if (v.result) cnt[v.result] = (cnt[v.result] || 0) + 1; });
  const chips = Object.keys(RESULTS).filter(k => cnt[k]).map(k => `<span class="pill rs-${k}">${RESULTS[k]} ${cnt[k]}</span>`).join('');
  const title = S.vRange === 'day' ? dayLabel(date) : `${dmy(a)} – ${dmy(b)}`;
  return `
  <button class="tile main" style="margin-top:6px" data-act="vAdd"><span class="ib">${ic('pin', 26)}</span><span><b>مهمة / زيارة جديدة</b><small>زيارة · اتصال · واتساب — سجّلها في دقيقة</small></span></button>
  ${due.length ? `<div class="sec"><span>متابعات مستحقة (${due.length})</span></div>
  <div class="list">${due.slice(0, 8).map(v => `<button class="row" data-act="vEdit" data-id="${esc(v.id)}">
    <span class="ico rs-later">${ic('pin', 20)}</span>
    <span class="mid"><b>${esc(v.client)}</b><small>${esc(v.next || 'متابعة')}</small></span>
    <span class="pill rs-later">${dm(v.followUp)}</span></button>`).join('')}</div>` : ''}
  ${S.vRange === 'custom' ? `<div class="card" style="padding:10px 12px"><div class="grid2">
    <label class="fld"><span>من يوم</span><input class="inp" type="date" id="vFrom" value="${a}"></label>
    <label class="fld"><span>لحد يوم</span><input class="inp" type="date" id="vTo" value="${b}"></label></div></div>` : `<div class="datebar">
    <button class="icon-btn" data-act="vDay" data-d="-1" aria-label="اليوم السابق">${ic('chev', 20)}</button>
    <input class="inp" type="date" id="vDate" value="${date}">
    <button class="icon-btn" data-act="vDay" data-d="1" aria-label="اليوم التالي"><span class="flip" style="display:grid">${ic('chev', 20)}</span></button>
  </div>
  ${S.vDate && S.vDate !== today() ? '<div style="text-align:center"><button class="link" data-act="vToday">الرجوع لليوم</button></div>' : ''}`}
  <div class="seg" style="grid-template-columns:repeat(4,1fr);margin-top:10px">${[['day', 'يوم'], ['week', 'أسبوع'], ['month', 'شهر'], ['custom', 'فترة']].map(([k, l]) =>
    `<button class="${S.vRange === k ? 'on' : ''}" data-act="vRange" data-r="${k}">${l}</button>`).join('')}</div>
  <div class="sec"><span>${esc(title)}</span><span class="mut" style="font-weight:600">${kindCountText(list)}</span></div>
  ${chips ? `<div class="sumchips" style="margin:0 0 8px">${chips}</div>` : ''}
  ${list.length ? `<div class="list">${list.map(v => visitRow(v, { date: S.vRange !== 'day' })).join('')}</div>`
    : `<div class="empty">${ic('pin', 40)}<div>مفيش مهام أو زيارات في الفترة دي</div></div>`}
  <button class="btn block" style="margin-top:12px" data-act="vReport" ${list.length ? '' : 'disabled'}>${ic('receipt', 20)} تقرير ${names[S.vRange]} (صورة / واتساب / Excel)</button>`;
}

/* --- زيارة متعددة: جهة + أقسام (لكل قسم أشخاصه) + مهمات (بيرجع للحقول النصية القديمة عشان التقارير) --- */
// ٣ أنواع بس — التفاصيل (استلمت إيه / سلّمت إيه) بتتكتب في خانة التفاصيل جنب كل مهمة
const TASK_KINDS = ['استلام', 'تسليم', 'متابعة'];
const ROLES = ['مدير مشتريات', 'عميد الكلية', 'مدير معمل', 'مسؤول معمل', 'محاسب', 'مهندس صيانة'];
const vPlaces = v => Array.isArray(v.places) ? v.places : (v.place ? [v.place] : []);
const vTasks = v => Array.isArray(v.tasks) ? v.tasks : (v.purpose ? [{ k: v.purpose, note: '', done: false }] : []);
const vPeople = v => Array.isArray(v.people) ? v.people : (v.person && !Array.isArray(v.depts) ? [{ n: v.person, r: '' }] : []);
// الأقسام داخل الجهة (المعمل المرجعي، المكتب الفني…) وكل قسم ليه أشخاصه
const vDepts = v => Array.isArray(v.depts) ? v.depts : vPlaces(v).map(n => ({ name: n, people: [] }));
const cloneDepts = list => list.map(d => ({ name: d.name, people: (d.people || []).map(p => ({ ...p })) }));
const personStr = F => [...F.depts.filter(d => d.people.length).map(d => `${d.name}: ${d.people.map(personText).join('، ')}`),
  F.people.map(personText).join('، ')].filter(Boolean).join(' ؛ ');
const personText = p => p.r ? `${p.n} (${p.r})` : p.n;
const taskText = t => `${t.done ? '✓ ' : ''}${t.k}${t.note ? ': ' + t.note : ''}`;

function vfRefresh() {
  const F = S.vf; if (!F) return;
  const keep = {};   // اللي اتكتب في خانات الأشخاص ولسه ما اتضافش
  $$('.vdept').forEach(c => { keep[c.dataset.di] = ['n', 'r', 't'].map(k => c.querySelector(`[data-f=${k}]`).value); });
  const set = (id, h) => { const el = $('#' + id); if (el) el.innerHTML = h; };
  const ed = S.vfEdit;
  const chip = (p, di, pi) => `<span class="vchip vedit ${ed && ed.di === di && ed.pi === pi ? 'on' : ''}" data-act="vfEditP" data-di="${di}" data-i="${pi}" title="اضغط للتعديل"><bdi>${esc(p.n)}</bdi>${p.r ? `<em>${esc(p.r)}</em>` : ''}${p.t ? `<em dir="ltr">${esc(p.t)}</em>` : ''}<button type="button" data-act="vfDelP" data-di="${di}" data-i="${pi}" aria-label="حذف">✕</button></span>`;
  // لوحة تعديل شخص: الاسم والوظيفة والهاتف والقسم (ممكن تنقله لقسم تاني) — وتطبّق على باقي زيارات الجهة لو سيبت العلامة
  const panel = di => {
    if (!ed || ed.di !== di) return '';
    const p = (di < 0 ? F.people : F.depts[di]?.people)?.[ed.pi]; if (!p) return '';
    return `<div class="vpedit">
      <input class="inp" data-pe="n" data-add="vfPeSave" value="${esc(p.n)}" placeholder="اسم الشخص">
      <input class="inp" data-pe="r" data-add="vfPeSave" list="dl-roles" value="${esc(p.r || '')}" placeholder="الوظيفة">
      <input class="inp" data-pe="t" data-add="vfPeSave" type="tel" inputmode="tel" dir="ltr" value="${esc(p.t || '')}" placeholder="رقم الهاتف (اختياري)">
      <select class="inp" data-pe="d" aria-label="القسم"><option value="-1" ${di < 0 ? 'selected' : ''}>بدون قسم</option>${F.depts.map((d, i) => `<option value="${i}" ${i === di ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
      <label class="chk" style="margin:2px 0"><input type="checkbox" data-pe="all" checked><span>طبّق التعديل على باقي زيارات الجهة دي</span></label>
      <div class="pair"><button type="button" class="btn pri sm" data-act="vfPeSave">حفظ التعديل</button><button type="button" class="btn sm" data-act="vfPeCancel">إلغاء</button></div></div>`;
  };
  const card = (title, di, people, removable) => `<div class="vdept" data-di="${di}">
    <div class="vdh"><b>${esc(title)}</b>${removable ? `<button type="button" class="x" data-act="vfDelDept" data-i="${di}" aria-label="حذف القسم">✕</button>` : ''}</div>
    <div class="vchips">${people.map((p, pi) => chip(p, di, pi)).join('')}</div>${panel(di)}
    <div class="vadd vadd3"><input class="inp" data-f="n" placeholder="اسم الشخص" data-add="vfAddPerson">
      <input class="inp" data-f="r" list="dl-roles" placeholder="الوظيفة" data-add="vfAddPerson">
      <input class="inp" data-f="t" type="tel" inputmode="tel" dir="ltr" placeholder="رقم الهاتف (اختياري)" data-add="vfAddPerson">
      <button type="button" class="btn sm" data-act="vfAddPerson" aria-label="إضافة شخص">+ إضافة</button></div></div>`;
  set('vfDepts', F.depts.map((d, i) => card(d.name, i, d.people, true)).join('') + card('أشخاص من الجهة (بدون قسم)', -1, F.people, false));
  $$('.vdept').forEach(c => { const k = keep[c.dataset.di]; if (k) ['n', 'r', 't'].forEach((f, i) => { c.querySelector(`[data-f=${f}]`).value = k[i]; }); });
  const on = {}; F.tasks.forEach(t => { on[t.k] = (on[t.k] || 0) + 1; });
  set('vfTasks', `<div class="reschips taskchips">${TASK_KINDS.map(k => `<button type="button" class="chip ${on[k] ? 'on' : ''}" data-act="vfKind" data-k="${esc(k)}">${esc(k)}${on[k] > 1 ? ' ×' + on[k] : ''}</button>`).join('')}</div>` +
    F.tasks.map((t, i) => `<div class="vtask ${t.done ? 'done' : ''}">
      <button type="button" class="vck" data-act="vfDone" data-i="${i}" aria-label="تمت">${t.done ? ic('check', 16) : ''}</button>
      <b>${esc(t.k)}</b>
      <input class="inp" data-ti="${i}" value="${esc(t.note || '')}" placeholder="تفاصيل (اختياري)">
      <button type="button" class="x" data-act="vfDel" data-w="tasks" data-i="${i}" aria-label="حذف">✕</button></div>`).join(''));
  const cnt = { vnP: F.depts.length, vnT: F.tasks.length };
  for (const k in cnt) { const el = $('#' + k); if (el) el.textContent = cnt[k] || ''; }
}
// أي حاجة مكتوبة في خانات الإضافة ولسه ما اتضافتش
function vfFlush() {
  const f = $('#visitForm'), F = S.vf; if (!f || !F) return;
  const val = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const dn = val('deptIn'); if (dn && !F.depts.some(d => d.name === dn)) F.depts.push({ name: dn, people: [] });
  const t = val('taskIn'); if (t && !F.tasks.some(x => x.k === t)) F.tasks.push({ k: t, note: '', done: false });
  $$('.vdept', f).forEach(c => {
    const n = c.querySelector('[data-f=n]').value.trim(), r = c.querySelector('[data-f=r]').value.trim(), t = c.querySelector('[data-f=t]').value.trim(), di = +c.dataset.di;
    if (n) (di < 0 ? F.people : F.depts[di].people).push(t ? { n, r, t } : { n, r });
  });
}

/* --- تعديل شخص عبر كل زيارات الجهة (الأشخاص في صفحة العملاء مأخوذين من الزيارات، فأي تعديل هنا بيظهر هناك) --- */
// op = { from: 'الاسم الحالي', to: null (حذف) | { n, r, t, dept } } — dept: undefined يعني سيب القسم زي ما هو، '' بدون قسم، أو اسم قسم للنقل
function personOp(cur, op) {
  const key = String(op.from || '').trim().toLowerCase(); if (!key) return null;
  const hit = p => String(p.n || '').trim().toLowerCase() === key;
  const depts = cloneDepts(cur.depts), people = cur.people.map(p => ({ ...p }));
  const loc = [];
  depts.forEach(d => d.people.forEach(p => { if (hit(p)) loc.push(p); }));
  people.forEach(p => { if (hit(p)) loc.push(p); });
  if (!loc.length) return null;
  if (!op.to) { depts.forEach(d => { d.people = d.people.filter(p => !hit(p)); }); return { depts, people: people.filter(p => !hit(p)) }; }
  const np = { n: op.to.n, r: op.to.r || '' }; if (op.to.t) np.t = op.to.t;
  if (op.to.dept === undefined) {
    loc.forEach(p => { p.n = np.n; p.r = np.r; if (np.t) p.t = np.t; else delete p.t; });
    return { depts, people };
  }
  depts.forEach(d => { d.people = d.people.filter(p => !hit(p)); });
  const rest = people.filter(p => !hit(p));
  if (op.to.dept === '') rest.push(np);
  else { let d = depts.find(x => x.name === op.to.dept); if (!d) { d = { name: op.to.dept, people: [] }; depts.push(d); } d.people.push(np); }
  return { depts, people: rest };
}
// بيطبّق قائمة تعديلات على زيارات الجهة (غير الزيارة الحالية) ويكتب اللي اتغيّر بس. بيرجّع عدد الزيارات اللي اتعدّلت
function applyPersonOps(client, ops, skipId) {
  if (!ops || !ops.length || !client) return 0;
  const key = clientKey(client); let n = 0;
  S.visits.filter(v => v.id !== skipId && clientKey(v.client) === key).forEach(v => {
    let cur = { depts: cloneDepts(vDepts(v)), people: vPeople(v).map(p => ({ ...p })) }, changed = false;
    ops.forEach(op => { const r = personOp(cur, op); if (r) { cur = r; changed = true; } });
    if (!changed) return;
    const { id, ...rest } = v, names = cur.depts.map(x => x.name);
    const nv = { ...rest, depts: cur.depts, people: cur.people, places: names, place: names.join('، '), person: personStr(cur) };
    S.visits = S.visits.map(x => x.id === id ? { id, ...nv } : x);
    api.saveVisit(S.user.uid, id, nv).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
    n++;
  });
  if (n) renderSoon();
  return n;
}

function openVisitSheet(o = {}) {
  const v = o.id ? S.visits.find(x => x.id === o.id) : null;
  if (o.id && !v) return;
  S.editVisit = v ? v.id : null;
  S.vPlan = !v && o.plan ? o.plan : null;   // لو فاتح من بند في الخطة، بنعلّمه «تم» بعد الحفظ
  S.vGeo = v?.geo || o.geo || null;
  S.vf = { depts: cloneDepts(vDepts(v || o)), tasks: vTasks(v || {}).map(t => ({ ...t })), people: vPeople(v || o).map(p => ({ ...p })), ops: [] };
  S.vfEdit = null;
  const d = {
    client: v?.client ?? o.client ?? '', result: v?.result ?? '', resultText: v?.resultText ?? '', note: v?.note ?? '', learn: v ? (S.learned['l' + v.id]?.text ?? v.pending ?? '') : '', next: v?.next ?? '', followUp: v?.followUp ?? '',
    date: v?.date || vSel(), time: v?.time || nowHM(), kind: v ? kindOf(v) : (KINDS[o.kind] ? o.kind : 'visit')
  };
  d.ctype = clientTypeOf(d.client);
  const sec =(title, n, body, open) => `<details class="vsec" ${open ? 'open' : ''}><summary><span>${title}</span><em id="${n}"></em></summary><div class="vbody">${body}</div></details>`;
  const uniq = () => clientNames().slice(0, 150);
  showSheet(`
  <div class="sheet-h"><b>${v ? 'تعديل مهمة' : 'مهمة جديدة'}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="visitForm" autocomplete="off" novalidate>
    <div class="reschips kindchips">${Object.entries(KINDS).map(([k, l]) =>
      `<button type="button" class="chip ${d.kind === k ? 'on' : ''}" data-act="vKind" data-k="${k}">${l}</button>`).join('')}</div>
    <input type="hidden" name="kind" value="${d.kind}">
    <div class="pair">
      <label class="fld" style="margin-top:4px"><span>التاريخ</span><input class="inp" type="date" name="date" value="${esc(d.date)}"></label>
      <label class="fld" style="margin-top:4px"><span>الوقت</span><input class="inp" type="time" name="time" value="${esc(d.time)}"></label>
    </div>
    <label class="fld"><span>الجهة / المكان</span><input class="inp" name="client" list="dl-clients" value="${esc(d.client)}" placeholder="عميل أو أي مكان — مثلاً: مستشفى عين شمس · موقف السلام · مكتب الشحن"></label>
    <div class="reschips ctypechips" style="margin:8px 0 0"><span class="ctlbl">التصنيف</span>${Object.entries(CTYPES).map(([k, l]) =>
      `<button type="button" class="chip ${d.ctype === k ? 'on' : ''}" data-act="cType" data-k="${k}">${l}</button>`).join('')}</div>
    <input type="hidden" name="ctype" value="${d.ctype}">
    <div class="georow" id="geoRow" style="${d.kind === 'visit' ? '' : 'display:none'}"><button type="button" class="gps-pill" data-act="geoGet" aria-label="تحديد موقع الجهة بالـ GPS">${ic('pin', 13)} موقع الجهة (GPS)</button>
      <span class="gchips" id="geoBox">${geoBoxHtml()}</span></div>
    <div class="vsecs">
    ${sec('الأقسام والأشخاص (اختياري)', 'vnP', `
      <p class="hint" style="margin:0 0 8px">لو الجهة عميل: الأقسام جواها، مثلاً المعمل المرجعي أو المكتب الفني، وكل قسم ليه أشخاصه. وللمشاوير العادية (استلام أوراق، توصيل جهاز…) سيبها فاضية.</p>
      <div class="vadd"><input class="inp" name="deptIn" list="dl-vplaces" placeholder="اسم القسم" data-add="vfAddDept">
        <button type="button" class="btn sm" data-act="vfAddDept" aria-label="إضافة قسم">+</button></div>
      <div id="vfDepts"></div>`, !!(S.vf.depts.length || S.vf.people.length))}
    ${sec('المهمات', 'vnT', `
      <div id="vfTasks"></div>
      <div class="vadd"><input class="inp" name="taskIn" placeholder="مهمة تانية…" data-add="vfAddTask">
        <button type="button" class="btn sm" data-act="vfAddTask" aria-label="إضافة مهمة">+</button></div>`, true)}
    ${sec('النتيجة والملاحظات', 'vnR', `
      <div class="fld" style="margin-top:0"><span>النتيجة</span><div class="reschips reschips-sm">${Object.entries(RESULTS).filter(([k]) => k !== 'other').map(([k, l]) =>
        `<button type="button" class="chip ${d.result === k ? 'on' : ''}" data-act="vRes" data-r="${k}">${l}</button>`).join('')}</div>
        <input type="hidden" name="result" value="${esc(d.result === 'other' ? '' : d.result)}">
        <input class="inp" name="resultText" value="${esc(d.resultText)}" placeholder="أو اكتب النتيجة بكلامك (مثلاً: تم الاستلام)" style="margin-top:8px"></div>
      <label class="fld"><span>ملاحظات</span><textarea class="inp" name="note" rows="2" placeholder="اللي اتقال / اتفقتوا عليه">${esc(d.note)}</textarea></label>
      <label class="fld"><span>🔒 حاجات اتعلمتها <em class="mut" style="font-style:normal;font-weight:500">(خاصة بيك — مش بتظهر في أي تقرير ولا للإدارة)</em></span><textarea class="inp" name="learn" rows="2" placeholder="معلومات جديدة عرفتها من الزيارة دي (منافسين، ميزانية، قرارات…)">${esc(d.learn)}</textarea></label>`, true)}
    ${sec('المتابعة', 'vnF', `
      <label class="fld" style="margin-top:0"><span>الخطوة الجاية</span><input class="inp" name="next" value="${esc(d.next)}" placeholder="مثلاً: أبعت عرض سعر"></label>
      <label class="fld"><span>موعد المتابعة</span><input class="inp" type="date" name="followUp" value="${esc(d.followUp)}"></label>`, !!(d.next || d.followUp))}
    </div>
    <datalist id="dl-clients">${uniq().map(p =>`<option value="${esc(p)}">`).join('')}</datalist>
    <datalist id="dl-vplaces">${[...new Set(S.visits.flatMap(x => vDepts(x).map(d => d.name)))].slice(0, 80).map(p => `<option value="${esc(p)}">`).join('')}</datalist>
    <datalist id="dl-roles">${[...new Set([...ROLES, ...S.visits.flatMap(x => [...vPeople(x), ...vDepts(x).flatMap(d => d.people || [])].map(p => p.r))].filter(Boolean))].map(p => `<option value="${esc(p)}">`).join('')}</datalist>
    <div class="sheet-actions">
      <button class="btn pri block" type="submit">حفظ</button>
      ${v && v.followUp && !v.done ? `<button class="btn block" type="button" data-act="vDone">${ic('check', 18)} تمت المتابعة</button>` : ''}
      ${v ? `<button class="btn block" type="button" data-act="vSame">${ic('plus', 18)} مهمة جديدة لنفس الجهة</button>
      <button class="btn danger block" type="button" data-act="vDel">${ic('trash', 18)} حذف</button>` : ''}
    </div>
  </form>`);
  vfRefresh();
  if (!v) setTimeout(() => $('#visitForm [name=client]')?.focus(), 80);
  if (!v && cfg().autoGeo && d.kind === 'visit') getGeo(true);
}

// لما تختار عميل متسجل قبل كده يملّى الأقسام وأشخاصها وموقعه لوحده
function fillFromClient(name) {
  const f = $('#visitForm'); if (!f || !name || !S.vf) return;
  if (clientKey(name) in (S.clients || {}) || S.visits.some(v => clientKey(v.client) === clientKey(name))) setCType(clientTypeOf(name));
  const last = S.visits.find(v => v.client === name); if (!last) return;
  if (!S.vf.depts.length && !S.vf.people.length) {
    S.vf.depts = cloneDepts(vDepts(last)); S.vf.people = vPeople(last).map(p => ({ ...p })); vfRefresh();
  }
  if (!S.vGeo && last.geo) { S.vGeo = last.geo; const b = $('#geoBox'); if (b) b.innerHTML = geoBoxHtml(); }
}

/* --- موقع الزيارة (GPS) --- */
const mapUrl = g => `https://www.google.com/maps?q=${g.lat},${g.lng}`;
function geoBoxHtml(busy) {
  const g = S.vGeo;
  if (busy) return '<span class="gchip busy">جارٍ تحديد الموقع…</span>';
  if (g) return `<span class="gchip"><a href="${mapUrl(g)}" target="_blank" rel="noopener">${ic('pin', 14)}<bdi>${esc(g.name || 'موقع الزيارة')}</bdi></a><button type="button" data-act="geoClear" aria-label="مسح">✕</button></span>`;
  return '';
}
function getGeo(silent) {
  const box = () => $('#geoBox');
  if (!navigator.geolocation) { if (!silent) toast('الجهاز مش بيدعم تحديد الموقع'); return; }
  if (box()) box().innerHTML = geoBoxHtml(true);
  navigator.geolocation.getCurrentPosition(async p => {
    const g = { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy || 0) };
    const name = await placeName(g.lat, g.lng);
    if (name) g.name = name;
    S.vGeo = g;
    if (box()) box().innerHTML = geoBoxHtml();
    const inp = $('#visitForm [name=client]');
    if (inp && name && !inp.value.trim()) inp.value = name;
    else if (!name && !silent) toast('اتسجل الموقع — اكتب العنوان بإيدك (مفيش نت للاسم)', null, 3500);
  }, err => {
    if (box()) box().innerHTML = geoBoxHtml();
    if (!silent) toast(err && err.code === 1 ? 'اسمح للموقع من إعدادات المتصفح وجرّب تاني' : 'تعذر تحديد الموقع — جرّب في مكان مفتوح', null, 3500);
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
}

function saveVisit() {
  const f = $('#visitForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  vfFlush();
  const F = S.vf;
  const names = F.depts.map(x => x.name);
  const d = { client: g('client'), place: names.join('، '), person: personStr(F), purpose: F.tasks.map(t => t.k).join('، '),
    places: names, depts: cloneDepts(F.depts), tasks: F.tasks.map(t => ({ k: t.k, note: (t.note || '').trim(), done: !!t.done })), people: F.people, result: g('result') || (g('resultText') ? 'other' : ''), resultText: g('resultText'),
    note: g('note'), next: g('next'), followUp: g('followUp'), date: g('date') || today(), time: g('time') || nowHM(), kind: KINDS[g('kind')] ? g('kind') : 'visit' };
  d.geo = d.kind === 'visit' ? (S.vGeo || null) : null;   // المكان بس للزيارة الميدانية
  if (!d.client) return toast('اكتب الجهة أو المكان (مثلاً: موقف السلام)');
  const ct = g('ctype') === 'supplier' ? 'supplier' : 'client';
  if (ct !== clientTypeOf(d.client)) saveClientRec(d.client, { type: ct });
  const uid = S.user.uid, editing = S.editVisit, old = editing ? S.visits.find(x => x.id === editing) : null;
  const id = editing || api.newVisitId(uid);
  api.saveVisit(uid, id, { ...d, done: old?.done || false, ts: old?.ts || Date.now() })
    .catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  saveLearnFor(id, g('learn'), d);   // «اتعلمت» بتروح الدفتر الخاص بس — مش جوه مستند الزيارة
  const nOps = applyPersonOps(d.client, F.ops, id);   // تعديلات الأشخاص اللي اتطبّقت على باقي زيارات الجهة
  if (nOps) setTimeout(() => toast(`اتعدّل الشخص كمان في ${nOps} زيارة تانية للجهة دي ✓`, null, 3500), 900);
  if (!editing) { if (S.vPlan) markPlanDone(S.vPlan, id); else autoMatchPlan(d, id); }
  S.vPlan = null;
  requestClose();
  if (!editing && d.kind === 'visit') toast('اتسجلت الزيارة ✓', { label: 'سجّل مشوارها', fn: () => openEntrySheet({ type: 'trip', to: d.client, toGeo: d.geo, date: d.date }) }, 6500);
  else toast(editing ? 'اتحفظت ✓' : `اتسجلت المهمة (${KINDS[d.kind]}) ✓`);
}

function visitsReport(list, meta) {
  const items = visitsIn(list, meta.a, meta.b), byRes = {};
  const byKind = {};
  items.forEach(v => { if (v.result) byRes[v.result] = (byRes[v.result] || 0) + 1; byKind[kindOf(v)] = (byKind[kindOf(v)] || 0) + 1; });
  return { kind: 'visits', byKind, createdAt: Date.now(), company: meta.company, employee: meta.employee, start: meta.a, end: meta.b,
    items, byRes, follow: items.filter(v => v.next || v.followUp), count: items.length, clients: new Set(items.map(v => v.client)).size };
}

function visitsHtml(d) {
  const multi = d.start !== d.end;
  const rows = d.items.map((v, k) => `<tr><td>${k + 1}</td><td>${multi ? dm(v.date) + ' ' : ''}${esc(v.time || '')}<br><small><b>${esc(kindLabel(v))}</b></small></td>
    <td><b>${esc(v.client)}</b>${v.place ? '<br>' + esc(v.place) : ''}${v.geo ? `<br><a href="${mapUrl(v.geo)}" style="color:#0f766e">موقع مسجّل</a>` : ''}</td><td>${esc(v.person)}</td><td>${vTasks(v).map(t => esc(taskText(t))).join('<br>') || esc(v.purpose || '')}</td>
    <td>${esc(resLabel(v) || '—')}</td><td>${esc(v.note)}</td></tr>`).join('');
  const chips = Object.keys(RESULTS).filter(k => d.byRes[k]).map(k => `<span class="p-chip">${RESULTS[k]}: ${d.byRes[k]}</span>`).join('');
  const kchips = Object.keys(KINDS).filter(k => d.byKind?.[k]).map(k => `<span class="p-chip">${KINDS[k]}: ${d.byKind[k]}</span>`).join('');
  const follow = d.follow.filter(v => v.next || v.followUp);
  return `<div class="paper">
    <div class="p-head">
      <div><h1>${esc(d.company)}</h1><h2>${multi ? 'تقرير المهام والزيارات' : 'تقرير المهام والزيارات اليومي'}</h2></div>
      <div class="p-meta">تاريخ الإصدار: ${dmyTs(d.createdAt)}</div>
    </div>
    <div class="p-info"><span>الموظف: <b>${esc(d.employee || '—')}</b></span>
      <span>${multi ? `الفترة: من <b>${dmy(d.start)}</b> إلى <b>${dmy(d.end)}</b>` : `التاريخ: <b>${dmy(d.start)}</b>`}</span></div>
    <div class="p-chips"><span class="p-chip">إجمالي المهام: ${d.count}</span>${kchips}<span class="p-chip">جهات مختلفة: ${d.clients}</span>${chips}</div>
    <div class="p-title">تفاصيل المهام والزيارات</div>
    <table class="p-table"><thead><tr><th>م</th><th>الوقت / النوع</th><th>الجهة / المكان</th><th>الشخص</th><th>الغرض</th><th>النتيجة</th><th>ملاحظات</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="7">لا توجد مهام</td></tr>'}</tbody></table>
    ${follow.length ? `<div class="p-title">الخطوات الجاية والمتابعات</div>
    <table class="p-table"><thead><tr><th>الجهة</th><th>الخطوة الجاية</th><th>موعد المتابعة</th></tr></thead>
      <tbody>${follow.map(v => `<tr><td>${esc(v.client)}</td><td>${esc(v.next)}</td><td>${v.followUp ? dmy(v.followUp) : '—'}</td></tr>`).join('')}</tbody></table>` : ''}
  </div>`;
}

function visitsWa(d) {
  const multi = d.start !== d.end, L = [];
  L.push(`*${multi ? 'تقرير المهام والزيارات' : 'تقرير المهام والزيارات اليومي'} — ${d.company}*`);
  if (d.employee) L.push(`الموظف: ${d.employee}`);
  L.push(multi ? `الفترة: ${dmy(d.start)} إلى ${dmy(d.end)}` : `التاريخ: ${dmy(d.start)}`);
  const kp = Object.keys(KINDS).filter(k => d.byKind?.[k]).map(k => `${d.byKind[k]} ${KINDS[k]}`).join(' · ');
  L.push(`عدد المهام: ${d.count}${kp ? ` (${kp})` : ''} — جهات مختلفة: ${d.clients}`, '');
  const WHO = { visit: 'قابلت', call: 'كلمت', wa: 'راسلت', other: 'مع' };
  d.items.forEach((v, k) => {
    L.push(`${k + 1}) ${multi ? dm(v.date) + ' ' : ''}${v.time || ''} — ${kindOf(v) === 'visit' ? '' : `[${kindLabel(v)}] `}*${v.client}*${v.place ? ` (${v.place})` : ''}`);
    if (v.person) L.push(`   ${WHO[kindOf(v)]}: ${v.person}`);
    const tk = vTasks(v);
    if (tk.length > 1 || tk[0]?.note || tk[0]?.done) { L.push('   المهمات:'); tk.forEach(t => L.push(`    - ${taskText(t)}`)); }
    else if (v.purpose) L.push(`   الغرض: ${v.purpose}`);
    if (v.result) L.push(`   النتيجة: ${resLabel(v)}`);
    if (v.note) L.push(`   ملاحظات: ${v.note}`);
    if (v.geo) L.push(`   الموقع: ${mapUrl(v.geo)}`);
    L.push('');
  });
  if (d.follow.length) {
    L.push('*الخطوات الجاية*');
    d.follow.forEach(v => L.push(`- ${v.client}: ${v.next || 'متابعة'}${v.followUp ? ` (${dmy(v.followUp)})` : ''}`));
  }
  return L.join('\n').trim();
}

function visitsCsv(d) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['التاريخ', 'الوقت', 'النوع', 'الجهة / العميل', 'المكان', 'الشخص', 'المهمات', 'النتيجة', 'ملاحظات', 'الخطوة الجاية', 'موعد المتابعة', 'الموقع']];
  d.items.forEach(v => rows.push([dmy(v.date), v.time, kindLabel(v), v.client, v.place, v.person, vTasks(v).map(taskText).join('؛ '), resLabel(v), v.note, v.next, v.followUp ? dmy(v.followUp) : '', v.geo ? mapUrl(v.geo) : '']));
  return '﻿' + rows.map(r => r.map(q).join(',')).join('\r\n');
}

/* ============ لوحة الأدمن ============ */
async function loadAdmin() {
  if (S.admin.state === 'loading') return;
  if (!S.online) {
    toast('لوحة الإدارة محتاجة إنترنت', null, 3000);
    if (!S.admin.users.length) { S.admin.state = 'error'; S.admin.err = 'لوحة الإدارة محتاجة إنترنت — ارجع لها لما النت يرجع'; render(); }
    return;
  }
  S.admin.state = 'loading'; S.admin.err = ''; render();
  try {
    S.admin.users = await api.adminLoad();
    S.admin.state = 'ready'; S.admin.at = Date.now();
  } catch (e) {
    S.admin.state = 'error';
    S.admin.err = e && e.code === 'permission-denied'
      ? 'مفيش صلاحية — اتأكد إن حسابك مضاف في admins وإن القواعد الجديدة اتنشرت'
      : 'تعذر تحميل البيانات: ' + ((e && (e.code || e.message)) || '');
  }
  render();
}

function adminCalc() {
  const rows = S.admin.users.map(u => {
    const c = cfgOf(u.settings), entries = u.entries || [], sets = u.settlements || [];
    const st = summarize(entries, c.carry);
    const last = Math.max(0, u.lastSeen || 0, ...entries.map(e => e.ts || 0));
    return { u, c, st, last, vw: visitsIn(u.visits || [], addDays(today(), -6), today()).length,
      name: c.employee || u.employee || u.name || u.email || 'بدون اسم',
      pend: sets.filter(s => s.status !== 'approved').map(s => ({ s, u })) };
  }).sort((a, b) => b.last - a.last);
  const tot = { n: rows.length, closing: 0, spent: 0, trip: 0, meal: 0, other: 0, vweek: 0, pending: [] };
  for (const r of rows) {
    tot.closing += r.st.closing; tot.spent += r.st.spent; tot.vweek += r.vw;
    tot.trip += r.st.trip; tot.meal += r.st.meal; tot.other += r.st.other;
    tot.pending.push(...r.pend.map(p => ({ ...p, name: r.name })));
  }
  tot.pending.sort((a, b) => (b.s.createdAt || 0) - (a.s.createdAt || 0));
  return { rows, tot };
}

function adminView() {
  if (S.adminPage === 'reports') return reportsView();
  const A = S.admin;
  const head = `<div class="adm-h"><h2>لوحة الإدارة</h2>
    <button class="icon-btn" data-act="adminRefresh" aria-label="تحديث">${ic('refresh', 20)}</button></div>`;
  if (A.state === 'idle' || (A.state === 'loading' && !A.users.length)) {
    return head + '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  }
  if (A.state === 'error') {
    return head + `<div class="notice bad">${esc(A.err)}</div><button class="btn block" data-act="adminRefresh">إعادة المحاولة</button>`;
  }
  const { rows, tot } = adminCalc();
  if (S.adminSel) return adminDetail(rows.find(r => r.u.id === S.adminSel));
  const max = Math.max(1, tot.trip, tot.meal, tot.other);
  const bar = (k, v) => `<div class="bar"><span>${TYPES[k].label}</span><div class="trk"><i class="c-${k}" style="width:${(v / max * 100).toFixed(1)}%"></i></div><b>${N(v)}</b></div>`;
  return `${head}
  <p class="hint" style="margin:0 2px">آخر تحديث ${A.at ? hm(A.at) : ''} · الأرقام للحركات المفتوحة (قبل التصفية)</p>
  <div class="stats2">
    <div class="stat hl"><small>المتبقي مع الموظفين</small><b>${N(tot.closing)}</b></div>
    <div class="stat"><small>مصروفات مفتوحة</small><b>${N(tot.spent)}</b></div>
    <div class="stat"><small>زيارات آخر 7 أيام</small><b>${tot.vweek}</b></div>
    <div class="stat"><small>كشوف تنتظر الاعتماد</small><b>${tot.pending.length}</b></div>
  </div>
  <div class="btns" style="grid-template-columns:repeat(2,1fr)">
    <button class="btn" data-act="repOpen">${ic('receipt', 20)}<span>تقارير شهرية</span></button>
    <button class="btn" data-act="workOpen">${ic('refresh', 20)}<span>أيام العمل والإجازات</span></button>
  </div>
  <div class="card"><h3>توزيع المصروفات</h3><div class="bars">${bar('trip', tot.trip)}${bar('meal', tot.meal)}${bar('other', tot.other)}</div></div>
  <div class="sec"><span>كشوف تنتظر الاعتماد</span></div>
  ${tot.pending.length ? `<div class="list">${tot.pending.slice(0, 12).map(p => `
    <button class="row" data-act="admSt" data-u="${esc(p.u.id)}" data-id="${esc(p.s.id)}">
      <span class="ico t-other">${ic('receipt', 20)}</span>
      <span class="mid"><b>${esc(p.name)} · كشف ${sn(p.s.number)}</b><small>${dm(p.s.start)} – ${dm(p.s.end)} · ${dmyTs(p.s.createdAt)}</small></span>
      <span class="amt">${N(p.s.spent)}</span></button>`).join('')}</div>`
    : '<div class="empty">مفيش كشوف معلّقة ✓</div>'}
  <div class="sec"><span>الموظفين (${tot.n})</span></div>
  ${rows.length ? `<div class="list">${rows.map(r => `
    <button class="row" data-act="admUser" data-u="${esc(r.u.id)}">
      <span class="av">${esc(initials(r.name))}</span>
      <span class="mid"><b>${esc(r.name)}</b><small>${r.st.nt + r.st.nm + r.st.no} مصروف · ${r.vw} زيارة/أسبوع · ${r.last ? 'آخر نشاط ' + dmyTs(r.last) : 'لا يوجد نشاط'}</small></span>
      <span class="amt ${r.st.closing < 0 ? '' : 'in'}">${N(r.st.closing)}</span></button>`).join('')}</div>`
    : `<div class="empty">${ic('users', 40)}<div>لسه ما فيش موظفين سجّلوا دخول</div></div>`}`;
}

function adminDetail(r) {
  if (!r) { S.adminSel = null; return adminView(); }
  const { u, c, st, name } = r, neg = st.closing < 0;
  const sets = u.settlements || [];
  const entries = [...(u.entries || [])].sort(byDesc).slice(0, 15);
  return `
  <button class="back" data-act="adminBack">${ic('chev', 18)} رجوع</button>
  <div class="adm-h"><span class="av">${esc(initials(name))}</span>
    <div class="grow"><h2 style="font-size:19px">${esc(name)}</h2><small class="mut" dir="ltr">${esc(u.email || '')}</small></div></div>
  <div class="card">
    <h3>الفترة المفتوحة</h3>
    <div class="line"><span>رصيد سابق</span>${N(st.opening)}</div>
    <div class="line"><span>عهدة مستلمة</span>${N(st.received)}</div>
    <div class="line"><span>مواصلات <em>(${st.nt})</em></span>${N(st.trip)}</div>
    <div class="line"><span>إفطار <em>(${st.nm})</em></span>${N(st.meal)}</div>
    <div class="line"><span>مصروفات أخرى <em>(${st.no})</em></span>${N(st.other)}</div>
    <div class="line tot"><span>إجمالي المصروفات</span>${N(st.spent)}</div>
    <div class="line fin ${neg ? 'neg' : ''}"><span>${neg ? 'مستحق للموظف' : 'المتبقي مع الموظف'}</span><span>${N(Math.abs(st.closing))} ج</span></div>
  </div>
  <div class="btns" style="grid-template-columns:repeat(3,1fr)">
    <button class="btn" data-act="admDraft" ${u.entries?.length ? '' : 'disabled'}>${ic('receipt', 22)}<span>كشف مسودة</span></button>
    <button class="btn" data-act="admCsv" ${u.entries?.length ? '' : 'disabled'}>${ic('download', 22)}<span>Excel</span></button>
    <button class="btn" data-act="admVReport" ${u.visits?.length ? '' : 'disabled'}>${ic('pin', 22)}<span>تقرير الزيارات</span></button>
  </div>
  ${adminPlanProbHtml(u)}
  <div class="sec"><span>الأيام (مرضي / إجازات / مشاوير / سفر)</span><button class="link" data-act="admDayAdd">التقويم / تعليم يوم</button></div>
  ${(u.days || []).length ? `<div class="list">${u.days.slice(0, 10).map(m => `
    <div class="row"><span class="mid"><b>${dmy(m.date)} · ${DAY_AR[wdayOf(m.date)]}</b><small>${esc(DAYKIND[m.type] || m.type)}${m.note ? ' — ' + esc(m.note) : ''}</small></span>
      <button class="link" data-act="admDayDel" data-d="${esc(m.date)}">مسح</button></div>`).join('')}</div>` : '<div class="empty">مفيش أيام معلّمة</div>'}
  <div class="sec"><span>الكشوف</span></div>
  ${sets.length ? `<div class="list">${sets.map(s => `
    <button class="row" data-act="admSt" data-u="${esc(u.id)}" data-id="${esc(s.id)}">
      <span class="ico t-custody">${ic('receipt', 20)}</span>
      <span class="mid"><b>كشف ${sn(s.number)}${stPill(s)}</b><small>${dm(s.start)} – ${dm(s.end)}</small></span>
      <span class="amt">${N(s.spent)}</span></button>`).join('')}</div>` : '<div class="empty">لا توجد كشوف</div>'}
  <div class="sec"><span>آخر الزيارات</span></div>
  ${(u.visits || []).length ? `<div class="list">${u.visits.slice(0, 10).map(v => visitRow(v, { ro: true, date: true })).join('')}</div>` : '<div class="empty">لا توجد زيارات</div>'}
  <div class="sec"><span>آخر الحركات المفتوحة</span></div>
  ${entries.length ? `<div class="list">${entries.map(e => rowHtml(e, true, true)).join('')}</div>` : '<div class="empty">لا توجد حركات مفتوحة</div>'}`;
}

/* ============ تقارير شهرية (أدمن) ============ */
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const ymNow = () => today().slice(0, 7);
const ymAdd = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const ymLabel = ym => { const [y, m] = ym.split('-'); return `${MONTHS_AR[+m - 1]} ${y}`; };
const ymEnd = ym => { const [y, m] = ym.split('-').map(Number); return `${ym}-${pad(new Date(y, m, 0).getDate())}`; };
const kfmt = n => n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'k' : fmt(n);

async function loadReports(ym) {
  const R = S.rep;
  if (R.state === 'loading') return;
  if (!S.online) {
    toast('التقارير محتاجة إنترنت', null, 3000);
    if (!R.users.length) { R.state = 'error'; R.err = 'التقارير محتاجة إنترنت — ارجع لها لما النت يرجع'; render(); }
    return;
  }
  R.ym = ym || R.ym || ymNow(); R.state = 'loading'; R.err = ''; render();
  try {
    R.users = await api.adminMonths(ymAdd(R.ym, -5) + '-01', ymEnd(R.ym));
    R.state = 'ready'; R.at = Date.now();
  } catch (e) {
    R.state = 'error';
    R.err = e && e.code === 'permission-denied' ? 'مفيش صلاحية لقراءة بيانات الموظفين'
      : 'تعذر تحميل التقرير: ' + ((e && (e.code || e.message)) || '');
  }
  render();
}

function repCalc() {
  const R = S.rep, months = Array.from({ length: 6 }, (_, i) => ymAdd(R.ym, i - 5)), w = workCfg(), t0 = today();
  const rows = R.users.map(u => {
    const marks = marksOf(u.mDays);
    const per = months.map(m => {
      const es = (u.mEntries || []).filter(e => (e.date || '').startsWith(m));
      const vs = (u.mVisits || []).filter(v => (v.date || '').startsWith(m));
      // أيام العمل الفعلية (لحد النهاردة) والمرضي والإجازات والأيام اللي مفيهاش أي نشاط
      const active = new Set([...es.filter(e => e.type !== 'custody').map(e => e.date), ...vs.map(v => v.date)]);
      const cnt = { work: 0, off: 0, holiday: 0, sick: 0, leave: 0, errand: 0, travel: 0 }; let idle = 0;
      for (let d = `${m}-01`; d <= ymEnd(m) && d <= t0; d = addDays(d, 1)) {
        const k = dayKindOf(d, marks, w); cnt[k]++;
        if (k === 'work' && !active.has(d)) idle++;
      }
      return { m, es, vs, st: summarize(es, 0), nv: vs.length, won: vs.filter(v => v.result === 'won').length, ...cnt, idle };
    });
    return { u, name: adminName(u) || 'بدون اسم', per, cur: per[5] };
  }).filter(r => r.per.some(p => p.es.length || p.nv)).sort((a, b) => b.cur.st.spent - a.cur.st.spent);
  const tot = months.map((m, i) => ({
    m, spent: round2(rows.reduce((s, r) => s + r.per[i].st.spent, 0)), nv: rows.reduce((s, r) => s + r.per[i].nv, 0)
  }));
  const cur = rows.reduce((t, r) => {
    t.trip += r.cur.st.trip; t.meal += r.cur.st.meal; t.other += r.cur.st.other; t.won += r.cur.won; return t;
  }, { trip: 0, meal: 0, other: 0, won: 0 });
  return { months, rows, tot, cur };
}

function reportsView() {
  const R = S.rep;
  const head = `<button class="back" data-act="repBack">${ic('chev', 18)} رجوع</button>
    <div class="adm-h"><h2>التقارير الشهرية</h2>
    <button class="icon-btn" data-act="repReload" aria-label="تحديث">${ic('refresh', 20)}</button></div>`;
  if (!R.ym) R.ym = ymNow();
  if (R.state === 'idle' || (R.state === 'loading' && !R.users.length)) return head + '<div class="skel"></div><div class="skel"></div>';
  if (R.state === 'error') return head + `<div class="notice bad">${esc(R.err)}</div><button class="btn block" data-act="repReload">إعادة المحاولة</button>`;
  const { months, rows, tot, cur } = repCalc();
  const max = Math.max(1, ...tot.map(t => t.spent));
  const nav = `<div class="datebar"><button class="icon-btn" data-act="repMonth" data-d="-1" aria-label="الشهر اللي قبله">${ic('chev', 20)}</button>
    <b>${ymLabel(R.ym)}</b>
    <button class="icon-btn flip" data-act="repMonth" data-d="1" aria-label="الشهر اللي بعده" ${R.ym >= ymNow() ? 'disabled' : ''}>${ic('chev', 20)}</button></div>`;
  const spent = tot[5].spent;
  return `${head}${nav}
  <div class="stats2">
    <div class="stat hl"><small>إجمالي المصروفات</small><b>${N(spent)}</b></div>
    <div class="stat"><small>مواصلات</small><b>${N(round2(cur.trip))}</b></div>
    <div class="stat"><small>زيارات</small><b>${tot[5].nv}</b></div>
    <div class="stat"><small>صفقات تمت</small><b>${cur.won}</b></div>
  </div>
  <div class="card"><h3>آخر 6 شهور</h3>
    <div class="mchart">${tot.map((t, i) => `<div class="mc ${i === 5 ? 'on' : ''}"><em>${t.spent ? kfmt(t.spent) : ''}</em>
      <div class="mb"><i style="height:${(t.spent / max * 100).toFixed(1)}%"></i></div>
      <b>${MONTHS_AR[+t.m.slice(5) - 1]}</b><small>${t.nv} زيارة</small></div>`).join('')}</div></div>
  <button class="btn pri block" data-act="repExport">${ic('download', 20)} تصدير Excel لكل الموظفين</button>
  <div class="sec"><span>الموظفين — ${ymLabel(R.ym)}</span></div>
  ${rows.length ? `<div class="list">${rows.map(r => `
    <div class="row"><span class="av">${esc(initials(r.name))}</span>
      <span class="mid"><b>${esc(r.name)}</b><small>${r.cur.st.nt + r.cur.st.nm + r.cur.st.no} مصروف · ${r.cur.nv} زيارة${r.cur.won ? ' · ' + r.cur.won + ' صفقة' : ''}</small>
        <small>${r.cur.work} يوم عمل${r.cur.sick ? ' · ' + r.cur.sick + ' مرضي' : ''}${r.cur.leave ? ' · ' + r.cur.leave + ' إجازة' : ''}${r.cur.errand ? ' · ' + r.cur.errand + ' مشوار' : ''}${r.cur.travel ? ' · ' + r.cur.travel + ' سفر' : ''}${r.cur.idle ? ' · ' + r.cur.idle + ' بدون نشاط' : ''}</small></span>
      <span class="amt">${N(r.cur.st.spent)}</span></div>`).join('')}</div>`
    : '<div class="empty">مفيش نشاط في الفترة دي</div>'}`;
}

async function loadXLSX() {
  if (window.XLSX) return window.XLSX;
  await new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = '/vendor/xlsx.mini.min.js'; s.onload = res;
    s.onerror = () => rej(new Error('تعذر تحميل أداة Excel — اتأكد من الإنترنت'));
    document.head.appendChild(s);
  });
  return window.XLSX;
}
// sheets: [[اسم, [[صف]...], [عرض الأعمدة]]...]
async function xlsxDownload(name, sheets) {
  const X = await loadXLSX(), wb = X.utils.book_new();
  for (const [title, aoa, widths] of sheets) {
    const ws = X.utils.aoa_to_sheet(aoa);
    ws['!cols'] = (widths || aoa[0].map(() => 16)).map(w => ({ wch: w }));
    X.utils.book_append_sheet(wb, ws, title.slice(0, 31));
  }
  wb.Workbook = { Views: [{ RTL: true }] };
  const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
  download(name, buf, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

async function repExport() {
  const R = S.rep;
  if (R.state !== 'ready') return;
  toast('جارٍ تجهيز ملف Excel…');
  try {
    const { months, rows } = repCalc(), ym = R.ym;
    const sum = [['الموظف', 'مشاوير', 'مواصلات', 'إفطار', 'مصروفات أخرى', 'إجمالي المصروفات', 'زيارات', 'صفقات تمت', 'أيام العمل', 'إجازات رسمية', 'مرضي', 'إجازة اعتيادية', 'مشاوير/مأموريات', 'سفر', 'أيام بدون نشاط']];
    const six = [['الموظف', ...months.map(ymLabel)]];
    const mov = [['الموظف', 'التاريخ', 'النوع', 'من', 'إلى', 'البند', 'المبلغ', 'ملاحظات']];
    const vis = [['الموظف', 'التاريخ', 'الوقت', 'النوع', 'الجهة / العميل', 'المكان', 'الشخص', 'المهمات', 'النتيجة', 'ملاحظات', 'الخطوة الجاية', 'الموقع']];
    const T = Array(15).fill(0);
    for (const r of rows) {
      const c = r.cur.st;
      const line = [c.nt, c.trip, c.meal, c.other, c.spent, r.cur.nv, r.cur.won, r.cur.work, r.cur.holiday, r.cur.sick, r.cur.leave, r.cur.errand, r.cur.travel, r.cur.idle];
      line.forEach((v, i) => { T[i + 1] += v; });
      sum.push([r.name, ...line]);
      six.push([r.name, ...r.per.map(p => p.st.spent)]);
      [...r.cur.es].sort(byAsc).forEach(e => { if (e.type !== 'custody') mov.push([r.name, dmy(e.date), TYPES[e.type]?.label || e.type, e.from || '', e.to || '', e.title || '', Number(e.amount) || 0, e.note || '']); });
      [...r.cur.vs].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
        .forEach(v => vis.push([r.name, dmy(v.date), v.time || '', kindLabel(v), v.client || '', v.place || '', v.person || '', v.purpose || '', resLabel(v), v.note || '', v.next || '', v.geo ? mapUrl(v.geo) : '']));
    }
    sum.push(['الإجمالي', ...T.slice(1).map(round2)]);
    six.push(['الإجمالي', ...months.map((_, i) => round2(rows.reduce((s, r) => s + r.per[i].st.spent, 0)))]);
    await xlsxDownload(`taqrir-shahri-${ym}.xlsx`, [
      ['ملخص ' + ymLabel(ym), sum, [22, 10, 12, 12, 14, 16, 10, 10, 12, 12, 10, 14, 16, 10, 14]],
      ['آخر 6 شهور', six, [22, ...months.map(() => 14)]],
      ['حركات الشهر', mov, [20, 12, 12, 16, 16, 16, 10, 30]],
      ['المهام والزيارات', vis, [20, 12, 8, 12, 20, 20, 18, 16, 14, 30, 24, 40]]
    ]);
    toast('اتحفظ ملف Excel ✓');
  } catch (e) { toast('تعذر التصدير: ' + (e.message || e), null, 3500); }
}

/* ============ نسخة احتياطية ============ */
const bkName = ext => `ohda-backup-${today()}.${ext}`;
async function backupJson() {
  if (!S.online) toast('مفيش إنترنت — هتتاخد النسخة من اللي محفوظ على الجهاز', null, 3000);
  try {
    const b = await api.backupAll(S.user.uid);
    const data = { app: 'kt-custody', version: APP_V, exportedAt: Date.now(), email: S.user.email || '', ...b };
    download(bkName('json'), JSON.stringify(data), 'application/json');
    toast(`اتحفظت النسخة ✓ (${b.entries.length} حركة · ${b.visits.length} زيارة)`, null, 3200);
  } catch (e) { toast('تعذر عمل النسخة: ' + (e.code || e.message)); }
}
async function backupXlsx() {
  try {
    const b = await api.backupAll(S.user.uid);
    const sets = new Map(b.settlements.map(s => [s.id, s]));
    const ent = [['التاريخ', 'النوع', 'من', 'إلى', 'البند', 'المبلغ', 'ملاحظات', 'الحالة', 'رقم الكشف']];
    [...b.entries].sort(byAsc).forEach(e => ent.push([dmy(e.date), TYPES[e.type]?.label || e.type, e.from || '', e.to || '', e.title || '',
      Number(e.amount) || 0, e.note || '', e.settled ? 'مصفّاة' : 'مفتوحة', sets.get(e.settlementId)?.number || '']));
    const st = [['رقم الكشف', 'من', 'إلى', 'المصروفات', 'الرصيد النهائي', 'الحالة']];
    [...b.settlements].sort((a, c) => (a.number || 0) - (c.number || 0)).forEach(s =>
      st.push([s.number, dmy(s.start), dmy(s.end), s.spent, s.closing, s.status === 'approved' ? 'معتمد' : 'منتظر']));
    const vi = [['التاريخ', 'الوقت', 'النوع', 'الجهة / العميل', 'المكان', 'الشخص', 'المهمات', 'النتيجة', 'ملاحظات', 'الخطوة الجاية', 'موعد المتابعة', 'الموقع']];
    [...b.visits].sort((a, c) => (a.date || '').localeCompare(c.date || '')).forEach(v =>
      vi.push([dmy(v.date), v.time || '', kindLabel(v), v.client || '', v.place || '', v.person || '', v.purpose || '', resLabel(v),
        v.note || '', v.next || '', v.followUp ? dmy(v.followUp) : '', v.geo ? mapUrl(v.geo) : '']));
    await xlsxDownload(bkName('xlsx'), [['الحركات', ent, [12, 12, 16, 16, 16, 10, 30, 10, 10]], ['الكشوف', st, [10, 12, 12, 12, 14, 10]], ['المهام والزيارات', vi, [12, 8, 12, 20, 20, 18, 16, 14, 30, 24, 12, 40]]]);
    toast('اتحفظت نسخة Excel ✓');
  } catch (e) { toast('تعذر عمل النسخة: ' + (e.message || e.code || e)); }
}
async function restoreFile(file) {
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'kt-custody' || !Array.isArray(j.entries)) throw new Error('الملف ده مش نسخة احتياطية من التطبيق');
    const cur = await api.backupAll(S.user.uid);
    const haveE = new Set(cur.entries.map(x => x.id)), haveV = new Set(cur.visits.map(x => x.id));
    const bad = x => !x || !x.id || typeof x.id !== 'string';
    const entries = j.entries.filter(x => !bad(x) && !haveE.has(x.id));
    const visits = (j.visits || []).filter(x => !bad(x) && !haveV.has(x.id));
    const missing = (src, have) => Object.fromEntries(Object.entries(src && typeof src === 'object' ? src : {}).filter(([k]) => !(k in (have || {}))));
    const plans = missing(j.plans, cur.plans), problems = missing(j.problems, cur.problems), clients = missing(j.clients, cur.clients);
    // «اتعلمت» القديمة جوه الزيارات (نسخ قبل 2.16) بتتحوّل للدفتر الخاص وبتتشال من الزيارة
    const learned = missing(j.learned, cur.learned);
    visits.forEach(v => {
      const t = typeof v.pending === 'string' ? v.pending.trim() : '';
      if (t && !learned['l' + v.id] && !cur.learned?.['l' + v.id]) learned['l' + v.id] = { id: 'l' + v.id, text: t, date: v.date || today(), client: v.client || '', vid: v.id, ts: v.ts || Date.now() };
      delete v.pending;
    });
    S.restore = { entries, visits, plans, problems, clients, learned };
    showSheet(`
    <div class="sheet-h"><b>استرجاع نسخة احتياطية</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
    <div class="line"><span>تاريخ النسخة</span><span>${j.exportedAt ? dmyTs(j.exportedAt) : '—'}</span></div>
    <div class="line"><span>حركات ناقصة هتتضاف</span><b>${entries.length}</b></div>
    <div class="line"><span>زيارات ناقصة هتتضاف</span><b>${visits.length}</b></div>
    <div class="line"><span>أسابيع خطة ومشاكل وعملاء وحاجات اتعلمتها ناقصة</span><b>${Object.keys(plans).length + Object.keys(problems).length + Object.keys(clients).length + Object.keys(learned).length}</b></div>
    <p class="hint">بيتضاف بس اللي مش موجود عندك — مفيش حاجة موجودة بتتغيّر أو بتتمسح. الكشوف المعتمدة مش بترجع.</p>
    <div class="sheet-actions">
      <button class="btn pri block" data-act="restoreGo" ${entries.length + visits.length + Object.keys(plans).length + Object.keys(problems).length + Object.keys(clients).length + Object.keys(learned).length ? '' : 'disabled'}>${ic('check', 20)} استرجاع</button>
      <button class="btn block" data-act="closeSheet">إلغاء</button>
    </div>`);
  } catch (e) { toast(e instanceof SyntaxError ? 'الملف مش صالح' : (e.message || 'تعذر قراءة الملف'), null, 3500); }
}

const adminUser = id => S.admin.users.find(u => u.id === id);
const adminName = u => { const c = cfgOf(u.settings); return c.employee || u.employee || u.name || u.email || ''; };

/* ============ كشف التصفية (فاتورة) ============ */
function statementHtml(d) {
  const exp = d.items.filter(i => i.type !== 'custody'), cus = d.items.filter(i => i.type === 'custody');
  const item = i => i.type === 'trip'
    ? `مواصلات: <bdi>${esc(i.from)}</bdi> ← <bdi>${esc(i.to)}</bdi>` : esc(descText(i));
  const rows = exp.map((i, k) => `<tr><td>${k + 1}</td><td>${dmy(i.date)}</td><td>${item(i)}</td><td>${esc(i.note)}</td><td class="a">${fmt(i.amount)}</td></tr>`).join('');
  const neg = d.closing < 0;
  const badge = !d.number ? '<span class="p-draft">مسودة — لم يتم الإقفال</span>'
    : d.status === 'approved' ? `<span class="p-ok">✓ معتمد${d.approvedAt ? ' · ' + dmyTs(d.approvedAt) : ''}</span>` : '';
  return `<div class="paper">
    <div class="p-head">
      <div><h1>${esc(d.company)}</h1><h2>كشف تصفية العهدة</h2></div>
      <div class="p-meta">${d.number ? `رقم الكشف: <b>${sn(d.number)}</b>` : ''} ${badge}<br>تاريخ الإصدار: ${dmyTs(d.createdAt)}</div>
    </div>
    <div class="p-info"><span>الموظف: <b>${esc(d.employee || '—')}</b></span><span>الفترة: من <b>${dmy(d.start)}</b> إلى <b>${dmy(d.end)}</b></span></div>
    <div class="p-title">تفاصيل المصروفات</div>
    <table class="p-table"><thead><tr><th>م</th><th>التاريخ</th><th>البيان</th><th>ملاحظات</th><th class="a">المبلغ (ج.م)</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="5">لا توجد مصروفات</td></tr>'}</tbody>
      <tfoot><tr><td colspan="4">إجمالي المصروفات</td><td class="a">${fmt(d.spent)}</td></tr></tfoot></table>
    ${cus.length ? `<div class="p-title">العهدة المستلمة</div>
    <table class="p-table"><thead><tr><th>م</th><th>التاريخ</th><th>ملاحظات</th><th class="a">المبلغ (ج.م)</th></tr></thead>
      <tbody>${cus.map((i, k) => `<tr><td>${k + 1}</td><td>${dmy(i.date)}</td><td>${esc(i.note)}</td><td class="a">${fmt(i.amount)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td colspan="3">إجمالي العهدة المستلمة</td><td class="a">${fmt(d.received)}</td></tr></tfoot></table>` : ''}
    <table class="p-sum">
      <tr><td>رصيد سابق (مرحّل)</td><td>${fmt(d.opening)}</td></tr>
      <tr><td>+ عهدة مستلمة</td><td>${fmt(d.received)}</td></tr>
      <tr><td>− مواصلات (${d.nt})</td><td>${fmt(d.trip)}</td></tr>
      <tr><td>− إفطار (${d.nm})</td><td>${fmt(d.meal)}</td></tr>
      <tr><td>− مصروفات أخرى (${d.no})</td><td>${fmt(d.other)}</td></tr>
      <tr class="fin"><td>${neg ? 'مستحق للموظف على الشركة' : 'المتبقي مع الموظف'}</td><td>${fmt(Math.abs(d.closing))}</td></tr>
    </table>
    <div class="p-sign"><div>توقيع الموظف</div><div>توقيع المحاسب</div></div>
  </div>`;
}

function showStatement(d) {
  S.stmt = d;
  const el = $('#statement');
  const canApprove = S.isAdmin && d.id && d._uid;
  el.innerHTML = `<div class="st-bar">
    <button class="btn" data-act="closeSheet">${ic('x', 18)} إغلاق</button><div class="grow"></div>
    ${canApprove ? `<button class="btn ${d.status === 'approved' ? '' : 'pri'}" data-act="approve">${ic('check', 18)} ${d.status === 'approved' ? 'إلغاء الاعتماد' : 'اعتماد'}</button>` : ''}
    <button class="btn ${canApprove ? '' : 'pri'}" data-act="print">${ic('printer', 18)} طباعة / PDF</button>
    <button class="btn" data-act="img">${ic('image', 18)} صورة</button>
    <button class="btn" data-act="wa">${ic('send', 18)} واتساب</button>
    <button class="btn" data-act="csv">${ic('download', 18)} Excel</button></div>
    <div class="st-scroll">${d.kind === 'visits' ? visitsHtml(d) : statementHtml(d)}</div>`;
  el.hidden = false;
  openLayer();
  syncLock();
}

function waText(d) {
  const L = [];
  L.push(`*كشف تصفية العهدة — ${d.company}*`);
  if (d.employee) L.push(`الموظف: ${d.employee}`);
  L.push(`الفترة: ${dmy(d.start)} إلى ${dmy(d.end)}${d.number ? ` (كشف #${pad4(d.number)})` : ''}`, '');
  const add = (type, title) => {
    const xs = d.items.filter(i => i.type === type);
    if (!xs.length) return;
    L.push(`*${title}*`);
    xs.forEach((i, k) => L.push(`${k + 1}) ${dm(i.date)} — ${type === 'trip' ? `${i.from} ← ${i.to}` : descText(i)}${i.note ? ` (${i.note})` : ''} — ${fmt(i.amount)}`));
    L.push('');
  };
  add('trip', 'المواصلات'); add('meal', 'الإفطار'); add('other', 'مصروفات أخرى');
  L.push('────────');
  L.push(`مواصلات: ${fmt(d.trip)}`, `إفطار: ${fmt(d.meal)}`, `أخرى: ${fmt(d.other)}`, `*إجمالي المصروفات: ${fmt(d.spent)} ج*`);
  L.push(`رصيد سابق: ${fmt(d.opening)}`, `عهدة مستلمة: ${fmt(d.received)}`);
  L.push(`*${d.closing < 0 ? 'مستحق للموظف' : 'المتبقي مع الموظف'}: ${fmt(Math.abs(d.closing))} ج*`);
  return L.join('\n');
}
function waPhone(p) {
  let x = String(p || '').replace(/\D/g, '');
  if (!x) return '';
  if (x.startsWith('00')) x = x.slice(2);
  else if (x.startsWith('0')) x = '20' + x.slice(1);
  return x;
}
async function shareText(text) {
  const phone = waPhone(cfg().phone);
  if (phone) { window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank'); return; }
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
}

function csvFor(d) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['م', 'التاريخ', 'النوع', 'من / البند', 'إلى', 'ملاحظات', 'المبلغ']];
  d.items.forEach((i, k) => rows.push([k + 1, dmy(i.date), TYPES[i.type]?.label || '',
    i.type === 'trip' ? i.from : i.type === 'other' ? i.title : '', i.type === 'trip' ? i.to : '', i.note, i.amount]));
  rows.push([], ['', '', '', '', '', 'رصيد سابق', d.opening], ['', '', '', '', '', 'عهدة مستلمة', d.received],
    ['', '', '', '', '', 'مواصلات', d.trip], ['', '', '', '', '', 'إفطار', d.meal], ['', '', '', '', '', 'أخرى', d.other],
    ['', '', '', '', '', 'إجمالي المصروفات', d.spent], ['', '', '', '', '', 'الرصيد النهائي', d.closing]);
  return '﻿' + rows.map(r => r.map(q).join(',')).join('\r\n');
}
// تحويل الكشف لصورة PNG (المكتبة بتتحمّل أول مرة بس وبتتخزن للأوفلاين)
let h2cP;
const loadH2C = () => h2cP || (h2cP = new Promise((res, rej) => {
  if (window.html2canvas) return res(window.html2canvas);
  const s = document.createElement('script');
  s.src = '/vendor/html2canvas.min.js';
  s.onload = () => res(window.html2canvas);
  s.onerror = () => { h2cP = null; rej(new Error('تعذر تحميل أداة الصورة')); };
  document.head.appendChild(s);
}));
async function statementImage(d) {
  const h2c = await loadH2C();
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  // نصوّر نسخة بعرض ثابت (A4 تقريباً) علشان الصورة تطلع واضحة ومرتبة على أي موبايل
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;background:#fff;direction:rtl';
  host.innerHTML = d.kind === 'visits' ? visitsHtml(d) : statementHtml(d);
  const paper = host.firstElementChild;
  paper.style.cssText = 'box-shadow:none;border-radius:0;max-width:none;width:794px;padding:28px 30px';
  document.body.appendChild(host);
  try {
    const canvas = await h2c(paper, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
    return await new Promise((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error('تعذر إنشاء الصورة')), 'image/png'));
  } finally { host.remove(); }
}
async function saveStatementImage() {
  const d = stmtDraft();
  toast('جارٍ تجهيز الصورة…', null, 8000);
  try {
    const blob = await statementImage(d);
    const name = fileBase(d) + '.png';
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'كشف تصفية العهدة' }); $('#toast').classList.remove('show'); return; }
      catch (e) { if (e && e.name === 'AbortError') { $('#toast').classList.remove('show'); return; } }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('اتحفظت الصورة ✓');
  } catch (e) { toast('تعذر تحويل الكشف لصورة: ' + (e.message || e)); }
}
function download(name, text, mime) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
const fileBase = d => d.kind === 'visits' ? `taqrir-ziyarat-${d.start}${d.end !== d.start ? '_' + d.end : ''}`
  : `kashf-ohda-${d.number ? pad4(d.number) : 'draft'}-${d.end}`;
const csvName = d => fileBase(d) + '.csv';

/* ============ الطبقات (شيت / كشف) + زر الرجوع ============ */
let pushed = false;
function openLayer() { if (!pushed) { history.pushState({ kt: 1 }, ''); pushed = true; } }
function hideAll() {
  $('#sheetRoot').innerHTML = '';
  const s = $('#statement'); s.hidden = true; s.innerHTML = '';
  syncLock();
}
function requestClose() { if (pushed) history.back(); else hideAll(); }
window.addEventListener('popstate', () => { if (pushed) { pushed = false; hideAll(); } });
function syncLock() { document.body.classList.toggle('lock', !!$('#sheetRoot').innerHTML || !$('#statement').hidden); }
function showSheet(html) {
  $('#sheetRoot').innerHTML = `<div class="sheet-bg" data-act="bg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  openLayer(); syncLock();
}

let toastT;
function toast(msg, action, ms) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button data-act="toastAction">${esc(action.label)}</button>` : ''}`;
  t._a = action; t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), ms || (action ? 5000 : 2200));
}

/* ============ نموذج الحركة ============ */
function placeList() {
  const set = new Set();
  (cfg().routes || []).forEach(r => { set.add(r.from); set.add(r.to); });
  S.entries.forEach(e => { if (e.from) set.add(e.from); if (e.to) set.add(e.to); });
  return [...set].filter(Boolean).slice(0, 80);
}
function titleList() {
  const set = new Set(TITLE_PRESETS);
  S.entries.forEach(e => { if (e.type === 'other' && e.title) set.add(e.title); });
  return [...set];
}

function openEntrySheet(o = {}) {
  const e = o.id ? S.entries.find(x => x.id === o.id) : null;
  if (o.id && !e) return;
  S.editId = e ? e.id : null;
  const d = {
    type: e?.type || o.type || 'trip', from: e?.from ?? o.from ?? '', to: e?.to ?? o.to ?? '',
    title: e?.title ?? o.title ?? '', amount: e ? e.amount : (o.amount ?? ''), date: e?.date || o.date || today(), note: e?.note ?? ''
  };
  if (!e && d.type === 'meal' && d.amount === '') d.amount = cfg().mealPrice;
  S.eGeo = { from: e?.fromGeo || o.fromGeo || null, to: e?.toGeo || o.toGeo || null }; S.eBusy = '';
  showSheet(`
  <div class="sheet-h"><b>${e ? 'تعديل حركة' : 'حركة جديدة'}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="entryForm" data-type="${d.type}" autocomplete="off" novalidate>
    <div class="seg">${Object.entries(TYPES).map(([k, t]) => `<button type="button" data-act="seg" data-type="${k}" class="${k === d.type ? 'on' : ''}">${t.short}</button>`).join('')}</div>
    <div class="route" data-only="trip">
      <label class="fld"><span class="lbl">من<button type="button" class="gps-pill" data-act="ptGet" data-w="from" aria-label="تحديد البداية بالـ GPS">${ic('pin', 13)} GPS</button></span><input class="inp" name="from" list="dl-places" value="${esc(d.from)}" placeholder="نقطة البداية" enterkeyhint="next"></label>
      <button type="button" class="swap" data-act="swap" aria-label="عكس الاتجاه">${ic('swap', 20)}</button>
      <label class="fld"><span class="lbl">إلى<button type="button" class="gps-pill" data-act="ptGet" data-w="to" aria-label="تحديد النهاية بالـ GPS">${ic('pin', 13)} GPS</button></span><input class="inp" name="to" list="dl-places" value="${esc(d.to)}" placeholder="نقطة النهاية" enterkeyhint="next"></label>
    </div>
    <div class="gchips" id="geoPts" data-only="trip">${ptsHtml()}</div>
    <p class="hint" data-only="trip" style="margin:6px 2px 0">دوس <b>GPS</b> جنب أي نقطة يكتب اسم مكانك ويحفظ موقعه — والاسم يفتح الخريطة.</p>
    <label class="fld" data-only="other"><span>المصروف</span><input class="inp" name="title" list="dl-titles" value="${esc(d.title)}" placeholder="مثلاً: بنزين، شحن، ضيافة"></label>
    <label class="fld"><span>المبلغ</span><div class="amount-w"><input class="inp amount" name="amount" inputmode="decimal" value="${esc(d.amount)}" placeholder="0"><b>ج.م</b></div></label>
    ${e ? '' : '<label class="chk" data-only="trip"><input type="checkbox" name="round"><span>ذهاب وعودة — يتسجل مشوارين بنفس المبلغ</span></label>'}
    <label class="fld"><span>التاريخ</span><input class="inp" type="date" name="date" value="${esc(d.date)}"></label>
    <label class="fld"><span>ملاحظات (اختياري)</span><textarea class="inp" name="note" rows="2" placeholder="أي تفاصيل تفيد المحاسب">${esc(d.note)}</textarea></label>
    <datalist id="dl-places">${placeList().map(p => `<option value="${esc(p)}">`).join('')}</datalist>
    <datalist id="dl-titles">${titleList().map(p => `<option value="${esc(p)}">`).join('')}</datalist>
    <div class="sheet-actions">
      <button class="btn pri block" type="submit">حفظ</button>
      ${e && e.type === 'trip' ? `<button class="btn block" type="button" data-act="backTrip">${ic('swap', 18)} سجّل مشوار العودة</button>` : ''}
      ${e ? `<button class="btn danger block" type="button" data-act="del">${ic('trash', 18)} حذف</button>`
        : '<button class="btn block" type="button" data-act="saveMore">حفظ وإضافة آخر</button>'}
    </div>
  </form>`);
  const f = $('#entryForm');
  syncForm(f);
  if (!e) setTimeout(() => {
    const t = f.dataset.type, q = n => f.querySelector(`[name=${n}]`);
    const el = t === 'trip' ? (!d.from ? q('from') : q('amount'))
      : t === 'other' ? (!d.title ? q('title') : q('amount')) : q('amount');
    el?.focus();
  }, 80);
}
/* --- مواقع المشوار (بداية / نهاية) --- */
function ptsHtml() {
  const G = S.eGeo || {}, W = { from: 'البداية', to: 'النهاية' };
  return ['from', 'to'].map(w => {
    if (S.eBusy === w) return '<div class="geo">جارٍ التحديد…</div>';
    const g = G[w];
    return g ? `<span class="gchip"><a href="${mapUrl(g)}" target="_blank" rel="noopener">${ic('pin', 14)}<bdi>${esc(g.name || 'موقع ' + W[w])}</bdi></a><button type="button" data-act="ptClear" data-w="${w}" aria-label="مسح">✕</button></span>` : '';
  }).join('');
}
async function placeName(lat, lng) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=ar&zoom=18&lat=${lat}&lon=${lng}`, { signal: ctl.signal });
    const j = await r.json(), a = j.address || {};
    const road = a.road || a.pedestrian || '', area = a.suburb || a.neighbourhood || a.city_district || a.city || a.town || a.village || '';
    return (j.name || (road && area ? road + ' - ' + area : road || area) || '').trim();
  } catch (e) { return ''; } finally { clearTimeout(t); }
}
function getPt(w) {
  const box = () => { const b = $('#geoPts'); if (b) b.innerHTML = ptsHtml(); };
  if (!navigator.geolocation) return toast('الجهاز مش بيدعم تحديد الموقع');
  S.eBusy = w; box();
  navigator.geolocation.getCurrentPosition(async p => {
    const g = { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), acc: Math.round(p.coords.accuracy || 0) };
    const name = await placeName(g.lat, g.lng);
    if (name) g.name = name;
    S.eGeo[w] = g; S.eBusy = ''; box();
    const inp = $(`#entryForm [name=${w}]`);
    if (inp) {
      if (name) inp.value = name;
      else toast('اتسجل الموقع — اكتب الاسم بإيدك (مفيش نت للاسم)', null, 3500);
    }
  }, err => {
    S.eBusy = ''; box();
    toast(err && err.code === 1 ? 'اسمح للموقع من إعدادات المتصفح وجرّب تاني' : 'تعذر تحديد الموقع — جرّب في مكان مفتوح', null, 3500);
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 });
}
const tripOpen = e => e.type === 'trip' && !e.to && !e.toGeo;

function syncForm(f) { $$('[data-only]', f).forEach(x => { x.hidden = x.dataset.only !== f.dataset.type; }); }

function readForm() {
  const f = $('#entryForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const type = f.dataset.type;
  return {
    type, amount: round2(parseNum(g('amount'))), date: g('date') || today(), note: g('note'),
    from: type === 'trip' ? g('from') : '', to: type === 'trip' ? g('to') : '', title: type === 'other' ? g('title') : '',
    fromGeo: type === 'trip' ? S.eGeo?.from || null : null, toGeo: type === 'trip' ? S.eGeo?.to || null : null
  };
}
function validate(d) {
  if (!(d.amount > 0)) return 'اكتب المبلغ';
  if (d.type === 'trip' && !d.from && !d.fromGeo) return 'اكتب نقطة البداية أو سجّل موقعها';
  if (d.type === 'other' && !d.title) return 'اكتب اسم المصروف';
  return '';
}

function bumpRoute(from, to, amount, back) {
  const routes = (cfg().routes || []).map(r => ({ ...r }));
  for (const [f, t] of back ? [[from, to], [to, from]] : [[from, to]]) {
    const r = routes.find(x => x.from === f && x.to === t);
    if (r) { r.count = (r.count || 1) + 1; r.amount = amount; r.last = Date.now(); }
    else routes.push({ from: f, to: t, amount, count: 1, last: Date.now() });
  }
  routes.sort((a, b) => (b.count - a.count) || (b.last - a.last));
  api.saveSettings(S.user.uid, { routes: routes.slice(0, 40) }).catch(() => {});
}

function saveEntry(more) {
  const d = readForm(), err = validate(d);
  if (err) return toast(err);
  const uid = S.user.uid, editing = S.editId;
  const old = editing ? S.entries.find(e => e.id === editing) : null;
  const id = editing || api.newId(uid);
  const round = !editing && d.type === 'trip' && !!$('#entryForm [name=round]')?.checked;
  if (round && !d.to && !d.toGeo) return toast('الذهاب والعودة محتاج نقطة النهاية');
  const ts = old?.ts || Date.now();
  const fail = e => toast('تعذر الحفظ: ' + (e.code || e.message));
  api.saveEntry(uid, id, { ...d, settled: false, ts }).catch(fail);
  if (round) api.saveEntry(uid, api.newId(uid), { ...d, from: d.to, to: d.from, fromGeo: d.toGeo, toGeo: d.fromGeo, settled: false, ts: ts + 1 }).catch(fail);
  if (d.type === 'trip' && !editing && d.from && d.to) bumpRoute(d.from, d.to, d.amount, round);
  const open = d.type === 'trip' && !d.to && !d.toGeo;
  const msg = round ? 'اتسجل مشوارين (ذهاب وعودة) ✓' : open ? 'اتحفظ — كمّل النهاية بعد ما توصل' : 'اتحفظ ✓';
  if (more && !editing) { openEntrySheet({ type: d.type, from: round ? d.from : d.to, fromGeo: round ? d.fromGeo : d.toGeo, date: d.date }); toast(msg); }
  else { requestClose(); toast(msg); }
}

/* ============ الإعدادات ============ */
function openSettings() {
  const c = cfg(), neg = c.carry < 0, uid = S.user.uid;
  const k = syncState();
  const syncLine = k === 'off' ? 'مفيش إنترنت — البيانات محفوظة على جهازك وهتتزامن لما النت يرجع'
    : k === 'wait' ? 'فيه تعديلات بتترفع دلوقتي…'
    : S.lastSync ? `كل بياناتك متزامنة · آخر مزامنة ${hm(S.lastSync)}` : 'كل بياناتك متزامنة';
  showSheet(`
  <div class="sheet-h"><b>الإعدادات</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="settingsForm" autocomplete="off" novalidate>
    <label class="fld"><span>اسمك (يظهر في الكشف)</span><input class="inp" name="employee" value="${esc(c.employee)}" placeholder="الاسم بالكامل"></label>
    <label class="fld"><span>اسم الشركة</span><input class="inp" name="company" value="${esc(c.company)}"></label>
    <div class="pair">
      <label class="fld"><span>سعر الإفطار</span><input class="inp" name="mealPrice" inputmode="decimal" value="${esc(c.mealPrice)}"></label>
      <label class="fld"><span>واتساب المحاسب</span><input class="inp" name="phone" inputmode="tel" dir="ltr" value="${esc(c.phone)}" placeholder="01xxxxxxxxx"></label>
    </div>
    <div class="pair">
      <label class="fld"><span>رصيد سابق (مرحّل)</span><input class="inp" name="carry" inputmode="decimal" value="${esc(Math.abs(c.carry) || '')}" placeholder="0"></label>
      <label class="fld"><span>الرصيد ده</span><select class="inp" name="sign">
        <option value="plus" ${neg ? '' : 'selected'}>معايا</option><option value="minus" ${neg ? 'selected' : ''}>ليا عند الشركة</option></select></label>
    </div>
    <p class="hint">الرصيد السابق بيتحدّث تلقائي مع كل تصفية. عدّله بس لو بتبدأ لأول مرة.</p>
    <div class="card" style="margin-top:14px;padding:12px 14px">
      <div class="line" style="padding:0"><span class="sync ${k}" style="border:0;padding:0;background:none"><i></i>المزامنة</span>
        <button type="button" class="link" data-act="syncnow">مزامنة الآن</button></div>
      <p class="hint" style="margin-top:4px">${esc(syncLine)}</p>
    </div>
    <button type="button" class="tile" style="margin-top:14px;width:100%" data-act="lrnOpen"><span class="ib">${ic('list', 24)}</span><span><b>🔒 حاجات اتعلمتها</b><small>${lrnList().length ? lrnList().length + ' بند · ' : ''}دفتر خاص بيك — مش بيظهر في أي تقرير ولا للإدارة</small></span></button>
    <label class="chk"><input type="checkbox" name="autoGeo" ${c.autoGeo ? 'checked' : ''}><span>تسجيل موقع الزيارة تلقائي عند فتح زيارة جديدة</span></label>
    <div class="card" style="margin-top:10px;padding:12px 14px">
      <div class="line" style="padding:0"><b>نسخة احتياطية</b></div>
      <div class="btns" style="grid-template-columns:repeat(3,1fr);margin-top:8px">
        <button type="button" class="btn" data-act="backupXlsx">${ic('download', 20)}<span>Excel</span></button>
        <button type="button" class="btn" data-act="backupJson">${ic('download', 20)}<span>JSON</span></button>
        <button type="button" class="btn" data-act="restorePick">${ic('refresh', 20)}<span>استرجاع</span></button>
      </div>
      <input type="file" id="restoreFile" accept=".json,application/json" hidden>
      <p class="hint" style="margin-top:6px">JSON هو الوحيد اللي ينفع للاسترجاع. Excel للقراءة والأرشيف.</p>
    </div>
    ${!isStandalone() ? `<button type="button" class="btn block" style="margin-top:10px" data-act="install">${ic('phone', 20)} تثبيت التطبيق</button>` : ''}
    <div class="sheet-actions">
      <button class="btn pri block" type="submit">حفظ</button>
      <button class="btn block" type="button" data-act="clearRoutes">مسح المشاوير المتكررة</button>
      <button class="btn danger block" type="button" data-act="logout">تسجيل الخروج</button>
    </div>
    <button type="button" class="uid" data-act="copyUid">${ic('copy', 16)}<span class="mut">معرّف الحساب</span><code dir="ltr">${esc(uid)}</code></button>
    <p class="hint" style="text-align:center">${esc(S.user.email || '')} · إصدار ${APP_V}${S.isAdmin ? ' · أدمن' : ''}</p>
  </form>`);
}
function saveSettings() {
  const f = $('#settingsForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const meal = parseNum(g('mealPrice')), carry = parseNum(g('carry'));
  const patch = {
    employee: g('employee'), company: g('company') || DEF.company,
    mealPrice: meal > 0 ? round2(meal) : DEF.mealPrice, phone: g('phone'),
    autoGeo: !!f.querySelector('[name=autoGeo]')?.checked,
    carry: (Number.isNaN(carry) ? 0 : round2(Math.abs(carry))) * (g('sign') === 'minus' ? -1 : 1) || 0
  };
  api.saveSettings(S.user.uid, patch).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  api.touchProfile(S.user.uid, { employee: patch.employee }).catch(() => {});
  requestClose(); toast('اتحفظت الإعدادات');
}

/* ============ التصفية ============ */
// اختيار آخر حركة تدخل في التصفية (كل اللي قبلها وهي نفسها بتتصفى)، ومعاها المتبقي بعد كل حركة
function openCutSheet() {
  const c = cfg();
  let bal = Number(c.carry) || 0;
  const rows = [...S.entries].sort(byAsc).map(e => {
    const a = Number(e.amount) || 0; bal = round2(bal + (e.type === 'custody' ? a : -a)); return { e, bal };
  }).reverse();
  showSheet(`
  <div class="sheet-h"><b>صفّي لحد مصروف معين</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <p class="hint">اختار آخر حركة تدخل في التصفية: هي وكل اللي قبلها بيتصفوا، واللي بعدها يفضل مفتوح للفترة الجاية.</p>
  ${rows.length ? `<div class="list">${rows.map(({ e, bal }) => {
    const t = TYPES[e.type] || TYPES.other, inc = e.type === 'custody';
    return `<button class="row ${S.upTo === e.id ? 'sel' : ''}" data-act="pickCut" data-id="${esc(e.id)}">
      <span class="ico t-${e.type}">${ic(t.icon, 20)}</span>
      <span class="mid"><b>${descHtml(e)}</b><small>${dm(e.date)} · المتبقي بعدها ${N(bal)}</small></span>
      <span class="amt ${inc ? 'in' : ''}">${N(e.amount, inc ? '+' : '')}</span></button>`;
  }).join('')}</div>` : `<div class="empty"><div>مفيش حركات مفتوحة</div></div>`}
  ${S.upTo ? `<div class="sheet-actions"><button class="btn block" data-act="clearCut">تصفية كل الحركات</button></div>` : ''}`);
}

function openSettleConfirm() {
  const c = cfg(), end = S.endDate || today(), items = periodItems(end);
  if (!items.length) return toast('مفيش حركات للتصفية');
  const st = summarize(items, c.carry);
  showSheet(`
  <div class="sheet-h"><b>تأكيد التصفية</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <div class="line"><span>عدد الحركات</span><b>${items.length}</b></div>
  <div class="line"><span>الفترة</span><span>${dmy(items[0].date)} – ${dmy(end)}</span></div>
  ${S.upTo && items.length ? `<div class="line"><span>لحد</span><span>${descHtml(items[items.length - 1])}</span></div>` : ''}
  <div class="line"><span>إجمالي المصروفات</span><b>${N(st.spent)} ج</b></div>
  <div class="line fin ${st.closing < 0 ? 'neg' : ''}"><span>${st.closing < 0 ? 'مستحق لك' : 'المتبقي معاك'}</span><span>${N(Math.abs(st.closing))} ج</span></div>
  ${items.some(tripOpen) ? `<div class="notice">${ic('route', 18)}<span>${items.filter(tripOpen).length} مشوار نهايته ناقصة — هتظهر «؟» في الكشف. كمّلهم الأول لو تحب.</span></div>` : ''}
  <p class="hint">بعد التأكيد هتتقفل الحركات دي وتتنقل لكشف رقم ${pad4((c.counter || 0) + 1)}، والرصيد هيترحّل للفترة الجاية.</p>
  <div class="sheet-actions">
    <button class="btn pri block" data-act="confirmSettle">${ic('check', 20)} تأكيد وإنشاء الكشف</button>
    <button class="btn block" data-act="closeSheet">إلغاء</button>
  </div>`);
}

/* ============ الأحداث ============ */
const stmtDraft = () => $('#statement').hidden ? draftData() : S.stmt;

const ACTIONS = {
  bg: (el, ev) => { if (ev.target === el) requestClose(); },
  closeSheet: () => requestClose(),
  tab: el => {
    S.tab = el.dataset.tab; S.adminSel = null; S.adminPage = 'home'; render(); window.scrollTo(0, 0);
    if (S.tab === 'admin' && S.admin.state === 'idle') loadAdmin();
  },
  filter: el => { S.filter = el.dataset.f; render(); },
  add: el => openEntrySheet({ type: el.dataset.type }),
  edit: el => openEntrySheet({ id: el.dataset.id }),
  route: el => { const r = (cfg().routes || [])[+el.dataset.i]; if (r) openEntrySheet({ type: 'trip', from: r.from, to: r.to, amount: r.amount }); },
  quickMeal: () => {
    const uid = S.user.uid, id = api.newId(uid), price = cfg().mealPrice;
    api.saveEntry(uid, id, { type: 'meal', amount: price, date: today(), note: '', from: '', to: '', title: '', settled: false, ts: Date.now() })
      .catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
    toast(`اتسجل إفطار ${fmt(price)} ج`, { label: 'تراجع', fn: () => api.removeEntry(uid, id).catch(() => {}) });
  },
  seg: el => {
    const f = $('#entryForm'); f.dataset.type = el.dataset.type;
    $$('.seg button', f).forEach(b => b.classList.toggle('on', b === el));
    syncForm(f);
    const a = f.querySelector('[name=amount]');
    if (el.dataset.type === 'meal' && !a.value) a.value = cfg().mealPrice;
  },
  swap: () => {
    const f = $('#entryForm'), a = f.querySelector('[name=from]'), b = f.querySelector('[name=to]');
    [a.value, b.value] = [b.value, a.value];
  },
  saveMore: () => saveEntry(true),
  backTrip: () => {
    const e = S.entries.find(x => x.id === S.editId); if (!e) return;
    openEntrySheet({ type: 'trip', from: e.to, to: e.from, fromGeo: e.toGeo, toGeo: e.fromGeo, amount: e.amount, date: e.date });
  },
  ptGet: el => getPt(el.dataset.w),
  ptClear: el => { S.eGeo[el.dataset.w] = null; const b = $('#geoPts'); if (b) b.innerHTML = ptsHtml(); },
  geoGet: () => getGeo(false),
  geoClear: () => { S.vGeo = null; const b = $('#geoBox'); if (b) b.innerHTML = geoBoxHtml(); },
  repOpen: () => { S.adminPage = 'reports'; render(); window.scrollTo(0, 0); if (S.rep.state === 'idle') loadReports(ymNow()); },
  repBack: () => { S.adminPage = 'home'; render(); window.scrollTo(0, 0); },
  repReload: () => { S.rep.state = 'idle'; loadReports(S.rep.ym); },
  repMonth: el => { const n = ymAdd(S.rep.ym || ymNow(), +el.dataset.d); if (n <= ymNow()) { S.rep.state = 'idle'; loadReports(n); } },
  repExport: () => repExport(),
  backupJson: () => backupJson(),
  backupXlsx: () => backupXlsx(),
  restorePick: () => $('#restoreFile')?.click(),
  restoreGo: async () => {
    const r = S.restore; if (!r) return;
    if (!S.online) return toast('الاسترجاع محتاج إنترنت');
    S.restore = null; requestClose(); toast('جارٍ الاسترجاع…');
    try {
      await api.restoreDocs(S.user.uid, r.entries, r.visits, r.plans, r.problems, r.clients, r.learned);
      toast(`اتسترجع ${r.entries.length + r.visits.length + Object.keys(r.plans || {}).length + Object.keys(r.problems || {}).length + Object.keys(r.clients || {}).length + Object.keys(r.learned || {}).length} عنصر ✓`, null, 3200);
    }
    catch (e) { toast('تعذر الاسترجاع: ' + (e.code || e.message), null, 3500); }
  },
  del: el => {
    if (!el.dataset.arm) {
      el.dataset.arm = '1'; el.lastChild.textContent = ' اضغط تاني للتأكيد';
      setTimeout(() => { if (el.isConnected) { delete el.dataset.arm; el.lastChild.textContent = ' حذف'; } }, 3000);
      return;
    }
    const old = S.entries.find(e => e.id === S.editId); if (!old) return;
    const { id, ...rest } = old, uid = S.user.uid;
    api.removeEntry(uid, id).catch(e => toast('تعذر الحذف: ' + (e.code || e.message)));
    requestClose();
    toast('اتحذفت الحركة', { label: 'تراجع', fn: () => api.saveEntry(uid, id, rest).catch(() => {}) });
  },
  toastAction: () => { const t = $('#toast'); t._a?.fn(); t.classList.remove('show'); },
  settings: () => openSettings(),
  clearRoutes: () => { api.saveSettings(S.user.uid, { routes: [] }).catch(() => {}); toast('اتمسحت المشاوير المتكررة'); },
  logout: () => { requestClose(); api.logout(); },
  copyUid: async () => {
    try { await navigator.clipboard.writeText(S.user.uid); toast('اتنسخ المعرّف'); }
    catch (e) { toast('انسخه يدوي من الشاشة'); }
  },
  syncnow: async () => {
    if (!S.online) return toast('مفيش إنترنت — بياناتك محفوظة وهتتزامن لما يرجع', null, 3200);
    if (syncState() === 'ok') return toast(S.lastSync ? `كل بياناتك متزامنة ✓ (${hm(S.lastSync)})` : 'كل بياناتك متزامنة ✓');
    toast('جارٍ المزامنة…');
    try {
      api.kick?.().catch(() => {});
      await Promise.race([api.sync(), new Promise((_, rej) => setTimeout(() => rej(new Error('النت ضعيف — هتكمل لوحدها في الخلفية')), 20000))]);
      toast('تمت المزامنة ✓');
    } catch (e) { toast('تعذرت المزامنة: ' + (e.code || e.message), null, 3500); }
  },
  install: async () => {
    const ev = S.installEvt;
    if (ev) {
      ev.prompt();
      try { await ev.userChoice; } catch (e) { /* ignore */ }
      S.installEvt = null; render();
    } else if (isIOS) toast('من سفاري: زر المشاركة ← إضافة إلى الشاشة الرئيسية', null, 4500);
    else toast('من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «Add to Home screen»', null, 4500);
  },
  dismissInstall: () => { lsSet('ktInstallDismiss', '1'); render(); },
  preview: () => showStatement(draftData()),
  viewSt: el => { const s = S.settlements.find(x => x.id === el.dataset.id); if (s) showStatement({ ...s, _uid: S.user.uid }); },
  print: () => window.print(),
  img: () => saveStatementImage(),
  wa: () => { const d = stmtDraft(); shareText(d.kind === 'visits' ? visitsWa(d) : waText(d)); },
  csv: () => { const d = stmtDraft(); download(csvName(d), d.kind === 'visits' ? visitsCsv(d) : csvFor(d), 'text/csv;charset=utf-8'); },

  /* --- الزيارات --- */
  vAdd: () => openVisitSheet(),
  vEdit: el => openVisitSheet({ id: el.dataset.id }),
  dayOpen: () => openDaySheet(S.user.uid),
  dayType: el => {
    const f = $('#dayForm'); f.querySelector('[name=dtype]').value = el.dataset.k;
    $$('.reschips .chip', f).forEach(b => b.classList.toggle('on', b === el));
  },
  dayDel: el => {
    const { uid, fromCal } = S.dayT, d = el.dataset.d;
    api.removeDay(uid, d).then(() => afterDayChange(uid)).catch(e => toast('تعذر المسح: ' + (e.code || e.message)));
    applyDayLocal(uid, [d], null);
    openDaySheet(uid, null, fromCal); toast('اتمسح ✓'); render();
  },
  dayEdit: el => openDaySheet(S.dayT.uid, el.dataset.d, S.dayT.fromCal),
  dayCal: () => openDayCal(S.user.uid),
  dayPick: el => openDaySheet(S.dayT.uid, el.dataset.d, true),
  dayRange: () => openDaySheet(S.dayT.uid, null, true),
  calMonth: el => openDayCal(S.dayT.uid, ymAdd(S.dayT.ym, +el.dataset.d)),
  admDayAdd: () => { const u = adminUser(S.adminSel); if (u) openDayCal(u.id); },
  admDayDel: el => {
    const u = adminUser(S.adminSel); if (!u) return;
    api.removeDay(u.id, el.dataset.d).catch(e => toast('تعذر المسح: ' + (e.code || e.message)));
    u.days = (u.days || []).filter(x => x.date !== el.dataset.d); render(); toast('اتمسح ✓');
  },
  workOpen: () => openWorkSheet(),
  holAdd: () => {
    vfHolFlush(); const f = $('#workForm');
    f.querySelector('[name=hdate]').value = ''; f.querySelector('[name=hname]').value = ''; holRefresh();
  },
  holDel: el => { S.wk.holidays = S.wk.holidays.filter(h => h.date !== el.dataset.d); holRefresh(); },
  vfAddDept: () => {
    const i = $('#visitForm [name=deptIn]'), v = i.value.trim();
    if (v && !S.vf.depts.some(d => d.name === v)) S.vf.depts.push({ name: v, people: [] });
    i.value = ''; vfRefresh();
    // ركّز على خانة اسم الشخص في القسم الجديد علشان تكمل على طول
    if (v) $(`.vdept[data-di="${S.vf.depts.findIndex(d => d.name === v)}"] [data-f=n]`)?.focus(); else i.focus();
  },
  vfAddTask: () => {
    const i = $('#visitForm [name=taskIn]'), v = i.value.trim();
    if (v && !S.vf.tasks.some(t => t.k === v)) S.vf.tasks.push({ k: v, note: '', done: false });
    i.value = ''; vfRefresh(); i.focus();
  },
  vfAddPerson: el => {
    const c = el.closest('.vdept'), n = c.querySelector('[data-f=n]'), r = c.querySelector('[data-f=r]'), t = c.querySelector('[data-f=t]'), di = +c.dataset.di;
    if (n.value.trim()) (di < 0 ? S.vf.people : S.vf.depts[di].people).push(t.value.trim() ? { n: n.value.trim(), r: r.value.trim(), t: t.value.trim() } : { n: n.value.trim(), r: r.value.trim() });
    n.value = ''; r.value = ''; t.value = ''; vfRefresh(); $(`.vdept[data-di="${di}"] [data-f=n]`)?.focus();
  },
  vfDelP: el => { const di = +el.dataset.di; (di < 0 ? S.vf.people : S.vf.depts[di].people).splice(+el.dataset.i, 1); S.vfEdit = null; vfRefresh(); },
  vfDelDept: el => { S.vf.depts.splice(+el.dataset.i, 1); S.vfEdit = null; vfRefresh(); },
  vfEditP: el => {
    const di = +el.dataset.di, pi = +el.dataset.i, E = S.vfEdit;
    S.vfEdit = E && E.di === di && E.pi === pi ? null : { di, pi };
    vfRefresh();
    $('.vpedit [data-pe=n]')?.focus();
  },
  vfPeCancel: () => { S.vfEdit = null; vfRefresh(); },
  vfPeSave: () => {
    const F = S.vf, E = S.vfEdit, box = $('.vpedit'); if (!F || !E || !box) return;
    const val = k => box.querySelector(`[data-pe=${k}]`);
    const n = val('n').value.trim(); if (!n) return toast('اكتب اسم الشخص');
    const r = val('r').value.trim(), t = val('t').value.trim(), nd = +val('d').value, all = val('all').checked;
    const list = E.di < 0 ? F.people : F.depts[E.di]?.people, old = list?.[E.pi]; if (!old) return;
    const np = t ? { n, r, t } : { n, r }, moved = nd !== E.di;
    if (!moved) list[E.pi] = np;
    else {
      list.splice(E.pi, 1);
      const to = nd < 0 ? F.people : F.depts[nd].people;
      if (!to.some(x => x.n.trim().toLowerCase() === n.toLowerCase())) to.push(np);
    }
    if (all) F.ops.push({ from: old.n, to: { ...np, dept: moved ? (nd < 0 ? '' : F.depts[nd].name) : undefined } });
    S.vfEdit = null; vfRefresh(); toast(all ? 'اتعدّل — وهيتطبّق على باقي زيارات الجهة بعد الحفظ' : 'اتعدّل ✓');
  },
  // كل ضغطة بتضيف مهمة جديدة من النوع ده (ممكن تسليمين أو استلامين في نفس الزيارة) — والحذف من ✕ جنب المهمة
  vfKind: el => {
    S.vf.tasks.push({ k: el.dataset.k, note: '', done: false });
    vfRefresh();
    $(`#visitForm [data-ti="${S.vf.tasks.length - 1}"]`)?.focus();
  },
  vfDone: el => { const t = S.vf.tasks[+el.dataset.i]; if (t) t.done = !t.done; vfRefresh(); },
  vfDel: el => { S.vf[el.dataset.w]?.splice(+el.dataset.i, 1); vfRefresh(); },
  vKind: el => {
    const f = $('#visitForm'), k = el.dataset.k;
    f.querySelector('[name=kind]').value = k;
    $$('.kindchips .chip', f).forEach(b => b.classList.toggle('on', b.dataset.k === k));
    const gr = $('#geoRow'); if (gr) gr.style.display = k === 'visit' ? '' : 'none';
    if (k === 'visit' && !S.editVisit && !S.vGeo && cfg().autoGeo) getGeo(true);
  },
  vRes: el => {
    const f = $('#visitForm'), inp = f.querySelector('[name=result]'), k = el.dataset.r;
    inp.value = inp.value === k ? '' : k;
    $$('.reschips-sm .chip', f).forEach(b => b.classList.toggle('on', b.dataset.r === inp.value));
  },
  vDay: el => { S.vDate = addDays(vSel(), +el.dataset.d); render(); },
  vToday: () => { S.vDate = ''; render(); },
  vRange: el => { S.vRange = el.dataset.r; render(); },
  vReport: () => {
    const [a, b] = vRangeOf(vSel(), S.vRange), c = cfg();
    showStatement(visitsReport(S.visits, { company: c.company, employee: c.employee || S.user.email || '', a, b }));
  },
  vDone: () => {
    const v = S.visits.find(x => x.id === S.editVisit); if (!v) return;
    const { id, ...rest } = v;
    api.saveVisit(S.user.uid, id, { ...rest, done: true }).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
    requestClose(); toast('تمت المتابعة ✓');
  },
  vSame: () => {
    const v = S.visits.find(x => x.id === S.editVisit); if (!v) return;
    openVisitSheet({ client: v.client, depts: vDepts(v), people: vPeople(v), geo: v.geo, kind: kindOf(v) });
  },
  vDel: el => {
    if (!el.dataset.arm) {
      el.dataset.arm = '1'; el.lastChild.textContent = ' اضغط تاني للتأكيد';
      setTimeout(() => { if (el.isConnected) { delete el.dataset.arm; el.lastChild.textContent = ' حذف'; } }, 3000);
      return;
    }
    const v = S.visits.find(x => x.id === S.editVisit); if (!v) return;
    const { id, ...rest } = v, uid = S.user.uid;
    api.removeVisit(uid, id).catch(e => toast('تعذر الحذف: ' + (e.code || e.message)));
    requestClose();
    toast('اتحذفت الزيارة', { label: 'تراجع', fn: () => api.saveVisit(uid, id, rest).catch(() => {}) });
  },
  admVReport: () => {
    const u = adminUser(S.adminSel); if (!u) return;
    const t = today();
    showSheet(`
    <div class="sheet-h"><b>تقرير مهام وزيارات ${esc(adminName(u))}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
    <form id="admRangeForm" autocomplete="off">
      <div class="grid2">
        <label class="fld"><span>من يوم</span><input class="inp" type="date" name="a" value="${addDays(t, -6)}"></label>
        <label class="fld"><span>لحد يوم</span><input class="inp" type="date" name="b" value="${t}"></label>
      </div>
      <div class="chips" style="margin:10px 0">
        <button type="button" class="chip" data-act="admVQuick" data-r="day">اليوم</button>
        <button type="button" class="chip" data-act="admVQuick" data-r="week">آخر 7 أيام</button>
        <button type="button" class="chip" data-act="admVQuick" data-r="month">من أول الشهر</button></div>
      <div class="sheet-actions"><button class="btn pri block" type="submit">${ic('receipt', 20)} عرض التقرير</button></div>
    </form>`);
  },
  admVQuick: el => {
    const f = $('#admRangeForm'), t = today(), r = el.dataset.r;
    f.querySelector('[name=a]').value = r === 'day' ? t : r === 'week' ? addDays(t, -6) : t.slice(0, 8) + '01';
    f.querySelector('[name=b]').value = t;
  },
  /* --- العملاء والموردين --- */
  cType: el => setCType(el.dataset.k),
  cF: el => { S.cF = el.dataset.f; render(); },
  cOpen: el => openClientSheet(el.dataset.k),
  cAdd: () => openClientForm(''),
  cEdit: () => openClientForm(S.cKey),
  cNew: () => { const c = clientList().find(x => x.key === S.cKey); if (c) openVisitSheet({ client: c.name, depts: c.last ? vDepts(c.last) : [], people: c.last ? vPeople(c.last) : [], geo: c.last?.geo || null }); },
  cSetType: el => { const c = clientList().find(x => x.key === S.cKey); if (!c || c.type === el.dataset.t) return; saveClientRec(c.name, { type: el.dataset.t }); openClientSheet(S.cKey); },
  cFormType: el => {
    const f = $('#clientForm'); f.querySelector('[name=type]').value = el.dataset.k;
    $$('.ctform .chip', f).forEach(b => b.classList.toggle('on', b === el));
  },
  cDel: () => {
    const c = clientList().find(x => x.key === S.cKey); if (!c || !c.rec) return;
    if (!confirm('تمسح بيانات العميل (التصنيف والهاتف والملاحظات)؟ مهامه وزياراته هتفضل زي ما هي.')) return;
    const rest = { ...S.clients }; delete rest[c.key]; S.clients = rest;
    api.mergeMeta(S.user.uid, 'clients', { [c.key]: api.delKey() }).catch(e => toast('تعذر المسح: ' + (e.code || e.message)));
    requestClose(); renderSoon(); toast('اتمسحت ✓');
  },
  cXlsx: () => clientsXlsx(),
  cpEdit: el => openPersonSheet(+el.dataset.i),
  cpDel: () => deletePerson(),
  /* --- حاجات اتعلمتها (خاص) --- */
  lrnOpen: () => openLearnSheet(),
  lrnAdd: () => openLearnForm(''),
  lrnEdit: el => openLearnForm(el.dataset.id),
  lrnDel: () => {
    const x = S.learned[S.lrnId]; if (!x || !confirm('تمسح البند ده؟')) return;
    dropLearn(x.id); openLearnSheet(); toast('اتمسح ✓');
  },
  /* --- الخطة الأسبوعية --- */
  vPage: el =>{ S.vPage = el.dataset.p; render(); },
  goPage: el => { S.tab = 'visits'; S.vPage = el.dataset.p; render(); window.scrollTo(0, 0); },
  pWeek: el => { const n = weekStart(addDays(planKey(), 7 * +el.dataset.d)); S.planWeek = n === weekStart(today()) ? '' : n; render(); },
  pThis: () => { S.planWeek = ''; render(); },
  pAddFab: () => openPlanItemSheet(null),
  pAdd: el => openPlanItemSheet(null, el.dataset.d),
  pEdit: el => openPlanItemSheet(el.dataset.id),
  pKind: el => {
    const f = $('#planForm'); f.querySelector('[name=kind]').value = el.dataset.k;
    $$('.kindchips .chip', f).forEach(b => b.classList.toggle('on', b.dataset.k === el.dataset.k));
  },
  pDel: () => {
    const { wk, id } = S.planEdit || {}; if (!id) return;
    const plan = planOf(wk); savePlan(wk, { ...plan, items: plan.items.filter(x => x.id !== id) });
    requestClose(); toast('اتمسح ✓');
  },
  pDone: el => {
    const wk = planKey(), plan = planOf(wk);
    savePlan(wk, { ...plan, items: plan.items.map(x => (x.id === el.dataset.id ? { ...x, done: !x.done } : x)) });
  },
  pRec: el => {
    const wk = planKey(), it = planOf(wk).items.find(x => x.id === el.dataset.id);
    if (it) openVisitSheet({ client: it.client, kind: KINDS[it.kind] ? it.kind : 'visit', plan: { wk, id: it.id } });
  },
  pTemplate: () => {
    const wk = planKey(), plan = planOf(wk), have = new Set(plan.items.map(i => `${i.date}|${i.text}`));
    const add = [...planTemplate(wk).filter(i => !have.has(`${i.date}|${i.text}`)), ...planSugg(wk, plan).map(v => suggItem(v, wk))];
    if (!add.length) return toast('كل بنود الخطة الجاهزة موجودة');
    savePlan(wk, { ...plan, items: [...plan.items, ...add].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)) });
    toast(`اتضاف ${add.length} بند ✓`);
  },
  pCarry: () => {
    const wk = planKey(), plan = planOf(wk), prev = planOf(addDays(wk, -7));
    const have = new Set(plan.items.map(i => i.carried).filter(Boolean)), t = today();
    const add = prev.items.filter(i => !i.done && i.client && !i.r && !have.has(i.id))
      .map(i => ({ ...i, id: gid(), date: firstWorkDay(wk, t > wk ? t : wk), done: false, vid: '', carried: i.id }));
    if (!add.length) return toast('مفيش بنود تترحّل');
    savePlan(wk, { ...plan, items: [...plan.items, ...add] }); toast(`اترحّل ${add.length} بند ✓`);
  },
  pSugg: el => {
    const wk = planKey(), plan = planOf(wk), v = S.visits.find(x => x.id === el.dataset.id);
    if (v) savePlan(wk, { ...plan, items: [...plan.items, suggItem(v, wk)] });
  },
  pSuggAll: () => {
    const wk = planKey(), plan = planOf(wk), add = planSugg(wk, plan).map(v => suggItem(v, wk));
    if (add.length) { savePlan(wk, { ...plan, items: [...plan.items, ...add] }); toast(`اتضاف ${add.length} بند ✓`); }
  },
  pReport: () => shareText(weeklyReportText()),
  /* --- المشاكل --- */
  pbF: el => { S.probF = el.dataset.f; render(); },
  pbAdd: () => openProbForm(null),
  pbOpen: el => openProbSheet(el.dataset.id),
  pbEdit: () => openProbForm(S.probId),
  pbCat: el => {
    const f = $('#probForm'); f.querySelector('[name=cat]').value = el.dataset.k;
    $$('.kindchips .chip', f).forEach(b => b.classList.toggle('on', b.dataset.k === el.dataset.k));
  },
  pbStat: el => {
    const p = S.problems?.[S.probId], s = el.dataset.s;
    if (!p || p.status === s) return;
    const note = { open: 'اتفتحت تاني', esc: 'اتصعّدت للإدارة', done: 'اتحلت' }[s];
    saveProb({ ...p, status: s, solvedAt: s === 'done' ? today() : '', updates: [...(p.updates || []), { d: today(), t: note }] });
    openProbSheet(p.id);
  },
  pbReport: () => { const p = S.problems?.[S.probId]; if (p) shareText(probText(p)); },
  pbDel: () => {
    const p = S.problems?.[S.probId]; if (!p || !confirm('تمسح المشكلة دي؟')) return;
    const rest = { ...S.problems }; delete rest[p.id]; S.problems = rest;
    api.mergeMeta(S.user.uid, 'problems', { [p.id]: api.delKey() }).catch(e => toast('تعذر المسح: ' + (e.code || e.message)));
    requestClose(); renderSoon(); toast('اتمسحت ✓');
  },
  settle: () => openSettleConfirm(),
  cutOpen: () => openCutSheet(),
  pickCut: el => {
    const e = S.entries.find(x => x.id === el.dataset.id); if (!e) return;
    S.upTo = e.id; S.endDate = e.date; requestClose(); render();
  },
  clearCut: () => { S.upTo = ''; S.endDate = ''; requestClose(); render(); },
  confirmSettle: () => {
    if (S.settling) return;
    const c = cfg(), end = S.endDate || today(), items = periodItems(end);
    if (!items.length) return;
    S.settling = true; setTimeout(() => { S.settling = false; }, 1500);
    const st = summarize(items, c.carry), number = (c.counter || 0) + 1;
    const settlement = { number, createdAt: Date.now(), status: 'pending', company: c.company, employee: c.employee,
      start: items[0].date, end, ...st, items: items.map(toItem) };
    api.closePeriod(S.user.uid, settlement, items.map(e => e.id), { counter: number, carry: st.closing })
      .catch(e => toast('تعذر الإقفال: ' + (e.code || e.message)));
    S.endDate = ''; S.upTo = ''; S.tab = 'settle';
    $('#sheetRoot').innerHTML = '';
    showStatement(settlement);
    render();
  },

  /* --- الأدمن --- */
  adminRefresh: () => loadAdmin(),
  adminBack: () => { S.adminSel = null; render(); window.scrollTo(0, 0); },
  admUser: el => { S.adminSel = el.dataset.u; render(); window.scrollTo(0, 0); },
  admSt: el => {
    const u = adminUser(el.dataset.u), s = u?.settlements?.find(x => x.id === el.dataset.id);
    if (s) showStatement({ ...s, _uid: u.id, employee: s.employee || adminName(u) });
  },
  admDraft: () => {
    const u = adminUser(S.adminSel); if (!u) return;
    showStatement({ ...buildDraft(u.entries || [], cfgOf(u.settings), today()), employee: adminName(u) });
  },
  admCsv: () => {
    const u = adminUser(S.adminSel); if (!u) return;
    const d = buildDraft(u.entries || [], cfgOf(u.settings), today());
    download(csvName(d), csvFor(d), 'text/csv;charset=utf-8');
  },
  approve: async () => {
    const d = S.stmt;
    if (!d?.id || !d._uid) return;
    if (!S.online) return toast('الاعتماد محتاج إنترنت');
    const ok = d.status !== 'approved';
    const patch = ok ? { status: 'approved', approvedAt: Date.now(), approvedBy: S.user.email || '' }
      : { status: 'pending', approvedAt: null, approvedBy: '' };
    try {
      await api.updateSettlement(d._uid, d.id, patch);
      Object.assign(d, patch);
      const u = adminUser(d._uid), s = u?.settlements?.find(x => x.id === d.id);
      if (s) Object.assign(s, patch);
      showStatement(d); render();
      toast(ok ? 'تم اعتماد الكشف ✓' : 'اتلغى الاعتماد');
    } catch (e) { toast('تعذر التنفيذ: ' + (e.code || e.message)); }
  },

  /* --- الدخول --- */
  register: () => doAuth('register'),
  google: async () => {
    try { await api.google(); }
    catch (e) {
      if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
      loginMsg(authMsg(e), true);
    }
  },
  reset: async () => {
    const email = $('#lEmail').value.trim();
    if (!email) return loginMsg('اكتب الإيميل الأول', true);
    try { await api.reset(email); loginMsg('اتبعت لينك إعادة تعيين كلمة السر على الإيميل', false); }
    catch (e) { loginMsg(authMsg(e), true); }
  }
};

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  const fn = el && ACTIONS[el.dataset.act];
  if (fn) fn(el, ev);
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  const id = ev.target.id;
  if (id === 'entryForm') saveEntry(false);
  else if (id === 'settingsForm') saveSettings();
  else if (id === 'visitForm') saveVisit();
  else if (id === 'dayForm') saveDayForm();
  else if (id === 'clientForm') saveClientForm();
  else if (id === 'learnForm') saveLearnForm();
  else if (id === 'personForm') savePersonForm();
  else if (id === 'planForm') savePlanForm();
  else if (id === 'probForm') saveProbForm();
  else if (id === 'probUpdForm') {
    const p = S.problems?.[S.probId], t = (ev.target.querySelector('[name=ut]')?.value || '').trim();
    if (!p || !t) return;
    saveProb({ ...p, updates: [...(p.updates || []), { d: today(), t }] }); openProbSheet(p.id); toast('اتضاف ✓');
  }
  else if (id === 'admRangeForm') {
    const u = adminUser(S.adminSel); if (!u) return;
    let a = ev.target.querySelector('[name=a]').value || today(), b = ev.target.querySelector('[name=b]').value || today();
    if (a > b) [a, b] = [b, a];
    showStatement(visitsReport(u.visits || [], { company: cfgOf(u.settings).company, employee: adminName(u), a, b }));
  }
  else if (id === 'workForm') saveWorkForm();
  else if (id === 'loginForm') doAuth('login');
});
// ملاحظات المهام بتتحفظ في الحالة أول بأول، وEnter في خانات الإضافة بيضيف بدل ما يحفظ الزيارة
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'cSearch') { S.cQ = t.value; const l = $('#cList'); if (l) l.innerHTML = clientsListHtml(); return; }
  if (t.id === 'lSearch') { S.lrnQ = t.value; const l = $('#lList'); if (l) l.innerHTML = lrnListHtml(); return; }
  if (t.dataset && t.dataset.ti !== undefined && S.vf?.tasks[+t.dataset.ti]) S.vf.tasks[+t.dataset.ti].note = t.value;
});
document.addEventListener('keydown', ev => {
  const a = ev.key === 'Enter' && ev.target.dataset?.add;
  if (a && ACTIONS[a]) { ev.preventDefault(); ACTIONS[a](ev.target, ev); }
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'endDate') { S.endDate = ev.target.value || ''; S.upTo = ''; render(); }
  else if (ev.target.id === 'planNotes') { const wk = planKey(), plan = planOf(wk); savePlan(wk, { ...plan, notes: ev.target.value.trim() }); }
  else if (ev.target.id === 'vDate') { S.vDate = ev.target.value || ''; render(); }
  else if (ev.target.id === 'vFrom') { S.vFrom = ev.target.value || ''; render(); }
  else if (ev.target.id === 'vTo') { S.vTo = ev.target.value || ''; render(); }
  else if (ev.target.id === 'restoreFile') { const f = ev.target.files[0]; ev.target.value = ''; if (f) restoreFile(f); }
  else if (ev.target.name === 'client' && ev.target.closest('#visitForm')) fillFromClient(ev.target.value.trim());
  else if (ev.target.name === 'd1' && ev.target.closest('#dayForm') && S.dayT) {
    // اختيار تاريخ عليه علامة قديمة → نعبّي نوعها وملاحظتها للتعديل
    const f = ev.target.closest('#dayForm'), m = dayMarksOf(S.dayT.uid).find(x => x.date === ev.target.value);
    if (m && DAYMARK.includes(m.type)) {
      f.querySelector('[name=dtype]').value = m.type; f.querySelector('[name=dnote]').value = m.note || '';
      $$('.reschips .chip', f).forEach(b => b.classList.toggle('on', b.dataset.k === m.type));
    }
  }
});

/* ============ الدخول ============ */
function authMsg(e) {
  const m = {
    'auth/invalid-credential': 'الإيميل أو كلمة السر غلط',
    'auth/wrong-password': 'الإيميل أو كلمة السر غلط',
    'auth/user-not-found': 'الإيميل أو كلمة السر غلط',
    'auth/invalid-email': 'الإيميل مش مكتوب صح',
    'auth/email-already-in-use': 'الإيميل ده مسجل قبل كده — اضغط دخول',
    'auth/weak-password': 'كلمة السر ضعيفة (6 حروف أو أرقام على الأقل)',
    'auth/network-request-failed': 'مفيش إنترنت',
    'auth/too-many-requests': 'محاولات كتير — استنى شوية وجرّب تاني',
    'auth/unauthorized-domain': 'الدومين ده مش مضاف في Firebase → Authorized domains',
    'auth/popup-blocked': 'المتصفح منع نافذة جوجل — اسمح بالنوافذ المنبثقة وجرّب تاني',
    'auth/operation-not-allowed': 'فعّل طريقة الدخول دي من Firebase → Authentication'
  };
  return m[e && e.code] || ('حصل خطأ: ' + ((e && (e.code || e.message)) || ''));
}
function loginMsg(msg, bad) {
  const el = $('#lErr'); if (!el) return;
  el.textContent = msg; el.className = bad ? 'err' : 'ok-msg'; el.hidden = false;
}
async function doAuth(kind) {
  const email = $('#lEmail').value.trim(), pass = $('#lPass').value;
  if (!email || !pass) return loginMsg('اكتب الإيميل وكلمة السر', true);
  const btns = $$('#loginForm button'); btns.forEach(b => { b.disabled = true; });
  try { await (kind === 'register' ? api.register(email, pass) : api.login(email, pass)); }
  catch (e) { loginMsg(authMsg(e), true); }
  btns.forEach(b => { b.disabled = false; });
}

/* ============ الخطة الأسبوعية + المشاكل (صفحتين جوه تبويب المهام) ============ */
// الأسبوع من السبت للجمعة. البيانات في مستند واحد لكل نوع: meta/plans و meta/problems
const weekStart = d => addDays(d, -DAY_ORDER.indexOf(wdayOf(d)));
const planKey = () => S.planWeek || weekStart(today());
const PKINDS = { ...KINDS, office: 'مكتب / اجتماع' };
const gid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
const planOf = wk => { const p = S.plans?.[wk]; return { items: Array.isArray(p?.items) ? p.items : [], notes: p?.notes || '' }; };
const planLabel = i => [i.client, i.text].filter(Boolean).join(' — ');
function savePlan(wk, plan) {
  S.plans = { ...S.plans, [wk]: plan };
  api.mergeMeta(S.user.uid, 'plans', { [wk]: plan }).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  renderSoon();
}
function firstWorkDay(wk, from) {
  const w = workCfg(), marks = marksOf(S.days);
  for (let i = 0; i < 7; i++) { const d = addDays(wk, i); if (d >= from && dayKindOf(d, marks, w) === 'work') return d; }
  return wk;
}
// الخطة الجاهزة: الاجتماع الأسبوعي يوم السبت + روتين أيام الشغل (بنود الروتين r:1 مش بتظهر في تقرير الاجتماع)
function planTemplate(wk) {
  const w = workCfg(), marks = marksOf(S.days), items = [];
  const add = (date, kind, text) => items.push({ id: gid(), date, kind, client: '', text, done: false, r: 1 });
  let last = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(wk, i);
    if (dayKindOf(d, marks, w) !== 'work') continue;
    const wd = wdayOf(d);
    if (wd === 6) {
      add(d, 'office', 'الاجتماع الأسبوعي بالمكتب');
      add(d, 'office', 'تجهيز: خطة الأسبوع القادم + إنجازات الأسبوع السابق + ملف عروض الأسعار');
      continue;
    }
    last = d;
    add(d, 'visit', 'زيارات ميدانية حسب خط السير المعتمد');
    add(d, 'call', 'متابعة عروض الأسعار المعلقة (اتصال / واتساب)');
    if (wd === 0) add(d, 'call', 'متابعة المستحقات المالية للعملاء');
    add(d, 'other', 'إرسال تقرير اليوم على الجروب');
  }
  if (last) add(last, 'other', 'تحديث ملف عروض الأسعار + تجهيز خطة الأسبوع القادم');
  return items;
}
// متابعات (من الزيارات) تخص الأسبوع ده أو متأخرة ولسه مش في الخطة
function planSugg(wk, plan) {
  const end = addDays(wk, 6), have = new Set(plan.items.map(i => i.src).filter(Boolean));
  return S.visits.filter(v => v.followUp && !v.done && v.followUp <= end && !have.has(v.id)).sort((a, b) => (a.followUp < b.followUp ? -1 : 1));
}
function suggItem(v, wk) {
  const k = kindOf(v);
  return { id: gid(), date: v.followUp >= wk ? v.followUp : firstWorkDay(wk, today() > wk ? today() : wk), kind: k, client: v.client, text: 'متابعة: ' + (v.next || 'متابعة'), done: false, src: v.id };
}
function markPlanDone(link, vid) {
  const plan = planOf(link.wk);
  if (!plan.items.some(x => x.id === link.id)) return;
  savePlan(link.wk, { ...plan, items: plan.items.map(x => (x.id === link.id ? { ...x, done: true, vid } : x)) });
}
// زيارة اتسجلت لعميل موجود في خطة اليوم من غير ما أدوس «سجّل» → نعلّم البند تلقائي
function autoMatchPlan(d, vid) {
  const wk = weekStart(d.date), key = (d.client || '').trim().toLowerCase(), plan = planOf(wk);
  const it = plan.items.find(x => !x.done && x.date === d.date && x.client && x.client.trim().toLowerCase() === key);
  if (it) markPlanDone({ wk, id: it.id }, vid);
}

function tasksView() {
  const openN = probList().filter(p => p.status !== 'done').length;
  const seg = `<div class="seg" style="grid-template-columns:repeat(3,1fr);margin-top:6px">${[['list', 'المهام'], ['plan', 'الخطة'], ['prob', 'المشاكل' + (openN ? ` (${openN})` : '')]].map(([k, l]) =>
    `<button class="${S.vPage === k ? 'on' : ''}" data-act="vPage" data-p="${k}">${l}</button>`).join('')}</div>`;
  return seg + (S.vPage === 'plan' ? planView() : S.vPage === 'prob' ? problemsView() : visitsView());
}

function planRow(i) {
  const rec = !i.done && KINDS[i.kind];
  return `<div class="prow ${i.done ? 'done' : ''}">
    <button class="pchk" data-act="pDone" data-id="${esc(i.id)}" aria-label="${i.done ? 'إلغاء التنفيذ' : 'تم'}">${i.done ? ic('check', 18) : ''}</button>
    <button class="pmid" data-act="pEdit" data-id="${esc(i.id)}"><b>${esc(i.client || i.text)}</b><small>${esc(PKINDS[i.kind] || '')}${i.client && i.text ? ' · ' + esc(i.text) : ''}</small></button>
    ${rec ? `<button class="link" data-act="pRec" data-id="${esc(i.id)}">سجّل</button>` : ''}</div>`;
}

function planView() {
  const wk = planKey(), plan = planOf(wk), t = today(), w = workCfg(), marks = marksOf(S.days);
  const items = plan.items, total = items.length, done = items.filter(i => i.done).length, pct = total ? Math.round(done / total * 100) : 0;
  const cur = wk === weekStart(t), sugg = planSugg(wk, plan);
  const prev = planOf(addDays(wk, -7)), carry = prev.items.filter(i => !i.done && i.client && !i.r);
  const days = Array.from({ length: 7 }, (_, i) => addDays(wk, i));
  return `
  <div class="datebar">
    <button class="icon-btn" data-act="pWeek" data-d="-1" aria-label="الأسبوع اللي فات">${ic('chev', 20)}</button>
    <b>${dm(wk)} – ${dm(addDays(wk, 6))}${cur ? ' · الأسبوع ده' : ''}</b>
    <button class="icon-btn flip" data-act="pWeek" data-d="1" aria-label="الأسبوع الجاي">${ic('chev', 20)}</button></div>
  ${cur ? '' : '<div style="text-align:center"><button class="link" data-act="pThis">الرجوع للأسبوع ده</button></div>'}
  ${total ? `<div class="pprog"><div class="bar"><i style="width:${pct}%"></i></div><small>${done} من ${total} خلصت · ${pct}%</small></div>` : `
  <div class="card" style="margin-top:12px"><h3>خطة الأسبوع</h3>
    <p class="hint">مفيش خطة للأسبوع ده لسه. «الخطة الجاهزة» بتجهّز لك الاجتماع الأسبوعي يوم السبت وروتين كل يوم شغل (زيارات، متابعة عروض الأسعار، تقرير اليوم)، وبتضيف المتابعات المستحقة من زياراتك.</p>
    <button class="btn pri block" data-act="pTemplate">${ic('list', 20)} جهّز الخطة الجاهزة</button>
    <button class="btn block" style="margin-top:8px" data-act="pAddFab">${ic('plus', 20)} أضيف بند بنفسي</button></div>`}
  ${total ? days.map(d => {
    const k = dayKindOf(d, marks, w), its = items.filter(i => i.date === d);
    return `<div class="pday ${d === t ? 'today' : ''} ${k === 'work' ? '' : 'off'}">
      <div class="ph"><b>${DAY_AR[wdayOf(d)]} ${dm(d)}</b>${k === 'work' ? '' : `<span class="pill">${DAYKIND[k]}</span>`}<span class="grow"></span><button class="link" data-act="pAdd" data-d="${d}">+ بند</button></div>
      ${its.map(planRow).join('')}</div>`;
  }).join('') : ''}
  ${carry.length ? `<button class="btn block" style="margin-top:12px" data-act="pCarry">${ic('refresh', 20)} رحّل ${carry.length} بند ماتنفذش من الأسبوع اللي فات</button>` : ''}
  ${sugg.length ? `<div class="sec"><span>متابعات مستحقة (${sugg.length})</span>${sugg.length > 1 ? '<button class="link" data-act="pSuggAll">ضيف الكل</button>' : ''}</div>
  <div class="list">${sugg.slice(0, 8).map(v => `<div class="row"><span class="mid"><b>${esc(v.client)}</b><small>${esc(v.next || 'متابعة')} · ${dm(v.followUp)}</small></span>
    <button class="link" data-act="pSugg" data-id="${esc(v.id)}">ضيف</button></div>`).join('')}</div>` : ''}
  ${total ? `<button class="btn block" style="margin-top:12px" data-act="pTemplate">${ic('list', 20)} ضيف بنود الخطة الجاهزة</button>` : ''}
  <label class="fld"><span>ملاحظات الأسبوع / محتاج إيه من الإدارة</span>
    <textarea class="inp" id="planNotes" rows="3" placeholder="مثلاً: محتاج عينات لعميل كذا، أو موافقة على تغيير خط السير">${esc(plan.notes)}</textarea></label>
  <button class="btn block" style="margin-top:12px" data-act="pReport">${ic('send', 20)} تقرير الاجتماع الأسبوعي (واتساب)</button>`;
}

function openPlanItemSheet(id, date) {
  const wk = planKey(), it = id ? planOf(wk).items.find(x => x.id === id) : null;
  if (id && !it) return;
  S.planEdit = { wk, id: id || null };
  const t = today(), d0 = it?.date || date || (t >= wk && t <= addDays(wk, 6) ? t : wk), kind = it?.kind || 'visit';
  const clients = clientNames().slice(0, 150);
  showSheet(`
  <div class="sheet-h"><b>${it ? 'تعديل بند' : 'بند جديد في الخطة'}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="planForm" autocomplete="off" novalidate>
    <div class="reschips kindchips">${Object.entries(PKINDS).map(([k, l]) =>
      `<button type="button" class="chip ${k === kind ? 'on' : ''}" data-act="pKind" data-k="${k}">${l}</button>`).join('')}</div>
    <input type="hidden" name="kind" value="${kind}">
    <label class="fld"><span>العميل / الجهة (اختياري)</span><input class="inp" name="client" list="dl-pclients" value="${esc(it?.client || '')}" placeholder="مثلاً: مستشفى عين شمس الجامعي"></label>
    <datalist id="dl-pclients">${clients.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <label class="fld"><span>المطلوب</span><input class="inp" name="text" value="${esc(it?.text || '')}" placeholder="مثلاً: تقديم عرض سعر / سحب جهاز"></label>
    <label class="fld"><span>اليوم</span><input class="inp" type="date" name="date" value="${d0}" min="${wk}" max="${addDays(wk, 6)}"></label>
    <div class="sheet-actions"><button class="btn pri block" type="submit">حفظ</button>
      ${it ? '<button class="btn block danger" type="button" data-act="pDel">مسح البند</button>' : ''}</div>
  </form>`);
}
function savePlanForm() {
  const f = $('#planForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const { wk, id } = S.planEdit, d = g('date'), kind = PKINDS[g('kind')] ? g('kind') : 'visit', client = g('client'), text = g('text');
  if (!client && !text) return toast('اكتب العميل أو المطلوب');
  if (!d || d < wk || d > addDays(wk, 6)) return toast('اليوم لازم يكون جوه الأسبوع ده');
  const plan = planOf(wk), items = plan.items.map(x => ({ ...x })), i = id ? items.findIndex(x => x.id === id) : -1;
  if (i >= 0) Object.assign(items[i], { kind, client, text, date: d });
  else items.push({ id: gid(), date: d, kind, client, text, done: false });
  savePlan(wk, { ...plan, items }); requestClose(); toast('اتحفظ ✓');
}

function weeklyReportText() {
  const c = cfg(), wk = planKey(), end = addDays(wk, 6), prev = addDays(wk, -7), pend = addDays(wk, -1);
  const vis = visitsIn(S.visits, prev, pend), pp = planOf(prev).items.filter(i => !i.r), plan = planOf(wk), L = [];
  L.push(`*اجتماع الأسبوع — ${c.company}*`);
  if (c.employee) L.push(`الموظف: ${c.employee}`);
  L.push(`أسبوع ${dmy(wk)} إلى ${dmy(end)}`, '', `*إنجازات الأسبوع السابق (${dm(prev)} – ${dm(pend)})*`);
  if (vis.length) {
    L.push(`- ${kindCountText(vis)}`, `- عملاء مختلفين: ${new Set(vis.map(v => v.client)).size}`);
    const by = {}; vis.forEach(v => { if (v.result) by[v.result] = (by[v.result] || 0) + 1; });
    const rp = Object.keys(RESULTS).filter(k => by[k]).map(k => `${RESULTS[k]} ${by[k]}`).join(' · ');
    if (rp) L.push(`- النتائج: ${rp}`);
  } else L.push('- مفيش مهام مسجّلة');
  if (pp.length) L.push(`- تنفيذ الخطة: ${pp.filter(i => i.done).length} من ${pp.length} بند`);
  const undone = pp.filter(i => !i.done && i.client);
  if (undone.length) L.push(`- لسه ماتنفذش: ${undone.map(i => i.client).join('، ')}`);
  const quotes = visitsIn(S.visits, addDays(pend, -13), pend).filter(v => v.result === 'quote');
  if (quotes.length) { L.push('', '*عروض أسعار مطلوبة (آخر أسبوعين)*'); quotes.forEach(v => L.push(`- ${v.client}${v.followUp ? ` — متابعة ${dm(v.followUp)}` : ''}`)); }
  const open = probList().filter(p => p.status !== 'done');
  if (open.length) { L.push('', '*مشاكل مفتوحة*'); open.slice(0, 8).forEach(p => L.push(`- ${p.title}${p.client ? ` (${p.client})` : ''} — من ${dm(p.date)}`)); }
  L.push('', '*خطة الأسبوع*');
  const mine = plan.items.filter(i => !i.r);
  if (!mine.length) L.push('- لسه ماتحددتش');
  for (let i = 0; i < 7; i++) {
    const d = addDays(wk, i), its = mine.filter(x => x.date === d);
    if (!its.length) continue;
    L.push(`${DAY_AR[wdayOf(d)]} ${dm(d)}`); its.forEach(x => L.push(`  ${x.done ? '✓' : '•'} ${planLabel(x)}`));
  }
  if (plan.notes) L.push('', '*ملاحظات / محتاج من الإدارة:*', plan.notes);
  return L.join('\n');
}

/* --- المشاكل: كل مشكلة بتاريخها وتسلسل موقفها، وتقرير مفصل يتبعت للإدارة --- */
const PCATS = ['توريد', 'مالية', 'تصنيع', 'تركيب', 'عميل', 'داخلية', 'أخرى'];
const PSTAT = { open: 'مفتوحة', esc: 'اتصعّدت للإدارة', done: 'اتحلت' };
const PST_CLS = { open: 'rs-later', esc: 'rs-quote', done: 'rs-won' };
const probList = src => Object.values(src === undefined ? S.problems || {} : src || {}).filter(p => p && typeof p === 'object' && p.title)
  .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.ts || 0) - (a.ts || 0));
const ageDays = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5));
const probOverdue = p => p.status !== 'done' && !!p.due && p.due < today();
function saveProb(p) {
  S.problems = { ...S.problems, [p.id]: p };
  api.mergeMeta(S.user.uid, 'problems', { [p.id]: p }).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  renderSoon();
}
function probRow(p) {
  const od = probOverdue(p);
  return `<button class="row" data-act="pbOpen" data-id="${esc(p.id)}">
    <span class="ico ${od ? 'rs-lost' : PST_CLS[p.status] || 'rs-later'}">${ic('shield', 20)}</span>
    <span class="mid"><b>${esc(p.title)}</b><small>${esc([p.cat, p.client].filter(Boolean).join(' · '))} · ${dm(p.date)}${p.status === 'done' ? '' : ' · من ' + ageDays(p.date) + ' يوم'}${od ? ' · عدّى الموعد' : ''}</small></span>
    <span class="pill ${od ? 'rs-lost' : PST_CLS[p.status] || ''}">${PSTAT[p.status] || ''}</span></button>`;
}
function problemsView() {
  const all = probList(), open = all.filter(p => p.status !== 'done');
  const list = S.probF === 'all' ? all : S.probF === 'done' ? all.filter(p => p.status === 'done') : open;
  return `
  <button class="tile main" style="margin-top:12px" data-act="pbAdd"><span class="ib">${ic('shield', 26)}</span><span><b>سجّل مشكلة جديدة</b><small>توريد · مالية · تصنيع · تركيب · عميل</small></span></button>
  <div class="seg" style="grid-template-columns:repeat(3,1fr);margin-top:12px">${[['open', `مفتوحة (${open.length})`], ['done', 'اتحلت'], ['all', 'الكل']].map(([k, l]) =>
    `<button class="${S.probF === k ? 'on' : ''}" data-act="pbF" data-f="${k}">${l}</button>`).join('')}</div>
  ${list.length ? `<div class="list" style="margin-top:12px">${list.map(probRow).join('')}</div>`
    : `<div class="empty">${ic('check', 40)}<div>${S.probF === 'open' ? 'مفيش مشاكل مفتوحة' : 'مفيش مشاكل هنا'}</div></div>`}
  <p class="hint" style="margin-top:12px">اللائحة بتطلب تقرير مفصل بالتواريخ والموقف لأي مشكلة. افتح المشكلة وسجّل كل جديد في «تسلسل الموقف»، ولما تحتاج ابعت «التقرير المفصل» للإدارة.</p>`;
}
function openProbForm(id) {
  const p = id ? S.problems?.[id] : null;
  if (id && !p) return;
  S.probId = id || null;
  const clients = clientNames().slice(0, 150), cat = p?.cat || PCATS[0];
  showSheet(`
  <div class="sheet-h"><b>${p ? 'تعديل المشكلة' : 'مشكلة جديدة'}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="probForm" autocomplete="off" novalidate>
    <label class="fld"><span>عنوان المشكلة</span><input class="inp" name="title" value="${esc(p?.title || '')}" placeholder="مثلاً: تأخر توريد الجهاز للعميل"></label>
    <div class="reschips kindchips" style="margin-top:10px">${PCATS.map(k => `<button type="button" class="chip ${k === cat ? 'on' : ''}" data-act="pbCat" data-k="${k}">${k}</button>`).join('')}</div>
    <input type="hidden" name="cat" value="${esc(cat)}">
    <label class="fld"><span>العميل / الجهة (اختياري)</span><input class="inp" name="client" list="dl-pbclients" value="${esc(p?.client || '')}"></label>
    <datalist id="dl-pbclients">${clients.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <label class="fld"><span>التفاصيل (إيه اللي حصل بالظبط)</span><textarea class="inp" name="detail" rows="4" placeholder="اكتب الواقع بالتفصيل">${esc(p?.detail || '')}</textarea></label>
    <div class="pair">
      <label class="fld"><span>تاريخ حدوثها</span><input class="inp" type="date" name="date" value="${esc(p?.date || today())}"></label>
      <label class="fld"><span>المدة المناسبة للحل (لحد)</span><input class="inp" type="date" name="due" value="${esc(p?.due || '')}"></label>
    </div>
    <div class="sheet-actions"><button class="btn pri block" type="submit">حفظ</button></div>
  </form>`);
}
function saveProbForm() {
  const f = $('#probForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const title = g('title');
  if (!title) return toast('اكتب عنوان المشكلة');
  const old = S.probId ? S.problems?.[S.probId] : null, id = old?.id || gid();
  saveProb({ id, title, cat: g('cat') || PCATS[0], client: g('client'), detail: g('detail'), date: g('date') || today(), due: g('due'),
    status: old?.status || 'open', updates: old?.updates || [], solvedAt: old?.solvedAt || '', ts: old?.ts || Date.now() });
  toast('اتحفظت ✓');
  if (old) openProbSheet(id); else requestClose();
}
function openProbSheet(id) {
  const p = S.problems?.[id];
  if (!p) return;
  S.probId = id;
  const od = probOverdue(p), ups = [...(p.updates || [])].sort((a, b) => (a.d < b.d ? -1 : 1));
  showSheet(`
  <div class="sheet-h"><b>${esc(p.title)}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <div class="reschips">${Object.entries(PSTAT).map(([k, l]) => `<button type="button" class="chip ${p.status === k ? 'on' : ''}" data-act="pbStat" data-s="${k}">${l}</button>`).join('')}</div>
  <div class="line"><span>النوع</span><b>${esc(p.cat || '')}${p.client ? ' · ' + esc(p.client) : ''}</b></div>
  <div class="line"><span>تاريخ حدوثها</span><b>${dmy(p.date)}${p.status === 'done' ? '' : ' (من ' + ageDays(p.date) + ' يوم)'}</b></div>
  ${p.due ? `<div class="line"><span>المدة المناسبة للحل</span><b ${od ? 'style="color:var(--bad)"' : ''}>${dmy(p.due)}${od ? ' · عدّى الموعد' : ''}</b></div>` : ''}
  ${p.status === 'done' && p.solvedAt ? `<div class="line"><span>اتحلت يوم</span><b>${dmy(p.solvedAt)}</b></div>` : ''}
  ${p.detail ? `<p class="pbdetail">${esc(p.detail)}</p>` : ''}
  <div class="sec"><span>تسلسل الموقف</span></div>
  ${ups.length ? `<div class="tl">${ups.map(u => `<div><b>${dmy(u.d)}</b><span>${esc(u.t)}</span></div>`).join('')}</div>` : '<div class="empty" style="padding:14px">لسه مفيش تحديثات</div>'}
  <form id="probUpdForm" autocomplete="off" novalidate><div class="vadd"><input class="inp" name="ut" placeholder="تحديث جديد على الموقف…"><button class="btn pri" type="submit">إضافة</button></div></form>
  <div class="btns" style="grid-template-columns:repeat(3,1fr);margin-top:14px">
    <button class="btn" data-act="pbReport">${ic('send', 22)}<span>تقرير مفصل</span></button>
    <button class="btn" data-act="pbEdit">${ic('sliders', 22)}<span>تعديل</span></button>
    <button class="btn danger" data-act="pbDel">${ic('trash', 22)}<span>مسح</span></button>
  </div>`);
}
function probText(p) {
  const c = cfg(), L = [`*تقرير مشكلة — ${c.company}*`];
  if (c.employee) L.push(`الموظف: ${c.employee}`);
  L.push(`النوع: ${p.cat || ''}${p.client ? ` | العميل: ${p.client}` : ''}`, `المشكلة: ${p.title}`);
  if (p.detail) L.push(`التفاصيل: ${p.detail}`);
  L.push(`تاريخ حدوثها: ${dmy(p.date)}`);
  if (p.due) L.push(`المدة المناسبة للحل: لحد ${dmy(p.due)}`);
  L.push(`الحالة: ${PSTAT[p.status] || ''}${p.status === 'done' && p.solvedAt ? ` (${dmy(p.solvedAt)})` : ''}`);
  const ups = [...(p.updates || [])].sort((a, b) => (a.d < b.d ? -1 : 1));
  if (ups.length) { L.push('', '*تسلسل الموقف:*'); ups.forEach(u => L.push(`${dm(u.d)} — ${u.t}`)); }
  return L.join('\n');
}
// ملخص الخطة والمشاكل لموظف (للأدمن)
function adminPlanProbHtml(u) {
  const wk = weekStart(today()), its = (u.plans?.[wk]?.items) || [], dn = its.filter(i => i.done).length;
  const pr = probList(u.problems || {}), open = pr.filter(p => p.status !== 'done');
  return `<div class="sec"><span>الخطة والمشاكل</span></div>
  <div class="list"><div class="row"><span class="mid"><b>خطة الأسبوع ده</b><small>${its.length ? `${dn} من ${its.length} بند خلصت` : 'لسه ماتحددتش'}</small></span></div>
  ${open.slice(0, 6).map(p => `<div class="row"><span class="mid"><b>${esc(p.title)}</b><small>${esc([p.cat, p.client].filter(Boolean).join(' · '))} · ${dm(p.date)} · من ${ageDays(p.date)} يوم${probOverdue(p) ? ' · عدّى الموعد' : ''}</small></span>
    <span class="pill ${probOverdue(p) ? 'rs-lost' : PST_CLS[p.status] || ''}">${PSTAT[p.status] || ''}</span></div>`).join('')}
  ${open.length ? '' : '<div class="row"><span class="mid"><small>مفيش مشاكل مفتوحة</small></span></div>'}</div>`;
}

/* ============ العملاء والموردين (CRM بسيط) ============ */
// الزيارات هي المصدر: أي جهة اتسجّلت في مهمة بتظهر هنا لوحدها. وبيانات الجهة (التصنيف، الهاتف، العنوان، الملاحظات)
// محفوظة في مستند واحد meta/clients — مفتاح كل جهة هو بصمة اسمها، فنفس الاسم بيطابق الزيارات دايماً.
const CTYPES = { client: 'عميل', supplier: 'مورد' };
const clientKey = n => {
  const s = String(n || '').trim().replace(/\s+/g, ' ').toLowerCase();
  let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'c' + (h >>> 0).toString(36) + s.length.toString(36);
};
const clientRec = n => (S.clients || {})[clientKey(n)] || null;
const clientTypeOf = n => (clientRec(n)?.type === 'supplier' ? 'supplier' : 'client');
function clientNames() {
  const m = new Map();
  S.visits.forEach(v => { const n = (v.client || '').trim(); if (n && !m.has(clientKey(n))) m.set(clientKey(n), n); });
  Object.values(S.clients || {}).forEach(r => { if (r && r.name && !m.has(clientKey(r.name))) m.set(clientKey(r.name), r.name); });
  return [...m.values()];
}
function saveClientRec(name, patch) {
  const key = clientKey(name), old = (S.clients || {})[key] || {};
  const rec = { ...old, ...patch, id: key, name: old.name || String(name).trim(), ts: old.ts || Date.now() };
  S.clients = { ...S.clients, [key]: rec };
  api.mergeMeta(S.user.uid, 'clients', { [key]: rec }).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  renderSoon();
}
function clientList() {
  const g = new Map(), t = today();
  const get = (key, name) => { if (!g.has(key)) g.set(key, { key, name, rec: (S.clients || {})[key] || null, vs: [] }); return g.get(key); };
  S.visits.forEach(v => { const n = (v.client || '').trim(); if (n) get(clientKey(n), n).vs.push(v); });
  Object.values(S.clients || {}).forEach(r => { if (r && r.name) get(clientKey(r.name), r.name); });
  return [...g.values()].map(c => {
    c.vs.sort((a, b) => ((b.date || '') + (b.time || '')).localeCompare((a.date || '') + (a.time || '')));
    c.name = c.rec?.name || c.name;
    c.type = c.rec?.type === 'supplier' ? 'supplier' : 'client';
    c.last = c.vs[0] || null;
    c.fu = c.vs.filter(v => v.followUp && !v.done).sort((a, b) => (a.followUp < b.followUp ? -1 : 1))[0] || null;
    c.due = !!(c.fu && c.fu.followUp <= t);
    return c;
  });
}
// الأشخاص اللي اتقابلوا في زيارات الجهة دي (الأحدث أولاً، ورقم الهاتف بيتاخد من أي زيارة اتسجّل فيها)
function clientPeople(c) {
  const m = new Map();
  const add = (p, dept) => {
    const n = String(p.n || '').trim(); if (!n) return;
    const k = n.toLowerCase(), o = m.get(k);
    if (!o) m.set(k, { n, r: p.r || '', t: p.t || '', dept: dept || '' });
    else { if (!o.t && p.t) o.t = p.t; if (!o.r && p.r) o.r = p.r; if (!o.dept && dept) o.dept = dept; }
  };
  c.vs.forEach(v => { vDepts(v).forEach(d => (d.people || []).forEach(p => add(p, d.name))); vPeople(v).forEach(p => add(p, '')); });
  return [...m.values()];
}
const telHref = t => 'tel:' + String(t).replace(/[^\d+]/g, '');
const phoneBtns = t => t ? `<a class="cbtn" href="${esc(telHref(t))}" aria-label="اتصال">${ic('phone', 16)}</a><a class="cbtn wa" href="https://wa.me/${waPhone(t)}" target="_blank" rel="noopener" aria-label="واتساب">${ic('send', 16)}</a>` : '';
const cTypePill = t => `<span class="pill ${t === 'supplier' ? 'rs-quote' : 'rs-interested'}">${CTYPES[t]}</span>`;
function setCType(k) {
  const f = $('#visitForm'); if (!f) return;
  f.querySelector('[name=ctype]').value = k;
  $$('.ctypechips .chip', f).forEach(b => b.classList.toggle('on', b.dataset.k === k));
}

// الصف في القائمة: الاسم بس — التفاصيل والمتابعات والتاريخ كله جوه صفحة الجهة لما تدوس عليها
// صف في سجل الجهة: التاريخ والنوع + المهمات والنتيجة (من غير تكرار اسم الجهة)
function histRow(v) {
  const tk = vTasks(v).map(taskText).join('، '), r = resLabel(v);
  const sub = [tk, r, v.note].filter(Boolean).join(' · ');
  return `<button class="row hrow" data-act="vEdit" data-id="${esc(v.id)}"><span class="ico rs-${v.result || 'none'}">${ic('pin', 18)}</span>
    <span class="mid"><b>${esc([dmy(v.date), v.time, kindOf(v) === 'visit' ? '' : kindLabel(v)].filter(Boolean).join(' · '))}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
}
function clientRow(c) {
  return `<button class="row crow" data-act="cOpen" data-k="${esc(c.key)}">
    <span class="ico ${c.type === 'supplier' ? 'rs-quote' : 'rs-interested'}">${ic('users', 20)}</span>
    <span class="mid"><b>${esc(c.name)}</b></span>
    <span class="flip" style="display:grid;opacity:.45">${ic('chev', 18)}</span></button>`;
}
function clientsListHtml() {
  const all = clientList(), q = S.cQ.trim().toLowerCase();
  const hit = c => !q || c.name.toLowerCase().includes(q) || String(c.rec?.phone || '').includes(q)
    || clientPeople(c).some(p => p.n.toLowerCase().includes(q) || String(p.t || '').includes(q));
  const sup = S.cF === 'supplier';
  const list = all.filter(c => (c.type === 'supplier') === sup && hit(c)).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  return list.length ? `<div class="list">${list.map(clientRow).join('')}</div>`
    : `<div class="empty">${ic('users', 40)}<div>${all.some(c => (c.type === 'supplier') === sup) ? 'مفيش نتايج' : `لسه مفيش ${sup ? 'موردين' : 'عملاء'} — أي جهة تسجّلها في مهمة هتظهر هنا لوحدها، أو ضيف واحد بنفسك`}</div></div>`;
}
function clientsView() {
  const all = clientList(), n = k => all.filter(c => c.type === k).length;
  if (S.cF !== 'supplier') S.cF = 'client';
  return `
  <div class="seg" style="grid-template-columns:repeat(2,1fr);margin-top:6px">${[['client', `العملاء (${n('client')})`], ['supplier', `الموردين (${n('supplier')})`]].map(([k, l]) =>
    `<button class="${S.cF === k ? 'on' : ''}" data-act="cF" data-f="${k}">${l}</button>`).join('')}</div>
  <input class="inp" id="cSearch" type="search" style="margin-top:10px" placeholder="ابحث بالاسم أو الهاتف…" value="${esc(S.cQ)}" autocomplete="off">
  <div id="cList" style="margin-top:10px">${clientsListHtml()}</div>
  ${all.length ? `<button class="btn block" style="margin-top:12px" data-act="cXlsx">${ic('download', 20)} تصدير العملاء والموردين (Excel)</button>` : ''}`;
}

function openClientSheet(key) {
  const c = clientList().find(x => x.key === key);
  if (!c) return;
  S.cKey = key;
  const people = clientPeople(c), r = c.rec || {}, first = c.vs[c.vs.length - 1];
  showSheet(`
  <div class="sheet-h"><b>${esc(c.name)}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <div class="reschips">${Object.entries(CTYPES).map(([k, l]) => `<button type="button" class="chip ${c.type === k ? 'on' : ''}" data-act="cSetType" data-t="${k}">${l}</button>`).join('')}</div>
  ${r.phone ? `<div class="line"><span>هاتف الجهة</span><span class="cph"><bdi dir="ltr">${esc(r.phone)}</bdi>${phoneBtns(r.phone)}</span></div>` : ''}
  ${r.addr ? `<div class="line"><span>العنوان</span><b>${esc(r.addr)}</b></div>` : ''}
  <div class="line"><span>عدد المهام</span><b>${c.vs.length}</b></div>
  ${c.last ? `<div class="line"><span>آخر تواصل</span><b>${dmy(c.last.date)}${resLabel(c.last) ? ' · ' + esc(resLabel(c.last)) : ''}</b></div>` : ''}
  ${first && first !== c.last ? `<div class="line"><span>أول تعامل</span><b>${dmy(first.date)}</b></div>` : ''}
  ${c.fu ? `<div class="line"><span>الخطوة الجاية</span><b ${c.due ? 'style="color:var(--bad)"' : ''}>${esc(c.fu.next || 'متابعة')} · ${dmy(c.fu.followUp)}${c.due ? ' (مستحقة)' : ''}</b></div>` : ''}
  ${r.notes ? `<p class="pbdetail">${esc(r.notes)}</p>` : ''}
  <div class="sec"><span>الأشخاص (${people.length})</span></div>
  ${people.length ? `<div class="list">${people.map((p, i) => `<div class="row"><span class="mid" data-act="cpEdit" data-i="${i}" style="cursor:pointer"><b>${esc(p.n)}</b><small>${esc([p.r, p.dept].filter(Boolean).join(' · ') || '—')}${p.t ? '' : ' · مفيش رقم'}</small></span>
    ${p.t ? `<span class="cph"><bdi dir="ltr">${esc(p.t)}</bdi>${phoneBtns(p.t)}</span>` : ''}<button type="button" class="cbtn" data-act="cpEdit" data-i="${i}" aria-label="تعديل الشخص">${ic('sliders', 16)}</button></div>`).join('')}</div><p class="hint" style="margin:6px 2px 0">اضغط على الشخص لتعديل اسمه أو رقمه أو قسمه، أو لحذفه — بيتطبّق على كل زيارات الجهة دي.</p>`
    : '<div class="empty" style="padding:14px">لسه مفيش أشخاص — ضيفهم (واسمهم ورقمهم) من نموذج المهمة</div>'}
  ${c.vs.length ? `<div class="sec"><span>سجل المهام والزيارات (${c.vs.length})</span></div><div class="list">${c.vs.slice(0, 100).map(histRow).join('')}</div>` : ''}
  <div class="sheet-actions">
    <button class="btn pri block" data-act="cNew">${ic('pin', 20)} مهمة / زيارة جديدة</button>
    <button class="btn block" data-act="cEdit">${ic('sliders', 20)} تعديل البيانات</button>
    ${c.rec ? `<button class="btn danger block" data-act="cDel">${ic('trash', 18)} مسح بيانات العميل</button>` : ''}
  </div>`);
}
function openClientForm(key) {
  const c = key ? clientList().find(x => x.key === key) : null;
  const r = c?.rec || {}, type = c?.type || (S.cF === 'supplier' ? 'supplier' : 'client'), locked = !!c;
  S.cKey = key || '';
  showSheet(`
  <div class="sheet-h"><b>${c ? 'تعديل بيانات العميل' : 'عميل / مورد جديد'}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="clientForm" autocomplete="off" novalidate>
    <div class="reschips ctform">${Object.entries(CTYPES).map(([k, l]) => `<button type="button" class="chip ${type === k ? 'on' : ''}" data-act="cFormType" data-k="${k}">${l}</button>`).join('')}</div>
    <input type="hidden" name="type" value="${type}">
    <label class="fld"><span>الاسم</span><input class="inp" name="name" value="${esc(c?.name || '')}" placeholder="مثلاً: مستشفى عين شمس الجامعي" ${locked ? 'readonly' : ''}></label>
    ${locked ? '<p class="hint" style="margin:4px 2px 0">الاسم ثابت علشان مهامه القديمة تفضل مربوطة بيه.</p>' : ''}
    <label class="fld"><span>هاتف الجهة (اختياري)</span><input class="inp" name="phone" type="tel" inputmode="tel" dir="ltr" value="${esc(r.phone || '')}" placeholder="01XXXXXXXXX"></label>
    <label class="fld"><span>العنوان / المنطقة (اختياري)</span><input class="inp" name="addr" value="${esc(r.addr || '')}"></label>
    <label class="fld"><span>ملاحظات</span><textarea class="inp" name="notes" rows="3" placeholder="أي معلومة تفيدك مع الجهة دي">${esc(r.notes || '')}</textarea></label>
    <p class="hint">أرقام الأشخاص (مدير المشتريات…) بتتسجل من نموذج المهمة وبتظهر هنا تلقائي.</p>
    <div class="sheet-actions"><button class="btn pri block" type="submit">حفظ</button></div>
  </form>`);
  if (!c) setTimeout(() => $('#clientForm [name=name]')?.focus(), 80);
}
function saveClientForm() {
  const f = $('#clientForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const name = g('name');
  if (!name) return toast('اكتب اسم العميل أو المورد');
  saveClientRec(name, { type: g('type') === 'supplier' ? 'supplier' : 'client', phone: g('phone'), addr: g('addr'), notes: g('notes') });
  requestClose(); toast('اتحفظ ✓');
}
/* --- تعديل شخص من صفحة الجهة: بيتطبّق على كل زيارات الجهة --- */
function openPersonSheet(i) {
  const c = clientList().find(x => x.key === S.cKey); if (!c) return;
  const p = clientPeople(c)[i]; if (!p) return;
  S.cPerson = { key: c.key, from: p.n, dept: p.dept || '' };
  const depts = [...new Set(c.vs.flatMap(v => vDepts(v).map(d => d.name)))].filter(Boolean);
  const cnt = c.vs.filter(v => personOp({ depts: cloneDepts(vDepts(v)), people: vPeople(v).map(x => ({ ...x })) }, { from: p.n, to: null })).length;
  showSheet(`
  <div class="sheet-h"><b>تعديل شخص — ${esc(c.name)}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="personForm" autocomplete="off" novalidate>
    <label class="fld" style="margin-top:0"><span>الاسم</span><input class="inp" name="n" value="${esc(p.n)}"></label>
    <label class="fld"><span>الوظيفة</span><input class="inp" name="r" list="dl-roles2" value="${esc(p.r || '')}"></label>
    <label class="fld"><span>رقم الهاتف</span><input class="inp" name="t" type="tel" inputmode="tel" dir="ltr" value="${esc(p.t || '')}" placeholder="01XXXXXXXXX"></label>
    <label class="fld"><span>القسم (سيبه فاضي = بدون قسم)</span><input class="inp" name="dept" list="dl-pdepts" value="${esc(p.dept || '')}" placeholder="مثلاً: المعمل المرجعي"></label>
    <datalist id="dl-pdepts">${depts.map(d => `<option value="${esc(d)}">`).join('')}</datalist>
    <datalist id="dl-roles2">${ROLES.map(d => `<option value="${esc(d)}">`).join('')}</datalist>
    <p class="hint">التعديل هيتطبّق في ${cnt} زيارة من زيارات الجهة دي.</p>
    <div class="sheet-actions">
      <button class="btn pri block" type="submit">حفظ</button>
      <button class="btn danger block" type="button" data-act="cpDel">${ic('trash', 18)} حذف الشخص من كل زيارات الجهة</button>
      <button class="btn block" type="button" data-act="cOpen" data-k="${esc(c.key)}">رجوع</button>
    </div>
  </form>`);
}
function savePersonForm() {
  const P = S.cPerson, f = $('#personForm'); if (!P || !f) return;
  const g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const n = g('n'); if (!n) return toast('اكتب اسم الشخص');
  const c = clientList().find(x => x.key === P.key); if (!c) return;
  const dept = g('dept');
  const cnt = applyPersonOps(c.name, [{ from: P.from, to: { n, r: g('r'), t: g('t'), dept: dept !== P.dept ? dept : undefined } }], null);
  openClientSheet(P.key); toast(cnt ? `اتعدّل في ${cnt} زيارة ✓` : 'مفيش حاجة اتغيّرت');
}
function deletePerson() {
  const P = S.cPerson; if (!P) return;
  const c = clientList().find(x => x.key === P.key); if (!c) return;
  if (!confirm(`تحذف «${P.from}» من كل زيارات «${c.name}»؟ الزيارات نفسها هتفضل زي ما هي.`)) return;
  const cnt = applyPersonOps(c.name, [{ from: P.from, to: null }], null);
  openClientSheet(P.key); toast(cnt ? `اتحذف من ${cnt} زيارة ✓` : 'مفيش حاجة اتغيّرت');
}
async function clientsXlsx() {
  try {
    const all = clientList().sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name, 'ar'));
    const main = [['الاسم', 'التصنيف', 'هاتف الجهة', 'العنوان', 'عدد المهام', 'آخر تواصل', 'آخر نتيجة', 'الخطوة الجاية', 'موعد المتابعة', 'الأشخاص', 'ملاحظات']];
    const ppl = [['الجهة', 'التصنيف', 'الاسم', 'الوظيفة', 'القسم', 'الهاتف']];
    all.forEach(c => {
      const p = clientPeople(c);
      main.push([c.name, CTYPES[c.type], c.rec?.phone || '', c.rec?.addr || '', c.vs.length, c.last ? dmy(c.last.date) : '', c.last ? resLabel(c.last) : '',
        c.fu?.next || '', c.fu ? dmy(c.fu.followUp) : '', p.map(x => x.n + (x.t ? ' ' + x.t : '')).join('، '), c.rec?.notes || '']);
      p.forEach(x => ppl.push([c.name, CTYPES[c.type], x.n, x.r, x.dept, x.t]));
    });
    await xlsxDownload(`clients-${today()}.xlsx`, [['العملاء والموردين', main, [28, 10, 16, 22, 10, 12, 14, 24, 14, 40, 30]], ['الأشخاص', ppl, [28, 10, 20, 16, 18, 16]]]);
    toast('اتحفظ ملف Excel ✓');
  } catch (e) { toast('تعذر التصدير: ' + (e.message || e), null, 3500); }
}

/* ============ حاجات اتعلمتها (دفتر خاص بالموظف) ============ */
// مستند meta/learned: صاحب الحساب بس يقراه (قواعد فايربيس بتمنع الأدمن)، ومش جوه مستند الزيارة علشان
// ما يطلعش في أي تقرير أو واتساب أو Excel. اللي اتكتب من نموذج مهمة id بتاعه 'l'+id المهمة، والباقي كتبته بإيدك.
const lrnList = () => Object.values(S.learned || {}).filter(x => x && x.text)
  .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.ts || 0) - (a.ts || 0));
function putLearn(item) {
  S.learned = { ...S.learned, [item.id]: item };
  api.mergeMeta(S.user.uid, 'learned', { [item.id]: item }).catch(e => toast('تعذر الحفظ: ' + (e.code || e.message)));
  renderSoon();
}
function dropLearn(id) {
  const rest = { ...S.learned }; delete rest[id]; S.learned = rest;
  api.mergeMeta(S.user.uid, 'learned', { [id]: api.delKey() }).catch(e => toast('تعذر المسح: ' + (e.code || e.message)));
  renderSoon();
}
// من نموذج المهمة: بيكتب أو يعدّل أو يمسح بند الدفتر الخاص بالمهمة دي
function saveLearnFor(vid, text, d) {
  const key = 'l' + vid, old = S.learned[key];
  if (text) {
    if (old && old.text === text && old.client === d.client && old.date === d.date) return;
    putLearn({ id: key, text, date: d.date, client: d.client, vid, ts: old?.ts || Date.now() });
  } else if (old) dropLearn(key);
}
// نقل «اتعلمت» القديمة (كانت محفوظة جوه الزيارة) للدفتر الخاص وشيلها من مستند الزيارة — مرة واحدة لكل زيارة
const lrnMoved = new Set();
function migrateLearned() {
  if (!S.user || !S.lrnLoaded) return;
  S.visits.forEach(v => {
    const t = typeof v.pending === 'string' ? v.pending.trim() : '';
    if (!('pending' in v) || lrnMoved.has(v.id)) return;
    lrnMoved.add(v.id);
    if (t && !S.learned['l' + v.id]) putLearn({ id: 'l' + v.id, text: t, date: v.date || today(), client: v.client || '', vid: v.id, ts: v.ts || Date.now() });
    api.stripPending(S.user.uid, v.id).catch(() => lrnMoved.delete(v.id));
  });
}
function lrnListHtml() {
  const q = S.lrnQ.trim().toLowerCase(), all = lrnList();
  const list = all.filter(x => !q || x.text.toLowerCase().includes(q) || String(x.client || '').toLowerCase().includes(q));
  return list.length ? `<div class="list">${list.map(x => `<button class="row" data-act="lrnEdit" data-id="${esc(x.id)}">
      <span class="mid"><b>${esc(x.text)}</b><small>${esc([x.date ? dmy(x.date) : '', x.client].filter(Boolean).join(' · '))}</small></span></button>`).join('')}</div>`
    : `<div class="empty">${ic('list', 40)}<div>${all.length ? 'مفيش نتايج' : 'لسه مفيش حاجات — بتتسجل من خانة «اتعلمتها» في أي مهمة، أو ضيف بنفسك'}</div></div>`;
}
function openLearnSheet() {
  S.lrnQ = '';
  showSheet(`
  <div class="sheet-h"><b>🔒 حاجات اتعلمتها</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <p class="hint" style="margin:0 0 8px">دفتر خاص بيك: مش بيظهر في أي تقرير أو تصدير، ولا بتقدر الإدارة تشوفه.</p>
  <button class="btn pri block" data-act="lrnAdd">${ic('plus', 20)} حاجة جديدة</button>
  <input class="inp" id="lSearch" type="search" style="margin-top:10px" placeholder="ابحث في اللي اتعلمته…" autocomplete="off">
  <div id="lList" style="margin-top:10px">${lrnListHtml()}</div>`);
}
function openLearnForm(id) {
  const x = id ? S.learned[id] : null;
  if (id && !x) return;
  S.lrnId = id || '';
  showSheet(`
  <div class="sheet-h"><b>${x ? 'تعديل' : 'حاجة جديدة'}</b><button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">${ic('x')}</button></div>
  <form id="learnForm" autocomplete="off" novalidate>
    <label class="fld" style="margin-top:0"><span>اتعلمت إيه؟</span><textarea class="inp" name="text" rows="5" placeholder="معلومة جديدة عرفتها (منافسين، ميزانية، قرارات، أسعار…)">${esc(x?.text || '')}</textarea></label>
    <label class="fld"><span>الجهة (اختياري)</span><input class="inp" name="client" list="dl-lclients" value="${esc(x?.client || '')}"></label>
    <label class="fld"><span>التاريخ</span><input class="inp" type="date" name="date" value="${esc(x?.date || today())}"></label>
    <datalist id="dl-lclients">${clientNames().slice(0, 150).map(p => `<option value="${esc(p)}">`).join('')}</datalist>
    <div class="sheet-actions">
      <button class="btn pri block" type="submit">حفظ</button>
      ${x ? `<button class="btn danger block" type="button" data-act="lrnDel">${ic('trash', 18)} مسح</button>` : ''}
      <button class="btn block" type="button" data-act="lrnOpen">رجوع للقائمة</button>
    </div>
  </form>`);
  if (!x) setTimeout(() => $('#learnForm [name=text]')?.focus(), 80);
}
function saveLearnForm() {
  const f = $('#learnForm'), g = n => (f.querySelector(`[name=${n}]`)?.value || '').trim();
  const text = g('text');
  if (!text) return toast('اكتب اللي اتعلمته');
  const old = S.lrnId ? S.learned[S.lrnId] : null, id = old?.id || 'm' + gid();
  putLearn({ ...(old || {}), id, text, client: g('client'), date: g('date') || today(), ts: old?.ts || Date.now() });
  openLearnSheet(); toast('اتحفظ ✓');
}

/* ============ تشغيل ============ */
let unsubs = [];
const watchErr = e => {
  console.error(e);
  S.err = e && e.code === 'permission-denied' ? 'مفيش صلاحية لقراءة البيانات — راجع قواعد Firestore' : 'تعذر تحميل البيانات: ' + (e.code || e.message);
  renderSoon();
};
function startWatchers(uid) {
  S.err = '';
  unsubs = [
    api.watchSettings(uid, (s, info) => {
      S.settings = s; noteSync('s', info);
      if (!S.profSynced && s.employee) { S.profSynced = true; api.touchProfile(uid, { employee: s.employee }).catch(() => {}); }
      renderSoon();
    }, watchErr),
    api.watchEntries(uid, (list, info) => { S.entries = list; noteSync('e', info); S.err = ''; renderSoon(); }, watchErr),
    api.watchSettlements(uid, (list, info) => { S.settlements = list; noteSync('c', info); renderSoon(); }, watchErr),
    api.watchVisits(uid, (list, info) => { S.visits = list; noteSync('v', info); migrateLearned(); renderSoon(); }, watchErr),
    api.watchWork(w => { S.work = w; renderSoon(); }, e => console.warn('work', e)),
    api.watchDays(uid, list => { S.days = list; renderSoon(); }, e => console.warn('days', e)),
    api.watchMeta(uid, 'plans', d => { S.plans = d; renderSoon(); }, e => console.warn('plans', e)),
    api.watchMeta(uid, 'problems', d => { S.problems = d; renderSoon(); }, e => console.warn('problems', e)),
    api.watchMeta(uid, 'clients', d => { S.clients = d; renderSoon(); }, e => console.warn('clients', e)),
    // الدفتر الخاص: النقل من الزيارات القديمة بيستنى أول نسخة مؤكدة من السيرفر علشان ما نكتبش فوق حاجة موجودة
    api.watchMeta(uid, 'learned', (d, info) => {
      S.learned = d; if (!info?.cache) S.lrnLoaded = true;
      migrateLearned(); renderSoon();
      const l = $('#lList'); if (l) l.innerHTML = lrnListHtml();
    }, e => console.warn('learned', e))
  ];
}
function stopWatchers() {
  unsubs.forEach(u => { try { u(); } catch (e) { /* ignore */ } });
  unsubs = []; S.entries = []; S.settings = {}; S.settlements = [];
  S.sync = { e: false, s: false, c: false, v: false }; S.visits = []; S.isAdmin = false; S.adminSel = null;
  S.work = {}; S.days = []; S.dayT = null; S.wk = null;
  S.plans = {}; S.problems = {}; S.planWeek = ''; S.vPage = 'list'; S.vPlan = null; S.clients = {}; S.cF = 'client'; S.cQ = ''; S.cKey = '';
  S.learned = {}; S.lrnLoaded = false; S.lrnQ = ''; S.lrnId = ''; lrnMoved.clear();
  S.admin = { state: 'idle', users: [], at: 0, err: '' }; S.profSynced = false;
  S.rep = { state: 'idle', ym: '', users: [], at: 0, err: '' }; S.adminPage = 'home';
}

window.addEventListener('online', () => {
  S.online = true; renderSoon();
  // لو فيه تعديلات معلّقة وقت ما النت رجع: صحّي الاتصال بعد ثانيتين لو لسه ما اترفعتش
  setTimeout(() => { if (S.user && S.online && Object.values(S.sync).some(Boolean)) api.kick?.().catch(() => {}); }, 2000);
});
window.addEventListener('offline', () => { S.online = false; renderSoon(); });

// تثبيت التطبيق
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; renderSoon(); });
window.addEventListener('appinstalled', () => { S.installEvt = null; toast('اتثبّت التطبيق ✓'); renderSoon(); });

// اختصارات الشاشة الرئيسية: /?a=trip | meal | settle
function runShortcut() {
  const a = new URLSearchParams(location.search).get('a');
  if (!a) return;
  history.replaceState(null, '', location.pathname);
  setTimeout(() => {
    if (a === 'trip') openEntrySheet({ type: 'trip' });
    else if (a === 'meal') ACTIONS.quickMeal();
    else if (a === 'settle') { S.tab = 'settle'; render(); }
  }, 350);
}

if ('serviceWorker' in navigator) {
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had) { had = true; return; }
    // لو مفيش نافذة مفتوحة ولا كتابة شغالة: نحدّث علطول، غير كده ننبّه عشان ما نضيّعش اللي بتكتبه
    const busy = $('#sheetRoot')?.children.length || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    if (!busy) location.reload();
    else toast('في نسخة جديدة من التطبيق', { label: 'تحديث', fn: () => location.reload() }, 12000);
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(reg => {
      // لما ترجع للتطبيق بعد ما كان في الخلفية: نشوف لو فيه نسخة جديدة
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    // نطلب من المتصفح ميمسحش كاش التطبيق وبيانات الأوفلاين لما المساحة تقل
    try { navigator.storage?.persist?.(); } catch (e) { /* ignore */ }
  });
}

if (!configured) render();
else {
  api.onAuth(user => {
    stopWatchers(); hideAll();
    S.authReady = true; S.user = user; S.screen = ''; S.tab = 'home';
    if (user) {
      startWatchers(user.uid);
      api.touchProfile(user.uid, { email: user.email || '', name: user.displayName || '', lastSeen: Date.now() }).catch(() => {});
      const byMail = ADMIN_EMAILS.includes((user.email || '').toLowerCase()) && user.emailVerified !== false;
      if (byMail) S.isAdmin = true;
      api.isAdmin(user.uid).then(v => { if (S.user && S.user.uid === user.uid) { S.isAdmin = v || byMail; renderSoon(); } });
      runShortcut();
    }
    render();
  });
}
