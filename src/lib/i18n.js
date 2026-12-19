import { createContext, useContext } from 'react';

const STR = {
  en: { work: 'View work', cv: 'Résumé', terminalHint: 'Type a command — try `help`', send: 'Send message', sending: 'Sending…', sent: 'Message sent. I’ll reply soon.', name: 'Name', email: 'Email', msg: 'Message', challenge: 'Challenge', approach: 'Approach', result: 'Result', open: 'Open project', close: 'Close', available: 'Available', based: 'Based in', stack: 'Stack', certs: 'Certifications', live: 'live', simulated: 'simulated telemetry', present: 'Present' },
  ar: { work: 'شوف الأعمال', cv: 'السيرة الذاتية', terminalHint: 'اكتب أمر — جرّب `help`', send: 'إرسال', sending: 'جاري الإرسال…', sent: 'تم الإرسال، هرد عليك قريب.', name: 'الاسم', email: 'البريد', msg: 'الرسالة', challenge: 'التحدي', approach: 'الحل', result: 'النتيجة', open: 'فتح المشروع', close: 'إغلاق', available: 'متاح', based: 'مقيم في', stack: 'الأدوات', certs: 'الشهادات', live: 'مباشر', simulated: 'بيانات تجريبية', present: 'حتى الآن' }
};
export const makeT = lang => k => (STR[lang] || STR.en)[k] ?? STR.en[k] ?? k;
export const I18n = createContext(makeT('en'));
export const useT = () => useContext(I18n);
