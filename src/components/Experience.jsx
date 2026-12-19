import { motion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';
import { Section, reveal } from './ui.jsx';

export default function Experience({ id, label, site }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 50%'] });
  const h = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <Section id={id} label={label} kicker="05">
      <div ref={ref} className="relative ps-8">
        <div className="absolute bottom-0 start-[7px] top-0 w-px bg-white/10" aria-hidden="true" />
        <motion.div className="absolute start-[7px] top-0 w-px origin-top" style={{ background: 'var(--accent)', scaleY: h, height: '100%' }} aria-hidden="true" />
        <ol className="flex flex-col gap-12">
          {site.experience.map((e, i) => (
            <motion.li key={i} {...reveal(i)} className="relative">
              <span className="absolute -start-8 top-1.5 h-[15px] w-[15px] rounded-full border-2 bg-ink-950" style={{ borderColor: 'var(--accent)' }} aria-hidden="true" />
              <p className="font-mono text-xs text-zinc-500">{e.from} — {e.to}</p>
              <h3 className="mt-2 text-xl font-semibold text-white">{e.role} <span className="font-normal text-zinc-500">· {e.company}</span></h3>
              {e.note && <p className="mt-2 max-w-2xl leading-relaxed text-zinc-400">{e.note}</p>}
            </motion.li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
