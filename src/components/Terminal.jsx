import { useEffect, useRef, useState } from 'react';
import { Section } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';
import { ODOO_WORK } from '../lib/odoo-work.js';

// A working shell, not a typing animation: commands read the live site data,
// call the GitHub API, switch the language and move around the page.
// Tab completes, arrow keys walk the history.
const gh = url => (String(url || '').match(/github\.com\/([^/?#]+)/) || [])[1] || '';

export default function Terminal({ id, label, kicker, site, projects }) {
  const { lang, setLang, tx } = useT();
  const p = site.profile;
  const user = (gh(p.github) || p.name.split(/\s+/)[0] || 'dev').toLowerCase();
  const prompt = `${user}@odoo:~$`;
  const [lines, setLines] = useState([{ k: 0, out: ['Type help, or tap a command below. Tab completes.'] }]);
  const [val, setVal] = useState('');
  const [hist, setHist] = useState([]); const [hi, setHi] = useState(-1);
  const box = useRef(null); const input = useRef(null); const ran = useRef(false);
  const print = (cmd, out) => setLines(l => [...l, { k: Date.now() + Math.random(), cmd, out: [].concat(out).filter(x => x !== '' && x != null) }]);
  const go = idv => document.getElementById(idv)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  const CMDS = {
    help: () => ['commands:',
      '  whoami            who I am', '  projects          list case studies', '  open <n>          open project n',
      '  skills            tools I use', '  experience        work history', '  github            live repos from GitHub',
      '  odoo --version    versions I ship on', '  modules           Odoo modules I built', '  goto <section>    jump: about, odoo, projects, github, contact',
      '  lang ar|en        switch language', '  cv                download my CV', '  contact           how to reach me', '  clear'],
    whoami: () => [`${tx(p, 'name')} · ${tx(p, 'title')}`, tx(p, 'bio'), `location: ${tx(p, 'location')}`],
    projects: () => projects.map((x, i) => `  [${i + 1}] ${tx(x, 'title')}`).concat(['', 'tip: open 1']),
    open: a => {
      const x = projects[parseInt(a) - 1]; if (!x) return [`open: no project ${a || ''}`.trim()];
      return [tx(x, 'title'), `  ${tx(x, 'desc')}`, `  challenge: ${tx(x, 'problem')}`, `  approach:  ${tx(x, 'approach')}`, x.metric ? `  result:    ${tx(x, 'metric')} ${tx(x, 'metricLabel')}` : ''];
    },
    skills: () => [site.skills.join(' · ')],
    experience: () => site.experience.map(e => `  ${tx(e, 'role')} @ ${tx(e, 'company')}  (${[tx(e, 'from'), tx(e, 'to')].filter(Boolean).join(' – ')})`),
    modules: () => [`${ODOO_WORK.length} Odoo deliveries in production:`, ...ODOO_WORK.map(w => `  ✓ ${(lang === 'ar' ? w.ar : w.en).padEnd(34)} ${w.mod}`), '', 'tip: goto odoo'],
    odoo: a => (/version|-v/.test(a) ? ['Odoo 17.0, Odoo 19.0 (Enterprise) · Python 3 · PostgreSQL'] : ['usage: odoo --version']),
    github: async () => {
      const u = gh(p.github); if (!u) return ['github: no profile set'];
      const r = await fetch(`https://api.github.com/users/${u}/repos?per_page=8&sort=pushed`).then(x => x.json()).catch(() => null);
      if (!Array.isArray(r)) return ['github: API not answering, try again in a minute'];
      return [`${u}: ${r.length} most recently pushed`, ...r.map(x => `  ${x.name.padEnd(28)} ${x.language || ''}`)];
    },
    goto: a => { const m = { about: 'bento', odoo: 'odoowork', demo: 'odoo', projects: 'projects', github: 'github', pipeline: 'infra', experience: 'experience', contact: 'contact', top: 'top' }[a]; if (!m) return ['goto: about | odoo | projects | github | pipeline | experience | contact']; go(m); return [`→ #${a}`]; },
    lang: a => { if (a !== 'ar' && a !== 'en') return ['usage: lang ar | lang en']; setLang(a); return [a === 'ar' ? 'تم التبديل إلى العربية' : 'switched to English']; },
    cv: () => { const el = document.querySelector('#top a[download], #top summary'); if (!el) return ['cv: not uploaded yet. Ask me through contact.']; el.click(); return ['downloading…']; },
    contact: () => [p.email && `email:    ${p.email}`, p.whatsapp && `whatsapp: ${p.whatsapp}`, p.github && `github:   ${p.github}`, p.linkedin && `linkedin: ${p.linkedin}`, 'or: goto contact'],
    ls: () => ['about.md  odoo/  projects/  skills.yaml  cv.pdf'],
    sudo: () => ['nice try. access rights are kind of my thing.'],
    echo: a => [a]
  };
  const names = [...Object.keys(CMDS), 'clear'];

  async function run(raw) {
    const cmd = raw.trim(); if (!cmd) return;
    ran.current = true; setHist(h => [cmd, ...h].slice(0, 30)); setHi(-1);
    const [c, ...rest] = cmd.split(/\s+/); const arg = rest.join(' ');
    if (c === 'clear') { setLines([]); return; }
    const fn = CMDS[c.toLowerCase()];
    if (!fn) return print(cmd, [`command not found: ${c}. Type help.`]);
    const out = fn(arg);
    if (out instanceof Promise) { print(cmd, ['…']); const r = await out; setLines(l => [...l.slice(0, -1), { ...l.at(-1), out: r }]); }
    else print(cmd, out);
  }

  useEffect(() => { if (ran.current && box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines]);

  const onKey = e => {
    if (e.key === 'Enter') { run(val); setVal(''); }
    else if (e.key === 'Tab' && val && !val.includes(' ')) { const m = names.filter(n => n.startsWith(val)); if (m.length) { e.preventDefault(); if (m.length === 1) setVal(m[0] + ' '); else print(val, [m.join('  ')]); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(hi + 1, hist.length - 1); if (hist[n]) { setHi(n); setVal(hist[n]); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi - 1; setHi(n); setVal(n >= 0 ? hist[n] : ''); }
  };
  const chips = ['help', 'whoami', 'modules', 'github', 'odoo --version', lang === 'ar' ? 'lang en' : 'lang ar'];

  return (
    <Section id={id} label={label} kicker={kicker} band
      intro={lang === 'ar' ? 'نفس المعلومات لمن يفضّل الكتابة. الأوامر حقيقية: تقرأ GitHub مباشرة وتبدّل اللغة وتتنقل في الصفحة.' : 'The same information, for people who would rather type. The commands are real: they read GitHub live, switch the language and move around the page.'}>
      <div dir="ltr" className="reveal card max-w-measure overflow-hidden bg-ink-950">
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
          {chips.map(c => <button key={c} type="button" onClick={() => run(c)} className="btn-ghost px-2 font-mono text-xs">{c}</button>)}
        </div>
      </div>
    </Section>
  );
}
