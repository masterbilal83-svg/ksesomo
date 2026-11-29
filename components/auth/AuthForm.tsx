'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

interface AuthFormProps {
  mode: 'login' | 'register';
  locale: Locale;
  dict: Dictionary;
  dbConfigured: boolean;
  initialUsername?: string;
  referralCode?: string;
}

export function AuthForm({
  mode,
  locale,
  dict,
  dbConfigured,
  initialUsername = '',
  referralCode = '',
}: AuthFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState(initialUsername);
  const [isMinorProtected, setIsMinorProtected] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    if (!dbConfigured) {
      setErrorMsg(dict.auth.dbRequiredError);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : {
              email,
              password,
              username,
              preferredLocale: locale,
              isMinorProtected,
              referralCode: referralCode || undefined,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMsg(data.message || data.error || dict.common.errorGeneric);
        return;
      }

      router.push(`/${locale}/dashboard/profile`);
      router.refresh();
    } catch {
      setErrorMsg(dict.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
          {mode === 'login' ? dict.auth.loginTitle : dict.auth.registerTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          {mode === 'login' ? dict.auth.loginSubtitle : dict.auth.registerSubtitle}
        </p>
      </div>

      {!dbConfigured && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200">
          {dict.auth.dbRequiredError}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        {mode === 'register' && (
          <div className="space-y-1.5">
            <label htmlFor="auth-username" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
              {dict.auth.usernameLabel}
            </label>
            <input
              id="auth-username"
              type="text"
              required
              minLength={3}
              maxLength={30}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="samira"
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
            {dict.auth.emailLabel}
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
            {dict.auth.passwordLabel}
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={mode === 'register' ? 10 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100"
          />
        </div>

        {mode === 'register' && (
          <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={isMinorProtected}
              onChange={(e) => setIsMinorProtected(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              {locale === 'ar'
                ? 'تفعيل إعدادات الخصوصية الوقائية الإضافية (عدم الإدراج في الدليل العام وإخفاء الموقع).'
                : 'Enable extra privacy defaults (exclude from Explore directory and disable public location fields).'}
            </span>
          </label>
        )}

        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-60"
        >
          {submitting
            ? dict.common.loading
            : mode === 'login'
              ? dict.auth.loginButton
              : dict.auth.registerButton}
        </button>
      </form>

      <div className="border-t border-slate-200 dark:border-zinc-800 pt-4 text-xs text-slate-600 dark:text-zinc-400 flex items-center justify-between">
        <span>{mode === 'login' ? dict.auth.noAccount : dict.auth.hasAccount}</span>
        <Link
          href={`/${locale}/${mode === 'login' ? 'register' : 'login'}`}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          {mode === 'login' ? dict.auth.registerButton : dict.auth.loginButton}
        </Link>
      </div>
    </div>
  );
}
