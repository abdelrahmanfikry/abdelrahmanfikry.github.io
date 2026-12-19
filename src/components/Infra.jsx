import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { useT } from '../lib/i18n.js';
import { Section, reveal } from './ui.jsx';

const STAGES = ['checkout', 'build', 'test', 'scan', 'deploy'];
const SERVICES = ['api', 'auth', 'web', 'worker', 'billing', 'search'];
const LOGS = [
  ['INFO', 'argocd', 'app/api synced to rev {sha}'],
  ['INFO', 'k8s', 'deployment/web scaled 4 → {n} replicas'],
  ['OK', 'ci', 'pipeline #{run} passed in {d}s'],
  ['INFO', 'terraform', 'plan: 0 to add, 1 to change, 0 to destroy'],
  ['WARN', 'prometheus', 'p95 latency above 180ms on /search (auto-resolved)'],
  ['OK', 'trivy', 'image scan: 0 critical, 0 high'],
  ['INFO', 'karpenter', 'provisioned spot node c6g.large']
];
const rnd = (a, b) => a + Math.random() * (b - a);
const sha = () => Math.random().toString(16).slice(2, 9);

function useTicker(active, ms, fn) {
  const saved = useRef(fn); saved.current = fn;
  useEffect(() => {
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => saved.current(), ms); return () => clearInterval(id);
  }, [active, ms]);
}

function Spark({ data, max, label, unit }) {
  const w = 220, h = 56; const gid = 'g-' + label.replace(/\W/g, '');
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * (h - 6) - 3}`).join(' ');
  const last = data[data.length - 1];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between"><span className="text-xs text-zinc-400">{label}</span><span className="font-mono text-lg text-white">{last.toFixed(unit === '%' ? 0 : unit === 'ms' ? 0 : 0)}<span className="text-xs text-zinc-500"> {unit}</span></span></div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full" preserveAspectRatio="none" role="img" aria-label={`${label} trend`}>
        <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--accent)" stopOpacity=".35" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
        <polygon points={`0,${h} ${pts} ${w},${h}`} fill={`url(#${gid})`} />
        <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

export default function Infra({ id, label }) {
  const t = useT();
  const ref = useRef(null); const inView = useInView(ref, { margin: '-100px' });
  const [run, setRun] = useState(1482);
  const [stage, setStage] = useState(0);
  const [durations, setDurations] = useState(STAGES.map(() => 0));
  const [pods, setPods] = useState(() => SERVICES.flatMap(s => Array.from({ length: 4 }, (_, i) => ({ s, i, state: 'run' }))));
  const [cpu, setCpu] = useState(() => Array.from({ length: 30 }, () => rnd(30, 55)));
  const [rps, setRps] = useState(() => Array.from({ length: 30 }, () => rnd(800, 1300)));
  const [lat, setLat] = useState(() => Array.from({ length: 30 }, () => rnd(90, 140)));
  const [logs, setLogs] = useState([]);

  useTicker(inView, 900, () => {
    setStage(s => {
      setDurations(d => d.map((v, i) => i === s ? +(rnd(8, 40)).toFixed(0) : v));
      if (s >= STAGES.length) { setRun(r => r + 1); setDurations(STAGES.map(() => 0)); return 0; }
      return s + 1;
    });
  });
  useTicker(inView, 1000, () => {
    const push = (arr, v) => [...arr.slice(1), v];
    setCpu(a => push(a, Math.min(95, Math.max(15, a.at(-1) + rnd(-6, 6)))));
    setRps(a => push(a, Math.max(400, a.at(-1) + rnd(-120, 120))));
    setLat(a => push(a, Math.max(60, Math.min(220, a.at(-1) + rnd(-12, 12)))));
    setPods(ps => ps.map(p => p.state !== 'run' ? { ...p, state: Math.random() < 0.6 ? 'run' : p.state } : Math.random() < 0.025 ? { ...p, state: Math.random() < 0.7 ? 'pend' : 'restart' } : p));
  });
  useTicker(inView, 1600, () => {
    const [lvl, src, msg] = LOGS[Math.floor(Math.random() * LOGS.length)];
    const time = new Date().toISOString().slice(11, 19);
    setLogs(l => [{ k: Math.random(), time, lvl, src, msg: msg.replace('{sha}', sha()).replace('{n}', Math.ceil(rnd(5, 9))).replace('{run}', run).replace('{d}', Math.ceil(rnd(300, 520))) }, ...l].slice(0, 7));
  });

  const commit = useMemo(sha, [run]);
  const running = pods.filter(p => p.state === 'run').length;
  const podColor = { run: 'var(--accent)', pend: '#facc15', restart: '#f87171' };

  return (
    <Section id={id} label={label} kicker="02">
      <motion.div ref={ref} {...reveal(0)} className="card overflow-hidden" dir="ltr">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex gap-1.5" aria-hidden="true"><i className="h-3 w-3 rounded-full bg-white/10" /><i className="h-3 w-3 rounded-full bg-white/10" /><i className="h-3 w-3 rounded-full bg-white/10" /></span>
            <span className="font-mono text-sm text-zinc-300">prod-eu-1 / overview</span>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs text-zinc-500">
            <span className="flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full" style={{ background: 'var(--accent)' }} />{t('live')}</span>
            <span>{t('simulated')}</span>
          </div>
        </div>

        <div className="grid gap-px bg-white/[0.06] lg:grid-cols-12">
          {/* Pipeline */}
          <div className="bg-ink-900 p-5 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between"><span className="text-sm font-medium text-white">Pipeline <span className="font-mono text-zinc-500">#{run}</span></span><span className="font-mono text-xs text-zinc-500">main · {commit}</span></div>
            <ol className="grid grid-cols-5 gap-2">
              {STAGES.map((s, i) => {
                const st = i < stage ? 'done' : i === stage ? 'run' : 'wait';
                return (
                  <li key={s} className="flex flex-col gap-2">
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.div className="h-full rounded-full" style={{ background: 'var(--accent)' }} initial={false} animate={{ width: st === 'done' ? '100%' : st === 'run' ? '60%' : '0%', opacity: st === 'run' ? [1, .5, 1] : 1 }} transition={{ duration: st === 'run' ? .9 : .4, opacity: { repeat: Infinity, duration: 1 } }} />
                    </div>
                    <span className={`font-mono text-[11px] sm:text-xs ${st === 'wait' ? 'text-zinc-600' : 'text-zinc-300'}`}>{s}</span>
                    <span className="font-mono text-[11px] text-zinc-500">{st === 'done' ? `${durations[i]}s` : st === 'run' ? 'running' : '—'}</span>
                  </li>
                );
              })}
            </ol>
            <table className="mt-6 w-full font-mono text-xs">
              <caption className="sr-only">Services</caption>
              <thead><tr className="text-left text-zinc-500"><th className="pb-2 font-normal">service</th><th className="pb-2 font-normal">version</th><th className="pb-2 font-normal">replicas</th><th className="pb-2 text-right font-normal">health</th></tr></thead>
              <tbody>{SERVICES.map((s, i) => { const ok = pods.filter(p => p.s === s && p.state === 'run').length; return (
                <tr key={s} className="border-t border-white/[0.05] text-zinc-300"><td className="py-2">{s}</td><td className="py-2 text-zinc-500">v{2 + (i % 3)}.{(run + i) % 20}.{i}</td><td className="py-2">{ok}/4</td>
                <td className="py-2 text-right"><span className={ok === 4 ? 'accent' : 'text-yellow-400'}>{ok === 4 ? '● healthy' : '● degraded'}</span></td></tr>); })}</tbody>
            </table>
          </div>
          {/* Pods */}
          <div className="bg-ink-900 p-5 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between"><span className="text-sm font-medium text-white">Pods</span><span className="font-mono text-xs text-zinc-400">{running}/{pods.length} Running</span></div>
            <div className="grid grid-cols-8 gap-1.5" role="img" aria-label={`${running} of ${pods.length} pods running`}>
              {pods.map((p, k) => <motion.span key={k} title={`${p.s}-${p.i}`} className="h-14 rounded-md" animate={{ backgroundColor: podColor[p.state], opacity: p.state === 'run' ? 0.75 : 1, scale: p.state === 'run' ? 1 : 0.85 }} transition={{ duration: .4 }} />)}
            </div>
            <div className="mt-4 flex gap-4 font-mono text-[11px] text-zinc-500">
              {[['run', 'Running'], ['pend', 'Pending'], ['restart', 'Restarting']].map(([k, l]) => <span key={k} className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm" style={{ background: podColor[k] }} />{l}</span>)}
            </div>
          </div>
          {/* Metrics */}
          <div className="grid gap-6 bg-ink-900 p-5 sm:grid-cols-3 lg:col-span-12">
            <Spark data={cpu} max={100} label="CPU" unit="%" />
            <Spark data={rps} max={1800} label="Requests" unit="req/s" />
            <Spark data={lat} max={250} label="p95 latency" unit="ms" />
          </div>
          {/* Logs */}
          <div className="h-[220px] overflow-hidden bg-ink-950 p-5 font-mono text-xs lg:col-span-12" aria-live="off">
            <AnimatePresence initial={false}>
              {logs.map(l => (
                <motion.div key={l.k} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex gap-3 py-1 leading-5">
                  <span className="text-zinc-600">{l.time}</span>
                  <span className={l.lvl === 'WARN' ? 'text-yellow-400' : l.lvl === 'OK' ? 'accent' : 'text-sky-400'}>{l.lvl.padEnd(4)}</span>
                  <span className="text-zinc-500">[{l.src}]</span>
                  <span className="truncate text-zinc-300">{l.msg}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {!logs.length && <span className="text-zinc-600">waiting for events…</span>}
          </div>
        </div>
      </motion.div>
    </Section>
  );
}
