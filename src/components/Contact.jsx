import { useState } from 'react';
import { sendMessage } from '../lib/store.js';
import { Section, Icon, CvButton } from './ui.jsx';
import { useT } from '../lib/i18n.jsx';

export default function Contact({ id, label, kicker, site }) {
  const p = site.profile;
  const { t, tx, lang } = useT();
  const [state, setState] = useState('idle');
  const submit = async e => {
    e.preventDefault(); setState('sending');
    try { await sendMessage(Object.fromEntries(new FormData(e.target))); e.target.reset(); setState('sent'); }
    catch { setState('error'); }
  };
  const field = 'min-h-tap w-full rounded border border-line bg-ink-950 px-2 py-1 text-base text-fg';
  const msg = { idle: lang === 'ar' ? 'تصل مباشرة إلى بريدي.' : 'Goes straight to my inbox.', sending: t('sending'), sent: t('sent'), error: t('failed') }[state];
  return (
    <Section id={id} label={label} kicker={kicker} band title={lang === 'ar' ? 'لنتحدث.' : "Let's talk."}>
      <div className="grid gap-6">
        <div className="reveal flex flex-col gap-3">
          <p className="text-3xl font-semibold tracking-tight text-fg">{tx(site, 'contactTitle')}</p>
          <p className="text-base text-muted">{tx(p, 'availableText')}</p>
          <ul className="flex flex-col">
            {p.email && <li><a href={`mailto:${p.email}`} className="link flex min-h-tap items-center gap-1 text-base text-fg"><Icon name="mail" size={20} />{p.email}</a></li>}
            {p.whatsapp && <li><a href={`https://wa.me/${p.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener" className="link flex min-h-tap items-center gap-1 text-base text-fg"><Icon name="right" size={20} />WhatsApp</a></li>}
            {p.linkedin && <li><a href={p.linkedin} target="_blank" rel="noopener" className="link flex min-h-tap items-center gap-1 text-base text-fg"><Icon name="linkedin" size={20} />LinkedIn</a></li>}
            {p.github && <li><a href={p.github} target="_blank" rel="noopener" className="link flex min-h-tap items-center gap-1 text-base text-fg"><Icon name="github" size={20} />GitHub</a></li>}
          </ul>
          <div><CvButton p={p} /></div>
        </div>
        <form onSubmit={submit} className="reveal flex flex-col gap-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-muted">{t('name')}<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
            <label className="flex flex-col gap-1 text-sm text-muted">{t('email')}<input name="email" type="email" required maxLength={150} autoComplete="email" className={field} /></label>
          </div>
          <label className="flex flex-col gap-1 text-sm text-muted">{t('message')}<textarea name="body" required rows={5} maxLength={3000} className={field} /></label>
          <div className="flex flex-wrap items-center gap-2">
            <button type="submit" disabled={state === 'sending'} className="btn-ghost">{t('send')}<Icon name="right" /></button>
            <p role="status" className="text-sm text-muted">{msg}</p>
          </div>
        </form>
      </div>
    </Section>
  );
}
