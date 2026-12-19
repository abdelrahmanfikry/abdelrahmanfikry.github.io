import { useEffect, useRef } from 'react';

// Soft accent glow that trails the pointer (desktop pointers only, respects reduced motion)
export default function CursorGlow() {
  const ref = useRef(null);
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = innerWidth / 2, y = innerHeight / 3, tx = x, ty = y, raf;
    const move = e => { tx = e.clientX; ty = e.clientY; };
    const loop = () => { x += (tx - x) * 0.12; y += (ty - y) * 0.12; if (ref.current) ref.current.style.transform = `translate(${x - 300}px, ${y - 300}px)`; raf = requestAnimationFrame(loop); };
    addEventListener('pointermove', move); loop();
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-0 h-[600px] w-[600px] rounded-full opacity-[0.07] blur-3xl" style={{ background: 'var(--accent)' }} />;
}
