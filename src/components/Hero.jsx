import { Component, lazy, Suspense, useEffect, useState } from 'react';
import { Icon, CvButton } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';
import { ODOO_WORK } from '../lib/odoo-work.js';

const Scene3D = lazy(() => import('./Scene3D.jsx'));

// The scene is decoration. It loads only on wide screens with WebGL, after the
// page is idle, and a failure inside it never takes the page down.
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}
function useSceneAllowed() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!matchMedia('(min-width: 1024px)').matches) return;
    let gl = false;
    try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch {}
    if (!gl) return;
    const go = () => setOk(true);
    const idle = window.requestIdleCallback || (f => setTimeout(f, 600));
    if (document.readyState === 'complete') idle(go); else addEventListener('load', () => idle(go), { once: true });
  }, []);
  return ok;
}

// Types out real module names, one after another, like a shell working through them.
function Typed() {
  const mods = [...new Set(ODOO_WORK.map(w => w.mod))];
  const [txt, setTxt] = useState(mods[0]);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0, n = mods[0].length, dir = -1, id;
    const tick = () => {
      const w = mods[i]; n += dir; setTxt(w.slice(0, n));
      if (dir > 0 && n >= w.length) { dir = -1; id = setTimeout(tick, 1600); return; }
      if (dir < 0 && n <= 0) { i = (i + 1) % mods.length; dir = 1; }
      id = setTimeout(tick, dir > 0 ? 70 : 30);
    };
    id = setTimeout(tick, 2000);
    return () => clearTimeout(id);
  }, []);
  return <span>{txt}<span className="caret" aria-hidden="true" /></span>;
}

const STACK = ['Odoo 17', 'Odoo 19', 'Python', 'PostgreSQL', 'OWL', 'QWeb', 'XML-RPC', 'ZATCA', 'Record rules', 'Server actions', 'Studio', 'Docker', 'Linux', 'Git', 'GitHub Actions', 'Firebase', 'React', 'Cloudflare'];

// Lights up the last few words of the headline.
function Headline({ text }) {
  const w = (text || '').split(' ');
  const k = Math.max(1, Math.min(4, Math.floor(w.length / 2)));
  return <>{w.slice(0, -k).join(' ')} <span className="shine">{w.slice(-k).join(' ')}</span></>;
}

export default function Hero({ site }) {
  const p = site.profile;
  const { t, tx } = useT();
  const scene = useSceneAllowed();

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div className="hero-bg" aria-hidden="true"><span className="glow glow-a" /><span className="glow glow-b" /></div>
      {/* The scene sits behind the text, takes no input and is muted, so the headline stays the focal point. */}
      <div className="pointer-events-none absolute inset-y-0 end-0 -z-10 hidden w-5/12 lg:block" aria-hidden="true">
        {scene && <SceneBoundary><Suspense fallback={null}><Scene3D /></Suspense></SceneBoundary>}
      </div>

      <div className="page flex min-h-svh flex-col justify-center pb-6 pt-14">
        <div className="max-w-measure lg:w-7/12">
          <p className="eyebrow enter enter-1">{tx(p, 'title')} · {tx(p, 'location')}</p>
          <h1 id="hero-title" className="enter enter-2 mt-2 text-balance text-5xl font-semibold tracking-tight text-fg sm:text-6xl lg:text-7xl">
            <Headline text={tx(p, 'headline')} />
          </h1>
          <p className="enter enter-3 mt-3 text-lg text-muted">{tx(p, 'bio')}</p>
          {tx(p, 'now') && (
            <p className="enter enter-3 mt-2 flex items-center gap-1 font-mono text-sm text-fg">
              <span className="h-1 w-1 rounded-full bg-fg" aria-hidden="true" />{tx(p, 'now')}
            </p>
          )}
          <p dir="ltr" className="enter enter-4 mt-3 font-mono text-sm text-muted"><span className="text-accent">$</span> odoo-bin -u <span className="text-fg"><Typed /></span></p>
          <div className="enter enter-5 mt-3 flex flex-wrap items-center gap-1">
            <a href="#projects" className="btn-primary">{t('viewWork')}<Icon name="right" className="rtl:-scale-x-100" /></a>
            <CvButton p={p} />
            {p.github && <a href={p.github} target="_blank" rel="noopener" aria-label="GitHub" className="btn-ghost w-6 px-0"><Icon name="github" size={20} /></a>}
            {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className="btn-ghost w-6 px-0"><Icon name="linkedin" size={20} /></a>}
          </div>
          {p.available && <p className="mt-3 text-sm text-muted">{tx(p, 'availableText')}</p>}
        </div>
      </div>
      <div className="marquee overflow-hidden border-y border-line py-2" aria-hidden="true">
        <div className="marquee-track">
          {[...STACK, ...STACK].map((x, i) => <span key={i} className="px-3 font-mono text-sm text-muted">{x}<span className="ps-3 text-accent">/</span></span>)}
        </div>
      </div>
    </section>
  );
}
