import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './ui.jsx';
import { CASES, ODOO_WORK } from '../lib/odoo-work.js';
import { useT } from '../lib/i18n.jsx';

// Ctrl/Cmd + K: jump to any section, project or case, or run a quick action.
export default function Palette({ open, setOpen, site, sections, projects }) {
  const { t, tx, lang, setLang } = useT();
  const ar = lang === 'ar';
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef(null);
  const back = useRef(null);

  useEffect(() => {
    const k = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o); }
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    if (open) { back.current = document.activeElement; setQ(''); setI(0); setTimeout(() => input.current?.focus(), 0); }
    else back.current?.focus?.();
  }, [open]);

  const go = id => { setOpen(false); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 10); };
  const items = useMemo(() => {
    const p = site.profile;
    const S = ar ? { sec: 'قسم', proj: 'مشروع', case: 'دراسة حالة', work: 'شغل أودو', act: 'إجراء' } : { sec: 'Section', proj: 'Project', case: 'Case study', work: 'Odoo work', act: 'Action' };
    return [
      ...sections.map(s => ({ g: S.sec, label: tx(s, 'label'), run: () => go(s.key) })),
      ...CASES.map(c => ({ g: S.case, label: ar ? c.ar : c.en, hint: c.mod, run: () => go('cases') })),
      ...(sections.some(s => s.key === 'projects') ? projects : []).map(x => ({ g: S.proj, label: tx(x, 'title'), run: () => go('projects') })),
      ...(sections.some(s => s.key === 'odoowork') ? ODOO_WORK : []).map(w => ({ g: S.work, label: ar ? w.ar : w.en, hint: w.mod, run: () => go('odoowork') })),
      { g: S.act, label: ar ? 'التبديل إلى الإنجليزية' : 'Switch to Arabic', run: () => { setLang(ar ? 'en' : 'ar'); setOpen(false); } },
      p.github && { g: S.act, label: 'GitHub', hint: p.github.replace('https://', ''), run: () => open_(p.github) },
      p.email && { g: S.act, label: ar ? 'نسخ الإيميل' : 'Copy email', hint: p.email, run: () => { navigator.clipboard?.writeText(p.email); setOpen(false); } },
      { g: S.act, label: t('contact'), run: () => go('contact') }
    ].filter(Boolean);
  }, [site, sections, projects, lang]);
  function open_(u) { setOpen(false); window.open(u, '_blank', 'noopener'); }

  const list = items.filter(x => (x.label + ' ' + (x.hint || '') + ' ' + x.g).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 40);
  useEffect(() => setI(0), [q]);
  useEffect(() => { document.getElementById(`pal-${i}`)?.scrollIntoView({ block: 'nearest' }); }, [i]);
  if (!open) return null;

  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setI(n => Math.min(n + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI(n => Math.max(n - 1, 0)); }
    else if (e.key === 'Enter' && list[i]) { e.preventDefault(); list[i].run(); }
    else if (e.key === 'Tab') e.preventDefault();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink-950/80 p-2 pt-12 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label={ar ? 'بحث' : 'Search'} className="card palette-in w-full max-w-measure overflow-hidden bg-ink-900 shadow-2xl">
        <div className="flex items-center gap-1 border-b border-line px-2">
          <Icon name="search" className="text-muted" />
          <input ref={input} value={q} onChange={e => setQ(e.target.value)} onKeyDown={key}
            role="combobox" aria-expanded="true" aria-controls="pal-list" aria-activedescendant={list[i] ? `pal-${i}` : undefined}
            placeholder={ar ? 'ابحث عن قسم أو مشروع أو شغل أودو…' : 'Search sections, projects, Odoo work…'}
            className="min-h-7 w-full bg-transparent text-base text-fg outline-none placeholder:text-muted" />
          <kbd className="chip" dir="ltr">Esc</kbd>
        </div>
        <ul id="pal-list" role="listbox" className="max-h-svh overflow-y-auto p-1 palette-list">
          {list.length === 0 && <li className="p-2 text-sm text-muted">{ar ? 'مفيش نتايج' : 'No results'}</li>}
          {list.map((x, n) => (
            <li key={x.g + x.label + n} id={`pal-${n}`} role="option" aria-selected={n === i}
              onMouseMove={() => setI(n)} onClick={() => x.run()}
              className={`flex min-h-tap cursor-pointer items-center justify-between gap-2 rounded px-2 text-sm ${n === i ? 'bg-ink-800 text-fg' : 'text-muted'}`}>
              <span className="flex min-w-0 items-center gap-2">
                <span className="w-12 shrink-0 text-xs text-muted">{x.g}</span>
                <span className="truncate text-fg">{x.label}</span>
              </span>
              {x.hint && <span dir="ltr" className="truncate font-mono text-xs text-muted">{x.hint}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
