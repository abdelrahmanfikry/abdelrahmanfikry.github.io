import { useEffect, useRef, useState } from 'react';
import { Section, Icon } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

// Signature section. A simulated deploy that runs only when the visitor presses
// Run: build, test, scan, deploy, with the log written line by line. Before that,
// and with reduced motion, it shows a finished run. Nothing here moves on its own.

const STAGES = [
  { name: 'lint', secs: 6, log: 'pylint --load-plugins=pylint_odoo · 0 errors' },
  { name: 'test', secs: 58, log: 'odoo-bin --test-tags /product_lock -d ci · 31 tests passed' },
  { name: 'i18n', secs: 4, log: 'ar_001.po, zh_CN.po · 0 untranslated terms' },
  { name: 'staging', secs: 22, log: 'deploy to test19 · -u product_lock · UI tour passed' },
  { name: 'prod', secs: 19, log: 'approved · deploy to production · module upgraded' }
];
const SERVICES = [['product_lock', '19.0.1.3.0'], ['qr_labels', '19.0.1.1.0'], ['purchase_own', '19.0.1.0.2'], ['pos_branch', '19.0.2.0.0']];
const pad = n => String(n).padStart(2, '0');

export default function Infra({ id, label, kicker }) {
  const { t, lang } = useT();
  const [step, setStep] = useState(STAGES.length); // finished run by default
  const [running, setRunning] = useState(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    timers.current.forEach(clearTimeout);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setStep(STAGES.length); return; }
    setRunning(true); setStep(0);
    STAGES.forEach((_, i) => timers.current.push(setTimeout(() => {
      setStep(i + 1); if (i === STAGES.length - 1) setRunning(false);
    }, 700 * (i + 1))));
  };
  const total = STAGES.slice(0, step).reduce((a, s) => a + s.secs, 0);

  return (
    <Section id={id} label={label} kicker={kicker} band
      intro={lang === 'ar' ? 'كل موديول يمر بنفس الطريق قبل الإنتاج: فحص الكود، والاختبارات، والترجمة، ثم بيئة الاختبار ثم الإنتاج بموافقة. اضغط تشغيل لتراه. البيانات محاكاة.' : 'Every module takes the same road to production: lint, tests, translations, staging, then production on approval. Press Run to watch one go through. The data is a simulation.'}>
      <div className="reveal card overflow-hidden bg-ink-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-1">
          <p className="font-mono text-sm text-fg">odoo-19 / product_lock <span className="text-muted">· main · 7f3c2a1</span></p>
          <button type="button" onClick={run} disabled={running} className="btn-primary">
            {running ? t('running') : step === STAGES.length ? t('again') : t('run')}<Icon name="right" className="rtl:-scale-x-100" />
          </button>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-3 border-line p-3 lg:col-span-7 lg:border-e">
            <ol dir="ltr" className="grid grid-cols-5 gap-1" aria-label="Pipeline stages">
              {STAGES.map((s, i) => {
                const st = i < step ? 'done' : i === step && running ? 'run' : 'wait';
                return (
                  <li key={s.name} className="flex min-w-0 flex-col gap-1">
                    <span className={`h-1 rounded-full ${st === 'done' ? 'bg-accent' : st === 'run' ? 'bg-muted' : 'bg-ink-700'}`} />
                    <span className={`break-all font-mono text-xs ${st === 'wait' ? 'text-muted' : 'text-fg'}`}>{s.name}</span>
                    <span className="font-mono text-xs text-muted">{st === 'done' ? `${s.secs}s` : st === 'run' ? 'running' : 'queued'}</span>
                  </li>
                );
              })}
            </ol>
            <div dir="ltr" role="log" aria-live="polite" className="min-h-tap font-mono text-sm">
              {STAGES.slice(0, step).map((s, i) => (
                <p key={s.name} className="break-words text-muted"><span className="text-fg">{pad(i + 1)}</span> {s.log}</p>
              ))}
              {step === STAGES.length && <p className="text-fg"><Icon name="check" className="inline text-accent" /> {t('passed')} {total}s</p>}
            </div>
          </div>

          <div className="min-w-0 border-t border-line p-3 lg:col-span-5 lg:border-t-0">
            <table dir="ltr" className="w-full font-mono text-sm">
              <caption className="eyebrow mb-1 text-start">{lang === 'ar' ? 'الموديولات بعد النشر' : 'Modules after deploy'}</caption>
              <thead><tr className="text-start text-xs text-muted"><th className="py-1 text-start font-normal">module</th><th className="py-1 text-start font-normal">version</th><th className="py-1 text-end font-normal">state</th></tr></thead>
              <tbody>
                {SERVICES.map(([n, v]) => (
                  <tr key={n} className="border-t border-line text-fg">
                    <td className="py-1 pe-1 break-all">{n}</td><td className="py-1 text-muted">{v}</td><td className="py-1 text-end">installed</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Section>
  );
}
