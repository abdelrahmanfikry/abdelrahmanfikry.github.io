import './admin.css';
import * as S from '../lib/store.js';
import { DEFAULT_SITE } from '../lib/defaults.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200); };
const SECTION_NAMES = { bento: 'نبذة (Bento)', odoo: 'ديمو أودو الحي', github: 'إحصائيات GitHub الحية', infra: 'خط النشر (Pipeline)', projects: 'المشاريع', terminal: 'التيرمينال', experience: 'الخبرة', contact: 'التواصل' };

let SITE, PROJECTS, MSGS = [], TAB = 'overview', DIRTY = false;
window.addEventListener('beforeunload', e => { if (DIRTY) { e.preventDefault(); e.returnValue = ''; } });

S.onAuth(async user => { if (user) { await load(); shell(); } else loginView(); });

function loginView() {
  $('#root').innerHTML = `<div class="login"><form id="lf">
    <h1>لوحة التحكم</h1>
    ${S.DEMO ? '<p class="demo">وضع التجربة: اضغط دخول بدون بيانات. ضيف إعدادات Firebase في config.js عشان التشغيل الفعلي.</p>' : ''}
    <label>البريد<input type="email" name="e" autocomplete="username" ${S.DEMO ? '' : 'required'}></label>
    <label>كلمة السر<input type="password" name="p" autocomplete="current-password" ${S.DEMO ? '' : 'required'}></label>
    <button class="btn primary" type="submit">دخول</button>
    ${S.DEMO ? '' : '<button class="btn" type="button" id="fp">نسيت كلمة السر</button>'}
    <p class="muted" id="err" role="alert"></p></form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target);
    try { await S.login(f.get('e'), f.get('p')); if (S.DEMO) location.reload(); }
    catch { $('#err').textContent = 'البريد أو كلمة السر غير صحيحة'; }
  };
  const fp = $('#fp'); fp && (fp.onclick = async () => { const em = $('[name=e]').value; if (!em) return $('#err').textContent = 'اكتب البريد الأول'; await S.resetPassword(em).catch(() => {}); $('#err').textContent = 'لو البريد صحيح هيوصلك رابط'; });
}

async function load() {
  [SITE, PROJECTS, MSGS] = await Promise.all([S.getSite(), S.getProjects(), S.getMessages().catch(() => [])]);
  const have = new Set(SITE.sections.map(x => x.key));
  DEFAULT_SITE.sections.forEach(x => { if (!have.has(x.key)) SITE.sections.push(structuredClone(x)); });
}

function shell() {
  const unread = MSGS.filter(m => !m.read).length;
  const tabs = [['overview', 'نظرة عامة'], ['profile', 'البيانات الشخصية'], ['projects', 'المشاريع'], ['sections', 'الأقسام والمحتوى'], ['look', 'الشكل والألوان'], ['messages', 'الرسائل']];
  $('#root').innerHTML = `<div class="shell"><nav class="side" aria-label="الأقسام">
    <div class="logo">${esc(SITE.profile.name)}</div>
    ${tabs.map(([k, l]) => `<button data-tab="${k}" ${TAB === k ? 'aria-current="page"' : ''}>${l}${k === 'messages' && unread ? `<span class="pill">${unread}</span>` : ''}</button>`).join('')}
    <div class="spacer"></div>
    <button id="view">فتح الموقع ↗</button><button id="out">خروج</button>
  </nav><main class="main" id="main"></main></div>`;
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (DIRTY && !confirm('فيه تعديلات مش محفوظة. تكمل؟')) return; DIRTY = false; TAB = b.dataset.tab; shell(); });
  $('#view').onclick = () => window.open('./', '_blank');
  $('#out').onclick = async () => { await S.logout(); location.reload(); };
  VIEWS[TAB]();
}

const bar = (title, save = true) => `<div class="bar"><h2>${title}</h2>${save ? '<button class="btn primary" id="save">حفظ</button>' : ''}</div>${S.DEMO ? '<p class="demo">وضع التجربة: التعديلات بتتحفظ في المتصفح ده بس.</p>' : ''}`;
async function saveSite() { try { await S.saveSite(SITE); DIRTY = false; toast('اتحفظ'); } catch (e) { toast('الحفظ فشل: ' + e.message); } }
function track(root) { root.addEventListener('input', () => DIRTY = true); }

const VIEWS = {
  async overview() {
    const v = await S.getVisits(30); const days = Object.keys(v);
    const pv = days.map(d => v[d].page || 0); const total = pv.reduce((a, b) => a + b, 0); const max = Math.max(1, ...pv);
    const week = pv.slice(-7).reduce((a, b) => a + b, 0);
    const pc = {}; days.forEach(d => Object.entries(v[d]).forEach(([k, n]) => { if (k.startsWith('project_')) pc[k.slice(8)] = (pc[k.slice(8)] || 0) + n; }));
    const top = PROJECTS.map(p => ({ t: p.title, n: pc[p.id] || 0 })).sort((a, b) => b.n - a.n);
    $('#main').innerHTML = `${bar('نظرة عامة', false)}
    <div class="kpis">
      <div class="kpi"><div class="v">${total}</div><div class="l">زيارات آخر 30 يوم</div></div>
      <div class="kpi"><div class="v">${week}</div><div class="l">آخر 7 أيام</div></div>
      <div class="kpi"><div class="v">${MSGS.length}</div><div class="l">الرسائل (${MSGS.filter(m => !m.read).length} جديدة)</div></div>
      <div class="kpi"><div class="v">${PROJECTS.filter(p => p.visible !== false).length}</div><div class="l">مشاريع ظاهرة</div></div>
    </div>
    <div class="card"><h3>الزيارات اليومية</h3>
      <div class="chart" role="img" aria-label="زيارات يومية لآخر 30 يوم">${pv.map((n, i) => `<div style="height:${n / max * 100}%" data-t="${days[i]}: ${n}"></div>`).join('')}</div>
      <div class="axis"><span>${days[0]}</span><span>${days.at(-1)}</span></div></div>
    <div class="card"><h3>أكتر المشاريع فتحًا</h3>${top.map(x => `<div class="row" style="justify-content:space-between"><span>${esc(x.t)}</span><b>${x.n}</b></div>`).join('') || '<p class="muted">لسه مفيش</p>'}</div>`;
  },

  profile() {
    const p = SITE.profile;
    const f = (k, l, type = 'text') => `<label>${l}<input type="${type}" data-k="${k}" value="${esc(p[k])}"></label>`;
    const fa = (k, l) => `<label>${l} <span class="muted">(عربي)</span><input type="text" dir="rtl" data-k="${k}_ar" value="${esc(p[k + '_ar'])}"></label>`;
    const ta = (k, l) => `<div class="grid"><label>${l} <span class="muted">(English)</span><textarea rows="3" dir="ltr" data-k="${k}">${esc(p[k])}</textarea></label><label>${l} <span class="muted">(عربي)</span><textarea rows="3" dir="rtl" data-k="${k}_ar">${esc(p[k + '_ar'])}</textarea></label></div>`;
    $('#main').innerHTML = `${bar('البيانات الشخصية')}
    <div class="card"><h3>الصورة</h3><div class="row"><img class="photo" id="ph" alt="">
      <div class="row"><label class="btn" style="display:inline-flex;align-items:center">رفع صورة<input type="file" accept="image/*" id="phf" hidden></label><button class="btn danger" id="phx">حذف</button></div></div></div>
    <div class="card"><h3>التعريف</h3><p class="muted" style="margin:0">كل خانة ليها نسخة عربي، والزائر يبدّل اللغة من الموقع. لو العربي فاضي بيظهر الإنجليزي.</p>
      <div class="grid">${f('name', 'الاسم')}${fa('name', 'الاسم')}${f('title', 'المسمى الوظيفي')}${fa('title', 'المسمى الوظيفي')}${f('location', 'المكان')}${fa('location', 'المكان')}${f('now', 'شغال على إيه دلوقتي')}${fa('now', 'شغال على إيه دلوقتي')}</div>
      ${ta('headline', 'العنوان الرئيسي')}${ta('bio', 'نبذة')}
      <div class="row"><label class="inline"><input type="checkbox" data-k="available" ${p.available ? 'checked' : ''}>متاح لفرص جديدة</label></div>
      <div class="grid">${f('availableText', 'نص "متاح"')}${fa('availableText', 'نص "متاح"')}</div></div>
    <div class="card"><h3>التواصل والروابط</h3><div class="grid">${f('email', 'البريد', 'email')}${f('phone', 'الموبايل')}${f('whatsapp', 'واتساب (بالكود الدولي)')}${f('github', 'GitHub', 'url')}${f('linkedin', 'LinkedIn', 'url')}</div>
      <div class="row" id="cvrow"></div>
      <div class="grid"><label>عنوان قسم التواصل<input type="text" id="ct" value="${esc(SITE.contactTitle)}"></label><label>عنوان قسم التواصل (عربي)<input type="text" dir="rtl" id="cta" value="${esc(SITE.contactTitle_ar)}"></label></div></div>`;
    S.getImage(p.photo).then(u => { if (u) $('#ph').src = u; });
    const m = $('#main'); track(m);
    m.querySelectorAll('[data-k]').forEach(i => i.oninput = i.onchange = () => { p[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; });
    $('#ct').oninput = e => SITE.contactTitle = e.target.value;
    $('#cta').oninput = e => SITE.contactTitle_ar = e.target.value;
    $('#phf').onchange = async e => { const fl = e.target.files[0]; if (!fl) return; toast('بيرفع…'); const d = await S.shrinkImage(fl, 900); p.photo = await S.putImage(d); $('#ph').src = d; DIRTY = true; toast('اترفعت — اضغط حفظ'); };
    const cvRow = () => { $('#cvrow').innerHTML = [['cv','PDF','application/pdf'],['cvDocx','Word','.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document']].map(([k,l,a]) => `<label class="btn" style="display:inline-flex;align-items:center">${p[k] ? 'تم: ' : ''}السيرة الذاتية ${l}<input type="file" accept="${a}" data-cv="${k}" hidden></label>${p[k] ? `<button class="btn sm danger" data-cvx="${k}">حذف ${l}</button>` : ''}`).join('');
      document.querySelectorAll('[data-cv]').forEach(i => i.onchange = async e => { const fl = e.target.files[0]; if (!fl) return; try { toast('بيرفع…'); p[i.dataset.cv] = await S.putImage(await S.readFile(fl)); DIRTY = true; toast('اترفع — اضغط حفظ'); cvRow(); } catch (err) { toast(err.message); } });
      document.querySelectorAll('[data-cvx]').forEach(b => b.onclick = () => { p[b.dataset.cvx] = ''; DIRTY = true; cvRow(); }); };
    cvRow();
    $('#phx').onclick = () => { p.photo = ''; $('#ph').removeAttribute('src'); DIRTY = true; };
    $('#save').onclick = saveSite;
  },

  async projects() {
    $('#main').innerHTML = `${bar('المشاريع', false)}<div class="row"><button class="btn primary" id="add">+ مشروع جديد</button></div><div id="pl" style="display:flex;flex-direction:column;gap:10px"></div>`;
    const pl = $('#pl');
    pl.innerHTML = PROJECTS.map((p, i) => `<div class="item"><img class="thumb" data-img="${esc(p.image)}" alt="">
      <div class="t"><b>${esc(p.title)}</b><span>${esc(p.tags)}${p.visible === false ? ' · مخفي' : ''}${p.featured ? ' · مميز' : ''}</span></div>
      <div class="row"><button class="btn sm" data-up="${i}" aria-label="لفوق" ${i ? '' : 'disabled'}>↑</button><button class="btn sm" data-dn="${i}" aria-label="لتحت" ${i < PROJECTS.length - 1 ? '' : 'disabled'}>↓</button>
      <button class="btn sm" data-ed="${i}">تعديل</button><button class="btn sm danger" data-del="${i}">حذف</button></div></div>`).join('') || '<p class="muted">مفيش مشاريع</p>';
    pl.querySelectorAll('img[data-img]').forEach(async im => { const u = await S.getImage(im.dataset.img); if (u) im.src = u; });
    $('#add').onclick = () => editProject({ kind: 'odoo', title: '', tags: '', desc: '', problem: '', approach: '', metric: '', metricLabel: '', image: '', link: '', visible: true, featured: false, order: PROJECTS.length + 1 });
    pl.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => editProject(structuredClone(PROJECTS[+b.dataset.ed])));
    pl.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { const p = PROJECTS[+b.dataset.del]; if (!confirm(`حذف "${p.title}"؟`)) return; await S.deleteProject(p.id); PROJECTS = await S.getProjects(); toast('اتحذف'); VIEWS.projects(); });
    const move = async (i, d) => { const a = PROJECTS[i], b = PROJECTS[i + d]; [a.order, b.order] = [i + d + 1, i + 1]; await Promise.all([S.saveProject(a), S.saveProject(b)]); PROJECTS = await S.getProjects(); VIEWS.projects(); };
    pl.querySelectorAll('[data-up]').forEach(b => b.onclick = () => move(+b.dataset.up, -1));
    pl.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => move(+b.dataset.dn, 1));
  },

  sections() {
    const listEditor = (key, fields, title) => `<div class="card"><h3>${title}</h3><div class="list-edit" data-list="${key}">${SITE[key].map((it, i) => `<div class="li">${fields.map(([fk, ph]) => `<input type="text" aria-label="${ph}" placeholder="${ph}" data-i="${i}" data-f="${fk}" value="${esc(fk ? it[fk] : it)}">`).join('')}<button class="btn sm danger" data-rm="${i}" aria-label="حذف">×</button></div>`).join('')}</div><button class="btn sm" data-addto="${key}">+ إضافة</button></div>`;
    $('#main').innerHTML = `${bar('الأقسام والمحتوى')}
    <div class="card"><h3>ترتيب الأقسام وظهورها</h3><div style="display:flex;flex-direction:column;gap:8px">${SITE.sections.map((s, i) => `<div class="item">
      <label class="inline"><input type="checkbox" data-vis="${i}" ${s.visible ? 'checked' : ''}>${SECTION_NAMES[s.key]}</label>
      <div class="t" style="display:flex;gap:8px"><input type="text" aria-label="عنوان القسم بالإنجليزي" data-lbl="${i}" value="${esc(s.label)}"><input type="text" dir="rtl" aria-label="عنوان القسم بالعربي" data-lbla="${i}" value="${esc(s.label_ar)}"></div>
      <div class="row"><button class="btn sm" data-su="${i}" aria-label="لفوق" ${i ? '' : 'disabled'}>↑</button><button class="btn sm" data-sd="${i}" aria-label="لتحت" ${i < SITE.sections.length - 1 ? '' : 'disabled'}>↓</button></div></div>`).join('')}</div></div>
    ${listEditor('stats', [['value', 'الرقم'], ['label', 'الوصف'], ['label_ar', 'الوصف (عربي)']], 'الأرقام')}
    ${listEditor('experience', [['role', 'المسمى'], ['role_ar', 'المسمى (عربي)'], ['company', 'الشركة'], ['company_ar', 'الشركة (عربي)'], ['from', 'من'], ['to', 'إلى'], ['to_ar', 'إلى (عربي)'], ['note', 'ملاحظة'], ['note_ar', 'ملاحظة (عربي)']], 'الخبرة')}
    ${listEditor('skills', [['', 'مهارة']], 'المهارات')}
    ${listEditor('certs', [['', 'شهادة']], 'الشهادات')}`;
    const m = $('#main'); track(m);
    m.querySelectorAll('[data-vis]').forEach(c => c.onchange = () => { SITE.sections[+c.dataset.vis].visible = c.checked; DIRTY = true; });
    m.querySelectorAll('[data-lbl]').forEach(c => c.oninput = () => SITE.sections[+c.dataset.lbl].label = c.value);
    m.querySelectorAll('[data-lbla]').forEach(c => c.oninput = () => SITE.sections[+c.dataset.lbla].label_ar = c.value);
    const mv = (i, d) => { const a = SITE.sections; [a[i], a[i + d]] = [a[i + d], a[i]]; DIRTY = true; VIEWS.sections(); };
    m.querySelectorAll('[data-su]').forEach(b => b.onclick = () => mv(+b.dataset.su, -1));
    m.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => mv(+b.dataset.sd, 1));
    m.querySelectorAll('[data-list]').forEach(box => {
      const key = box.dataset.list;
      box.querySelectorAll('input').forEach(inp => inp.oninput = () => { const i = +inp.dataset.i, f = inp.dataset.f; if (f) SITE[key][i][f] = inp.value; else SITE[key][i] = inp.value; });
      box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { SITE[key].splice(+b.dataset.rm, 1); DIRTY = true; VIEWS.sections(); });
    });
    m.querySelectorAll('[data-addto]').forEach(b => b.onclick = () => { const k = b.dataset.addto; SITE[k].push(['skills', 'certs'].includes(k) ? '' : {}); DIRTY = true; VIEWS.sections(); });
    $('#save').onclick = saveSite;
  },

  look() {
    const t = SITE.theme;
    $('#main').innerHTML = `${bar('الشكل والألوان')}
    <div class="card"><h3>لون التمييز</h3><p class="muted" style="margin:0">بيتطبّق على الأزرار والـ3D والداشبورد والتيرمينال.</p>
      <div class="row"><input type="color" id="ac" value="${esc(t.accent)}" aria-label="لون مخصص">${['#4ade80', '#38bdf8', '#a78bfa', '#fb923c', '#f472b6', '#facc15'].map(c => `<button class="btn sm" data-c="${c}" style="background:${c};width:42px;${t.accent === c ? 'outline:3px solid #111;outline-offset:2px' : ''}" aria-label="${c}"></button>`).join('')}</div></div>
    <div class="card"><h3>اللغة الافتراضية</h3><p class="muted" style="margin:0">الزائر يقدر يبدّل من زرار اللغة في الموقع، واختياره بيتحفظ عنده.</p><select id="lg" style="max-width:240px"><option value="en" ${t.lang !== 'ar' ? 'selected' : ''}>English</option><option value="ar" ${t.lang === 'ar' ? 'selected' : ''}>العربية</option></select></div>
    <div class="row"><button class="btn" id="pv">معاينة الموقع بعد الحفظ ↗</button></div>`;
    const m = $('#main');
    $('#ac').oninput = e => { t.accent = e.target.value; DIRTY = true; };
    m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { t.accent = b.dataset.c; DIRTY = true; VIEWS.look(); });
    $('#lg').onchange = e => { t.lang = e.target.value; DIRTY = true; };
    $('#pv').onclick = async () => { await saveSite(); window.open('./', '_blank'); };
    $('#save').onclick = saveSite;
  },

  async messages() {
    MSGS = await S.getMessages().catch(() => MSGS);
    $('#main').innerHTML = `${bar('الرسائل', false)}<div style="display:flex;flex-direction:column;gap:10px">${MSGS.map(m => `<div class="msg ${m.read ? '' : 'unread'}">
      <div class="row" style="justify-content:space-between"><b>${esc(m.name)} <span class="muted">— <a href="mailto:${esc(m.email)}">${esc(m.email)}</a></span></b><span class="muted">${new Date(m.at).toLocaleString('ar-EG')}</span></div>
      <p>${esc(m.body)}</p><div class="row"><a class="btn sm" href="mailto:${esc(m.email)}" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit">رد</a>
      <button class="btn sm" data-rd="${m.id}" data-v="${m.read ? 0 : 1}">${m.read ? 'علّم كغير مقروءة' : 'علّم كمقروءة'}</button><button class="btn sm danger" data-dl="${m.id}">حذف</button></div></div>`).join('') || '<p class="muted">مفيش رسائل لسه</p>'}</div>`;
    document.querySelectorAll('[data-rd]').forEach(b => b.onclick = async () => { await S.markMessage(b.dataset.rd, !!+b.dataset.v); shellKeep(); });
    document.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { if (!confirm('حذف الرسالة؟')) return; await S.deleteMessage(b.dataset.dl); shellKeep(); });
  }
};
async function shellKeep() { MSGS = await S.getMessages(); shell(); }

function editProject(p) {
  const d = document.createElement('div'); d.className = 'modal';
  const f = (k, l) => `<label>${l}<input type="text" data-k="${k}" value="${esc(p[k])}"></label>`;
  const fa = (k, l) => `<label>${l} (عربي)<input type="text" dir="rtl" data-k="${k}_ar" value="${esc(p[k + '_ar'])}"></label>`;
  const ta = (k, l, r = 3) => `<label>${l}<textarea rows="${r}" data-k="${k}">${esc(p[k])}</textarea></label><label>${l} (عربي)<textarea rows="${r}" dir="rtl" data-k="${k}_ar">${esc(p[k + '_ar'])}</textarea></label>`;
  d.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="تعديل مشروع">
    <div class="bar"><h3>${p.id ? 'تعديل مشروع' : 'مشروع جديد'}</h3><button class="btn sm" id="cx" aria-label="إغلاق">×</button></div>
    <div class="row"><img class="thumb" id="pim" alt="" style="width:160px;height:100px"><label class="btn" style="display:inline-flex;align-items:center">صورة المشروع<input type="file" accept="image/*" id="pif" hidden></label><button class="btn danger sm" id="pix">حذف الصورة</button></div>
    <div class="grid">${f('title', 'اسم المشروع')}${fa('title', 'اسم المشروع')}</div>
    <div class="grid">${f('tags', 'التقنيات (افصل بفاصلة)')}<label>النوع<select data-k="kind">${[['odoo', 'أودو'], ['web', 'موقع / تطبيق'], ['devops', 'DevOps']].map(([v, l]) => `<option value="${v}" ${p.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="grid">${ta('desc', 'وصف قصير', 2)}${ta('problem', 'التحدي')}${ta('approach', 'الحل')}</div>
    <div class="grid">${f('metric', 'النتيجة (رقم، مثلًا −70%)')}${f('metricLabel', 'وصف النتيجة')}${fa('metricLabel', 'وصف النتيجة')}${f('link', 'رابط (GitHub/Demo)')}</div>
    <div class="row"><label class="inline"><input type="checkbox" data-k="visible" ${p.visible !== false ? 'checked' : ''}>ظاهر في الموقع</label><label class="inline"><input type="checkbox" data-k="featured" ${p.featured ? 'checked' : ''}>مميز</label></div>
    <div class="row"><button class="btn primary" id="ps">حفظ المشروع</button><button class="btn" id="pc">إلغاء</button></div></div>`;
  document.body.appendChild(d);
  S.getImage(p.image).then(u => { if (u) $('#pim').src = u; });
  d.querySelectorAll('[data-k]').forEach(i => i.oninput = i.onchange = () => p[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value);
  $('#pif').onchange = async e => { const fl = e.target.files[0]; if (!fl) return; toast('بيرفع…'); const u = await S.shrinkImage(fl); p.image = await S.putImage(u); $('#pim').src = u; toast('اترفعت'); };
  $('#pix').onclick = () => { p.image = ''; $('#pim').removeAttribute('src'); };
  const close = () => d.remove();
  $('#cx').onclick = $('#pc').onclick = close;
  d.onkeydown = e => { if (e.key === 'Escape') close(); };
  $('#ps').onclick = async () => { if (!p.title.trim()) return toast('اكتب اسم المشروع'); await S.saveProject(p); PROJECTS = await S.getProjects(); close(); toast('اتحفظ'); VIEWS.projects(); };
  d.querySelector('input').focus();
}
