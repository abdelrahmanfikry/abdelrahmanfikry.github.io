import { useEffect, useState } from 'react';

// Solid bar, no blur. Links underline when active or hovered, so state is not colour alone.
export default function Nav({ site, sections }) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => { const el = document.getElementById(s.key); el && io.observe(el); });
    return () => io.disconnect();
  }, [sections]);
  const links = sections.filter(s => s.key !== 'contact');

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-ink-950">
      <nav aria-label="Main" className="page flex min-h-7 items-center justify-between gap-2">
        <a href="#top" className="flex min-h-tap items-center gap-1 rounded">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} width="32" height="32" alt="" className="h-4 w-4" />
          <span className="hidden text-sm font-medium text-fg lg:inline">{site.profile.name}</span>
          <span className="sr-only lg:hidden">{site.profile.name}, back to top</span>
        </a>
        <ul className="hidden items-center md:flex">
          {links.map(s => (
            <li key={s.key}>
              <a href={`#${s.key}`} aria-current={active === s.key ? 'true' : undefined}
                className={`flex min-h-tap items-center rounded px-1 text-sm underline-offset-8 transition hover:text-fg hover:underline ${active === s.key ? 'text-fg underline decoration-accent decoration-2' : 'text-muted'}`}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#contact" className="btn-ghost">Contact</a>
      </nav>
    </header>
  );
}
