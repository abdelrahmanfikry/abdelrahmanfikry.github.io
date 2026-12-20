import { Component, lazy, Suspense, useEffect, useState } from 'react';
import { Icon, CvButton } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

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

export default function Hero({ site }) {
  const p = site.profile;
  const { t, tx } = useT();
  const scene = useSceneAllowed();

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* The scene sits behind the text, takes no input and is muted, so the headline stays the focal point. */}
      <div className="pointer-events-none absolute inset-y-0 end-0 -z-10 hidden w-5/12 lg:block" aria-hidden="true">
        {scene && <SceneBoundary><Suspense fallback={null}><Scene3D /></Suspense></SceneBoundary>}
      </div>

      <div className="page flex min-h-svh flex-col justify-center pb-10 pt-14">
        <div className="max-w-measure lg:w-7/12">
          <p className="eyebrow">{tx(p, 'title')} · {tx(p, 'location')}</p>
          <h1 id="hero-title" className="mt-2 text-balance text-5xl font-semibold tracking-tight text-fg sm:text-6xl lg:text-7xl">
            {tx(p, 'headline')}
          </h1>
          <p className="mt-3 text-lg text-muted">{tx(p, 'bio')}</p>
          {tx(p, 'now') && (
            <p className="mt-2 flex items-center gap-1 font-mono text-sm text-fg">
              <span className="h-1 w-1 rounded-full bg-fg" aria-hidden="true" />{tx(p, 'now')}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-1">
            <a href="#projects" className="btn-primary">{t('viewWork')}<Icon name="right" className="rtl:-scale-x-100" /></a>
            <CvButton p={p} />
            {p.github && <a href={p.github} target="_blank" rel="noopener" aria-label="GitHub" className="btn-ghost w-6 px-0"><Icon name="github" size={20} /></a>}
            {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className="btn-ghost w-6 px-0"><Icon name="linkedin" size={20} /></a>}
          </div>
          {p.available && <p className="mt-3 text-sm text-muted">{tx(p, 'availableText')}</p>}
        </div>
      </div>
    </section>
  );
}
