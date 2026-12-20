import { useRef } from 'react';
import { Icon } from './ui.jsx';
import { CASES } from '../lib/odoo-work.js';
import { useT } from '../lib/i18n.jsx';

// Apple-style rail: big cards you swipe through, one story each.
export default function CaseStudies({ id, label }) {
  const { lang } = useT();
  const ar = lang === 'ar';
  const rail = useRef(null);
  const L = ar ? { p: 'المشكلة', s: 'الحل', r: 'النتيجة' } : { p: 'Problem', s: 'Solution', r: 'Result' };
  const go = d => { const r = rail.current; r.scrollBy({ left: d * (ar ? -1 : 1) * Math.min(584, r.clientWidth * 0.9), behavior: 'smooth' }); };
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-12 sm:py-16">
      <header className="reveal page mb-6 flex flex-col items-center gap-2 text-center">
        <p className="eyebrow">{label}</p>
        <h2 id={`${id}-title`} className="display text-balance text-4xl font-semibold text-fg sm:text-6xl">{ar ? 'مشكلة حقيقية. حل يعمل.' : 'Real problems. Fixes that ship.'}</h2>
        <p className="prose-body">{ar ? `${CASES.length} حالات من الإنتاج، كل واحدة بمشكلتها وحلّها ونتيجتها.` : `${CASES.length} deliveries from production, each with the problem, the fix and what changed.`}</p>
      </header>
      <ul ref={rail} className="rail" aria-label={label}>
        {CASES.map((c, n) => (
          <li key={c.en} className="card reveal lift flex flex-col gap-3 p-4">
            <p className="flex items-center justify-between text-sm"><span dir="ltr" className="font-mono text-muted">{c.mod}</span><span className="text-muted" dir="ltr">{n + 1} / {CASES.length}</span></p>
            <h3 className="display text-3xl font-semibold text-fg">{ar ? c.ar : c.en}</h3>
            <div className="flex flex-col gap-1"><p className="text-sm font-semibold text-fg">{L.p}</p><p className="text-base text-muted">{ar ? c.problem_ar : c.problem}</p></div>
            <div className="flex flex-col gap-1"><p className="text-sm font-semibold text-fg">{L.s}</p><p className="text-base text-muted">{ar ? c.solution_ar : c.solution}</p></div>
            <div className="mt-auto flex flex-col gap-1 rounded-lg bg-white p-2"><p className="grad text-sm font-semibold">{L.r}</p><p className="text-base text-fg">{ar ? c.result_ar : c.result}</p></div>
            <ul className="flex flex-wrap gap-1">{(ar ? c.facts_ar : c.facts).map(f => <li key={f} className="chip min-h-5">{f}</li>)}</ul>
          </li>
        ))}
      </ul>
      <div className="page flex justify-end gap-1">
        <button type="button" onClick={() => go(-1)} aria-label={ar ? 'السابق' : 'Previous'} className="grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-fg hover:bg-ink-800"><Icon name="chevron" className="rotate-90 rtl:-rotate-90" /></button>
        <button type="button" onClick={() => go(1)} aria-label={ar ? 'التالي' : 'Next'} className="grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-fg hover:bg-ink-800"><Icon name="chevron" className="-rotate-90 rtl:rotate-90" /></button>
      </div>
    </section>
  );
}
