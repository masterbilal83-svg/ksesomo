'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ImagePlus, Pencil, Trash2, X } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

export interface DropRow {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string | null;
  summaryEn?: string | null;
  summaryAr?: string | null;
  coverUrl?: string | null;
  visibility: 'PUBLIC' | 'UNLISTED' | 'PRIVATE';
  rsvpEnabled?: boolean;
}

interface DropsManagerProps {
  locale: Locale;
  dict: Dictionary;
  initialDrops: DropRow[];
  username: string;
  isAuthenticated: boolean;
  dbConfigured: boolean;
}

export function DropsManager({
  locale,
  dict,
  initialDrops,
  username,
  isAuthenticated,
  dbConfigured,
}: DropsManagerProps) {
  const [drops, setDrops] = useState<DropRow[]>(initialDrops);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [visibility, setVisibility] = useState<'PUBLIC' | 'UNLISTED' | 'PRIVATE'>('PUBLIC');
  const [rsvpEnabled, setRsvpEnabled] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isAr = locale === 'ar';

  function resetForm() {
    setEditingId(null);
    setSlug('');
    setTitleEn('');
    setTitleAr('');
    setSummaryEn('');
    setBodyEn('');
    setCoverUrl('');
    setVisibility('PUBLIC');
    setRsvpEnabled(false);
  }

  function startEdit(drop: DropRow) {
    setEditingId(drop.id);
    setSlug(drop.slug);
    setTitleEn(drop.titleEn);
    setTitleAr(drop.titleAr || '');
    setSummaryEn(drop.summaryEn || '');
    setCoverUrl(drop.coverUrl || '');
    setVisibility(drop.visibility);
    setRsvpEnabled(Boolean(drop.rsvpEnabled));
    setStatusMsg('');
  }

  async function handleCoverUpload(file: File | undefined) {
    if (!file) return;
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }

    setUploadingCover(true);
    setStatusMsg('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('isPrivate', 'false');
      form.append('altText', titleEn || file.name);
      const res = await fetch('/api/uploads', { method: 'POST', body: form });
      const data = (await res.json()) as {
        media?: { publicUrl: string | null; objectKey: string };
        error?: string;
      };
      if (!res.ok || !data.media) {
        setStatusMsg(data.error || dict.common.errorGeneric);
        return;
      }
      setCoverUrl(data.media.publicUrl || `/api/media/${data.media.objectKey}`);
      setStatusMsg(isAr ? 'تم رفع صورة الغلاف.' : 'Cover image uploaded.');
    } catch {
      setStatusMsg(dict.common.errorGeneric);
    } finally {
      setUploadingCover(false);
    }
  }

  async function submitDrop(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg('');
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }

    setSaving(true);
    try {
      const method = editingId ? 'PATCH' : 'POST';
      const body = editingId
        ? {
            id: editingId,
            titleEn: titleEn.trim(),
            titleAr: titleAr.trim(),
            summaryEn: summaryEn.trim(),
            coverUrl: coverUrl.trim(),
            visibility,
            rsvpEnabled,
          }
        : {
            slug: slug.trim().toLowerCase(),
            titleEn: titleEn.trim(),
            titleAr: titleAr.trim(),
            summaryEn: summaryEn.trim(),
            bodyEn: bodyEn.trim(),
            coverUrl: coverUrl.trim(),
            visibility,
            rsvpEnabled,
          };

      const res = await fetch('/api/drops', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { drop?: DropRow; error?: string };
      if (!res.ok || !data.drop) {
        setStatusMsg(data.error || dict.common.errorGeneric);
        return;
      }

      if (editingId) {
        setDrops((prev) => prev.map((d) => (d.id === editingId ? data.drop! : d)));
        setStatusMsg(isAr ? 'تم تحديث الـ Drop بنجاح.' : 'Drop updated.');
      } else {
        setDrops((prev) => [data.drop!, ...prev]);
        setStatusMsg(isAr ? 'تم إنشاء الـ Drop بنجاح.' : 'Drop created.');
      }
      resetForm();
    } catch {
      setStatusMsg(dict.common.errorGeneric);
    } finally {
      setSaving(false);
    }
  }

  async function cycleVisibility(drop: DropRow, nextVisibility: 'PUBLIC' | 'UNLISTED' | 'PRIVATE') {
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }
    const res = await fetch('/api/drops', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: drop.id, visibility: nextVisibility }),
    });
    const data = (await res.json()) as { drop?: DropRow; error?: string };
    if (res.ok && data.drop) {
      setDrops((prev) => prev.map((d) => (d.id === drop.id ? data.drop! : d)));
    } else {
      setStatusMsg(data.error || dict.common.errorGeneric);
    }
  }

  async function deleteDrop(id: string) {
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }
    const res = await fetch(`/api/drops?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setDrops((prev) => prev.filter((d) => d.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      setStatusMsg(isAr ? 'تم حذف الـ Drop.' : 'Drop deleted.');
    } else {
      setStatusMsg(dict.common.errorGeneric);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={submitDrop}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            {editingId
              ? isAr
                ? 'تعديل Drop'
                : 'Edit Drop'
              : isAr
                ? 'إنشاء Drop جديد'
                : 'Create a new Drop'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.common.cancel}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="drop-slug" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'الرابط المختصر (Slug)' : 'Slug'}
            </label>
            <input
              id="drop-slug"
              type="text"
              required
              disabled={Boolean(editingId)}
              placeholder="winter-lookbook"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs disabled:opacity-60"
            />
          </div>
          <div>
            <label htmlFor="drop-title-en" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'العنوان (بالإنجليزية)' : 'Title (English)'}
            </label>
            <input
              id="drop-title-en"
              type="text"
              required
              placeholder={isAr ? 'عنوان الـ Drop' : 'Drop title'}
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="drop-title-ar" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'العنوان (بالعربية)' : 'Title (Arabic, optional)'}
            </label>
            <input
              id="drop-title-ar"
              type="text"
              dir="rtl"
              placeholder="عنوان عربي اختياري"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="drop-summary" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'وصف مختصر' : 'Short Summary'}
            </label>
            <input
              id="drop-summary"
              type="text"
              placeholder={isAr ? 'ملخص قصير للزوار' : 'Short summary for share cards'}
              value={summaryEn}
              onChange={(e) => setSummaryEn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label htmlFor="drop-visibility" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {dict.studio.visibilityLabel}
            </label>
            <select
              id="drop-visibility"
              value={visibility}
              onChange={(e) =>
                setVisibility(e.target.value as 'PUBLIC' | 'UNLISTED' | 'PRIVATE')
              }
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            >
              <option value="PUBLIC">{dict.studio.visibilityPublic}</option>
              <option value="UNLISTED">{dict.studio.visibilityUnlisted}</option>
              <option value="PRIVATE">{dict.studio.visibilityPrivate}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            aria-label={isAr ? 'رابط صورة الغلاف' : 'Cover image URL'}
            placeholder={isAr ? 'رابط صورة الغلاف (أو ارفع ملفاً)' : 'Cover image URL (or upload file)'}
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            className="flex-1 min-w-[220px] rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
          />
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800 whitespace-nowrap">
            <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {uploadingCover
                ? dict.common.loading
                : isAr
                  ? 'رفع صورة الغلاف'
                  : 'Upload Cover'}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => handleCoverUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        {!editingId && (
          <div>
            <label htmlFor="drop-body" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'محتوى الصفحة (اختياري)' : 'Page Note (optional)'}
            </label>
            <textarea
              id="drop-body"
              rows={3}
              placeholder={isAr ? 'اكتب تفاصيل الإطلاق أو الإعلان...' : 'Write release notes, event details, or highlights...'}
              value={bodyEn}
              onChange={(e) => setBodyEn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={rsvpEnabled}
              onChange={(e) => setRsvpEnabled(e.target.checked)}
            />
            <span>{dict.profile.rsvpHeading}</span>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 whitespace-nowrap"
          >
            {saving
              ? dict.common.loading
              : editingId
                ? isAr
                  ? 'حفظ التعديلات'
                  : 'Update Drop'
                : dict.common.save}
          </button>
        </div>
        {statusMsg && (
          <p role="status" className="text-xs text-indigo-700 dark:text-indigo-300">
            {statusMsg}
          </p>
        )}
      </form>

      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
          {isAr ? 'صفحات Drops المحفوظة' : 'Your Drops'}
        </h3>
        {drops.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {isAr
              ? 'لا توجد صفحات Drops منشورة في قاعدة بيانات PostgreSQL بعد.'
              : 'No Drops stored in PostgreSQL yet.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-zinc-800">
            {drops.map((d) => (
              <li
                key={d.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-semibold text-slate-900 dark:text-zinc-100">
                    {isAr ? d.titleAr || d.titleEn : d.titleEn}
                  </p>
                  <p className="text-slate-500 dark:text-zinc-400 font-tabular">
                    /{locale}/u/{username}/drops/{d.slug} · {d.visibility}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Change visibility for ${d.titleEn}`}
                    value={d.visibility}
                    onChange={(e) =>
                      cycleVisibility(d, e.target.value as 'PUBLIC' | 'UNLISTED' | 'PRIVATE')
                    }
                    className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1 text-xs"
                  >
                    <option value="PUBLIC">PUBLIC</option>
                    <option value="UNLISTED">UNLISTED</option>
                    <option value="PRIVATE">PRIVATE</option>
                  </select>

                  <Link
                    href={`/${locale}/u/${username}/drops/${d.slug}`}
                    className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline whitespace-nowrap"
                  >
                    {dict.profile.openDrop}
                  </Link>

                  <button
                    type="button"
                    onClick={() => startEdit(d)}
                    aria-label={`Edit ${d.titleEn}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-2.5 py-1 font-medium"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تعديل' : 'Edit'}</span>
                  </button>

                  {confirmDeleteId === d.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => deleteDrop(d.id)}
                        className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white"
                      >
                        {isAr ? 'تأكيد' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-300 dark:border-zinc-700 px-2 py-1"
                      >
                        {dict.common.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(d.id)}
                      aria-label={`Delete ${d.titleEn}`}
                      className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
