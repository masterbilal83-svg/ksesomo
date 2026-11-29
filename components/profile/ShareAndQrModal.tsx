'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Flag, QrCode, Share2, X } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

interface ShareAndQrModalProps {
  locale: Locale;
  dict: Dictionary;
  username: string;
  displayName: string;
  headline: string;
  dropSlug?: string;
}

export function ShareAndQrBar({
  locale,
  dict,
  username,
  displayName,
  headline,
  dropSlug,
}: ShareAndQrModalProps) {
  const [qrOpen, setQrOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrSvg, setQrSvg] = useState('');
  const [qrPngUrl, setQrPngUrl] = useState('');
  const [shareText, setShareText] = useState(
    `${displayName} — ${headline || dict.brand.promise}`
  );
  const [reportReason, setReportReason] = useState<'spam' | 'impersonation' | 'harassment' | 'unsafe_link' | 'other'>('spam');
  const [reportDetails, setReportDetails] = useState('');
  const [reportState, setReportState] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [reportMsg, setReportMsg] = useState('');

  const relativePath = dropSlug
    ? `/${locale}/u/${username}/drops/${dropSlug}`
    : `/${locale}/u/${username}`;

  function getShareUrl(): string {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${relativePath}`;
    }
    return relativePath;
  }

  useEffect(() => {
    if (!qrOpen) return;
    const targetUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${relativePath}` : relativePath;
    let cancelled = false;
    Promise.all([
      QRCode.toString(targetUrl, { type: 'svg', margin: 2, width: 220 }),
      QRCode.toDataURL(targetUrl, { margin: 2, width: 512 }),
    ])
      .then(([svg, png]) => {
        if (!cancelled) {
          setQrSvg(svg);
          setQrPngUrl(png);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [qrOpen, relativePath]);

  async function handleNativeShare() {
    const targetUrl = getShareUrl();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: displayName,
          text: shareText,
          url: targetUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  }

  function downloadSvg() {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `framekit-${username}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPng() {
    if (!qrPngUrl) return;
    const a = document.createElement('a');
    a.href = qrPngUrl;
    a.download = `framekit-${username}.png`;
    a.click();
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setReportState('submitting');
    setReportMsg('');
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          dropSlug,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (res.ok && json.ok) {
        setReportState('done');
        setReportMsg(dict.profile.reportSubmitted);
      } else {
        setReportState('error');
        setReportMsg(json.message || dict.common.errorGeneric);
      }
    } catch {
      setReportState('error');
      setReportMsg(dict.common.errorGeneric);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 rounded-lg border border-current/20 px-3 py-1.5 text-xs font-medium hover:bg-current/5 transition-colors whitespace-nowrap"
        >
          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{dict.profile.share}</span>
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-current/20 px-3 py-1.5 text-xs font-medium hover:bg-current/5 transition-colors whitespace-nowrap"
        >
          {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{copied ? dict.profile.copied : dict.profile.copyLink}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setQrOpen(true);
            fetch('/api/analytics/track', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username, dropSlug, eventType: 'qr' }),
            }).catch(() => {});
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-current/20 px-3 py-1.5 text-xs font-medium hover:bg-current/5 transition-colors whitespace-nowrap"
        >
          <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{dict.profile.qrCode}</span>
        </button>
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          aria-label={dict.profile.reportProfile}
          className="inline-flex items-center gap-1.5 rounded-lg border border-current/15 px-2.5 py-1.5 text-xs opacity-75 hover:opacity-100 transition-opacity whitespace-nowrap"
        >
          <Flag className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{dict.profile.reportProfile}</span>
        </button>
      </div>

      {qrOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.profile.qrCode}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-slate-900 dark:text-zinc-100 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{dict.profile.qrCode}</h2>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label={dict.common.close}
                className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div
                className="rounded-xl border border-slate-200 bg-white p-3"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={downloadSvg}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{dict.profile.downloadSvg}</span>
                </button>
                <button
                  type="button"
                  onClick={downloadPng}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{dict.profile.downloadPng}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-200 dark:border-zinc-800 pt-4">
              <label
                htmlFor="share-preview-text"
                className="block text-xs font-medium text-slate-600 dark:text-zinc-400"
              >
                {dict.profile.sharePreviewTitle}
              </label>
              <textarea
                id="share-preview-text"
                rows={2}
                value={shareText}
                onChange={(e) => setShareText(e.target.value)}
                className="w-full resize-none rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-xs"
              />
              <p className="text-xs text-slate-500 dark:text-zinc-400">{dict.profile.shareNote}</p>
            </div>
          </div>
        </div>
      )}

      {reportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.profile.reportProfile}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-slate-900 dark:text-zinc-100 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{dict.profile.reportProfile}</h2>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label={dict.common.close}
                className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitReport} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium" htmlFor="report-reason">
                  {dict.profile.reportReasonLabel}
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value as typeof reportReason)}
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                >
                  <option value="spam">Spam or deceptive links</option>
                  <option value="impersonation">Impersonation</option>
                  <option value="harassment">Harassment or abuse</option>
                  <option value="unsafe_link">Unsafe destination</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium" htmlFor="report-details">
                  {dict.profile.reportDetailsLabel}
                </label>
                <textarea
                  id="report-details"
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                />
              </div>

              {reportMsg && (
                <p className={`text-xs ${reportState === 'done' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {reportMsg}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-lg border border-slate-200 dark:border-zinc-700 px-4 py-2 text-xs font-medium"
                >
                  {dict.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={reportState === 'submitting'}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {dict.profile.reportSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
