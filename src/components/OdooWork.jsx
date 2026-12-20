import { useState } from 'react';
import { Section, Icon } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';
import { ODOO_AREAS, ODOO_WORK } from '../lib/odoo-work.js';

// The Odoo catalogue: every card is a real production delivery, shown the way
// Odoo itself would frame it (model on top, record title, how it was built).
export default function OdooWork({ id, label, kicker }) {
  const { lang } = useT();
  const ar = lang === 'ar';
  const [area, setArea] = useState('all');
  const count = a => ODOO_WORK.filter(w => w.area === a).length;
  const shown = area === 'all' ? ODOO_WORK : ODOO_WORK.filter(w => w.area === area);
  const name = a => { const x = ODOO_AREAS.find(z => z[0] === a); return x ? (ar ? x[2] : x[1]) : ''; };

  return (
    <Section id={id} label={label} kicker={kicker} band title={ar ? 'شغل أودو، بالتفصيل.' : 'Odoo work, in detail.'}
      intro={ar ? 'تنفيذات حقيقية في بيئة إنتاج متعددة الشركات: تجارة وتصنيع وتجزئة، من السعودية والإمارات حتى مصانع الصين. كل بطاقة مشكلة حقيقية وطريقة حلّها.'
        : 'Real deliveries on a multi-company production system: trading, manufacturing and retail, from Saudi Arabia and the UAE to factories in China. Every card is a real problem and how I solved it.'}>
      <p className="reveal mb-4 text-center text-base text-muted">{ar ? `${ODOO_WORK.length} حالة موثّقة من الإنتاج، مقسّمة حسب المجال.` : `${ODOO_WORK.length} production deliveries, grouped by area.`}</p>

      <div role="group" aria-label={ar ? 'المجالات' : 'Areas'} className="mb-4 flex flex-wrap justify-center gap-1">
        {[['all', ar ? 'الكل' : 'All', ODOO_WORK.length], ...ODOO_AREAS.map(([k]) => [k, name(k), count(k)])].map(([k, l, n]) => (
          <button key={k} type="button" aria-pressed={area === k} onClick={() => setArea(k)}
            className={`btn px-2 text-sm ${area === k ? 'bg-fg text-white' : 'bg-white text-fg ring-1 ring-line hover:ring-fg'}`}>
            {area === k && <Icon name="check" />}{l}<span className="text-xs opacity-60">{n}</span>
          </button>
        ))}
      </div>

      <ul className="grid gap-2 md:grid-cols-2">
        {shown.map(w => (
          <li key={w.en} className="reveal card lift flex flex-col overflow-hidden bg-white">
            <div dir="ltr" className="flex items-center justify-between gap-1 border-b border-line px-3 py-2">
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
