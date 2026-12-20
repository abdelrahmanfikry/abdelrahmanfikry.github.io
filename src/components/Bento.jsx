import { Section, Icon, useImage } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

// Dense section on a band. Every tile is the same card; nothing moves.
export default function Bento({ id, label, kicker, site }) {
  const p = site.profile;
  const { t, tx } = useT();
  const photo = useImage(p.photo);
  const initials = tx(p, 'name').split(/\s+/).map(w => w[0]).slice(0, 2).join('');
  return (
    <Section id={id} label={label} kicker={kicker} band>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-6">
        <article className="card beam reveal flex flex-col gap-3 p-3 md:col-span-3 md:row-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded bg-ink-800 text-xl font-semibold text-muted sm:h-14 sm:w-14">
              {photo ? <img src={photo} width="112" height="112" alt={tx(p, 'name')} loading="lazy" decoding="async" className="h-full w-full object-cover" /> : initials}
            </span>
            <div>
              <h3 className="text-xl font-semibold text-fg">{tx(p, 'name')}</h3>
              <p className="text-sm text-muted">{tx(p, 'title')}</p>
            </div>
          </div>
          <p className="max-w-measure text-base text-muted">{tx(p, 'bio')}</p>
          {p.email && <a href={`mailto:${p.email}`} className="btn-ghost mt-auto self-start"><Icon name="mail" />{p.email}</a>}
        </article>

        <dl className="card reveal grid grid-cols-2 gap-3 p-3 md:col-span-3">
          {site.stats.map(s => (
            <div key={s.label + s.value} className="flex flex-col gap-1">
              <dt className="order-2 text-sm text-muted">{tx(s, 'label')}</dt>
              <dd className="order-1 text-4xl font-semibold tracking-tight text-fg"><bdi dir="ltr" className="whitespace-nowrap">{s.value}</bdi></dd>
            </div>
          ))}
        </dl>

        <article className="card reveal flex flex-col justify-between gap-2 p-3 md:col-span-3">
          <div className="flex flex-col gap-1">
            <h3 className="eyebrow">{t('basedIn')}</h3>
            <p className="flex items-center gap-1 text-base text-fg"><Icon name="pin" />{tx(p, 'location')}</p>
          </div>
          {site.certs.length > 0 && (
            <div className="flex flex-col gap-1">
              <h3 className="eyebrow">{t('certs')}</h3>
              <ul className="flex flex-col gap-1">
                {site.certs.map(c => <li key={c} className="flex items-center gap-1 text-base text-fg"><Icon name="check" />{c}</li>)}
              </ul>
            </div>
          )}
        </article>

        <article className="card reveal flex flex-col gap-2 p-3 md:col-span-6">
          <h3 className="eyebrow">{t('stack')}</h3>
          <ul className="flex flex-wrap gap-1">
            {site.skills.map(s => <li key={s} className="chip min-h-5">{s}</li>)}
          </ul>
        </article>
      </div>
    </Section>
  );
}
