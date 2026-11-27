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

  // كاش محلي علشان التطبيق يشتغل أوفلاين ويكون سريع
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
  const plain = d => ({ id: d.id, ...d.data() });

  api = {
    onAuth: cb => A.onAuthStateChanged(auth, cb),
    login: (e, p) => A.signInWithEmailAndPassword(auth, e, p),
    register: (e, p) => A.createUserWithEmailAndPassword(auth, e, p),
    google: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
    logout: () => A.signOut(auth),
    reset: e => A.sendPasswordResetEmail(auth, e),

    newId: uid => F.doc(col(uid, 'entries')).id,

    // الحركات المفتوحة بس (اللي لسه ما اتصفتش)
    watchEntries: (uid, cb, onErr) =>
      F.onSnapshot(
        F.query(col(uid, 'entries'), F.where('settled', '==', false)),
        s => cb(s.docs.map(plain), s.metadata.hasPendingWrites),
        onErr
      ),

    watchSettings: (uid, cb, onErr) =>
      F.onSnapshot(settingsRef(uid), s => cb(s.exists() ? s.data() : {}), onErr),

    watchSettlements: (uid, cb, onErr) =>
      F.onSnapshot(
        F.query(col(uid, 'settlements'), F.orderBy('number', 'desc'), F.limit(30)),
        s => cb(s.docs.map(plain)),
        onErr
      ),

    saveEntry: (uid, id, data) => F.setDoc(F.doc(col(uid, 'entries'), id), data),
    removeEntry: (uid, id) => F.deleteDoc(F.doc(col(uid, 'entries'), id)),
    saveSettings: (uid, patch) => F.setDoc(settingsRef(uid), patch, { merge: true }),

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
    }
  };
}

export { api };
