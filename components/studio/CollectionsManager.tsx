'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';

export interface CollectionItemRow {
  id?: string;
  titleEn: string;
  titleAr: string;
  description: string;
  url: string;
  imageUrl: string;
  mediaId?: string | null;
}

export interface CollectionRow {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string | null;
  descriptionEn: string | null;
  descriptionAr: string | null;
  sortOrder: number;
  isVisible: boolean;
  items: Array<{
    id: string;
    titleEn: string;
    titleAr: string | null;
    description: string | null;
    url: string | null;
    imageUrl: string | null;
    mediaId: string | null;
    sortOrder: number;
  }>;
}

interface CollectionsManagerProps {
  locale: Locale;
  dict: Dictionary;
  initialCollections: CollectionRow[];
  username: string;
  isAuthenticated: boolean;
  dbConfigured: boolean;
}

function emptyDraftItem(): CollectionItemRow {
  return {
    titleEn: '',
    titleAr: '',
    description: '',
    url: '',
    imageUrl: '',
    mediaId: null,
  };
}

export function CollectionsManager({
  locale,
  dict,
  initialCollections,
  username,
  isAuthenticated,
  dbConfigured,
}: CollectionsManagerProps) {
  const [collections, setCollections] = useState<CollectionRow[]>(initialCollections);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const [items, setItems] = useState<CollectionItemRow[]>([emptyDraftItem()]);
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const isAr = locale === 'ar';

  function resetForm() {
    setEditingId(null);
    setSlug('');
    setTitleEn('');
    setTitleAr('');
    setDescriptionEn('');
    setDescriptionAr('');
    setIsVisible(true);
    setItems([emptyDraftItem()]);
  }

  function startEdit(col: CollectionRow) {
    setEditingId(col.id);
    setSlug(col.slug);
    setTitleEn(col.titleEn);
    setTitleAr(col.titleAr || '');
    setDescriptionEn(col.descriptionEn || '');
    setDescriptionAr(col.descriptionAr || '');
    setIsVisible(col.isVisible);
    setItems(
      col.items.length > 0
        ? col.items.map((it) => ({
            id: it.id,
            titleEn: it.titleEn,
            titleAr: it.titleAr || '',
            description: it.description || '',
            url: it.url || '',
            imageUrl: it.imageUrl || '',
            mediaId: it.mediaId,
          }))
        : [emptyDraftItem()]
    );
    setStatusMsg('');
  }

  async function handleItemImageUpload(index: number, file: File | undefined) {
    if (!file) return;
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }

    setUploadingIdx(index);
    setStatusMsg('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('isPrivate', 'false');
      form.append('altText', items[index]?.titleEn || file.name);

      const res = await fetch('/api/uploads', { method: 'POST', body: form });
      const data = (await res.json()) as {
        media?: { id: string; publicUrl: string | null; objectKey: string };
        error?: string;
      };
      if (!res.ok || !data.media) {
        setStatusMsg(data.error || dict.common.errorGeneric);
        return;
      }
      const nextUrl = data.media.publicUrl || `/api/media/${data.media.objectKey}`;
      setItems((prev) =>
        prev.map((it, idx) =>
          idx === index ? { ...it, imageUrl: nextUrl, mediaId: data.media!.id } : it
        )
      );
      setStatusMsg(isAr ? 'تم رفع الصورة إلى تخزين الوسائط.' : 'Image uploaded.');
    } catch {
      setStatusMsg(dict.common.errorGeneric);
    } finally {
      setUploadingIdx(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg('');
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }

    const validItems = items.filter((it) => it.titleEn.trim().length > 0);
    setSaving(true);
    try {
      const endpoint = '/api/collections';
      const method = editingId ? 'PATCH' : 'POST';
      const payload = editingId
        ? {
            id: editingId,
            titleEn: titleEn.trim(),
            titleAr: titleAr.trim(),
            descriptionEn: descriptionEn.trim(),
            descriptionAr: descriptionAr.trim(),
            isVisible,
            items: validItems,
          }
        : {
            slug: slug.trim().toLowerCase(),
            titleEn: titleEn.trim(),
            titleAr: titleAr.trim(),
            descriptionEn: descriptionEn.trim(),
            descriptionAr: descriptionAr.trim(),
            isVisible,
            items: validItems,
          };

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { collection?: CollectionRow; error?: string };
      if (!res.ok || !data.collection) {
        setStatusMsg(data.error || dict.common.errorGeneric);
        return;
      }

      if (editingId) {
        setCollections((prev) =>
          prev.map((c) => (c.id === editingId ? data.collection! : c))
        );
        setStatusMsg(isAr ? 'تم تحديث المجموعة بنجاح.' : 'Collection updated.');
      } else {
        setCollections((prev) => [...prev, data.collection!]);
        setStatusMsg(isAr ? 'تم إنشاء المجموعة بنجاح.' : 'Collection created.');
      }
      resetForm();
    } catch {
      setStatusMsg(dict.common.errorGeneric);
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisibility(col: CollectionRow) {
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }
    const res = await fetch('/api/collections', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: col.id, isVisible: !col.isVisible }),
    });
    const data = (await res.json()) as { collection?: CollectionRow; error?: string };
    if (res.ok && data.collection) {
      setCollections((prev) => prev.map((c) => (c.id === col.id ? data.collection! : c)));
    } else {
      setStatusMsg(data.error || dict.common.errorGeneric);
    }
  }

  async function moveCollection(index: number, direction: -1 | 1) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= collections.length) return;
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }

    const reordered = [...collections];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    setCollections(reordered);

    await Promise.all(
      reordered.map((col, idx) =>
        fetch('/api/collections', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: col.id, sortOrder: idx }),
        })
      )
    );
  }

  async function deleteCollection(id: string) {
    if (!dbConfigured || !isAuthenticated) {
      setStatusMsg(dict.auth.dbRequiredError);
      return;
    }
    const res = await fetch(`/api/collections?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setCollections((prev) => prev.filter((c) => c.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      setStatusMsg(isAr ? 'تم حذف المجموعة.' : 'Collection deleted.');
    } else {
      setStatusMsg(dict.common.errorGeneric);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              {editingId
                ? isAr
                  ? 'تعديل المجموعة'
                  : 'Edit Collection'
                : isAr
                  ? 'إنشاء مجموعة جديدة'
                  : 'Create Collection'}
            </h2>
          </div>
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
            <label htmlFor="collection-slug" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'المعرّف المختصر (Slug)' : 'Slug'}
            </label>
            <input
              id="collection-slug"
              type="text"
              required
              disabled={Boolean(editingId)}
              placeholder="featured-work"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs disabled:opacity-60"
            />
          </div>
          <div>
            <label htmlFor="collection-title-en" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'العنوان (بالإنجليزية)' : 'Title (English)'}
            </label>
            <input
              id="collection-title-en"
              type="text"
              required
              placeholder="Selected Case Studies"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="collection-title-ar" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'العنوان (بالعربية)' : 'Title (Arabic, optional)'}
            </label>
            <input
              id="collection-title-ar"
              type="text"
              dir="rtl"
              placeholder="أعمال مختارة"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="collection-desc-en" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'الوصف (بالإنجليزية)' : 'Description (English)'}
            </label>
            <input
              id="collection-desc-en"
              type="text"
              placeholder={isAr ? 'وصف قصير للمجموعة' : 'Short overview for visitors'}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="collection-desc-ar" className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1">
              {isAr ? 'الوصف (بالعربية)' : 'Description (Arabic, optional)'}
            </label>
            <input
              id="collection-desc-ar"
              type="text"
              dir="rtl"
              placeholder="وصف مختصر للزوار"
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
              {isAr ? 'عناصر المجموعة' : 'Collection Items'}
            </p>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, emptyDraftItem()])}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAr ? 'إضافة عنصر' : 'Add Item'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-2.5 bg-slate-50/50 dark:bg-zinc-950/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 font-tabular">
                    #{idx + 1}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove item ${idx + 1}`}
                      className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isAr ? 'إزالة' : 'Remove'}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder={isAr ? 'عنوان العنصر (إنجليزي)' : 'Item title (English)'}
                    value={item.titleEn}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((entry, i) => (i === idx ? { ...entry, titleEn: e.target.value } : entry))
                      )
                    }
                    className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
                  />
                  <input
                    type="url"
                    placeholder="https://example.com/project"
                    value={item.url}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((entry, i) => (i === idx ? { ...entry, url: e.target.value } : entry))
                      )
                    }
                    className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                  <input
                    type="text"
                    placeholder={isAr ? 'وصف مختصر للعنصر' : 'Short item note'}
                    value={item.description}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((entry, i) =>
                          i === idx ? { ...entry, description: e.target.value } : entry
                        )
                      )
                    }
                    className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
                  />

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={isAr ? 'رابط الصورة (اختياري)' : 'Image URL or upload'}
                      value={item.imageUrl}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((entry, i) =>
                            i === idx ? { ...entry, imageUrl: e.target.value } : entry
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-zinc-800 whitespace-nowrap">
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {uploadingIdx === idx
                          ? dict.common.loading
                          : isAr
                            ? 'رفع صورة'
                            : 'Upload'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => handleItemImageUpload(idx, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            <span>{isAr ? 'ظاهر في صفحتي العامة' : 'Visible on public page'}</span>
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
                  : 'Update Collection'
                : dict.common.save}
          </button>
        </div>

        {statusMsg && (
          <p role="status" className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
            {statusMsg}
          </p>
        )}
      </form>

      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            {isAr ? 'مجموعاتك المحفوظة' : 'Saved Collections'}
          </h3>
          <span className="text-xs text-slate-500 dark:text-zinc-400 font-tabular">
            {collections.length} / 30 · @{username}
          </span>
        </div>

        {collections.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-zinc-400 py-4">
            {isAr
              ? 'لا توجد مجموعات محفوظة في قاعدة بيانات PostgreSQL بعد. أنشئ أول مجموعة أعلاه لعرض روابطك وملفاتك وأعمالك بشكل منظم.'
              : 'No collections stored in PostgreSQL yet. Create your first collection above to group portfolio pieces, recommendations, or resources.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-zinc-800">
            {collections.map((col, idx) => (
              <li
                key={col.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-semibold text-slate-900 dark:text-zinc-100">
                    {isAr ? col.titleAr || col.titleEn : col.titleEn}
                  </p>
                  <p className="text-slate-500 dark:text-zinc-400 font-tabular">
                    {col.slug} · {col.items.length} {isAr ? 'عناصر' : 'items'} ·{' '}
                    {col.isVisible ? (isAr ? 'مرئي' : 'Visible') : isAr ? 'مخفي' : 'Hidden'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveCollection(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`${dict.studio.moveUp} ${col.titleEn}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 disabled:opacity-35"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveCollection(idx, 1)}
                    disabled={idx === collections.length - 1}
                    aria-label={`${dict.studio.moveDown} ${col.titleEn}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 disabled:opacity-35"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(col)}
                    aria-label={`Toggle visibility for ${col.titleEn}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700"
                  >
                    {col.isVisible ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(col)}
                    aria-label={`Edit ${col.titleEn}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 px-2.5 py-1.5 font-medium hover:bg-slate-50 dark:hover:bg-zinc-800"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تعديل' : 'Edit'}</span>
                  </button>
                  {confirmDeleteId === col.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => deleteCollection(col.id)}
                        className="rounded-lg bg-rose-600 px-2.5 py-1.5 font-semibold text-white"
                      >
                        {isAr ? 'تأكيد الحذف' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-300 dark:border-zinc-700 px-2 py-1.5"
                      >
                        {dict.common.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(col.id)}
                      aria-label={`Delete ${col.titleEn}`}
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
