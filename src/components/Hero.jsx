import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useT } from '../lib/i18n.js';
import { Icon } from './ui.jsx';

const Scene3D = lazy(() => import('./Scene3D.jsx'));

function useTyped(words) {
  const [i, setI] = useState(0), [txt, setTxt] = useState(''), [del, setDel] = useState(false);
  useEffect(() => {
    if (!words.length) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTxt(words[0]); return; }
    const w = words[i % words.length];
    const id = setTimeout(() => {
      if (!del && txt === w) return setDel(true);
      if (del && !txt) { setDel(false); return setI(i + 1); }
      setTxt(del ? w.slice(0, txt.length - 1) : w.slice(0, txt.length + 1));
    }, !del && txt === w ? 1800 : del ? 35 : 70);
    return () => clearTimeout(id);
  }, [txt, del, i, words]);
  return txt;
}

const up = (d) => ({ initial: { opacity: 0, y: 24, filter: 'blur(8px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] } });

export default function Hero({ site }) {
  const t = useT(); const p = site.profile;
  const typed = useTyped(site.skills.slice(0, 6));

  return (
    <section id="top" className="relative isolate min-h-[100svh] overflow-hidden">
      <div className="grid-bg absolute inset-0 -z-20 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="absolute inset-0 -z-10 opacity-25 [mask-image:linear-gradient(90deg,transparent,black_25%)] sm:opacity-40 lg:left-[44%] lg:opacity-100" aria-hidden="true">
        <Suspense fallback={null}><Scene3D /></Suspense>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink-950 to-transparent" />

      <div className="container-x flex min-h-[100svh] flex-col justify-center pb-24 pt-32">
        <div className="max-w-2xl">
          {p.available && (
            <motion.p {...up(0.1)} className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-ink-900/60 py-1.5 pe-4 ps-2 text-sm text-zinc-300 backdrop-blur">
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: 'var(--accent)' }} /><span className="relative h-2.5 w-2.5 rounded-full" style={{ background: 'var(--accent)' }} /></span>
              {p.availableText}
            </motion.p>
          )}
          <motion.p {...up(0.2)} className="eyebrow mb-5">{p.title} · {p.location}</motion.p>
          <motion.h1 {...up(0.3)} className="text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
            {p.headline}
          </motion.h1>
          <motion.p {...up(0.45)} className="mt-7 max-w-xl text-lg leading-relaxed text-zinc-400">{p.bio}</motion.p>
          <motion.div {...up(0.55)} className="mt-6 font-mono text-sm text-zinc-500" dir="ltr">
            <span className="accent">$</span> deploy --with <span className="text-zinc-100">{typed}</span><span className="animate-blink accent">▍</span>
          </motion.div>
          <motion.div {...up(0.65)} className="mt-10 flex flex-wrap items-center gap-3">
            <a href="#projects" className="btn-primary">{t('work')} <Icon name="arrow" size={16} /></a>
            {p.cv && <a href={p.cv} target="_blank" rel="noopener" className="btn-ghost">{t('cv')}</a>}
            {p.github && <a href={p.github} target="_blank" rel="noopener" aria-label="GitHub" className="btn-ghost !px-3.5"><Icon name="github" /></a>}
            {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" className="btn-ghost !px-3.5"><Icon name="linkedin" /></a>}
          </motion.div>
        </div>
      </div>

      <motion.a href="#bento" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} aria-label="Scroll down" className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-zinc-500 sm:flex">
        scroll
        <span className="h-10 w-px overflow-hidden bg-white/10"><motion.span className="block h-4 w-px" style={{ background: 'var(--accent)' }} animate={{ y: [-16, 40] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }} /></span>
      </motion.a>
    </section>
  );
}
