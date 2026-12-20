import { useEffect, useState } from 'react';
import { getImage } from '../lib/store.js';
import { useT } from '../lib/i18n.jsx';
// Shared building blocks: the section frame, the asset helper and one icon set.

// Relative to the page, so the same build works at any path (the prerender step
// would otherwise bake in the domain root).
export const asset = p => (p ? `./${p.replace(/^\.?\//, "")}` : "");

// Images uploaded from the dashboard are stored by id; resolve them after mount.
// Files shipped with the site (work/…) resolve straight away, so they are in
// the prerendered HTML; uploads from the dashboard are looked up by id.
const isFile = id => /^(https?:|data:)/.test(id || '') || /^work\//.test(id || '');
const fileUrl = id => (/^work\//.test(id) ? asset(id) : id);
export function useImage(id) {
  const [u, setU] = useState(isFile(id) ? fileUrl(id) : '');
  useEffect(() => { if (!id) setU(''); else if (isFile(id)) setU(fileUrl(id)); else getImage(id).then(setU); }, [id]);
  return u;
}

// Two section rhythms. "band" is a dense section on a raised full-width surface;
// "open" sits on the page background with more air. The page alternates them.
// Which section is in the middle of the screen right now.
export function useActive(keys) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-40% 0px -55% 0px' });
    keys.forEach(k => { const el = document.getElementById(k); el && io.observe(el); });
    return () => io.disconnect();
  }, [keys.join()]);
  return active;
}

export function Section({ id, label, kicker, band = false, children, intro }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={band ? 'border-y border-line bg-ink-900 lg:border-0 lg:bg-transparent' : ''}>
      <div className={`page lg:max-w-none lg:px-0 ${band ? 'py-10 sm:py-12' : 'py-12 sm:py-16'} lg:py-12`}>
        <header className="reveal mb-5 flex max-w-measure flex-col gap-1">
          <p className="eyebrow">{kicker} / {label}</p>
          <h2 id={`${id}-title`} className="text-3xl lg:text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{label}</h2>
          {intro && <p className="prose-body mt-1">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

// One stroke icon set: 24px grid, 1.75 stroke, round caps.
const P = {
  github: 'M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
  linkedin: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  arrow: 'M7 17 17 7M8 7h9v9',
  right: 'M5 12h14M13 6l6 6-6 6',
  mail: 'M4 4h16v16H4zM4 6l8 7 8-7',
  check: 'M20 6 9 17l-5-5',
  x: 'M18 6 6 18M6 6l12 12',
  download: 'M12 3v12m0 0-5-5m5 5 5-5M4 21h16',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 1 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5z',
  chevron: 'm6 9 6 6 6-6',
  code: 'm16 18 6-6-6-6M8 6l-6 6 6 6',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20'
};
export function Icon({ name, size = 16, className = '' }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d={P[name]} />
    </svg>
  );
}

// CV download: one control, offering only the formats that exist. Files uploaded
// from the dashboard are stored as data URLs; a plain link also works.
function useFile(id) {
  const [u, setU] = useState(/^(https?:|data:)/.test(id || '') ? id : '');
  useEffect(() => { if (id && !u) getImage(id).then(setU); }, [id]);
  return u;
}
export function CvButton({ p, className = 'btn-ghost' }) {
  const { t } = useT();
  const pdf = useFile(p.cv), docx = useFile(p.cvDocx);
  const name = (p.name || 'CV').replace(/\s+/g, '-');
  if (!pdf && !docx) return null;
  if (!docx || !pdf) {
    const href = pdf || docx;
    return <a href={href} download={`${name}-CV.${pdf ? 'pdf' : 'docx'}`} className={className}><Icon name="download" />{t('cv')} <span className="text-muted">{pdf ? 'PDF' : 'Word'}</span></a>;
  }
  return (
    <details className="group relative">
      <summary className={`${className} cursor-pointer list-none`}>
        <Icon name="download" />{t('cv')}<Icon name="chevron" className="transition group-open:rotate-180" />
      </summary>
      <div className="card absolute start-0 top-full z-20 mt-1 flex min-w-full flex-col p-1">
        <a href={pdf} download={`${name}-CV.pdf`} className="btn justify-start hover:bg-ink-800">PDF</a>
        <a href={docx} download={`${name}-CV.docx`} className="btn justify-start hover:bg-ink-800">Word (.docx)</a>
      </div>
    </details>
  );
}
