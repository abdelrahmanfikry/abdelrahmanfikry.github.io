import { useState } from 'react';
import { Section, Icon } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';
import { ODOO_AREAS, ODOO_WORK, ODOO_COUNTS } from '../lib/odoo-work.js';

// The Odoo catalogue: every card is a real production delivery, shown the way
// Odoo itself would frame it (model on top, record title, how it was built).
export default function OdooWork({ id, label, kicker }) {
  const { lang } = useT();
  const ar = lang === 'ar';
  const [area, setArea] = useState('all');
  const count = a => ODOO_WORK.filter(w => w.area === a).length;
  const shown = area === 'all' ? ODOO_WORK : ODOO_WORK.filter(w => w.area === area);
  const name = a => { const x = ODOO_AREAS.find(z => z[0] === a); return x ? (ar ? x[2] : x[1]) : ''; };
  const stats = ODOO_COUNTS.map(([v, en, a]) => [v, ar ? a : en]);

  return (
    <Section id={id} label={label} kicker={kicker} band
      intro={ar ? 'تنفيذات حقيقية في بيئة إنتاج متعددة الشركات: تجارة وتصنيع وتجزئة، من السعودية والإمارات حتى مصانع الصين. كل بطاقة مشكلة حقيقية وطريقة حلّها.'
        : 'Real deliveries on a multi-company production system: trading, manufacturing and retail, from Saudi Arabia and the UAE to factories in China. Every card is a real problem and how I solved it.'}>
      <p className="reveal eyebrow mb-1">{ar ? 'من نظام الإنتاج نفسه، بأرقامه الفعلية' : 'Counted from the live system'}</p>
      <dl className="reveal grid grid-cols-2 gap-3 border-y border-line py-3 md:grid-cols-4">
        {stats.map(([v, l]) => (
          <div key={l} className="flex flex-col gap-1">
            <dt className="order-2 text-sm text-muted">{l}</dt>
            <dd className="order-1 text-4xl font-semibold tracking-tight text-fg">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="reveal mb-4 mt-1 text-sm text-muted">{ar ? `من أعمال كثيرة، هذه ${ODOO_WORK.length} حالة موثّقة بالتفصيل:` : `Out of all that, ${ODOO_WORK.length} cases written up in detail:`}</p>

      <div role="group" aria-label={ar ? 'المجالات' : 'Areas'} className="mb-3 flex flex-wrap gap-1">
        {[['all', ar ? 'الكل' : 'All', ODOO_WORK.length], ...ODOO_AREAS.map(([k]) => [k, name(k), count(k)])].map(([k, l, n]) => (
          <button key={k} type="button" aria-pressed={area === k} onClick={() => setArea(k)}
            className={`btn border px-2 ${area === k ? 'border-fg text-fg' : 'border-line text-muted hover:border-muted hover:text-fg'}`}>
            {area === k && <Icon name="check" />}{l}<span className="font-mono text-xs text-muted">{n}</span>
          </button>
        ))}
      </div>

      <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
        {shown.map(w => (
          <li key={w.en} className="reveal card flex flex-col overflow-hidden">
            <div dir="ltr" className="flex items-center justify-between gap-1 border-b border-line bg-ink-950 px-2 py-1">
              <span className="truncate font-mono text-xs text-muted">Odoo / <span className="text-fg">{w.mod}</span></span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-3">
              <h3 className="text-xl font-semibold tracking-tight text-fg">{ar ? w.ar : w.en}</h3>
              <p className="text-base text-muted">{ar ? w.how_ar : w.how}</p>
              <p dir="ltr" className="mt-auto flex items-center gap-1 pt-1 font-mono text-xs text-muted">
                <Icon name="code" className="text-accent" />{w.tech}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
