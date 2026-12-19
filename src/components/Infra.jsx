import { useEffect, useRef, useState } from 'react';
import { Section, Icon } from './ui.jsx';

// Signature section. A simulated deploy that runs only when the visitor presses
// Run: build, test, scan, deploy, with the log written line by line. Before that,
// and with reduced motion, it shows a finished run. Nothing here moves on its own.

const STAGES = [
  { name: 'checkout', secs: 3, log: 'git fetch origin main · HEAD at 7f3c2a1' },
  { name: 'build', secs: 41, log: 'docker build -t api:7f3c2a1 . · 12 layers, 3 from cache' },
  { name: 'test', secs: 64, log: 'pytest -q · 214 passed in 61.8s' },
  { name: 'scan', secs: 18, log: 'trivy image api:7f3c2a1 · 0 critical, 0 high' },
  { name: 'deploy', secs: 27, log: 'argocd app sync api · rollout complete, 4/4 pods ready' }
];
const SERVICES = [['api', 'v2.14.0', 4], ['auth', 'v1.9.2', 2], ['web', 'v3.2.1', 3], ['worker', 'v1.4.0', 2]];
const pad = n => String(n).padStart(2, '0');

export default function Infra({ id, label, kicker }) {
  const [step, setStep] = useState(STAGES.length); // finished run by default
  const [running, setRunning] = useState(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    timers.current.forEach(clearTimeout);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setStep(STAGES.length); return; }
    setRunning(true); setStep(0);
    STAGES.forEach((_, i) => timers.current.push(setTimeout(() => {
      setStep(i + 1); if (i === STAGES.length - 1) setRunning(false);
    }, 700 * (i + 1))));
  };
  const total = STAGES.slice(0, step).reduce((a, s) => a + s.secs, 0);

  return (
    <Section id={id} label={label} kicker={kicker}
      intro="A pipeline I would ship: build, test, scan and deploy through GitOps. Press Run to watch one go through. The data is a simulation.">
      <div className="reveal card overflow-hidden bg-ink-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-1">
          <p className="font-mono text-sm text-fg">prod-eu-1 / api <span className="text-muted">· main · 7f3c2a1</span></p>
          <button type="button" onClick={run} disabled={running} className="btn-primary">
            {running ? 'Running…' : step === STAGES.length ? 'Run again' : 'Run pipeline'}<Icon name="right" />
          </button>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-3 border-line p-3 lg:col-span-7 lg:border-e">
            <ol className="grid grid-cols-5 gap-1" aria-label="Pipeline stages">
              {STAGES.map((s, i) => {
                const st = i < step ? 'done' : i === step && running ? 'run' : 'wait';
                return (
                  <li key={s.name} className="flex min-w-0 flex-col gap-1">
                    <span className={`h-1 rounded-full ${st === 'done' ? 'bg-accent' : st === 'run' ? 'bg-muted' : 'bg-ink-700'}`} />
                    <span className={`break-all font-mono text-xs ${st === 'wait' ? 'text-muted' : 'text-fg'}`}>{s.name}</span>
                    <span className="font-mono text-xs text-muted">{st === 'done' ? `${s.secs}s` : st === 'run' ? 'running' : 'queued'}</span>
                  </li>
                );
              })}
            </ol>
            <div role="log" aria-live="polite" className="min-h-16 font-mono text-sm">
              {STAGES.slice(0, step).map((s, i) => (
                <p key={s.name} className="break-words text-muted"><span className="text-fg">{pad(i + 1)}</span> {s.log}</p>
              ))}
              {step === STAGES.length && <p className="text-fg"><Icon name="check" className="inline text-accent" /> pipeline passed in {total}s</p>}
            </div>
          </div>

          <div className="min-w-0 border-t border-line p-3 lg:col-span-5 lg:border-t-0">
            <table className="w-full font-mono text-sm">
              <caption className="eyebrow mb-1 text-start">Services after deploy</caption>
              <thead><tr className="text-start text-xs text-muted"><th className="py-1 text-start font-normal">service</th><th className="py-1 text-start font-normal">version</th><th className="py-1 text-end font-normal">pods</th></tr></thead>
              <tbody>
                {SERVICES.map(([n, v, r]) => (
                  <tr key={n} className="border-t border-line text-fg">
                    <td className="py-1">{n}</td><td className="py-1 text-muted">{v}</td><td className="py-1 text-end">{r}/{r}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Section>
  );
}
