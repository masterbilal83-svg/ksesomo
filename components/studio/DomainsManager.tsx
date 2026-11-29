'use client';

import { useState } from 'react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

interface DomainRow {
  id: string;
  hostname: string;
  verificationToken: string;
  status: string;
}

export function DomainsManager({
  locale,
  dict,
  initialDomains,
  isAuthenticated,
  dbConfigured,
}: {
  locale: Locale;
  dict: Dictionary;
  initialDomains: DomainRow[];
  isAuthenticated: boolean;
  dbConfigured: boolean;
}) {
  const [domains, setDomains] = useState<DomainRow[]>(initialDomains);
  const [hostname, setHostname] = useState('');
  const [msg, setMsg] = useState('');

  async function addDomain(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    if (!dbConfigured || !isAuthenticated) {
      setMsg(dict.auth.dbRequiredError);
      return;
    }
    const res = await fetch('/api/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostname }),
    });
    const json = (await res.json()) as { domain?: DomainRow; error?: string };
    if (!res.ok || !json.domain) {
      setMsg(json.error || dict.common.errorGeneric);
      return;
    }
    setDomains((d) => [json.domain!, ...d]);
    setHostname('');
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={addDomain}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
      >
        <p className="text-xs text-slate-600 dark:text-zinc-400">
          {locale === 'ar'
            ? 'يتطلب ربط نطاق مخصص خطة PRO والتحقق عبر سجل DNS TXT.'
            : 'Custom domains require a PRO subscription and DNS TXT verification.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            required
            placeholder="links.yourdomain.com"
            value={hostname}
            onChange={(e) => setHostname(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
          >
            {locale === 'ar' ? 'إضافة النطاق' : 'Add domain'}
          </button>
        </div>
        {msg && <p className="text-xs text-amber-700 dark:text-amber-300">{msg}</p>}
      </form>

      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        {domains.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {locale === 'ar' ? 'لا توجد نطاقات مخصصة مربوطة بعد.' : 'No custom domains added yet.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
            {domains.map((dom) => (
              <li key={dom.id} className="py-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{dom.hostname}</span>
                  <span>{dom.status}</span>
                </div>
                <p className="font-tabular text-slate-500">TXT: {dom.verificationToken}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
