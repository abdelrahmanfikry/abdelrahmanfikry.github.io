import { useT } from '../lib/i18n.jsx';
import { Icon, useActive } from './ui.jsx';

// Thin translucent bar, like apple.com: name, sections, search, language, contact.
export default function Nav({ site, sections, onSearch }) {
  const { t, tx, lang, setLang } = useT();
  const active = useActive(sections.map(s => s.key));
  const links = sections.filter(s => s.key !== 'contact');
  const ar = lang === 'ar';
  return (
    <header className="bar fixed inset-x-0 top-0 z-40 border-b border-line">
      <nav aria-label={ar ? 'الرئيسية' : 'Main'} className="page flex min-h-6 items-center justify-between gap-2">
        <a href="#top" className="flex min-h-tap items-center gap-1 rounded text-sm font-semibold text-fg">
          {tx(site.profile, 'name')}
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map(s => (
            <li key={s.key}>
              <a href={`#${s.key}`} aria-current={active === s.key ? 'true' : undefined}
                className={`flex min-h-tap items-center rounded px-1 text-xs transition hover:text-fg ${active === s.key ? 'text-fg' : 'text-muted'}`}>
                {tx(s, 'label')}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center">
          <button type="button" onClick={onSearch} aria-label={ar ? 'بحث' : 'Search'} className="flex min-h-tap min-w-tap items-center justify-center rounded text-muted hover:text-fg"><Icon name="search" /></button>
          <button type="button" onClick={() => setLang(ar ? 'en' : 'ar')} aria-label={t('langLabel')} lang={ar ? 'en' : 'ar'}
            className="flex min-h-tap min-w-tap items-center justify-center rounded px-1 text-xs text-muted hover:text-fg">{t('lang')}</button>
          <a href="#contact" className="ms-1 inline-flex min-h-5 items-center rounded-full bg-accent px-2 text-xs font-medium text-white hover:bg-[#0077ED]">{t('contact')}</a>
        </div>
      </nav>
    </header>
  );
}
