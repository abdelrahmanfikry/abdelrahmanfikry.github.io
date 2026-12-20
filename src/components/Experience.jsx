import { Section } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

// Open section: a plain dated list. Dates sit in their own column so the
// role titles share one baseline down the page.
export default function Experience({ id, label, kicker, site }) {
  const { tx, lang } = useT();
  return (
    <Section id={id} label={label} kicker={kicker} title={lang === 'ar' ? 'أين أعمل.' : 'Where I work.'}>
      <ol className="flex flex-col">
        {site.experience.map(e => (
          <li key={e.role + e.company} className="reveal grid gap-1 border-t border-line py-3 md:grid-cols-12 md:gap-3">
            <div className="flex flex-wrap items-baseline gap-2 md:col-span-3 md:flex-col md:gap-1">
              <p className="font-mono text-sm text-muted">{[tx(e, 'from'), tx(e, 'to')].filter(Boolean).join(' – ')}</p>
              {e.tag && <p className="eyebrow">{e.tag}</p>}
            </div>
            <div className="md:col-span-9">
              <h3 className="text-xl font-semibold text-fg">{tx(e, 'role')}</h3>
              <p className="text-base text-muted">{tx(e, 'company')}</p>
              {e.note && <p className="prose-body mt-1">{tx(e, 'note')}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
