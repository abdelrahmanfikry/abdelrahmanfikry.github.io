import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useT } from '../lib/i18n.js';
import { Section, reveal } from './ui.jsx';

export default function Terminal({ id, label, site, projects }) {
  const t = useT(); const p = site.profile;
  const user = (p.name.split(/\s+/)[0] || 'dev').toLowerCase();
  const prompt = `${user}@portfolio:~$`;
  const [lines, setLines] = useState([{ k: 0, out: [`Welcome. ${t('terminalHint')}`] }]);
  const [val, setVal] = useState('');
  const [hist, setHist] = useState([]); const [hi, setHi] = useState(-1);
  const box = useRef(null); const input = useRef(null);

  const CMDS = {
    help: () => ['Available commands:', '  whoami      short bio', '  projects    list case studies', '  open <n>    open project n', '  skills      tools I use', '  experience  where I worked', '  contact     how to reach me', '  kubectl get pods', '  sudo hire-me', '  clear'],
    whoami: () => [`${p.name} — ${p.title}`, p.bio, p.location ? `location: ${p.location}` : ''],
    projects: () => projects.map((x, i) => `  [${i + 1}] ${x.title}  ${x.metric ? '→ ' + x.metric + ' ' + x.metricLabel : ''}`).concat(['', 'tip: open 1']),
    open: a => { const n = parseInt(a) - 1; const x = projects[n]; if (!x) return [`open: no project ${a || ''}`]; document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }); return [`→ ${x.title}`, `  ${x.desc}`, `  challenge: ${x.problem}`, `  approach:  ${x.approach}`, `  result:    ${x.metric} ${x.metricLabel}`]; },
    skills: () => [site.skills.join(' · ')],
    experience: () => site.experience.map(e => `  ${e.from}–${e.to}  ${e.role} @ ${e.company}`),
    contact: () => [p.email && `email:    ${p.email}`, p.github && `github:   ${p.github}`, p.linkedin && `linkedin: ${p.linkedin}`].filter(Boolean),
    kubectl: a => a.startsWith('get pod') ? ['NAME                    READY   STATUS    RESTARTS   AGE', ...['api', 'auth', 'web', 'worker'].map(s => `${(s + '-7d9f8c-' + Math.random().toString(36).slice(2, 7)).padEnd(24)}1/1     Running   0          ${Math.ceil(Math.random() * 20)}d`)] : ['usage: kubectl get pods'],
    sudo: a => { if (!a.includes('hire')) return ['sudo: permission denied']; setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 900); return ['[sudo] password for recruiter: ********', 'Access granted. Opening contact form…']; },
    ls: () => ['about.md  projects/  skills.yaml  contact.txt'],
    cat: () => ['try: whoami'],
    date: () => [new Date().toString()],
    echo: a => [a],
    exit: () => ['There is no exit. Only deploys.']
  };

  function run(raw) {
    const cmd = raw.trim(); if (!cmd) return;
    const [c, ...rest] = cmd.split(/\s+/); const arg = rest.join(' ');
    if (c === 'clear') { setLines([]); return; }
    const fn = CMDS[c.toLowerCase()];
    const out = fn ? fn(arg) : [`command not found: ${c}. Type help.`];
    setLines(l => [...l, { k: Date.now(), cmd, out: out.filter(x => x !== '') }]);
    setHist(h => [cmd, ...h].slice(0, 30)); setHi(-1);
  }

  useEffect(() => { box.current && (box.current.scrollTop = box.current.scrollHeight); }, [lines]);

  const onKey = e => {
    if (e.key === 'Enter') { run(val); setVal(''); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(hi + 1, hist.length - 1); if (hist[n]) { setHi(n); setVal(hist[n]); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi - 1; setHi(n); setVal(n >= 0 ? hist[n] : ''); }
    else if (e.key === 'Tab') { e.preventDefault(); const m = Object.keys(CMDS).concat('clear').find(k => k.startsWith(val)); if (m) setVal(m); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]); }
  };

  const chips = ['help', 'whoami', 'projects', 'kubectl get pods', 'sudo hire-me'];

  return (
    <Section id={id} label={label} kicker="04">
      <motion.div {...reveal(0)} className="card !bg-ink-950 shadow-2xl shadow-black/50" dir="ltr">
        <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true"><i className="h-3 w-3 rounded-full bg-[#ff5f57]" /><i className="h-3 w-3 rounded-full bg-[#febc2e]" /><i className="h-3 w-3 rounded-full bg-[#28c840]" /></span>
          <span className="flex-1 text-center font-mono text-xs text-zinc-500">{user} — zsh — 80×24</span>
        </div>
        <div ref={box} onClick={() => input.current?.focus()} className="h-[380px] cursor-text overflow-y-auto p-5 font-mono text-[13px] leading-6 text-zinc-300">
          {lines.map(l => (
            <div key={l.k}>
              {l.cmd && <div><span className="accent">{prompt}</span> <span className="text-white">{l.cmd}</span></div>}
              {l.out.map((o, i) => <div key={i} className="whitespace-pre-wrap text-zinc-400">{o}</div>)}
            </div>
          ))}
          <div className="flex items-center gap-2">
            <label htmlFor="term-in" className="accent shrink-0">{prompt}</label>
            <input id="term-in" ref={input} value={val} onChange={e => setVal(e.target.value)} onKeyDown={onKey} autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Terminal command" className="min-w-0 flex-1 bg-transparent text-white caret-[var(--accent)] outline-none" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-white/[0.06] p-3">
          {chips.map(c => <button key={c} type="button" onClick={() => { run(c); input.current?.focus({ preventScroll: true }); }} className="min-h-[36px] rounded-lg border border-white/10 px-3 font-mono text-xs text-zinc-400 transition hover:border-white/25 hover:text-white">{c}</button>)}
        </div>
      </motion.div>
    </Section>
  );
}
