import { useState } from 'react';
import { motion } from 'framer-motion';
import { sendMessage } from '../lib/store.js';
import { useT } from '../lib/i18n.js';
import { Section, reveal, Icon } from './ui.jsx';

export default function Contact({ id, label, site }) {
  const t = useT(); const p = site.profile;
  const [state, setState] = useState('idle');
  const submit = async e => {
    e.preventDefault(); setState('sending');
    try { await sendMessage(Object.fromEntries(new FormData(e.target))); e.target.reset(); setState('sent'); }
    catch { setState('error'); }
  };
  const field = 'w-full rounded-xl border border-white/10 bg-ink-950/60 px-4 py-3 text-white placeholder:text-zinc-600 outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[rgb(var(--accent-rgb)/.12)]';
  return (
    <Section id={id} label={label} kicker="06">
      <motion.div {...reveal(0)} className="card grid gap-10 p-7 sm:p-12 lg:grid-cols-5">
        <div className="pointer-events-none absolute -end-32 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl" style={{ background: 'var(--accent)' }} aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:col-span-2">
          <h3 className="text-4xl font-semibold tracking-tight text-white">{site.contactTitle}</h3>
          <p className="text-zinc-400">{p.availableText}</p>
          <div className="mt-2 flex flex-col gap-3 text-sm">
            {p.email && <a href={`mailto:${p.email}`} className="flex items-center gap-3 text-zinc-300 hover:text-white"><Icon name="mail" />{p.email}</a>}
            {p.whatsapp && <a href={`https://wa.me/${p.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener" className="flex items-center gap-3 text-zinc-300 hover:text-white"><Icon name="wa" />WhatsApp</a>}
            {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener" className="flex items-center gap-3 text-zinc-300 hover:text-white"><Icon name="linkedin" />LinkedIn</a>}
            {p.github && <a href={p.github} target="_blank" rel="noopener" className="flex items-center gap-3 text-zinc-300 hover:text-white"><Icon name="github" />GitHub</a>}
          </div>
        </div>
        <form onSubmit={submit} className="relative flex flex-col gap-4 lg:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-zinc-400">{t('name')}<input name="name" required maxLength={100} autoComplete="name" className={field} /></label>
            <label className="flex flex-col gap-2 text-sm text-zinc-400">{t('email')}<input name="email" type="email" required maxLength={150} autoComplete="email" className={field} /></label>
          </div>
          <label className="flex flex-col gap-2 text-sm text-zinc-400">{t('msg')}<textarea name="body" required rows={5} maxLength={3000} className={field} /></label>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={state === 'sending'} className="btn-primary disabled:opacity-60">{state === 'sending' ? t('sending') : t('send')}<Icon name="arrow" size={16} /></button>
            <p role="status" className="text-sm accent">{state === 'sent' ? t('sent') : state === 'error' ? 'Something went wrong — please email directly.' : ''}</p>
          </div>
        </form>
      </motion.div>
    </Section>
  );
}
