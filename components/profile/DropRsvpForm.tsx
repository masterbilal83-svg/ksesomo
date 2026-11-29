'use client';

import { useState } from 'react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

interface DropRsvpFormProps {
  locale: Locale;
  dict: Dictionary;
  isDemoShowcase: boolean;
}

export function DropRsvpForm({ locale, dict, isDemoShowcase }: DropRsvpFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="rounded-xl border border-current/15 p-5 space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-bold">{dict.profile.rsvpHeading}</h3>
        {isDemoShowcase && (
          <p className="text-xs opacity-70">
            {locale === 'ar'
              ? 'نموذج توضيحي — يتطلب الإرسال الفعلي ربط قاعدة بيانات PostgreSQL.'
              : 'Demonstration form preview — live responses are saved once PostgreSQL is connected.'}
          </p>
        )}
      </div>

      {submitted ? (
        <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {dict.profile.rsvpSuccess}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              aria-label={locale === 'ar' ? 'الاسم' : 'Your name'}
              placeholder={locale === 'ar' ? 'الاسم' : 'Your name'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-current/20 bg-transparent px-3 py-2 text-xs"
            />
            <input
              type="email"
              required
              aria-label={locale === 'ar' ? 'البريد الإلكتروني' : 'Email address'}
              placeholder={locale === 'ar' ? 'البريد الإلكتروني' : 'Email address'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-current/20 bg-transparent px-3 py-2 text-xs"
            />
          </div>
          <input
            type="text"
            aria-label={locale === 'ar' ? 'ملاحظة قصيرة (اختياري)' : 'Optional note'}
            placeholder={locale === 'ar' ? 'ملاحظة قصيرة (اختياري)' : 'Optional note'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-lg border border-current/20 bg-transparent px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
          >
            {dict.profile.rsvpSubmit}
          </button>
        </form>
      )}
    </div>
  );
}
