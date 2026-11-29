'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

export function AccountSettingsPanel({
  locale,
  dict,
  isAuthenticated,
}: {
  locale: Locale;
  dict: Dictionary;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isAr = locale === 'ar';

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg('');
    setSavingPw(true);
    try {
      const res = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setPwMsg(
          data.error === 'INVALID_CURRENT_PASSWORD'
            ? isAr
              ? 'كلمة المرور الحالية غير صحيحة.'
              : 'Current password is incorrect.'
            : data.error || dict.common.errorGeneric
        );
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg(
        isAr
          ? 'تم تحديث كلمة المرور وتجديد الجلسة الحالية بنجاح.'
          : 'Password updated and other device sessions revoked.'
      );
    } catch {
      setPwMsg(dict.common.errorGeneric);
    } finally {
      setSavingPw(false);
    }
  }

  async function logoutCurrent() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push(`/${locale}`);
    router.refresh();
  }

  async function logoutAll() {
    const res = await fetch('/api/auth/logout-all', { method: 'POST' });
    if (res.ok) {
      router.push(`/${locale}/login`);
      router.refresh();
    } else {
      setMsg(dict.common.errorGeneric);
    }
  }

  async function requestDeletion() {
    const res = await fetch('/api/account/delete', { method: 'POST' });
    if (res.ok) {
      setMsg(
        isAr
          ? 'تم تسجيل طلب حذف الحساب وإيقاف الصفحات العامة.'
          : 'Deletion requested. Public pages are now unpublished and all sessions revoked.'
      );
      setConfirmDelete(false);
    } else {
      setMsg(dict.common.errorGeneric);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-sm text-slate-600 dark:text-zinc-400">
        {dict.studio.guestBanner}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={handlePasswordChange}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
      >
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            {isAr ? 'تغيير كلمة المرور' : 'Change Password'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {isAr
              ? 'إرسال رسائل البريد الإلكتروني واستعادة كلمة المرور عبر البريد غير مفعّل في هذا الإصدار؛ يمكنك تحديث كلمة المرور مباشرة هنا أثناء تسجيل الدخول.'
              : 'Email verification and email-based password recovery are not enabled in this launch release. Update your password directly here while signed in.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="acct-current-password" className="block text-xs font-medium mb-1">
              {isAr ? 'كلمة المرور الحالية' : 'Current password'}
            </label>
            <input
              id="acct-current-password"
              type="password"
              required
              minLength={8}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="acct-new-password" className="block text-xs font-medium mb-1">
              {isAr ? 'كلمة المرور الجديدة (١٠ أحرف فأكثر)' : 'New password (10+ characters)'}
            </label>
            <input
              id="acct-new-password"
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="submit"
            disabled={savingPw}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {savingPw
              ? dict.common.loading
              : isAr
                ? 'تحديث كلمة المرور'
                : 'Update password'}
          </button>
          {pwMsg && (
            <p role="status" className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {pwMsg}
            </p>
          )}
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
          {isAr ? 'الجلسات وتصدير البيانات' : 'Sessions & Data Portability'}
        </h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/api/account/export"
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800"
          >
            {isAr ? 'تصدير بياناتي (JSON)' : 'Export profile JSON'}
          </a>
          <button
            type="button"
            onClick={logoutCurrent}
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold"
          >
            {dict.auth.logoutButton}
          </button>
          <button
            type="button"
            onClick={logoutAll}
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold"
          >
            {isAr ? 'تسجيل الخروج من جميع الأجهزة' : 'Revoke all devices'}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400">
          {isAr ? 'طلب حذف الحساب' : 'Account Deletion Lifecycle'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-zinc-400">
          {isAr
            ? 'يؤدي تأكيد الطلب إلى إخفاء صفحاتك العامة فوراً وإلغاء جميع الجلسات النشطة.'
            : 'Requesting deletion immediately unpublishes your profiles and revokes all active sessions.'}
        </p>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="rounded-lg border border-rose-300 dark:border-rose-800 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-400"
          >
            {isAr ? 'طلب حذف الحساب' : 'Request account deletion'}
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={requestDeletion}
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
            >
              {isAr ? 'تأكيد الطلب' : 'Confirm deletion request'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-slate-300 dark:border-zinc-700 px-4 py-2 text-xs"
            >
              {dict.common.cancel}
            </button>
          </div>
        )}
        {msg && <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{msg}</p>}
      </div>
    </div>
  );
}
