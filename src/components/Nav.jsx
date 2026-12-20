import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n.jsx';
import { Icon } from './ui.jsx';

// Solid bar, no blur. Links underline when active or hovered, so state is not colour alone.
export default function Nav({ site, sections, onSearch }) {
  const { t, tx, lang, setLang } = useT();
  const [active, setActive] = useState('');
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => { const el = document.getElementById(s.key); el && io.observe(el); });
    return () => io.disconnect();
  }, [sections]);
  const links = sections.filter(s => s.key !== 'contact');
  const name = tx(site.profile, 'name');

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-ink-950 lg:hidden">
      <nav aria-label="Main" className="page flex min-h-7 items-center justify-between gap-2">
        <a href="#top" className="flex min-h-tap min-w-tap items-center gap-1 rounded">
          <img src="./favicon.svg" width="32" height="32" alt="" className="h-4 w-4" />
          <span className="hidden text-sm font-medium text-fg lg:inline">{name}</span>
          <span className="sr-only lg:hidden">{name}, {t('top')}</span>
        </a>
        <ul className="hidden items-center lg:flex">
          {links.map(s => (
            <li key={s.key}>
              <a href={`#${s.key}`} aria-current={active === s.key ? 'true' : undefined}
                className={`flex min-h-tap min-w-tap items-center justify-center rounded px-1 text-sm underline-offset-8 transition hover:text-fg hover:underline ${active === s.key ? 'text-fg underline decoration-accent decoration-2' : 'text-muted'}`}>
                {tx(s, 'label')}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <button type="button" onClick={onSearch} aria-label={lang === 'ar' ? 'بحث' : 'Search'} className="btn min-w-tap px-1 text-muted hover:text-fg"><Icon name="search" size={20} /></button>
          <button type="button" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={t('langLabel')}
            lang={lang === 'ar' ? 'en' : 'ar'} className="btn min-w-tap px-1 text-sm text-muted hover:text-fg hover:underline underline-offset-8">
            {t('lang')}
          </button>
          <a href="#contact" className="btn-ghost">{t('contact')}</a>
        </div>
      </nav>
    </header>
  );
}
