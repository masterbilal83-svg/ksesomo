'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Trash2,
  Undo2,
  UploadCloud,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import {
  createDefaultProfileDraft,
  TEMPLATE_FAMILIES,
  type BlockType,
  type ModularBlock,
  type ProfilePayload,
  type TemplateSlug,
  type ThemeTokens,
} from '@/lib/templates/catalog';
import { ProfileRenderer } from '@/components/profile/ProfileRenderer';

interface PageStudioProps {
  locale: Locale;
  dict: Dictionary;
  initialProfile: ProfilePayload;
  initialAvatarMediaId?: string | null;
  initialExploreOptIn?: boolean;
  isAuthenticated: boolean;
  dbConfigured: boolean;
}

const ACCENT_PRESETS = ['#4F46E5', '#4338CA', '#0F172A', '#1E293B', '#059669', '#BE123C'];

function createStarterBlock(type: BlockType, dict: Dictionary): ModularBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case 'status':
      return {
        id,
        type,
        visible: true,
        titleEn: dict.blocks.status,
        titleAr: 'الحالة',
        variant: 'compact',
        config: { textEn: 'Working on a new release', textAr: 'أعمل على إصدار جديد' },
      };
    case 'socialLinks':
      return {
        id,
        type,
        visible: true,
        titleEn: dict.blocks.socialLinks,
        titleAr: 'روابط التواصل',
        variant: 'default',
        config: {
          items: [{ platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' }],
        },
      };
    case 'featuredLinks':
      return {
        id,
        type,
        visible: true,
        titleEn: dict.blocks.featuredLinks,
        titleAr: 'روابط مميزة',
        variant: 'default',
        config: {
          items: [
            {
              titleEn: 'Selected Portfolio Link',
              titleAr: 'رابط أعمال مختارة',
              subtitleEn: 'View recent case study',
              subtitleAr: 'عرض دراسة الحالة',
              url: 'https://example.com',
            },
          ],
        },
      };
    case 'countdown':
      return {
        id,
        type,
        visible: true,
        titleEn: dict.blocks.countdown,
        titleAr: 'العد التنازلي',
        variant: 'default',
        config: {
          labelEn: 'Upcoming Launch',
          labelAr: 'الإطلاق القادم',
          targetIso: '2026-12-31T18:00:00Z',
          timezoneLabel: 'UTC',
        },
      };
    case 'contactCard':
      return {
        id,
        type,
        visible: true,
        titleEn: dict.blocks.contactCard,
        titleAr: 'بطاقة التواصل',
        variant: 'default',
        config: { email: 'hello@example.com', website: 'https://example.com', includeVCard: true },
      };
    case 'embed':
      return {
        id,
        type,
        visible: true,
        titleEn: dict.blocks.embed,
        titleAr: 'وسائط مضمنة',
        variant: 'default',
        config: { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
      };
    default:
      return {
        id,
        type,
        visible: true,
        titleEn: dict.blocks[type] || type,
        titleAr: dict.blocks[type] || type,
        variant: 'default',
        config: {
          bodyEn: 'Add concise editorial notes or portfolio highlights here.',
          bodyAr: 'أضف ملاحظات تحريرية أو أبرز أعمالك هنا.',
        },
      };
  }
}

export function PageStudio({
  locale,
  dict,
  initialProfile,
  initialAvatarMediaId = null,
  initialExploreOptIn = false,
  isAuthenticated,
  dbConfigured,
}: PageStudioProps) {
  const [history, setHistory] = useState<{
    past: ProfilePayload[];
    present: ProfilePayload;
    future: ProfilePayload[];
  }>({
    past: [],
    present: initialProfile,
    future: [],
  });
  const draft = history.present;
  const undoStack = history.past;
  const redoStack = history.future;
  const [avatarMediaId, setAvatarMediaId] = useState<string | null>(initialAvatarMediaId);
  const [exploreOptIn, setExploreOptIn] = useState<boolean>(initialExploreOptIn);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [previewMode, setPreviewMode] = useState<'phone' | 'desktop'>('phone');
  const [activeTab, setActiveTab] = useState<'blocks' | 'identity' | 'design'>('blocks');
  const [newBlockType, setNewBlockType] = useState<BlockType>('featuredLinks');
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  function commitChange(updater: (prev: ProfilePayload) => ProfilePayload) {
    setHistory((h) => ({
      past: [...h.past.slice(-19), h.present],
      present: updater(h.present),
      future: [],
    }));
  }

  function handleUndo() {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1];
      return {
        past: h.past.slice(0, -1),
        present: previous,
        future: [h.present, ...h.future],
      };
    });
  }

  function handleRedo() {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0];
      return {
        past: [...h.past, h.present],
        present: next,
        future: h.future.slice(1),
      };
    });
  }

  function selectTemplate(slug: TemplateSlug) {
    const tpl = TEMPLATE_FAMILIES.find((t) => t.slug === slug);
    if (!tpl) return;
    commitChange((prev) => ({
      ...prev,
      templateSlug: tpl.slug,
      exploreCategory: tpl.category,
      tokens: { ...tpl.tokens },
    }));
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= draft.blocks.length) return;
    commitChange((prev) => {
      const next = [...prev.blocks];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, blocks: next };
    });
  }

  function toggleBlockVisibility(index: number) {
    commitChange((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b, i) => (i === index ? { ...b, visible: !b.visible } : b)),
    }));
  }

  function removeBlock(index: number) {
    commitChange((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((_, i) => i !== index),
    }));
  }

  function addBlock() {
    const block = createStarterBlock(newBlockType, dict);
    commitChange((prev) => ({
      ...prev,
      blocks: [block, ...prev.blocks],
    }));
  }

  function updateBlockTitle(index: number, value: string) {
    commitChange((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b, i) =>
        i === index
          ? locale === 'ar'
            ? { ...b, titleAr: value }
            : { ...b, titleEn: value }
          : b
      ),
    }));
  }

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return;
    if (!dbConfigured || !isAuthenticated) {
      setStatusMessage(dict.auth.dbRequiredError);
      return;
    }

    setUploadingAvatar(true);
    setStatusMessage('');
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('isPrivate', 'false');
      form.append('altText', draft.displayNameEn || draft.username);

      const res = await fetch('/api/uploads', { method: 'POST', body: form });
      const data = (await res.json()) as {
        media?: { id: string; publicUrl: string | null; objectKey: string };
        error?: string;
      };
      if (!res.ok || !data.media) {
        setStatusMessage(data.error || dict.common.errorGeneric);
        return;
      }

      const nextUrl = data.media.publicUrl || `/api/media/${data.media.objectKey}`;
      setAvatarMediaId(data.media.id);
      commitChange((prev) => ({ ...prev, avatarUrl: nextUrl }));
      setStatusMessage(
        locale === 'ar'
          ? 'تم رفع الصورة الشخصية. احفظ المسودة لتثبيتها.'
          : 'Avatar uploaded. Save draft to persist it on your profile.'
      );
    } catch {
      setStatusMessage(dict.common.errorGeneric);
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSaveDraft() {
    setIsSaving(true);
    setStatusMessage('');
    if (!dbConfigured || !isAuthenticated) {
      try {
        window.sessionStorage.setItem('framekit_local_draft', JSON.stringify(draft));
      } catch {
        // Ignore storage errors
      }
      setStatusMessage(dict.studio.savedDraftStatus);
      setIsSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/profiles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateSlug: draft.templateSlug,
          displayNameEn: draft.displayNameEn,
          displayNameAr: draft.displayNameAr,
          headlineEn: draft.headlineEn,
          headlineAr: draft.headlineAr,
          bioEn: draft.bioEn,
          bioAr: draft.bioAr,
          coarseLocationEn: draft.coarseLocationEn,
          coarseLocationAr: draft.coarseLocationAr,
          exploreOptIn,
          exploreCategory: draft.exploreCategory,
          hideBranding: draft.hideBranding,
          avatarMediaId,
          tokens: draft.tokens,
          blocks: draft.blocks,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      setStatusMessage(
        res.ok && json.ok
          ? locale === 'ar'
            ? 'تم حفظ المسودة في قاعدة بيانات PostgreSQL'
            : 'Draft saved to PostgreSQL'
          : json.error || dict.common.errorGeneric
      );
    } catch {
      setStatusMessage(dict.common.errorGeneric);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePublish() {
    setIsSaving(true);
    setStatusMessage('');
    if (!dbConfigured || !isAuthenticated) {
      setStatusMessage(
        locale === 'ar'
          ? 'يلزم تسجيل الدخول وربط قاعدة بيانات PostgreSQL للنشر على رابط عام.'
          : 'Publishing to a live URL requires signing in with a connected PostgreSQL database.'
      );
      setIsSaving(false);
      return;
    }

    try {
      await handleSaveDraft();
      const res = await fetch('/api/profiles/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visibility: draft.visibility }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      setStatusMessage(
        res.ok && json.ok
          ? `${dict.studio.publishedStatus} (${draft.visibility})`
          : json.error || dict.common.errorGeneric
      );
    } catch {
      setStatusMessage(dict.common.errorGeneric);
    } finally {
      setIsSaving(false);
    }
  }

  const blockTypeList: BlockType[] = [
    'featuredLinks',
    'socialLinks',
    'status',
    'currentDrop',
    'showcaseGrid',
    'gallery',
    'collections',
    'countdown',
    'contactCard',
    'downloadCard',
    'cvResume',
    'services',
    'embed',
    'customText',
  ];

  return (
    <div className="space-y-4">
      {!isAuthenticated && (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 text-xs text-slate-700 dark:text-zinc-300">
          {dict.studio.guestBanner}
        </div>
      )}

      {/* Studio Top Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            aria-label={dict.studio.undo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium disabled:opacity-40"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>{dict.studio.undo}</span>
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            aria-label={dict.studio.redo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium disabled:opacity-40"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span>{dict.studio.redo}</span>
          </button>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{dict.studio.resetTemplate}</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  commitChange(() => createDefaultProfileDraft(draft.templateSlug));
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {dict.studio.resetTemplate}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-200 dark:border-zinc-700 px-2.5 py-1.5 text-xs"
              >
                {dict.common.cancel}
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 p-0.5 bg-slate-50 dark:bg-zinc-950">
            <button
              type="button"
              aria-pressed={previewMode === 'phone'}
              onClick={() => setPreviewMode('phone')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                previewMode === 'phone'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{dict.studio.previewPhone}</span>
            </button>
            <button
              type="button"
              aria-pressed={previewMode === 'desktop'}
              onClick={() => setPreviewMode('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                previewMode === 'desktop'
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>{dict.studio.previewDesktop}</span>
            </button>
          </div>

          <select
            aria-label={dict.studio.visibilityLabel}
            value={draft.visibility}
            onChange={(e) =>
              commitChange((prev) => ({
                ...prev,
                visibility: e.target.value as ProfilePayload['visibility'],
              }))
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-xs font-medium"
          >
            <option value="PUBLIC">{dict.studio.visibilityPublic}</option>
            <option value="UNLISTED">{dict.studio.visibilityUnlisted}</option>
            <option value="PRIVATE">{dict.studio.visibilityPrivate}</option>
          </select>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-zinc-800"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{dict.studio.saveDraft}</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 text-xs font-semibold text-white"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{dict.studio.publish}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <p role="status" className="text-xs font-medium text-indigo-700 dark:text-indigo-300 px-1">
          {statusMessage}
        </p>
      )}

      {/* Split Editor + Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editor Pane */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-5">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-950">
            {(['blocks', 'identity', 'design'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === tab
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400'
                }`}
              >
                {tab === 'blocks'
                  ? locale === 'ar'
                    ? 'الوحدات'
                    : 'Blocks'
                  : tab === 'identity'
                    ? dict.blocks.identity
                    : dict.studio.themeTokens}
              </button>
            ))}
          </div>

          {activeTab === 'blocks' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <select
                  aria-label={dict.studio.addBlock}
                  value={newBlockType}
                  onChange={(e) => setNewBlockType(e.target.value as BlockType)}
                  className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
                >
                  {blockTypeList.map((bt) => (
                    <option key={bt} value={bt}>
                      {dict.blocks[bt]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addBlock}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{dict.studio.addBlock}</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {draft.blocks.map((block, index) => (
                  <div
                    key={block.id}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                        {dict.blocks[block.type]}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          disabled={index === 0}
                          aria-label={`${dict.studio.moveUp} ${block.titleEn}`}
                          className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === draft.blocks.length - 1}
                          aria-label={`${dict.studio.moveDown} ${block.titleEn}`}
                          className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBlockVisibility(index)}
                          aria-label={block.visible ? dict.studio.hideBlock : dict.studio.showBlock}
                          className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-800"
                        >
                          {block.visible ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 opacity-50" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(index)}
                          aria-label={`${dict.studio.removeBlock} ${block.titleEn}`}
                          className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      aria-label="Block title"
                      value={locale === 'ar' ? block.titleAr : block.titleEn}
                      onChange={(e) => updateBlockTitle(index, e.target.value)}
                      className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'identity' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 pb-2 border-b border-slate-100 dark:border-zinc-800">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 shrink-0">
                  {draft.avatarUrl ? (
                    <img
                      src={draft.avatarUrl}
                      alt={draft.displayNameEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="space-y-1">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800">
                    <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {uploadingAvatar
                        ? dict.common.loading
                        : locale === 'ar'
                          ? 'تحديث الصورة الشخصية'
                          : 'Upload Avatar'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                    />
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    PNG, JPEG, WebP · Netlify Blobs
                  </p>
                </div>
              </div>
              <div>
                <label htmlFor="studio-display-name-en" className="block text-xs font-medium mb-1">
                  Display Name (English)
                </label>
                <input
                  id="studio-display-name-en"
                  type="text"
                  value={draft.displayNameEn}
                  onChange={(e) =>
                    commitChange((prev) => ({ ...prev, displayNameEn: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="studio-display-name-ar" className="block text-xs font-medium mb-1">
                  الاسم المعروض (العربية)
                </label>
                <input
                  id="studio-display-name-ar"
                  type="text"
                  dir="rtl"
                  value={draft.displayNameAr}
                  onChange={(e) =>
                    commitChange((prev) => ({ ...prev, displayNameAr: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="studio-headline-en" className="block text-xs font-medium mb-1">
                  Headline (English)
                </label>
                <input
                  id="studio-headline-en"
                  type="text"
                  value={draft.headlineEn}
                  onChange={(e) =>
                    commitChange((prev) => ({ ...prev, headlineEn: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="studio-headline-ar" className="block text-xs font-medium mb-1">
                  العنوان التعريفي (العربية)
                </label>
                <input
                  id="studio-headline-ar"
                  type="text"
                  dir="rtl"
                  value={draft.headlineAr}
                  onChange={(e) =>
                    commitChange((prev) => ({ ...prev, headlineAr: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="studio-bio" className="block text-xs font-medium mb-1">
                  Bio
                </label>
                <textarea
                  id="studio-bio"
                  rows={3}
                  value={locale === 'ar' ? draft.bioAr : draft.bioEn}
                  onChange={(e) =>
                    commitChange((prev) =>
                      locale === 'ar'
                        ? { ...prev, bioAr: e.target.value }
                        : { ...prev, bioEn: e.target.value }
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="studio-coarse-location" className="block text-xs font-medium mb-1">
                  Coarse City / Region (optional, owner-entered)
                </label>
                <input
                  id="studio-coarse-location"
                  type="text"
                  value={locale === 'ar' ? draft.coarseLocationAr : draft.coarseLocationEn}
                  onChange={(e) =>
                    commitChange((prev) =>
                      locale === 'ar'
                        ? { ...prev, coarseLocationAr: e.target.value }
                        : { ...prev, coarseLocationEn: e.target.value }
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400 pt-1">
                <input
                  type="checkbox"
                  checked={exploreOptIn}
                  onChange={(e) => setExploreOptIn(e.target.checked)}
                />
                <span>
                  {locale === 'ar'
                    ? 'إظهار صفحتي في دليل استكشاف FRAMEKIT (اختياري)'
                    : 'List my public profile in the FRAMEKIT Explore directory'}
                </span>
              </label>
            </div>
          )}

          {activeTab === 'design' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="block text-xs font-semibold">{dict.studio.templateSelector}</p>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATE_FAMILIES.map((tpl) => {
                    const active = draft.templateSlug === tpl.slug;
                    return (
                      <button
                        key={tpl.slug}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectTemplate(tpl.slug)}
                        className={`rounded-lg border p-2.5 text-start transition-colors ${
                          active
                            ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                            : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/40'
                        }`}
                      >
                        <p className="text-xs font-semibold">
                          {locale === 'ar' ? tpl.nameAr : tpl.nameEn}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                          {tpl.minPlanCode}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="block text-xs font-semibold">{dict.studio.accentColor}</p>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Select accent ${hex}`}
                      aria-pressed={draft.tokens.accent === hex}
                      onClick={() =>
                        commitChange((prev) => ({
                          ...prev,
                          tokens: { ...prev.tokens, accent: hex },
                        }))
                      }
                      style={{ backgroundColor: hex }}
                      className={`w-7 h-7 rounded-lg border-2 ${
                        draft.tokens.accent === hex
                          ? 'border-slate-900 dark:border-white scale-110'
                          : 'border-slate-300/60 dark:border-zinc-600'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="studio-border-radius" className="block text-xs font-semibold mb-1">
                    {dict.studio.borderRadius}
                  </label>
                  <select
                    id="studio-border-radius"
                    value={draft.tokens.radius}
                    onChange={(e) =>
                      commitChange((prev) => ({
                        ...prev,
                        tokens: { ...prev.tokens, radius: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-2 text-xs"
                  >
                    <option value="2px">Sharp (2px)</option>
                    <option value="8px">Crisp (8px)</option>
                    <option value="12px">Balanced (12px)</option>
                    <option value="16px">Soft (16px)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="studio-typography" className="block text-xs font-semibold mb-1">
                    {dict.studio.typography}
                  </label>
                  <select
                    id="studio-typography"
                    value={draft.tokens.fontDisplay}
                    onChange={(e) =>
                      commitChange((prev) => ({
                        ...prev,
                        tokens: {
                          ...prev.tokens,
                          fontDisplay: e.target.value as ThemeTokens['fontDisplay'],
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-2 text-xs"
                  >
                    <option value="plus-jakarta">Plus Jakarta Sans</option>
                    <option value="outfit">Outfit</option>
                    <option value="bricolage">Bricolage Grotesque</option>
                    <option value="manrope">Manrope</option>
                    <option value="cormorant">Cormorant Garamond</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Preview Pane */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-950 p-4 flex justify-center overflow-x-auto">
          <div
            data-testid="studio-live-preview"
            className={`transition-all duration-200 rounded-2xl border border-slate-300 dark:border-zinc-800 overflow-hidden shadow-sm ${
              previewMode === 'phone' ? 'w-[390px] max-w-full' : 'w-full'
            }`}
          >
            <ProfileRenderer
              profile={draft}
              locale={locale}
              dict={dict}
              isPreview={true}
              trackAnalytics={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
