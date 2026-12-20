import { useEffect, useRef, useState } from 'react';
import { trackVisit } from '../lib/store.js';
import { Section, Icon, useImage } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

const host = u => { try { return new URL(u).host + new URL(u).pathname.replace(/\/$/, ''); } catch { return u; } };
const tags = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);

// Static flow diagram drawn from the project's tags when no image is uploaded.
const ENDS = { odoo: ['user action', 'audited'], web: ['visitor', 'live'], devops: ['git push', 'prod'] };
function Flow({ items, kind }) {
  const [a, z] = ENDS[kind] || ENDS.devops;
  const nodes = [a, ...items.slice(0, 3), z];
  return (
    <span dir="ltr" className="flex aspect-video w-full flex-wrap content-center items-center justify-center gap-1 p-3">
      {nodes.map((x, k) => (
        <span key={k} className="flex items-center gap-1">
          <span className={`rounded border px-1 font-mono text-xs ${k === nodes.length - 1 ? 'border-fg text-fg' : 'border-line text-muted'}`}>{x}</span>
          {k < nodes.length - 1 && <Icon name="right" className="text-muted" />}
        </span>
      ))}
    </span>
  );
}

function Visual({ p, fill = false }) {
  const img = useImage(p.image);
  const [broken, setBroken] = useState(false);
  const ref = useRef(null);
  // An image that failed before React attached its handlers would stay broken.
  useEffect(() => { const i = ref.current; if (i && i.complete && !i.naturalWidth) setBroken(true); }, [img]);
  return img && !broken
    ? <img ref={ref} src={img} width="1280" height="720" alt="" onError={() => setBroken(true)} loading="lazy" decoding="async" className={`block aspect-video h-auto w-full object-cover object-top transition group-hover:scale-105 ${fill ? 'md:aspect-auto md:h-full' : ''}`} />
    : <Flow items={tags(p.tags)} kind={p.kind} />;
}

function Card({ p, i, onOpen }) {
  const { tx, lang } = useT();
  const big = p.featured;
  return (
    <li className={`reveal ${big ? 'md:col-span-2' : ''}`}>
      <button type="button" onClick={e => onOpen(p, e.currentTarget)} aria-haspopup="dialog"
        className={`card group flex h-full w-full flex-col overflow-hidden text-start transition hover:-translate-y-px hover:border-muted ${big ? 'md:flex-row' : ''}`}>
        <span className={`block shrink-0 overflow-hidden border-b border-line bg-ink-950 ${big ? 'md:w-1/2 md:border-b-0 md:border-e' : ''}`}><Visual p={p} fill={big} /></span>
        <span className={`flex flex-1 flex-col gap-2 p-3 ${big ? 'md:justify-center md:p-5' : ''}`}>
          <span className="eyebrow">{lang === 'ar' ? 'دراسة حالة' : 'Case study'} {String(i + 1).padStart(2, '0')}</span>
          <span className={`block font-semibold tracking-tight text-fg ${big ? 'text-3xl' : 'text-2xl'}`}>{tx(p, 'title')}</span>
          <span className="block max-w-measure text-base text-muted">{tx(p, 'desc')}</span>
          {p.link && <span dir="ltr" className="flex items-center gap-1 self-start font-mono text-xs text-muted"><span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />{host(p.link)}</span>}
          {p.metric && <span className="text-base text-fg"><span className="font-semibold">{tx(p, 'metric')}</span> <span className="text-muted">{tx(p, 'metricLabel')}</span></span>}
          <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-medium text-fg underline decoration-line underline-offset-4 group-hover:decoration-fg">
            {lang === 'ar' ? 'اقرأ دراسة الحالة' : 'Read the case study'}<Icon name="right" className="transition group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
          </span>
        </span>
      </button>
    </li>
  );
}

function Modal({ p, onClose }) {
  const { t, tx, lang } = useT();
  const ref = useRef(null);
  useEffect(() => {
    trackVisit('project_' + p.id);
    const d = ref.current; d.showModal();
    d.addEventListener('close', onClose);
    document.body.style.overflow = 'hidden';
    return () => { d.removeEventListener('close', onClose); document.body.style.overflow = ''; };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="cs-title" onClick={e => e.target === ref.current && ref.current.close()}
      className="card m-auto max-h-svh w-full max-w-page overflow-y-auto p-0 text-fg backdrop:bg-ink-950 backdrop:opacity-90">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-line bg-ink-900 ps-3">
        <p className="eyebrow">{lang === 'ar' ? 'دراسة حالة' : 'Case study'}</p>
        <button type="button" onClick={() => ref.current.close()} aria-label={t('close')} className="btn w-6 px-0 text-fg hover:bg-ink-800"><Icon name="x" size={20} /></button>
      </div>
      <div className="border-b border-line bg-ink-950"><Visual p={p} /></div>
      <div className="flex flex-col gap-4 p-3 sm:p-5">
        <div className="flex flex-col gap-2">
          <h2 id="cs-title" className="max-w-measure text-3xl font-semibold tracking-tight">{tx(p, 'title')}</h2>
          <p className="max-w-measure text-lg text-muted">{tx(p, 'desc')}</p>
          <ul className="flex flex-wrap gap-1">{tags(p.tags).map(x => <li key={x} className="chip">{x}</li>)}</ul>
        </div>
        <dl className="grid gap-2">
          <div className="card p-3"><dt className="eyebrow">{t('challenge')}</dt><dd className="mt-1 text-base">{tx(p, 'problem')}</dd></div>
          <div className="card p-3"><dt className="eyebrow">{t('approach')}</dt><dd className="mt-1 text-base">{tx(p, 'approach')}</dd></div>
          <div className="card border-accent p-3"><dt className="eyebrow">{t('result')}</dt><dd className="mt-1 text-3xl font-semibold">{tx(p, 'metric')}</dd><dd className="text-base text-muted">{tx(p, 'metricLabel')}</dd></div>
        </dl>
        <div className="flex flex-wrap gap-1">
          {p.link && <a href={p.link} target="_blank" rel="noopener" className="btn-primary"><Icon name="globe" />{lang === 'ar' ? 'افتح الموقع' : 'Open live site'}<Icon name="arrow" /></a>}
          {p.repo && <a href={p.repo} target="_blank" rel="noopener" className="btn-ghost"><Icon name="code" />{lang === 'ar' ? 'الكود على GitHub' : 'Code on GitHub'}</a>}
        </div>
      </div>
    </dialog>
  );
}

export default function Projects({ id, label, kicker, projects }) {
  const { lang } = useT();
  const [open, setOpen] = useState(null);
  const [kind, setKind] = useState('all');
  const kinds = [['all', lang === 'ar' ? 'الكل' : 'All'], ['web', lang === 'ar' ? 'مواقع وتطبيقات' : 'Sites & apps'], ['odoo', lang === 'ar' ? 'موديولات أودو' : 'Odoo modules']]
    .filter(([k]) => k === 'all' || projects.some(p => (p.kind || 'web') === k));
  const shown = kind === 'all' ? projects : projects.filter(p => (p.kind || 'web') === kind);
  const opener = useRef(null);
  return (
    <Section id={id} label={label} kicker={kicker} band title={lang === 'ar' ? 'مواقع وتطبيقات حية.' : 'Built, shipped, live.'} intro={lang === 'ar' ? 'شغل حقيقي ومنشور الآن. افتح أي بطاقة لترى القصة والموقع الحي والكود.' : 'Real work, live right now. Open any card for the story, the live site and the code.'}>
      {kinds.length > 2 && (
        <div role="group" aria-label={lang === 'ar' ? 'تصفية' : 'Filter'} className="mb-3 flex flex-wrap gap-1">
          {kinds.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
              className={`btn border px-2 ${kind === k ? 'border-fg text-fg' : 'border-line text-muted hover:border-muted hover:text-fg'}`}>
              {kind === k && <Icon name="check" />}{l}<span className="font-mono text-xs text-muted">{k === 'all' ? projects.length : projects.filter(p => (p.kind || 'web') === k).length}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-2 md:grid-cols-2">
        {shown.map((p, i) => <Card key={p.id} p={p} i={i} onOpen={(x, el) => { opener.current = el; setOpen(x); }} />)}
      </ul>
      {open && <Modal p={open} onClose={() => { setOpen(null); opener.current?.focus(); }} />}
    </Section>
  );
}
