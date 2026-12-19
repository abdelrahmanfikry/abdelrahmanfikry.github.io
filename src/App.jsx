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

const BLOCKS = { bento: Bento, infra: Infra, projects: Projects, terminal: Terminal, experience: Experience, contact: Contact };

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
export default function App() {
  const [site, setSite] = useState(DEFAULT_SITE);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([getSite(), getProjects()])
      .then(([s, p]) => { setSite(s); setProjects(p); })
      .catch(() => {})
      .finally(() => { setReady(true); trackVisit('page'); });
  }, []);
  useEffect(() => {
    document.documentElement.lang = site.theme.lang === 'ar' ? 'ar' : 'en';
    document.documentElement.dir = site.theme.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${site.profile.name} · ${site.profile.title}`;
  }, [site]);
  useReveal(ready);

  const visible = projects.filter(p => p.visible !== false);
  const sections = site.sections.filter(s => s.visible && BLOCKS[s.key]);

  return (
    <>
      <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:start-1 focus:top-1 focus:z-50">Skip to content</a>
      <Nav site={site} sections={sections} />
      <main id="main">
        <Hero site={site} />
        {sections.map((s, i) => { const B = BLOCKS[s.key]; return <B key={s.key} id={s.key} label={s.label} kicker={String(i + 1).padStart(2, '0')} site={site} projects={visible} />; })}
      </main>
      <footer className="page flex flex-wrap items-center justify-between gap-2 py-4 text-sm text-muted">
        <span>© 2026 {site.profile.name}</span>
        {DEMO && <span className="font-mono text-xs">demo content: add Firebase keys in src/config.js</span>}
      </footer>
    </>
  );
}
