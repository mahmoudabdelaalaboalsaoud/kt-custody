// طبقة فايربيس — كل التعامل مع Firebase هنا بس
import { firebaseConfig } from './firebase-config.js';

const V = '10.14.1';
const base = `https://www.gstatic.com/firebasejs/${V}`;

export const configured = !!firebaseConfig.apiKey && !/PASTE/i.test(firebaseConfig.apiKey);

let api = {};

if (configured) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`)
  ]);

  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);

  // كاش محلي دائم: التطبيق يفتح فوراً ويشتغل أوفلاين، والتعديلات بتترفع لما النت يرجع
  let db;
  try {
    db = F.initializeFirestore(app, {
      localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }),
      ignoreUndefinedProperties: true
    });
  } catch (e) {
    db = F.getFirestore(app);
  }

  const col = (uid, name) => F.collection(db, 'users', uid, name);
  const settingsRef = uid => F.doc(db, 'users', uid, 'meta', 'settings');
  const profileRef = uid => F.doc(db, 'users', uid);
  const plain = d => ({ id: d.id, ...d.data() });
  const META = { includeMetadataChanges: true };
  // pending = فيه تعديلات لسه ما اترفعتش، cache = البيانات من الجهاز مش من السيرفر
  const info = s => ({ pending: s.metadata.hasPendingWrites, cache: s.metadata.fromCache });

  api = {
    onAuth: cb => A.onAuthStateChanged(auth, cb),
    login: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    register: (e, p) => A.createUserWithEmailAndPassword(auth, e, p),
    google: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
    logout: () => A.signOut(auth),
    reset: e => A.sendPasswordResetEmail(auth, e),

    newId: uid => F.doc(col(uid, 'entries')).id,

    watchEntries: (uid, cb, onErr) =>
      F.onSnapshot(
        F.query(col(uid, 'entries'), F.where('settled', '==', false)), META,
        s => cb(s.docs.map(plain), info(s)), onErr
      ),

    watchSettings: (uid, cb, onErr) =>
      F.onSnapshot(settingsRef(uid), META, s => cb(s.exists() ? s.data() : {}, info(s)), onErr),

    watchSettlements: (uid, cb, onErr) =>
      F.onSnapshot(
        F.query(col(uid, 'settlements'), F.orderBy('number', 'desc'), F.limit(30)), META,
        s => cb(s.docs.map(plain), info(s)), onErr
      ),

    // الزيارات (تقرير النشاط اليومي)
    watchVisits: (uid, cb, onErr) =>
      F.onSnapshot(
        F.query(col(uid, 'visits'), F.orderBy('date', 'desc'), F.limit(300)), META,
        s => cb(s.docs.map(plain), info(s)), onErr
      ),
    newVisitId: uid => F.doc(col(uid, 'visits')).id,
    saveVisit: (uid, id, data) => F.setDoc(F.doc(col(uid, 'visits'), id), data),
    removeVisit: (uid, id) => F.deleteDoc(F.doc(col(uid, 'visits'), id)),
    // نقل «اتعلمت» القديمة من مستند الزيارة (اللي الأدمن بيقراه) لدفتر خاص: بنشيل الحقل بس
    stripPending: (uid, id) => F.setDoc(F.doc(col(uid, 'visits'), id), { pending: F.deleteField() }, { merge: true }),

    // جدول العمل (إعداد عام: الأدمن بيكتب والكل بيقرا) + أيام المرضي/الإجازات لكل موظف
    watchWork: (cb, onErr) => F.onSnapshot(F.doc(db, 'config', 'work'), s => cb(s.exists() ? s.data() : {}), onErr),
    saveWork: data => F.setDoc(F.doc(db, 'config', 'work'), data),
    watchDays: (uid, cb, onErr) =>
      F.onSnapshot(F.query(col(uid, 'days'), F.orderBy('date', 'desc'), F.limit(400)), s => cb(s.docs.map(plain)), onErr),
    saveDay: (uid, date, data) => F.setDoc(F.doc(col(uid, 'days'), date), { ...data, date }),
    removeDay: (uid, date) => F.deleteDoc(F.doc(col(uid, 'days'), date)),

    // الخطة الأسبوعية + المشاكل: مستند لكل نوع جوه meta (قواعد فايربيس الحالية بتغطيها من غير أي تعديل)
    watchMeta: (uid, id, cb, onErr) =>
      F.onSnapshot(F.doc(db, 'users', uid, 'meta', id), META, s => cb(s.exists() ? s.data() : {}, info(s)), onErr),
    mergeMeta: (uid, id, patch) => F.setDoc(F.doc(db, 'users', uid, 'meta', id), patch, { merge: true }),
    delKey: () => F.deleteField(),

    saveEntry: (uid, id, data) => F.setDoc(F.doc(col(uid, 'entries'), id), data),
    removeEntry: (uid, id) => F.deleteDoc(F.doc(col(uid, 'entries'), id)),
    saveSettings: (uid, patch) => F.setDoc(settingsRef(uid), patch, { merge: true }),
    touchProfile: (uid, data) => F.setDoc(profileRef(uid), data, { merge: true }),

    // استنى لحد ما كل التعديلات المعلّقة تترفع للسيرفر
    sync: () => F.waitForPendingWrites(db),
    // نصحّي اتصال فايربيس بعد رجوع النت (بدل ما نستنى مهلة إعادة المحاولة)
    kick: async () => { await F.disableNetwork(db); await F.enableNetwork(db); },

    // إقفال الفترة: كشف + تعليم الحركات كمصفّاة + ترحيل الرصيد (على دفعات)
    closePeriod: (uid, settlement, entryIds, settingsPatch) => {
      const sRef = F.doc(col(uid, 'settlements'));
      let batch = F.writeBatch(db);
      batch.set(sRef, settlement);
      batch.set(settingsRef(uid), settingsPatch, { merge: true });
      let n = 2;
      const commits = [];
      for (const id of entryIds) {
        if (n >= 450) { commits.push(batch.commit()); batch = F.writeBatch(db); n = 0; }
        batch.update(F.doc(col(uid, 'entries'), id), { settled: true, settlementId: sRef.id });
        n++;
      }
      commits.push(batch.commit());
      return Promise.all(commits);
    },

    /* ---------- الإدارة ---------- */
    isAdmin: async uid => {
      try { return (await F.getDoc(F.doc(db, 'admins', uid))).exists(); }
      catch (e) { return false; }
    },

    // كل الموظفين + حركاتهم المفتوحة + إعداداتهم + آخر الكشوف
    adminLoad: async () => {
      const snap = await F.getDocs(F.collection(db, 'users'));
      const users = snap.docs.map(plain);
      await Promise.all(users.map(async u => {
        const mref = id => F.doc(db, 'users', u.id, 'meta', id);
        const [e, st, se, vi, dy, pb, pl] = await Promise.all([
          F.getDocs(F.query(col(u.id, 'entries'), F.where('settled', '==', false))),
          F.getDoc(settingsRef(u.id)),
          F.getDocs(F.query(col(u.id, 'settlements'), F.orderBy('number', 'desc'), F.limit(30))),
          F.getDocs(F.query(col(u.id, 'visits'), F.orderBy('date', 'desc'), F.limit(80))),
          F.getDocs(F.query(col(u.id, 'days'), F.orderBy('date', 'desc'), F.limit(150))),
          F.getDoc(mref('problems')).catch(() => null),
          F.getDoc(mref('plans')).catch(() => null)
        ]);
        u.problems = pb && pb.exists() ? pb.data() : {};
        u.plans = pl && pl.exists() ? pl.data() : {};
        u.days = dy.docs.map(plain);
        u.entries = e.docs.map(plain);
        u.settings = st.exists() ? st.data() : {};
        u.settlements = se.docs.map(plain);
        u.visits = vi.docs.map(plain);
      }));
      return users;
    },

    // تقارير شهرية: كل حركات وزيارات الموظفين في فترة (مفتوحة ومصفّاة)
    adminMonths: async (a, b) => {
      const snap = await F.getDocs(F.collection(db, 'users'));
      const users = snap.docs.map(plain);
      await Promise.all(users.map(async u => {
        const [st, e, v, dy] = await Promise.all([
          F.getDoc(settingsRef(u.id)),
          F.getDocs(F.query(col(u.id, 'entries'), F.where('date', '>=', a), F.where('date', '<=', b))),
          F.getDocs(F.query(col(u.id, 'visits'), F.where('date', '>=', a), F.where('date', '<=', b))),
          F.getDocs(F.query(col(u.id, 'days'), F.where('date', '>=', a), F.where('date', '<=', b)))
        ]);
        u.mDays = dy.docs.map(plain);
        u.settings = st.exists() ? st.data() : {};
        u.mEntries = e.docs.map(plain);
        u.mVisits = v.docs.map(plain);
      }));
      return users;
    },

    /* ---------- نسخة احتياطية ---------- */
    backupAll: async uid => {
      const mref = id => F.doc(db, 'users', uid, 'meta', id);
      const [e, s, v, st, pl, pb, cl, ln] = await Promise.all([
        F.getDocs(col(uid, 'entries')), F.getDocs(col(uid, 'settlements')),
        F.getDocs(col(uid, 'visits')), F.getDoc(settingsRef(uid)),
        F.getDoc(mref('plans')).catch(() => null), F.getDoc(mref('problems')).catch(() => null), F.getDoc(mref('clients')).catch(() => null),
        F.getDoc(mref('learned')).catch(() => null)
      ]);
      return { entries: e.docs.map(plain), settlements: s.docs.map(plain), visits: v.docs.map(plain), settings: st.exists() ? st.data() : {},
        plans: pl && pl.exists() ? pl.data() : {}, problems: pb && pb.exists() ? pb.data() : {}, clients: cl && cl.exists() ? cl.data() : {},
        learned: ln && ln.exists() ? ln.data() : {} };
    },
    // استرجاع: بيكتب بس المستندات الناقصة (الكشوف مش بترجع لأنها محمية)
    restoreDocs: async (uid, entries, visits, plans, problems, clients, learned) => {
      if (learned && Object.keys(learned).length) await F.setDoc(F.doc(db, 'users', uid, 'meta', 'learned'), learned, { merge: true });
      if (plans && Object.keys(plans).length) await F.setDoc(F.doc(db, 'users', uid, 'meta', 'plans'), plans, { merge: true });
      if (problems && Object.keys(problems).length) await F.setDoc(F.doc(db, 'users', uid, 'meta', 'problems'), problems, { merge: true });
      if (clients && Object.keys(clients).length) await F.setDoc(F.doc(db, 'users', uid, 'meta', 'clients'), clients, { merge: true });
      let batch = F.writeBatch(db), n = 0;
      const commits = [];
      const put = (c, x) => {
        const { id, ...d } = x;
        if (n >= 450) { commits.push(batch.commit()); batch = F.writeBatch(db); n = 0; }
        batch.set(F.doc(col(uid, c), id), d); n++;
      };
      entries.forEach(x => put('entries', x));
      visits.forEach(x => put('visits', x));
      commits.push(batch.commit());
      await Promise.all(commits);
    },

    updateSettlement: (uid, id, patch) => F.updateDoc(F.doc(col(uid, 'settlements'), id), patch)
  };
}

export { api };
