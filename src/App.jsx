import { useEffect, useState } from 'react';
import { getSite, getProjects, trackVisit, DEMO } from './lib/store.js';
import { DEFAULT_SITE, DEFAULT_PROJECTS } from './lib/defaults.js';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Bento from './components/Bento.jsx';
import Infra from './components/Infra.jsx';
import Projects from './components/Projects.jsx';
import Terminal from './components/Terminal.jsx';
import Experience from './components/Experience.jsx';
import Contact from './components/Contact.jsx';
import OdooDemo from './components/OdooDemo.jsx';
import GitHub from './components/GitHub.jsx';
import OdooWork from './components/OdooWork.jsx';
import { LangContext, useT } from './lib/i18n.jsx';

const BLOCKS = { bento: Bento, odoo: OdooDemo, odoowork: OdooWork, github: GitHub, infra: Infra, projects: Projects, terminal: Terminal, experience: Experience, contact: Contact };

// Reveal enhancement: only elements below the fold, never hidden by default.
function useReveal(ready) {
  useEffect(() => {
    if (!ready || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.reveal').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) io.observe(el); });
    return () => io.disconnect();
  }, [ready]);
}

// The prerendered HTML carries the default content, so the page reads without
// JavaScript. After load, content saved from the dashboard replaces it.
// Sections added in a later version are appended to a site saved earlier,
// so new features show up without anyone re-saving the dashboard.
function normalize(s) {
  const have = new Set(s.sections.map(x => x.key));
  const extra = DEFAULT_SITE.sections.filter(x => !have.has(x.key));
  return extra.length ? { ...s, sections: [...s.sections, ...extra] } : s;
}

export default function App() {
  const [site, setSite] = useState(DEFAULT_SITE);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([getSite(), getProjects()])
      .then(([s, p]) => { setSite(normalize(s)); setProjects(p); })
      .catch(() => {})
      .finally(() => { setReady(true); trackVisit('page'); });
  }, []);
  // Language: the visitor's own choice wins, then the site default from the dashboard.
  const [lang, setLangState] = useState('en');
  useEffect(() => { let l = null; try { l = localStorage.getItem('lang'); } catch {} setLangState(l || site.theme.lang || 'en'); }, [site.theme.lang]);
  const setLang = l => { setLangState(l); try { localStorage.setItem('lang', l); } catch {} };
  useEffect(() => {
    const ar = lang === 'ar', p = site.profile;
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.title = `${(ar && p.name_ar) || p.name} · ${(ar && p.title_ar) || p.title}`;
  }, [site, lang]);
  useReveal(ready);

  const visible = projects.filter(p => p.visible !== false);
  const sections = site.sections.filter(s => s.visible && BLOCKS[s.key]);

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      <Page site={site} sections={sections} visible={visible} />
    </LangContext.Provider>
  );
}

function Page({ site, sections, visible }) {
  const { t, tx } = useT();
  return (
    <>
      <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:start-1 focus:top-1 focus:z-50">{t('skip')}</a>
      <Nav site={site} sections={sections} />
      <main id="main">
        <Hero site={site} />
        {sections.map((s, i) => { const B = BLOCKS[s.key]; return <B key={s.key} id={s.key} label={tx(s, 'label')} kicker={String(i + 1).padStart(2, '0')} site={site} projects={visible} />; })}
      </main>
      <footer className="page flex flex-wrap items-center justify-between gap-2 py-4 text-sm text-muted">
        <span>© 2026 {tx(site.profile, 'name')}</span>
        {DEMO && <span className="font-mono text-xs">{t('demoNote')}</span>}
      </footer>
    </>
  );
}
