import { Icon, CvButton, useActive } from './ui.jsx';
import { Typed } from './Hero.jsx';
import { useT } from '../lib/i18n.jsx';

// Desktop only. The person stays on screen while the work scrolls past:
// who, what, where you are on the page, and how to reach out.
export default function Aside({ site, sections, onSearch }) {
  const p = site.profile;
  const { t, tx, lang, setLang } = useT();
  const active = useActive(sections.map(s => s.key));
  const ar = lang === 'ar';

  return (
    <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-svh lg:w-5/12 lg:shrink-0 lg:flex-col lg:justify-between lg:gap-3 lg:overflow-y-auto lg:py-8">
      <div>
        <a href="#main" className="inline-flex items-center gap-1 rounded">
          <img src="./favicon.svg" width="32" height="32" alt="" className="h-5 w-5" />
          <span className="eyebrow">{tx(p, 'title')}</span>
        </a>
        <h1 className="mt-2 text-5xl font-semibold tracking-tight text-fg">{tx(p, 'name')}</h1>
        <p className="mt-2 max-w-measure text-xl text-fg"><span className="shine">{tx(p, 'headline')}</span></p>
        <p dir="ltr" className="tall-only mt-2 font-mono text-sm text-muted"><span className="text-accent">$</span> odoo-bin -u <span className="text-fg"><Typed /></span></p>

        <nav aria-label={ar ? 'أقسام الصفحة' : 'Sections'} className="mt-4">
          <ul className="flex flex-col">
            {sections.map((s, i) => {
              const on = active === s.key;
              return (
                <li key={s.key}>
                  <a href={`#${s.key}`} aria-current={on ? 'true' : undefined} className={`side-link group ${on ? 'is-on' : ''}`}>
                    <span className="font-mono text-xs text-muted" dir="ltr">{String(i + 1).padStart(2, '0')}</span>
                    <span className="side-line" aria-hidden="true" />
                    <span className="eyebrow side-label">{tx(s, 'label')}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-2">
        <button type="button" onClick={onSearch} className="btn-ghost justify-between self-start">
          <span className="flex items-center gap-1"><Icon name="search" />{ar ? 'ابحث في الموقع' : 'Search the site'}</span>
          <kbd className="chip" dir="ltr">Ctrl K</kbd>
        </button>
        <div className="flex flex-wrap items-center gap-1">
          <CvButton p={p} />
          {p.github && <a href={p.github} target="_blank" rel="noopener" aria-label="GitHub" className="btn-ghost w-6 px-0"><Icon name="github" size={20} /></a>}
          {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className="btn-ghost w-6 px-0"><Icon name="linkedin" size={20} /></a>}
          <button type="button" onClick={() => setLang(ar ? 'en' : 'ar')} aria-label={t('langLabel')} lang={ar ? 'en' : 'ar'} className="btn-ghost">{t('lang')}</button>
          <a href="#contact" className="btn-primary">{t('contact')}</a>
        </div>
        {p.available && <p className="flex items-center gap-1 text-sm text-muted"><span className="pulse" aria-hidden="true" />{tx(p, 'availableText')}</p>}
      </div>
    </aside>
  );
}
