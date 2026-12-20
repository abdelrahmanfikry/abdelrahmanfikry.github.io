import { createContext, useContext } from 'react';

// Interface strings in both languages. Content strings live in the site data:
// any field can have an Arabic twin named <field>_ar, filled from the dashboard.
const UI = {
  en: {
    skip: 'Skip to content', contact: 'Contact', viewWork: 'See the work', cv: 'Download CV',
    basedIn: 'Based in', certs: 'Certifications', stack: 'Stack', top: 'back to top',
    lang: 'العربية', langLabel: 'Switch to Arabic',
    challenge: 'Challenge', approach: 'Approach', result: 'Result', open: 'Open case study', close: 'Close', visit: 'Open link',
    send: 'Send message', sending: 'Sending…', sent: 'Message sent. I will reply soon.', failed: 'Could not send. Email me instead.',
    name: 'Name', email: 'Email', message: 'Message',
    run: 'Run pipeline', running: 'Running…', again: 'Run again', passed: 'pipeline passed in', sim: 'Simulation',
    ghRepos: 'Public repositories', ghLive: 'Live sites', ghLast: 'Last push', ghLangs: 'Languages', ghRecent: 'Recently active',
    ghLoading: 'Loading live data from GitHub…', ghFail: 'GitHub is not answering right now.', ghOpen: 'Open GitHub profile',
    ago: { s: 'just now', m: 'min ago', h: 'h ago', d: 'd ago' },
    demoNote: 'demo content: add Firebase keys in src/config.js'
  },
  ar: {
    skip: 'تخطَّ إلى المحتوى', contact: 'تواصل', viewWork: 'شاهد الأعمال', cv: 'تحميل السيرة الذاتية',
    basedIn: 'المقر', certs: 'الشهادات', stack: 'الأدوات', top: 'العودة للأعلى',
    lang: 'English', langLabel: 'التبديل إلى الإنجليزية',
    challenge: 'التحدي', approach: 'الحل', result: 'النتيجة', open: 'افتح دراسة الحالة', close: 'إغلاق', visit: 'فتح الرابط',
    send: 'إرسال', sending: 'جارٍ الإرسال…', sent: 'وصلت رسالتك، سأرد قريبًا.', failed: 'تعذّر الإرسال، راسلني بالبريد.',
    name: 'الاسم', email: 'البريد', message: 'الرسالة',
    run: 'شغّل الخط', running: 'يعمل…', again: 'شغّل مرة أخرى', passed: 'نجح الخط في', sim: 'محاكاة',
    ghRepos: 'مستودع عام', ghLive: 'موقع منشور', ghLast: 'آخر رفع', ghLangs: 'اللغات', ghRecent: 'نشاط حديث',
    ghLoading: 'جارٍ تحميل البيانات الحية من GitHub…', ghFail: 'GitHub لا يستجيب الآن.', ghOpen: 'افتح حساب GitHub',
    ago: { s: 'الآن', m: 'دقيقة', h: 'ساعة', d: 'يوم' },
    demoNote: 'محتوى تجريبي: أضف مفاتيح Firebase في src/config.js'
  }
};

export const LangContext = createContext({ lang: 'en', setLang: () => {} });
export function useT() {
  const { lang, setLang } = useContext(LangContext);
  const ui = UI[lang] || UI.en;
  const t = k => ui[k] ?? UI.en[k] ?? k;
  // Content field in the current language, falling back to English.
  const tx = (o, k) => (o ? (lang === 'ar' && o[`${k}_ar`]) || o[k] || '' : '');
  return { lang, setLang, t, tx, ui };
}
export function ago(iso, ui) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return ui.ago.s;
  if (s < 3600) return `${Math.floor(s / 60)} ${ui.ago.m}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${ui.ago.h}`;
  return `${Math.floor(s / 86400)} ${ui.ago.d}`;
}
