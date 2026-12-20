import { Section } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

// One statement, four big numbers, the stack. Nothing else.
export default function About({ id, label, site }) {
  const { tx, lang } = useT();
  const ar = lang === 'ar';
  return (
    <Section id={id} label={label} band
      title={ar ? 'أنظمة حقيقية. أرقام حقيقية.' : 'Real systems. Real numbers.'}
      intro={ar ? 'كل رقم هنا معدود من نظام الإنتاج نفسه، لا تقدير ولا تقريب.' : 'Every figure here is counted from the production system itself. No estimates.'}>
      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {site.stats.map(s => (
          <div key={s.label} className="card reveal flex flex-col gap-1 bg-white p-3 text-center">
            <dt className="order-2 text-sm text-muted">{tx(s, 'label')}</dt>
            <dd className="order-1 display text-4xl font-semibold sm:text-6xl"><bdi dir="ltr" className="grad whitespace-nowrap">{s.value}</bdi></dd>
          </div>
        ))}
      </dl>
      <div className="reveal mx-auto mt-8 flex max-w-measure flex-col items-center gap-3 text-center">
        <p className="text-xl text-fg sm:text-2xl">{tx(site.profile, 'about') || tx(site.profile, 'bio')}</p>
        <ul className="flex flex-wrap justify-center gap-1">
          {site.skills.map(s => <li key={s} className="chip min-h-5">{s}</li>)}
        </ul>
      </div>
    </Section>
  );
}
