import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function Nav({ site, sections }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => {
    const on = () => setScrolled(scrollY > 20);
    on(); addEventListener('scroll', on, { passive: true });
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => { const el = document.getElementById(s.key); el && io.observe(el); });
    return () => { removeEventListener('scroll', on); io.disconnect(); };
  }, [sections]);
  const links = sections.filter(s => s.key !== 'contact');
  const initials = site.profile.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('');

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4">
      <nav aria-label="Main" className={`pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-2xl border px-3 py-2 transition-all duration-500 ${scrolled ? 'border-white/10 bg-ink-900/70 shadow-2xl shadow-black/40 backdrop-blur-xl' : 'border-transparent'}`}>
        <a href="#top" className="flex items-center gap-3 rounded-xl px-2 py-1.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg font-mono text-xs font-semibold text-ink-950" style={{ background: 'var(--accent)' }}>{initials}</span>
          <span className="hidden text-sm font-medium text-white sm:inline">{site.profile.name}</span>
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map(s => (
            <li key={s.key} className="relative">
              <a href={`#${s.key}`} className={`relative z-10 block rounded-lg px-3 py-2 text-sm transition ${active === s.key ? 'text-white' : 'text-zinc-400 hover:text-white'}`}>{s.label}</a>
              {active === s.key && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-white/[0.07]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            </li>
          ))}
        </ul>
        <a href="#contact" className="btn-primary !min-h-[40px] !px-4">{site.theme.lang === 'ar' ? 'تواصل' : 'Hire me'}</a>
      </nav>
    </header>
  );
}
