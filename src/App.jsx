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
import CaseStudies from './components/CaseStudies.jsx';
import Aside from './components/Aside.jsx';
import Palette from './components/Palette.jsx';
import { LangContext, useT } from './lib/i18n.jsx';

const BLOCKS = { bento: Bento, odoo: OdooDemo, odoowork: OdooWork, cases: CaseStudies, github: GitHub, infra: Infra, projects: Projects, terminal: Terminal, experience: Experience, contact: Contact };

// Motion enhancements. Nothing is hidden by default, so the page reads with
// JavaScript off; with reduced motion asked for, only the pointer light stays.
function useReveal(ready) {
  useEffect(() => {
    if (!ready) return;
    // Pointer light on cards and in the hero.
    const move = e => {
      const c = e.target.closest && e.target.closest('.card');
      if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px'); }
      document.documentElement.style.setProperty('--gx', e.clientX + 'px'); document.documentElement.style.setProperty('--gy', e.clientY + 'px');
      const h = document.getElementById('top');
      if (h && e.clientY < h.offsetHeight) { h.style.setProperty('--px', e.clientX + 'px'); h.style.setProperty('--py', e.clientY + scrollY + 'px'); }
    };
    addEventListener('pointermove', move, { passive: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return () => removeEventListener('pointermove', move);

    // Count numbers up from zero the first time they scroll in.
    const count = el => {
      const raw = el.textContent.trim(), m = raw.match(/^([\d,]+)(.*)$/);
      if (!m) return;
      const end = +m[1].replace(/,/g, ''), comma = m[1].includes(','), t0 = performance.now(), dur = 1400;
      const fmt = n => comma ? n.toLocaleString('en-US') : String(n);
      const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(end * e)) + m[2]; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      if (el.tagName === 'DD') count(el.querySelector('bdi') || el); else el.classList.add('is-in');
    }), { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.reveal').forEach(el => {
      const sib = [...el.parentElement.children].filter(x => x.classList.contains('reveal'));
      el.style.setProperty('--d', Math.min(sib.indexOf(el), 8) * 70 + 'ms');
      if (el.getBoundingClientRect().top > innerHeight) io.observe(el);
    });
    document.querySelectorAll('dd').forEach(el => io.observe(el));
    return () => { io.disconnect(); removeEventListener('pointermove', move); };
  }, [ready]);
}

// The prerendered HTML carries the default content, so the page reads without
// JavaScript. After load, content saved from the dashboard replaces it.
// Sections added in a later version are appended to a site saved earlier,
// so new features show up without anyone re-saving the dashboard.
function normalize(s) {
  const have = new Set(s.sections.map(x => x.key));
  const extra = DEFAULT_SITE.sections.filter(x => !have.has(x.key));
  if (!extra.length) return s;
  // A new section goes right after the one it follows in the defaults.
  const out = [...s.sections];
  extra.forEach(x => {
    const prev = DEFAULT_SITE.sections[DEFAULT_SITE.sections.indexOf(x) - 1];
    const at = prev ? out.findIndex(y => y.key === prev.key) : -1;
    out.splice(at + 1, 0, x);
  });
  return { ...s, sections: out };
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
  const [search, setSearch] = useState(false);
  return (
    <>
      <div className="spot" aria-hidden="true" />
      <Palette open={search} setOpen={setSearch} site={site} sections={sections} projects={visible} />
      <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:start-1 focus:top-1 focus:z-50">{t('skip')}</a>
      <Nav site={site} sections={sections} onSearch={() => setSearch(true)} />
      <div className="lg:mx-auto lg:flex lg:max-w-shell lg:gap-10 lg:px-6">
        <Aside site={site} sections={sections} onSearch={() => setSearch(true)} />
        <div className="min-w-0 lg:flex-1">
          <main id="main">
            <Hero site={site} />
            {sections.map((s, i) => { const B = BLOCKS[s.key]; return <B key={s.key} id={s.key} label={tx(s, 'label')} kicker={String(i + 1).padStart(2, '0')} site={site} projects={visible} />; })}
          </main>
          <footer className="page flex flex-wrap items-center justify-between gap-2 py-4 text-sm text-muted lg:max-w-none lg:px-0">
            <span>© 2026 {tx(site.profile, 'name')}</span>
            {DEMO && <span className="font-mono text-xs">{t('demoNote')}</span>}
          </footer>
        </div>
      </div>
    </>
  );
}
