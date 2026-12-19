import { useEffect, useRef, useState } from 'react';
import { Section } from './ui.jsx';

// Kept small on purpose: a quiet interactive aside, not a second centre-piece.
export default function Terminal({ id, label, kicker, site, projects }) {
  const p = site.profile;
  const user = (p.name.split(/\s+/)[0] || 'dev').toLowerCase();
  const prompt = `${user}@portfolio:~$`;
  const [lines, setLines] = useState([{ k: 0, out: ['Type a command, or pick one below. Try help.'] }]);
  const [val, setVal] = useState('');
  const [hist, setHist] = useState([]); const [hi, setHi] = useState(-1);
  const box = useRef(null); const input = useRef(null);
  const ran = useRef(false);

  const CMDS = {
    help: () => ['Available commands:', '  whoami      short bio', '  projects    list case studies', '  open <n>    open project n', '  skills      tools I use', '  experience  work and training', '  contact     how to reach me', '  cv          download link', '  clear'],
    whoami: () => [`${p.name}, ${p.title}`, p.bio, p.location ? `location: ${p.location}` : ''],
    projects: () => projects.map((x, i) => `  [${i + 1}] ${x.title}`).concat(['', 'tip: open 1']),
    open: a => { const x = projects[parseInt(a) - 1]; if (!x) return [`open: no project ${a || ''}`]; return [`${x.title}`, `  ${x.desc}`, `  challenge: ${x.problem}`, `  approach:  ${x.approach}`, `  result:    ${x.result}`]; },
    skills: () => [site.skills.join(' · ')],
    experience: () => site.experience.map(e => `  ${e.role} @ ${e.company}  (${[e.from, e.to].filter(Boolean).join('–')})`),
    contact: () => [p.email && `email:    ${p.email}`, p.github && `github:   ${p.github}`, p.linkedin && `linkedin: ${p.linkedin}`].filter(Boolean),
    cv: () => { document.getElementById('top')?.scrollIntoView(); return ['The Download CV button is at the top of the page.']; },
    ls: () => ['about.md  projects/  skills.yaml  contact.txt'],
    echo: a => [a]
  };

  function run(raw) {
    const cmd = raw.trim(); if (!cmd) return;
    ran.current = true;
    const [c, ...rest] = cmd.split(/\s+/); const arg = rest.join(' ');
    if (c === 'clear') { setLines([]); return; }
    const fn = CMDS[c.toLowerCase()];
    const out = fn ? fn(arg) : [`command not found: ${c}. Type help.`];
    setLines(l => [...l, { k: Date.now(), cmd, out: out.filter(x => x !== '') }]);
    setHist(h => [cmd, ...h].slice(0, 30)); setHi(-1);
  }

  // Scroll inside the box only, and only after the visitor has run something.
  useEffect(() => { if (ran.current && box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines]);

  const onKey = e => {
    if (e.key === 'Enter') { run(val); setVal(''); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(hi + 1, hist.length - 1); if (hist[n]) { setHi(n); setVal(hist[n]); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi - 1; setHi(n); setVal(n >= 0 ? hist[n] : ''); }
  };

  const chips = ['help', 'whoami', 'projects', 'skills', 'contact'];

  return (
    <Section id={id} label={label} kicker={kicker} intro="The same information, for people who would rather type.">
      <div className="reveal card max-w-measure overflow-hidden bg-ink-950">
        <div className="flex items-center gap-1 border-b border-line px-2 py-1" aria-hidden="true">
          <span className="h-1 w-1 rounded-full bg-ink-700" /><span className="h-1 w-1 rounded-full bg-ink-700" /><span className="h-1 w-1 rounded-full bg-ink-700" />
          <span className="flex-1 text-center font-mono text-xs text-muted">{user}: zsh</span>
        </div>
        <div ref={box} onClick={() => input.current?.focus()} role="log" aria-live="polite"
          className="h-32 overflow-y-auto p-2 font-mono text-sm text-fg sm:h-40">
          {lines.map(l => (
            <div key={l.k}>
              {l.cmd && <div><span className="text-accent">{prompt}</span> {l.cmd}</div>}
              {l.out.map((o, i) => <div key={i} className="whitespace-pre-wrap break-words text-muted">{o}</div>)}
            </div>
          ))}
          <div className="flex items-center gap-1">
            <label htmlFor="term-in" className="shrink-0 text-accent">{prompt}</label>
            <input id="term-in" ref={input} value={val} onChange={e => setVal(e.target.value)} onKeyDown={onKey}
              autoComplete="off" autoCapitalize="off" spellCheck="false"
              className="min-h-tap min-w-0 flex-1 bg-transparent text-fg caret-accent" />
          </div>
        </div>
        <div className="flex flex-wrap gap-1 border-t border-line p-1">
          {chips.map(c => (
            <button key={c} type="button" onClick={() => run(c)} className="btn-ghost px-2 font-mono text-xs">{c}</button>
          ))}
        </div>
      </div>
    </Section>
  );
}
