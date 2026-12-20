import { useEffect, useRef, useState } from 'react';
import { Section, Icon } from './ui.jsx';
import { useT, ago } from '../lib/i18n.jsx';

// Live numbers from the public GitHub API, fetched only when the section comes
// into view and cached for ten minutes. Without JavaScript the link still works.
const login = url => (String(url || '').match(/github\.com\/([^/?#]+)/) || [])[1] || '';

async function fetchGitHub(user) {
  const key = 'gh2:' + user;
  try { const c = JSON.parse(sessionStorage.getItem(key)); if (c && Date.now() - c.at < 6e5) return c.data; } catch {}
  const [u, r] = await Promise.all([
    fetch(`https://api.github.com/users/${user}`).then(x => { if (!x.ok) throw x; return x.json(); }),
    fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`).then(x => { if (!x.ok) throw x; return x.json(); })
  ]);
  const own = r.filter(x => !x.fork);
  const langs = {}; own.forEach(x => x.language && (langs[x.language] = (langs[x.language] || 0) + 1));
  const data = {
    repos: u.public_repos, live: own.filter(x => x.has_pages || x.homepage).length, last: own[0]?.pushed_at,
    langs: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 5),
    recent: own.slice(0, 6).map(x => ({ name: x.name, url: x.html_url, desc: x.description, lang: x.language, pushed: x.pushed_at, home: x.homepage }))
  };
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch {}
  return data;
}

export default function GitHub({ id, label, kicker, site }) {
  const { t, ui, lang } = useT();
  const user = login(site.profile.github);
  const [d, setD] = useState(null);
  const [err, setErr] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!user || !ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      fetchGitHub(user).then(setD).catch(() => setErr(true));
    }, { rootMargin: '200px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [user]);

  if (!user) return null;
  const maxL = d?.langs[0]?.[1] || 1;
  const stat = (v, l) => (
    <div className="flex flex-col gap-1"><dt className="order-2 text-sm text-muted">{l}</dt><dd className="order-1 text-4xl font-semibold tracking-tight text-fg">{v}</dd></div>
  );

  return (
    <Section id={id} label={label} kicker={kicker} band
      intro={lang === 'ar' ? 'أرقام حية من GitHub تتحدث تلقائيًا، وليست مكتوبة باليد.' : 'Live numbers from GitHub that update themselves, not typed by hand.'}>
      <div ref={ref} className="grid gap-2 md:grid-cols-12">
        <div className="card reveal flex flex-col gap-3 p-3 md:col-span-5">
          {d ? (
            <>
              <dl className="grid grid-cols-2 gap-3">
                {stat(d.repos, t('ghRepos'))}{stat(d.live, t('ghLive'))}
                {d.last && stat(ago(d.last, ui), t('ghLast'))}
              </dl>
              {d.langs.length > 0 && (
                <div className="flex flex-col gap-1">
                  <p className="eyebrow">{t('ghLangs')}</p>
                  <ul className="flex flex-col gap-1">
                    {d.langs.map(([n, c]) => (
                      <li key={n} className="grid grid-cols-12 items-center gap-1 text-sm">
                        <span className="col-span-4 truncate text-fg">{n}</span>
                        <span className="col-span-7 h-1 rounded-full bg-ink-700"><span className="block h-1 rounded-full bg-fg" style={{ width: `${(c / maxL) * 100}%` }} /></span>
                        <span className="col-span-1 text-end font-mono text-muted">{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : <p role="status" className="text-base text-muted">{err ? t('ghFail') : t('ghLoading')}</p>}
          <a href={site.profile.github} target="_blank" rel="noopener" className="btn-ghost mt-auto self-start"><Icon name="github" />{t('ghOpen')}<Icon name="arrow" /></a>
        </div>

        <div className="reveal md:col-span-7">
          <p className="eyebrow mb-1">{t('ghRecent')}</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {(d?.recent || []).map(r => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener" className="card group flex h-full min-h-tap flex-col gap-1 p-2 transition hover:-translate-y-px hover:border-muted">
                  <span dir="ltr" className="flex items-center justify-between gap-1 font-mono text-sm text-fg">
                    <span className="truncate group-hover:underline">{r.name}</span><Icon name="arrow" className="text-muted" />
                  </span>
                  {r.desc && <span className="line-clamp-2 text-sm text-muted">{r.desc}</span>}
                  <span className="mt-auto flex gap-2 text-xs text-muted">{r.lang && <span>{r.lang}</span>}<span>{ago(r.pushed, ui)}</span></span>
                </a>
              </li>
            ))}
            {!d && [0, 1, 2, 3].map(i => <li key={i} className="card h-12" aria-hidden="true" />)}
          </ul>
        </div>
      </div>
    </Section>
  );
}
