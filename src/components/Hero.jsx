import { useEffect, useRef, useState } from 'react';
import { Icon, CvButton } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';
import { ODOO_WORK } from '../lib/odoo-work.js';

// Types out real module names, one after another.
export function Typed() {
  const mods = [...new Set(ODOO_WORK.map(w => w.mod))];
  const [txt, setTxt] = useState(mods[0]);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0, n = mods[0].length, dir = -1, id;
    const tick = () => {
      const w = mods[i]; n += dir; setTxt(w.slice(0, n));
      if (dir > 0 && n >= w.length) { dir = -1; id = setTimeout(tick, 1600); return; }
      if (dir < 0 && n <= 0) { i = (i + 1) % mods.length; dir = 1; }
      id = setTimeout(tick, dir > 0 ? 70 : 30);
    };
    id = setTimeout(tick, 2000);
    return () => clearTimeout(id);
  }, []);
  return <span>{txt}<span className="caret" aria-hidden="true" /></span>;
}

// Gradient on the last words of the headline.
function Headline({ text }) {
  const w = (text || '').split(' ');
  const k = Math.max(1, Math.min(3, Math.floor(w.length / 2)));
  return <>{w.slice(0, -k).join(' ')}<br className="hidden sm:block" /> <span className="grad">{w.slice(-k).join(' ')}</span></>;
}

// A light Odoo sales order: decoration that says what the work is about.
function OdooWindow({ ar }) {
  const T = ar
    ? { app: 'المبيعات', so: 'أمر بيع', st: ['عرض سعر', 'أمر بيع', 'تم التسليم', 'مفوتر'], cust: 'العميل', lines: [['قاطع كهربائي 32A', '40', '1,280.00'], ['كابل نحاس 4mm', '120', '2,040.00'], ['لوحة توزيع 12 خط', '6', '960.00']],
        prod: 'المنتج', qty: 'الكمية', amt: 'المبلغ', vat: 'ضريبة 15%', total: 'الإجمالي', lock: 'فئة مقفلة', log: [['قاعدة سجلات', 'المندوب يرى أوامره فقط'], ['زاتكا', 'تم اعتماد الفاتورة'], ['طلب فتح', 'أُرسل للمعتمد']] }
    : { app: 'Sales', so: 'Sales order', st: ['Quotation', 'Sales order', 'Delivered', 'Invoiced'], cust: 'Customer', lines: [['Circuit breaker 32A', '40', '1,280.00'], ['Copper cable 4mm', '120', '2,040.00'], ['Distribution board 12-way', '6', '960.00']],
        prod: 'Product', qty: 'Qty', amt: 'Amount', vat: 'VAT 15%', total: 'Total', lock: 'Locked category', log: [['Record rule', 'Sales sees own orders only'], ['ZATCA', 'Invoice cleared'], ['Unlock request', 'Sent to approver']] };
  return (
    <div className="window overflow-hidden rounded-xl bg-white text-start ring-1 ring-line">
      <div className="flex items-center gap-1 border-b border-line bg-ink-900 px-2 py-1">
        <span className="h-1 w-1 rounded-full bg-[#FF5F57]" /><span className="h-1 w-1 rounded-full bg-[#FEBC2E]" /><span className="h-1 w-1 rounded-full bg-[#28C840]" />
        <span dir="ltr" className="mx-auto rounded-full bg-white px-2 text-xs text-muted ring-1 ring-line">erp · {T.app} / S00482</span>
      </div>
      <div className="grid md:grid-cols-12">
        <div className="flex flex-col gap-2 p-3 md:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <div><p className="text-xs text-muted">{T.so}</p><p className="text-2xl font-semibold text-fg" dir="ltr">S00482</p></div>
            <ol className="flex overflow-hidden rounded-full text-xs ring-1 ring-line">
              {T.st.map((s, i) => <li key={s} className={`px-1 py-px sm:px-2 ${i === 1 ? 'bg-accent text-white' : 'text-muted'}`}>{s}</li>)}
            </ol>
          </div>
          <p className="text-sm text-muted">{T.cust}: <span className="text-fg">Al Noor Trading</span></p>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-line text-xs text-muted"><th className="py-1 text-start font-medium">{T.prod}</th><th className="py-1 text-end font-medium">{T.qty}</th><th className="py-1 text-end font-medium">{T.amt}</th></tr></thead>
            <tbody>{T.lines.map(([p, q, a], i) => (
              <tr key={p} className="border-b border-line">
                <td className="py-1 text-fg">{p}{i === 0 && <span className="ms-1 inline-flex items-center gap-px rounded-full bg-[#FFF4E5] px-1 text-xs text-[#8A4A06]"><Icon name="lock" size={12} />{T.lock}</span>}</td>
                <td className="py-1 text-end text-muted" dir="ltr">{q}</td><td className="py-1 text-end text-fg" dir="ltr">{a}</td>
              </tr>))}
            </tbody>
          </table>
          <div className="ms-auto flex w-full max-w-40 flex-col gap-px text-sm">
            <p className="flex justify-between text-muted"><span>{T.vat}</span><span dir="ltr">642.00</span></p>
            <p className="flex justify-between font-semibold text-fg"><span>{T.total}</span><span dir="ltr">SAR 4,922.00</span></p>
          </div>
        </div>
        <ul className="hidden flex-col gap-1 border-s border-line bg-ink-900 p-2 md:col-span-4 md:flex">
          {T.log.map(([h, b]) => (
            <li key={h} className="rounded bg-white p-1 ring-1 ring-line">
              <p className="flex items-center gap-px text-xs font-semibold text-accent"><Icon name="check" size={12} />{h}</p>
              <p className="text-xs text-muted">{b}</p>
            </li>))}
        </ul>
      </div>
    </div>
  );
}

export default function Hero({ site }) {
  const p = site.profile;
  const { t, tx, lang } = useT();
  const ar = lang === 'ar';
  const stage = useRef(null);
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const on = () => { const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.55))); el.style.setProperty('--p', p.toFixed(3)); };
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const chips = ar
    ? [['1,838', 'تذكرة محلولة'], ['375', 'قاعدة سجلات'], ['11', 'شركة في نظام واحد']]
    : [['1,838', 'tickets solved'], ['375', 'record rules'], ['11', 'companies, one system']];

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-14">
      <div className="page flex flex-col items-center text-center">
        <p className="eyebrow enter enter-1">{tx(p, 'title')}</p>
        <h1 id="hero-title" className="display enter enter-2 mt-2 text-balance text-5xl font-semibold text-fg sm:text-7xl lg:text-8xl">
          <Headline text={tx(p, 'headline')} />
        </h1>
        <p className="enter enter-3 mt-3 max-w-measure text-balance text-lg text-muted sm:text-xl">{tx(p, 'bio')}</p>
        <div className="enter enter-4 mt-4 flex flex-wrap items-center justify-center gap-2">
          <a href="#cases" className="btn-primary px-4">{t('viewWork')}</a>
          <a href="#contact" className="link inline-flex min-h-tap items-center gap-px text-lg">{ar ? 'تواصل معي' : 'Get in touch'}<Icon name="chevron" className="-rotate-90 rtl:rotate-90" /></a>
          <CvButton p={p} />
        </div>
        <p dir="ltr" className="enter enter-4 mt-3 font-mono text-sm text-muted">odoo-bin -u <span className="text-fg"><Typed /></span></p>
      </div>

      <div ref={stage} className="stage enter enter-5 page relative mt-8 pb-12">
        <div className="hero-glow" aria-hidden="true" />
        <div className="mx-auto max-w-[960px]" aria-hidden="true"><OdooWindow ar={ar} /></div>
        <ul className="pointer-events-none" aria-label={ar ? 'أرقام' : 'Numbers'}>
          {chips.map(([n, l], i) => (
            <li key={l} className={`float float-${'abc'[i]} hidden rounded-lg bg-white px-2 py-1 text-start ring-1 ring-line lg:block ${['start-4 top-8', 'end-4 top-16', 'start-10 bottom-10'][i]}`}>
              <p className="grad text-2xl font-semibold" dir="ltr">{n}</p><p className="text-xs text-muted">{l}</p>
            </li>))}
        </ul>
      </div>
    </section>
  );
}
