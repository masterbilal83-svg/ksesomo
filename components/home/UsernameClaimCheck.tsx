'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

interface UsernameClaimCheckProps {
  locale: Locale;
  dict: Dictionary;
}

export function UsernameClaimCheck({ locale, dict }: UsernameClaimCheckProps) {
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [normalized, setNormalized] = useState('');

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) {
      setStatus('invalid');
      return;
    }
    setStatus('checking');
    try {
      const res = await fetch(`/api/usernames/check?username=${encodeURIComponent(value)}`);
      const data = (await res.json()) as {
        available: boolean;
        normalized: string;
        reason?: string;
      };
      setNormalized(data.normalized || value.trim().toLowerCase());
      if (data.available) {
        setStatus('available');
      } else if (data.reason === 'TAKEN' || data.reason === 'RESERVED') {
        setStatus('taken');
      } else {
        setStatus('invalid');
      }
    } catch {
      setStatus('invalid');
    }
  }

  return (
    <div className="space-y-2.5">
      <form
        onSubmit={handleCheck}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-md"
      >
        <div dir="ltr" className="flex-1 flex items-center rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-600">
          <span className="text-xs font-tabular text-slate-500 dark:text-zinc-400 select-none shrink-0">
            framekit/{locale}/u/
          </span>
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            aria-label={dict.auth.usernameLabel}
            placeholder={dict.home.heroClaimPlaceholder}
            className="w-full min-w-0 bg-transparent text-sm text-slate-900 dark:text-zinc-100 focus:outline-none ps-1"
          />
        </div>
        <button
          type="submit"
          disabled={status === 'checking'}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 px-4 py-2 text-xs font-semibold text-slate-900 dark:text-zinc-100 transition-colors whitespace-nowrap"
        >
          {dict.home.heroClaimCheck}
        </button>
      </form>

      {status === 'available' && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-emerald-700 dark:text-emerald-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              <span dir="ltr" className="inline-block font-tabular">@{normalized}</span> — {dict.home.heroClaimAvailable}
            </span>
          </span>
          <Link
            href={`/${locale}/register?username=${encodeURIComponent(normalized)}`}
            className="inline-flex items-center gap-1 font-semibold underline underline-offset-4"
          >
            <span>{dict.auth.registerButton}</span>
            <ArrowRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      )}

      {status === 'taken' && (
        <p className="inline-flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-400">
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{dict.home.heroClaimTaken}</span>
        </p>
      )}

      {status === 'invalid' && (
        <p className="inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{dict.home.heroClaimInvalid}</span>
        </p>
      )}
    </div>
  );
}
