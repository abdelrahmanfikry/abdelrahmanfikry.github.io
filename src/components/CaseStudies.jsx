import { useState } from 'react';
import { Section } from './ui.jsx';
import { CASES } from '../lib/odoo-work.js';
import { useT } from '../lib/i18n.jsx';

// Tabs on the left, the open case on the right: problem, solution, result.
export default function CaseStudies({ id, label, kicker }) {
  const { lang } = useT();
  const ar = lang === 'ar';
  const [i, setI] = useState(0);
  const c = CASES[i];
  const L = ar ? { p: 'المشكلة', s: 'الحل', r: 'النتيجة' } : { p: 'Problem', s: 'Solution', r: 'Result' };
  const key = e => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return; e.preventDefault();
    const n = (i + d + CASES.length) % CASES.length; setI(n);
    document.getElementById(`case-tab-${n}`)?.focus();
  };
  return (
    <Section id={id} label={label} kicker={kicker}
      intro={ar ? 'خمس حالات من الإنتاج، كل واحدة بمشكلتها وحلها ونتيجتها.' : 'Five deliveries from production, each with the problem, the fix and what changed.'}>
      <div className="grid gap-3 md:grid-cols-12">
        <div role="tablist" aria-orientation="vertical" aria-label={label} onKeyDown={key} className="reveal flex gap-1 overflow-x-auto md:col-span-4 md:flex-col md:overflow-visible">
          {CASES.map((x, n) => (
            <button key={x.en} id={`case-tab-${n}`} role="tab" type="button" aria-selected={n === i} aria-controls="case-panel" tabIndex={n === i ? 0 : -1}
              onClick={() => setI(n)} className={`case-tab ${n === i ? 'is-on' : ''}`}>
              <span dir="ltr" className="font-mono text-xs text-muted">{x.mod}</span>
              <span className="text-sm font-medium">{ar ? x.ar : x.en}</span>
            </button>
          ))}
        </div>
        <article id="case-panel" role="tabpanel" aria-labelledby={`case-tab-${i}`} key={i} className="card beam case-in flex flex-col gap-3 p-3 md:col-span-8">
          <h3 className="text-2xl font-semibold tracking-tight text-fg">{ar ? c.ar : c.en}</h3>
          {[['p', c.problem, c.problem_ar], ['s', c.solution, c.solution_ar], ['r', c.result, c.result_ar]].map(([k, en, a]) => (
            <div key={k} className="flex flex-col gap-1">
              <p className={`eyebrow ${k === 'r' ? 'text-accent' : ''}`}>{L[k]}</p>
              <p className={k === 'r' ? 'text-base text-fg' : 'text-base text-muted'}>{ar ? a : en}</p>
            </div>
          ))}
          <ul className="mt-auto flex flex-wrap gap-1 border-t border-line pt-2">
            {(ar ? c.facts_ar : c.facts).map(f => <li key={f} className="chip min-h-5">{f}</li>)}
          </ul>
        </article>
      </div>
    </Section>
  );
}
