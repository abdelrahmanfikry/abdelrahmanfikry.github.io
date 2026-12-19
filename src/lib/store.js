// طبقة البيانات: Firebase لو متظبط، وإلا localStorage (وضع التجربة)
import { DEFAULT_SITE, DEFAULT_PROJECTS } from './defaults.js';

import CFG from '../config.js';
export const DEMO = !CFG.firebase || !CFG.firebase.projectId;

let fb = null;

async function init() {
  if (DEMO || fb) return fb;
  const app = await import('firebase/app');
  const fs = await import('firebase/firestore');
  const au = await import('firebase/auth');
  const a = app.initializeApp(CFG.firebase);
  fb = { fs, au, db: fs.getFirestore(a), auth: au.getAuth(a) };
  return fb;
}

// ---------- وضع التجربة ----------
const L = {
  get(k, d) { try { const v = localStorage.getItem('pf_' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pf_' + k, JSON.stringify(v)); } catch (e) { alert('مساحة المتصفح امتلأت — صغّر الصور'); } }
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => new Date().toISOString().slice(0, 10);

export async function getSite() {
  if (DEMO) return { ...structuredClone(DEFAULT_SITE), ...L.get('site', {}) };
  const { fs, db } = await init();
  const s = await fs.getDoc(fs.doc(db, 'site', 'main'));
  return s.exists() ? { ...structuredClone(DEFAULT_SITE), ...s.data() } : structuredClone(DEFAULT_SITE);
}
export async function saveSite(data) {
  if (DEMO) return L.set('site', data);
  const { fs, db } = await init();
  await fs.setDoc(fs.doc(db, 'site', 'main'), data);
}

export async function getProjects() {
  let list;
  if (DEMO) list = L.get('projects', null) ?? structuredClone(DEFAULT_PROJECTS);
  else {
    const { fs, db } = await init();
    const q = await fs.getDocs(fs.collection(db, 'projects'));
    list = q.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}
export async function saveProject(p) {
  const id = p.id || uid(); const data = { ...p }; delete data.id;
  if (DEMO) { const l = L.get('projects', null) ?? structuredClone(DEFAULT_PROJECTS); const i = l.findIndex(x => x.id === id); if (i < 0) l.push({ id, ...data }); else l[i] = { id, ...data }; L.set('projects', l); return id; }
  const { fs, db } = await init();
  await fs.setDoc(fs.doc(db, 'projects', id), data); return id;
}
export async function deleteProject(id) {
  if (DEMO) return L.set('projects', (L.get('projects', null) ?? DEFAULT_PROJECTS).filter(x => x.id !== id));
  const { fs, db } = await init();
  await fs.deleteDoc(fs.doc(db, 'projects', id));
}

// الصور: تتصغّر في المتصفح وتتحفظ كمستند مستقل (من غير Firebase Storage المدفوع)
export async function shrinkImage(file, max = 1200) {
  const img = await createImageBitmap(file);
  const r = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  let q = 0.82, out = c.toDataURL('image/webp', q);
  while (out.length > 700000 && q > 0.4) { q -= 0.1; out = c.toDataURL('image/webp', q); }
  return out;
}
// Small documents (the CV) are stored the same way as images: one document each.
export function readFile(file, max = 700000) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => (r.result.length > max ? no(new Error('الملف أكبر من 500KB')) : ok(r.result));
    r.onerror = () => no(r.error); r.readAsDataURL(file);
  });
}
export async function putImage(dataUrl) {
  const id = uid();
  if (DEMO) { L.set('img_' + id, dataUrl); return id; }
  const { fs, db } = await init();
  await fs.setDoc(fs.doc(db, 'images', id), { data: dataUrl }); return id;
}
const imgCache = {};
export async function getImage(id) {
  if (!id) return '';
  if (id.startsWith('http') || id.startsWith('data:')) return id;
  if (imgCache[id]) return imgCache[id];
  if (DEMO) return (imgCache[id] = L.get('img_' + id, ''));
  const { fs, db } = await init();
  const s = await fs.getDoc(fs.doc(db, 'images', id));
  return (imgCache[id] = s.exists() ? s.data().data : '');
}

// الرسائل
export async function sendMessage(m) {
  const msg = { name: String(m.name).slice(0, 100), email: String(m.email).slice(0, 150), body: String(m.body).slice(0, 3000), at: Date.now(), read: false };
  if (DEMO) { const l = L.get('messages', []); l.unshift({ id: uid(), ...msg }); return L.set('messages', l); }
  const { fs, db } = await init();
  await fs.addDoc(fs.collection(db, 'messages'), msg);
}
export async function getMessages() {
  if (DEMO) return L.get('messages', []);
  const { fs, db } = await init();
  const q = await fs.getDocs(fs.query(fs.collection(db, 'messages'), fs.orderBy('at', 'desc'), fs.limit(200)));
  return q.docs.map(d => ({ id: d.id, ...d.data() }));
}
export async function markMessage(id, read) {
  if (DEMO) { const l = L.get('messages', []); const m = l.find(x => x.id === id); if (m) m.read = read; return L.set('messages', l); }
  const { fs, db } = await init(); await fs.updateDoc(fs.doc(db, 'messages', id), { read });
}
export async function deleteMessage(id) {
  if (DEMO) return L.set('messages', L.get('messages', []).filter(x => x.id !== id));
  const { fs, db } = await init(); await fs.deleteDoc(fs.doc(db, 'messages', id));
}

// الزيارات: عدّاد يومي + عدّاد لكل مشروع
export async function trackVisit(kind = 'page') {
  const key = 'pf_seen_' + kind + today();
  if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, 1);
  if (DEMO) { const v = L.get('visits', {}); v[today()] = v[today()] || { page: 0 }; v[today()][kind] = (v[today()][kind] || 0) + 1; return L.set('visits', v); }
  const { fs, db } = await init();
  await fs.setDoc(fs.doc(db, 'visits', today()), { [kind]: fs.increment(1) }, { merge: true }).catch(() => {});
}
export async function getVisits(days = 30) {
  const out = {};
  for (let i = days - 1; i >= 0; i--) out[new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)] = {};
  if (DEMO) { const v = L.get('visits', {}); for (const k in out) out[k] = v[k] || {}; return out; }
  const { fs, db } = await init();
  const q = await fs.getDocs(fs.query(fs.collection(db, 'visits'), fs.where(fs.documentId(), '>=', Object.keys(out)[0])));
  q.docs.forEach(d => { if (d.id in out) out[d.id] = d.data(); });
  return out;
}

// الدخول
export async function login(email, pass) {
  if (DEMO) { L.set('demo_auth', true); return true; }
  const { au, auth } = await init(); await au.signInWithEmailAndPassword(auth, email, pass); return true;
}
export async function logout() {
  if (DEMO) return localStorage.removeItem('pf_demo_auth');
  const { au, auth } = await init(); await au.signOut(auth);
}
export async function onAuth(cb) {
  if (DEMO) return cb(L.get('demo_auth', false) ? { email: 'demo' } : null);
  const { au, auth } = await init(); au.onAuthStateChanged(auth, cb);
}
export async function resetPassword(email) {
  const { au, auth } = await init(); await au.sendPasswordResetEmail(auth, email);
}
