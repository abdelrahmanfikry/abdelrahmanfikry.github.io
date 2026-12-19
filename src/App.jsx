import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { getSite, getProjects, trackVisit, DEMO } from './lib/store.js';
import { I18n, makeT } from './lib/i18n.js';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Bento from './components/Bento.jsx';
import Infra from './components/Infra.jsx';
import Projects from './components/Projects.jsx';
import Terminal from './components/Terminal.jsx';
import Experience from './components/Experience.jsx';
import Contact from './components/Contact.jsx';
import CursorGlow from './components/CursorGlow.jsx';

const BLOCKS = { bento: Bento, infra: Infra, projects: Projects, terminal: Terminal, experience: Experience, contact: Contact };

function hexToRgb(h) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(h || '');
  return m ? `${parseInt(m[1], 16)} ${parseInt(m[2], 16)} ${parseInt(m[3], 16)}` : '74 222 128';
}

export default function App() {
  const [site, setSite] = useState(null);
  const [projects, setProjects] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([getSite(), getProjects()])
      .then(([s, p]) => { setSite(s); setProjects(p.filter(x => x.visible !== false)); trackVisit('page'); })
      .catch(e => setErr(e.message));
  }, []);

  useEffect(() => {
    if (!site) return;
    const r = document.documentElement;
    r.style.setProperty('--accent', site.theme.accent || '#4ade80');
    r.style.setProperty('--accent-rgb', hexToRgb(site.theme.accent));
    r.lang = site.theme.lang === 'ar' ? 'ar' : 'en';
    r.dir = site.theme.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${site.profile.name} — ${site.profile.title}`;
  }, [site]);

  if (err) return <p className="container-x py-24 text-zinc-400">Could not load: {err}</p>;
  if (!site) return <div className="grid min-h-screen place-items-center"><span className="h-2 w-2 animate-ping rounded-full" style={{ background: 'var(--accent)' }} /></div>;

  const t = makeT(site.theme.lang);
  const sections = site.sections.filter(s => s.visible && BLOCKS[s.key]);

  return (
    <I18n.Provider value={t}>
      <MotionConfig reducedMotion="user">
        {DEMO && <div className="fixed bottom-4 start-4 z-50 max-w-[calc(100%-2rem)] rounded-lg border border-amber-400/20 bg-ink-900/90 px-3 py-2 font-mono text-[11px] text-amber-200 backdrop-blur">demo mode · add Firebase keys in src/config.js</div>}
        <CursorGlow />
        <Nav site={site} sections={sections} />
        <main>
          <Hero site={site} />
          {sections.map(s => { const B = BLOCKS[s.key]; return <B key={s.key} id={s.key} label={s.label} site={site} projects={projects} />; })}
        </main>
        <footer className="container-x flex flex-wrap items-center justify-between gap-4 border-t border-white/5 py-10 text-sm text-zinc-500">
          <span>© {new Date().getFullYear()} {site.profile.name}</span>
          <span className="font-mono text-xs">built with React · Three.js · deployed by GitHub Actions</span>
        </footer>
      </MotionConfig>
    </I18n.Provider>
  );
}
