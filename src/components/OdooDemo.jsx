import { useState } from 'react';
import { Section, Icon } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

// Signature section: a working miniature of an Odoo sales order. The visitor
// drives it, quotation to paid invoice, and can switch the user to see access
// rights at work. Nothing moves until they press a button. All data is invented.

const LINES = [
  { p: '[LED-60] Panel light 60×60', q: 40, u: 85 },
  { p: '[DRV-24] LED driver 24 V', q: 40, u: 22 }
];
const VAT = 0.15;
const sar = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const untaxed = LINES.reduce((a, l) => a + l.q * l.u, 0);
const tax = untaxed * VAT, total = untaxed + tax;

const STEPS = {
  en: [
    { s: 'Quotation', btn: 'Confirm', log: 'Quotation confirmed. Sales order S00042 created.', who: 'sales' },
    { s: 'Sales order', btn: 'Validate delivery', log: 'Delivery WH/OUT/00117 validated. 80 units left stock.', who: 'sales' },
    { s: 'Delivered', btn: 'Create invoice', log: 'Invoice INV/2026/00042 posted. ZATCA: cleared, QR stamped.', who: 'billing' },
    { s: 'Invoiced', btn: 'Register payment', log: `Payment of ${sar(total)} SAR reconciled.`, who: 'billing' },
    { s: 'Paid' }
  ],
  ar: [
    { s: 'عرض سعر', btn: 'تأكيد', log: 'تم تأكيد العرض وإنشاء أمر البيع S00042.', who: 'sales' },
    { s: 'أمر بيع', btn: 'اعتماد التسليم', log: 'تم اعتماد التسليم WH/OUT/00117، وخرجت 80 وحدة من المخزون.', who: 'sales' },
    { s: 'تم التسليم', btn: 'إنشاء فاتورة', log: 'تم ترحيل الفاتورة INV/2026/00042. زاتكا: مقبولة ومختومة برمز QR.', who: 'billing' },
    { s: 'مفوترة', btn: 'تسجيل دفعة', log: `تمت تسوية دفعة بقيمة ${sar(total)} ريال.`, who: 'billing' },
    { s: 'مدفوعة' }
  ]
};
const COPY = {
  en: {
    intro: 'A real Odoo flow in miniature. Take an order from quotation to paid, and switch the user to watch the access rules decide who can do what.',
    as: 'Signed in as', sales: 'Sales user', billing: 'Accountant', reset: 'Start over',
    denied: 'Only the Billing group can post invoices and payments. Switch to Accountant.',
    customer: 'Customer', cust: 'Al Noor Contracting', product: 'Product', qty: 'Qty', price: 'Unit price', sub: 'Subtotal',
    untaxed: 'Untaxed', vat: 'VAT 15%', total: 'Total', chatter: 'Chatter', created: 'Quotation S00042 created.',
    rule: 'record rule', note: 'Invented data. The rules mirror how I set up groups in production.'
  },
  ar: {
    intro: 'دورة أودو حقيقية مصغّرة. انقل الطلب من عرض السعر حتى الدفع، وبدّل المستخدم لترى كيف تقرر الصلاحيات من يفعل ماذا.',
    as: 'المستخدم الحالي', sales: 'مندوب مبيعات', billing: 'محاسب', reset: 'ابدأ من جديد',
    denied: 'مجموعة الفوترة وحدها تستطيع ترحيل الفواتير والدفعات. بدّل إلى المحاسب.',
    customer: 'العميل', cust: 'شركة النور للمقاولات', product: 'المنتج', qty: 'الكمية', price: 'سعر الوحدة', sub: 'الإجمالي الفرعي',
    untaxed: 'قبل الضريبة', vat: 'ضريبة 15%', total: 'الإجمالي', chatter: 'سجل النشاط', created: 'تم إنشاء عرض السعر S00042.',
    rule: 'قاعدة سجل', note: 'بيانات وهمية. القواعد تحاكي طريقتي في إعداد المجموعات في الإنتاج.'
  }
};

export default function OdooDemo({ id, label, kicker }) {
  const { lang } = useT();
  const c = COPY[lang] || COPY.en, steps = STEPS[lang] || STEPS.en;
  const [step, setStep] = useState(0);
  const [user, setUser] = useState('sales');
  const [log, setLog] = useState([]);
  const [denied, setDenied] = useState(false);
  const cur = steps[step];
  const allowed = cur.who === 'sales' || user === 'billing';

  const act = () => {
    if (!allowed) { setDenied(true); return; }
    setDenied(false); setLog(l => [{ k: step, t: cur.log, by: user }, ...l]); setStep(step + 1);
  };
  const reset = () => { setStep(0); setLog([]); setDenied(false); };
  const swap = u => { setUser(u); setDenied(false); };

  return (
    <Section id={id} label={label} kicker={kicker} intro={c.intro}>
      <div className="reveal card overflow-hidden bg-ink-950">
        {/* Control bar: who is signed in, and the one action this stage allows. */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
          <fieldset className="flex flex-wrap items-center gap-1">
            <legend className="sr-only">{c.as}</legend>
            <span className="me-1 text-sm text-muted" aria-hidden="true">{c.as}</span>
            {['sales', 'billing'].map(u => (
              <label key={u} className={`btn cursor-pointer border px-2 ${user === u ? 'border-fg text-fg' : 'border-line text-muted hover:border-muted'}`}>
                <input type="radio" name="odoo-user" value={u} checked={user === u} onChange={() => swap(u)} className="sr-only" />
                {user === u && <Icon name="check" />}{c[u]}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-1">
            {cur.btn && <button type="button" onClick={act} className="btn-primary">{cur.btn}<Icon name="right" className="rtl:-scale-x-100" /></button>}
            {step > 0 && <button type="button" onClick={reset} className="btn-ghost">{c.reset}</button>}
          </div>
        </div>

        {/* Status bar, the way Odoo shows it. */}
        <ol className="flex flex-wrap border-b border-line" aria-label="Status">
          {steps.map((x, i) => (
            <li key={x.s} aria-current={i === step ? 'step' : undefined}
              className={`flex min-h-tap flex-1 items-center justify-center gap-1 border-e border-line px-2 text-sm last:border-e-0 ${i === step ? 'bg-ink-800 font-semibold text-fg' : i < step ? 'text-fg' : 'text-muted'}`}>
              {i < step && <Icon name="check" className="text-accent" />}{x.s}
            </li>
          ))}
        </ol>

        {denied && (
          <p role="alert" className="flex items-start gap-1 border-b border-line bg-ink-900 px-3 py-2 text-sm text-fg">
            <Icon name="x" className="mt-px" /><span><span className="font-mono text-xs text-muted">{c.rule} · account.move · create </span><br />{c.denied}</span>
          </p>
        )}

        <div className="grid lg:grid-cols-12">
          <div className="min-w-0 p-3 lg:col-span-8 lg:border-e lg:border-line">
            <p className="font-mono text-sm text-muted">S00042</p>
            <p className="mt-1 text-2xl font-semibold text-fg">{c.cust}</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-line text-muted">
                  <th className="py-1 text-start font-normal">{c.product}</th><th className="py-1 text-end font-normal">{c.qty}</th>
                  <th className="py-1 text-end font-normal">{c.price}</th><th className="py-1 text-end font-normal">{c.sub}</th>
                </tr></thead>
                <tbody>{LINES.map(l => (
                  <tr key={l.p} className="border-b border-line text-fg">
                    <td className="py-1 pe-2">{l.p}</td><td className="py-1 text-end font-mono">{l.q}</td>
                    <td className="py-1 text-end font-mono">{sar(l.u)}</td><td className="py-1 text-end font-mono">{sar(l.q * l.u)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <dl className="ms-auto mt-2 grid max-w-measure grid-cols-2 gap-x-3 text-sm sm:w-1/2">
              <dt className="text-muted">{c.untaxed}</dt><dd className="text-end font-mono text-fg">{sar(untaxed)}</dd>
              <dt className="text-muted">{c.vat}</dt><dd className="text-end font-mono text-fg">{sar(tax)}</dd>
              <dt className="border-t border-line pt-1 font-semibold text-fg">{c.total}</dt><dd className="border-t border-line pt-1 text-end font-mono font-semibold text-fg">{sar(total)} SAR</dd>
            </dl>
          </div>

          <div className="min-w-0 border-t border-line p-3 lg:col-span-4 lg:border-t-0">
            <p className="eyebrow">{c.chatter}</p>
            <ol role="log" aria-live="polite" className="mt-2 flex flex-col gap-2">
              {log.map(e => (
                <li key={e.k} className="border-s-2 border-accent ps-2 text-sm">
                  <p className="text-fg">{e.t}</p><p className="text-xs text-muted">{c[e.by]}</p>
                </li>
              ))}
              <li className="border-s-2 border-line ps-2 text-sm"><p className="text-muted">{c.created}</p></li>
            </ol>
          </div>
        </div>
        <p className="border-t border-line px-3 py-1 text-xs text-muted">{c.note}</p>
      </div>
    </Section>
  );
}
