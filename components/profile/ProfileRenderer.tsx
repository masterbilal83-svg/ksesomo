'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Calendar,
  Download,
  FileText,
  Layers,
  Mail,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import type { ModularBlock, ProfilePayload } from '@/lib/templates/catalog';
import { parseSafeEmbedUrl, sanitizeExternalUrl, sanitizePlainText } from '@/lib/validation/security';
import { ShareAndQrBar } from './ShareAndQrModal';

interface ProfileRendererProps {
  profile: ProfilePayload;
  locale: Locale;
  dict: Dictionary;
  isPreview?: boolean;
  trackAnalytics?: boolean;
}

function CountdownDisplay({
  targetIso,
  timezoneLabel,
  dict,
}: {
  targetIso: string;
  timezoneLabel: string;
  dict: Dictionary;
}) {
  const [remaining, setRemaining] = useState<{ days: number; hours: number; mins: number; ended: boolean } | null>(null);

  useEffect(() => {
    function compute() {
      const targetMs = new Date(targetIso).getTime();
      if (Number.isNaN(targetMs)) {
        setRemaining({ days: 0, hours: 0, mins: 0, ended: true });
        return;
      }
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setRemaining({ days: 0, hours: 0, mins: 0, ended: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      setRemaining({ days, hours, mins, ended: false });
    }
    compute();
    const timer = setInterval(compute, 60000);
    return () => clearInterval(timer);
  }, [targetIso]);

  if (!remaining) return null;
  if (remaining.ended) {
    return <p className="text-sm opacity-75">{dict.profile.countdownEnded}</p>;
  }

  return (
    <div className="flex items-baseline gap-4 font-tabular">
      <div>
        <span className="text-2xl font-bold">{remaining.days}</span>
        <span className="ms-1 text-xs opacity-70">d</span>
      </div>
      <div>
        <span className="text-2xl font-bold">{remaining.hours}</span>
        <span className="ms-1 text-xs opacity-70">h</span>
      </div>
      <div>
        <span className="text-2xl font-bold">{remaining.mins}</span>
        <span className="ms-1 text-xs opacity-70">m</span>
      </div>
      <span className="text-xs opacity-65 ms-auto">{timezoneLabel || 'UTC'}</span>
    </div>
  );
}

export function ProfileRenderer({
  profile,
  locale,
  dict,
  isPreview = false,
  trackAnalytics = false,
}: ProfileRendererProps) {
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);
  const [imgFallbackMap, setImgFallbackMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!trackAnalytics || isPreview || profile.visibility === 'PRIVATE') return;
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: profile.username, eventType: 'view' }),
    }).catch(() => {});
  }, [trackAnalytics, isPreview, profile.username, profile.visibility]);

  function recordClick(blockId: string) {
    if (!trackAnalytics || isPreview) return;
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: profile.username, eventType: 'click', blockId }),
    }).catch(() => {});
  }

  if (profile.visibility === 'PRIVATE' && !isPreview) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
          {dict.profile.privateTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">{dict.profile.privateDesc}</p>
      </div>
    );
  }

  const displayName = locale === 'ar' ? profile.displayNameAr || profile.displayNameEn : profile.displayNameEn;
  const headline = locale === 'ar' ? profile.headlineAr || profile.headlineEn : profile.headlineEn;
  const bio = locale === 'ar' ? profile.bioAr || profile.bioEn : profile.bioEn;
  const location =
    locale === 'ar'
      ? profile.coarseLocationAr || profile.coarseLocationEn
      : profile.coarseLocationEn;

  const isEditorial =
    profile.templateSlug === 'editorial-magazine' ||
    profile.templateSlug === 'artist-photographer';
  const isTwoColumnTemplate =
    profile.templateSlug === 'professional-cv' ||
    profile.templateSlug === 'editorial-magazine' ||
    profile.templateSlug === 'small-business';

  const tokens = profile.tokens;

  const renderBlock = (block: ModularBlock) => {
    if (!block.visible) return null;
    const blockTitle = locale === 'ar' ? block.titleAr || block.titleEn : block.titleEn;

    switch (block.type) {
      case 'status': {
        const text = sanitizePlainText(
          String(
            locale === 'ar'
              ? block.config.textAr || block.config.textEn || ''
              : block.config.textEn || ''
          ),
          140
        );
        if (!text) return null;
        return (
          <section
            key={block.id}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              borderRadius: tokens.radius,
            }}
            className="border p-4 space-y-1"
          >
            <p className="text-xs font-medium opacity-70">{blockTitle}</p>
            <p className="text-sm font-medium">{text}</p>
          </section>
        );
      }

      case 'currentDrop': {
        const dropSlug = typeof block.config.dropSlug === 'string' ? block.config.dropSlug : '';
        const label = sanitizePlainText(
          String(
            locale === 'ar'
              ? block.config.labelAr || block.config.labelEn || ''
              : block.config.labelEn || ''
          ),
          140
        );
        const summary = sanitizePlainText(
          String(
            locale === 'ar'
              ? block.config.summaryAr || block.config.summaryEn || ''
              : block.config.summaryEn || ''
          ),
          280
        );
        if (!label) return null;
        return (
          <section
            key={block.id}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.accent,
              borderRadius: tokens.radius,
            }}
            className="border p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: tokens.accent }}>
                {blockTitle}
              </span>
              <Layers className="w-4 h-4 opacity-70" aria-hidden="true" />
            </div>
            <h2 className={`text-lg font-bold ${isEditorial ? 'font-editorial text-2xl' : ''}`}>
              {label}
            </h2>
            {summary && <p className="text-sm opacity-80 leading-relaxed">{summary}</p>}
            {dropSlug && (
              <Link
                href={`/${locale}/u/${profile.username}/drops/${dropSlug}`}
                onClick={() => recordClick(block.id)}
                style={{ backgroundColor: tokens.accent }}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
              >
                <span>{dict.profile.openDrop}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </section>
        );
      }

      case 'socialLinks': {
        const items = Array.isArray(block.config.items)
          ? (block.config.items as Array<{ platform?: string; label?: string; url?: string }>)
          : [];
        if (items.length === 0) return null;
        return (
          <section key={block.id} className="space-y-3">
            {blockTitle && <h2 className="text-xs font-semibold opacity-70">{blockTitle}</h2>}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {items.map((item, idx) => {
                const safeUrl = sanitizeExternalUrl(item.url || '');
                if (!safeUrl) return null;
                return (
                  <a
                    key={`${block.id}-soc-${idx}`}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    onClick={() => recordClick(block.id)}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      borderRadius: tokens.radius,
                    }}
                    className="border px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm font-medium hover:opacity-85 transition-opacity"
                  >
                    <span className="truncate">{sanitizePlainText(item.label || item.platform || 'Link', 40)}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </section>
        );
      }

      case 'featuredLinks': {
        const items = Array.isArray(block.config.items)
          ? (block.config.items as Array<{
              titleEn?: string;
              titleAr?: string;
              subtitleEn?: string;
              subtitleAr?: string;
              url?: string;
            }>)
          : [];
        if (items.length === 0) return null;
        return (
          <section key={block.id} className="space-y-3">
            {blockTitle && <h2 className="text-xs font-semibold opacity-70">{blockTitle}</h2>}
            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const safeUrl = sanitizeExternalUrl(item.url || '');
                if (!safeUrl) return null;
                const title = sanitizePlainText(
                  locale === 'ar' ? item.titleAr || item.titleEn || '' : item.titleEn || '',
                  120
                );
                const subtitle = sanitizePlainText(
                  locale === 'ar' ? item.subtitleAr || item.subtitleEn || '' : item.subtitleEn || '',
                  160
                );
                return (
                  <a
                    key={`${block.id}-feat-${idx}`}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    onClick={() => recordClick(block.id)}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      borderRadius: tokens.radius,
                    }}
                    className="block border p-4 hover:opacity-90 transition-opacity"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{title}</p>
                        {subtitle && <p className="text-xs opacity-70 mt-0.5 truncate">{subtitle}</p>}
                      </div>
                      <ArrowUpRight className="w-4 h-4 shrink-0 opacity-60" aria-hidden="true" />
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        );
      }

      case 'showcaseGrid': {
        const items = Array.isArray(block.config.items)
          ? (block.config.items as Array<{
              titleEn?: string;
              titleAr?: string;
              category?: string;
              imageUrl?: string;
              url?: string;
            }>)
          : [];
        if (items.length === 0) return null;
        return (
          <section key={block.id} className="space-y-3">
            {blockTitle && <h2 className="text-xs font-semibold opacity-70">{blockTitle}</h2>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {items.map((item, idx) => {
                const title = sanitizePlainText(
                  locale === 'ar' ? item.titleAr || item.titleEn || '' : item.titleEn || '',
                  100
                );
                const safeUrl = item.url ? sanitizeExternalUrl(item.url) : null;
                const imgKey = `${block.id}-sc-${idx}`;
                return (
                  <div
                    key={imgKey}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      borderRadius: tokens.radius,
                    }}
                    className="border overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-slate-200 dark:bg-zinc-800 relative overflow-hidden">
                      {item.imageUrl && !imgFallbackMap[imgKey] ? (
                        <img
                          src={item.imageUrl}
                          alt={title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => setImgFallbackMap((prev) => ({ ...prev, [imgKey]: true }))}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-4 text-xs opacity-60">
                          {title}
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        {item.category && (
                          <p className="text-xs opacity-65 truncate">{sanitizePlainText(item.category, 40)}</p>
                        )}
                        <p className="text-sm font-semibold truncate">{title}</p>
                      </div>
                      {safeUrl && (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          onClick={() => recordClick(block.id)}
                          aria-label={title}
                          className="p-1.5 rounded-md hover:bg-current/5 shrink-0"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 'gallery': {
        const items = Array.isArray(block.config.items)
          ? (block.config.items as Array<{
              imageUrl?: string;
              alt?: string;
              captionEn?: string;
              captionAr?: string;
            }>)
          : [];
        if (items.length === 0) return null;
        return (
          <section key={block.id} className="space-y-3">
            {blockTitle && <h2 className="text-xs font-semibold opacity-70">{blockTitle}</h2>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {items.map((item, idx) => {
                const caption = sanitizePlainText(
                  locale === 'ar'
                    ? item.captionAr || item.captionEn || ''
                    : item.captionEn || '',
                  140
                );
                const url = item.imageUrl || '';
                const imgKey = `${block.id}-gal-${idx}`;
                return (
                  <button
                    key={imgKey}
                    type="button"
                    onClick={() => url && setLightboxImage({ url, caption })}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      borderRadius: tokens.radius,
                    }}
                    className="border overflow-hidden text-start group focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <div className="aspect-[4/3] w-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                      {url && !imgFallbackMap[imgKey] ? (
                        <img
                          src={url}
                          alt={sanitizePlainText(item.alt || caption || 'Gallery image', 140)}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => setImgFallbackMap((prev) => ({ ...prev, [imgKey]: true }))}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs opacity-60">
                          {caption}
                        </div>
                      )}
                    </div>
                    {caption && <p className="p-3 text-xs opacity-80">{caption}</p>}
                  </button>
                );
              })}
            </div>
          </section>
        );
      }

      case 'collections': {
        const collections = Array.isArray(block.config.collections)
          ? (block.config.collections as Array<{
              titleEn?: string;
              titleAr?: string;
              descriptionEn?: string;
              descriptionAr?: string;
              items?: Array<{
                title?: string;
                titleAr?: string;
                description?: string;
                url?: string;
                imageUrl?: string;
              }>;
            }>)
          : [];
        if (collections.length === 0) return null;
        return (
          <section key={block.id} className="space-y-3">
            {blockTitle && <h2 className="text-xs font-semibold opacity-70">{blockTitle}</h2>}
            <div className="space-y-3">
              {collections.map((col, idx) => {
                const colDesc = sanitizePlainText(
                  locale === 'ar'
                    ? col.descriptionAr || col.descriptionEn || ''
                    : col.descriptionEn || '',
                  320
                );
                return (
                  <div
                    key={`${block.id}-col-${idx}`}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      borderRadius: tokens.radius,
                    }}
                    className="border p-4 space-y-2.5"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold">
                        {sanitizePlainText(
                          locale === 'ar' ? col.titleAr || col.titleEn || '' : col.titleEn || '',
                          100
                        )}
                      </p>
                      {colDesc && <p className="text-xs opacity-70">{colDesc}</p>}
                    </div>
                    <ul className="space-y-2">
                      {(col.items || []).map((entry, eIdx) => {
                        const safeUrl = entry.url ? sanitizeExternalUrl(entry.url) : null;
                        const entryTitle = sanitizePlainText(
                          locale === 'ar'
                            ? entry.titleAr || entry.title || ''
                            : entry.title || '',
                          100
                        );
                        const entryDesc = entry.description
                          ? sanitizePlainText(entry.description, 200)
                          : '';
                        return (
                          <li
                            key={`${block.id}-col-item-${eIdx}`}
                            className="text-sm flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {entry.imageUrl && (
                                <img
                                  src={entry.imageUrl}
                                  alt={entryTitle}
                                  referrerPolicy="no-referrer"
                                  className="w-9 h-9 rounded-md object-cover shrink-0 border border-current/15"
                                />
                              )}
                              <div className="min-w-0">
                                <span className="opacity-90 block truncate">{entryTitle}</span>
                                {entryDesc && (
                                  <span className="text-xs opacity-65 block truncate">
                                    {entryDesc}
                                  </span>
                                )}
                              </div>
                            </div>
                            {safeUrl && (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                onClick={() => recordClick(block.id)}
                                aria-label={entryTitle}
                                className="text-xs underline underline-offset-4 opacity-75 hover:opacity-100 shrink-0"
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 'countdown': {
        const label = sanitizePlainText(
          String(
            locale === 'ar'
              ? block.config.labelAr || block.config.labelEn || ''
              : block.config.labelEn || ''
          ),
          120
        );
        const targetIso = typeof block.config.targetIso === 'string' ? block.config.targetIso : '';
        const tz = typeof block.config.timezoneLabel === 'string' ? block.config.timezoneLabel : 'UTC';
        if (!targetIso) return null;
        return (
          <section
            key={block.id}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              borderRadius: tokens.radius,
            }}
            className="border p-4 space-y-2"
          >
            <div className="flex items-center justify-between text-xs opacity-70">
              <span>{blockTitle || dict.profile.countdownRemaining}</span>
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
            {label && <p className="text-sm font-semibold">{label}</p>}
            <CountdownDisplay targetIso={targetIso} timezoneLabel={tz} dict={dict} />
          </section>
        );
      }

      case 'services': {
        const items = Array.isArray(block.config.items)
          ? (block.config.items as Array<{
              titleEn?: string;
              titleAr?: string;
              summaryEn?: string;
              summaryAr?: string;
              actionUrl?: string;
            }>)
          : [];
        if (items.length === 0) return null;
        return (
          <section key={block.id} className="space-y-3">
            {blockTitle && <h2 className="text-xs font-semibold opacity-70">{blockTitle}</h2>}
            <div className="space-y-2.5">
              {items.map((svc, idx) => {
                const safeUrl = svc.actionUrl ? sanitizeExternalUrl(svc.actionUrl) : null;
                return (
                  <div
                    key={`${block.id}-svc-${idx}`}
                    style={{
                      backgroundColor: tokens.surface,
                      borderColor: tokens.border,
                      borderRadius: tokens.radius,
                    }}
                    className="border p-4 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">
                        {sanitizePlainText(
                          locale === 'ar' ? svc.titleAr || svc.titleEn || '' : svc.titleEn || '',
                          100
                        )}
                      </p>
                      <p className="text-xs opacity-75">
                        {sanitizePlainText(
                          locale === 'ar' ? svc.summaryAr || svc.summaryEn || '' : svc.summaryEn || '',
                          200
                        )}
                      </p>
                    </div>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        onClick={() => recordClick(block.id)}
                        className="shrink-0 rounded-lg border border-current/20 px-3 py-1.5 text-xs font-medium hover:bg-current/5"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 'contactCard':
      case 'downloadCard': {
        const email = typeof block.config.email === 'string' ? block.config.email : '';
        const website =
          typeof block.config.website === 'string'
            ? sanitizeExternalUrl(block.config.website)
            : null;
        const includeVCard = block.config.includeVCard === true || block.type === 'downloadCard';
        return (
          <section
            key={block.id}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              borderRadius: tokens.radius,
            }}
            className="border p-4 space-y-3"
          >
            <p className="text-xs font-semibold opacity-70">{blockTitle}</p>
            <div className="flex flex-wrap items-center gap-3">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{email}</span>
                </a>
              )}
              {website && (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{new URL(website).hostname}</span>
                </a>
              )}
              {includeVCard && (
                <a
                  href={`/api/vcard/${profile.username}?locale=${locale}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-current/20 px-3 py-1.5 text-xs font-semibold hover:bg-current/5"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{dict.profile.downloadVCard}</span>
                </a>
              )}
            </div>
          </section>
        );
      }

      case 'cvResume': {
        const label = sanitizePlainText(
          String(
            locale === 'ar'
              ? block.config.labelAr || block.config.labelEn || ''
              : block.config.labelEn || ''
          ),
          140
        );
        const highlights = Array.isArray(block.config.highlights)
          ? (block.config.highlights as string[])
          : [];
        return (
          <section
            key={block.id}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              borderRadius: tokens.radius,
            }}
            className="border p-4 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">{label || blockTitle}</p>
              <FileText className="w-4 h-4 opacity-70" aria-hidden="true" />
            </div>
            {highlights.length > 0 && (
              <p className="text-xs opacity-75">
                {highlights.map((h) => sanitizePlainText(String(h), 80)).join(' · ')}
              </p>
            )}
          </section>
        );
      }

      case 'embed': {
        const rawUrl = typeof block.config.url === 'string' ? block.config.url : '';
        const safeEmbed = parseSafeEmbedUrl(rawUrl);
        if (!safeEmbed) return null;
        return (
          <section
            key={block.id}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              borderRadius: tokens.radius,
            }}
            className="border p-3 space-y-2"
          >
            {blockTitle && <p className="text-xs font-semibold opacity-70 px-1">{blockTitle}</p>}
            <div className="aspect-video w-full overflow-hidden rounded-lg">
              <iframe
                src={safeEmbed.embedUrl}
                title={blockTitle || safeEmbed.provider}
                sandbox="allow-scripts allow-same-origin allow-presentation"
                loading="lazy"
                className="w-full h-full border-0"
              />
            </div>
          </section>
        );
      }

      case 'customText': {
        const body = sanitizePlainText(
          String(
            locale === 'ar'
              ? block.config.bodyAr || block.config.bodyEn || ''
              : block.config.bodyEn || ''
          ),
          1200
        );
        if (!body) return null;
        return (
          <section
            key={block.id}
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
              borderRadius: tokens.radius,
            }}
            className="border p-5 space-y-1.5"
          >
            {blockTitle && <p className="text-xs font-semibold opacity-70">{blockTitle}</p>}
            <p className="text-sm leading-relaxed opacity-85">{body}</p>
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      style={{
        backgroundColor: tokens.background,
        color: tokens.text,
      }}
      className="min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6"
    >
      <div className={`mx-auto ${isTwoColumnTemplate ? 'max-w-5xl' : 'max-w-2xl'} space-y-6`}>
        {(profile.isDemoShowcase || profile.visibility === 'UNLISTED') && (
          <div
            style={{
              backgroundColor: tokens.surface,
              borderColor: tokens.border,
            }}
            className="border rounded-lg px-4 py-2.5 text-xs flex items-center justify-between gap-3 opacity-85"
          >
            <span>
              {profile.visibility === 'UNLISTED'
                ? dict.profile.unlistedBanner
                : dict.profile.demoBanner}
            </span>
            <span dir="ltr" className="inline-block font-tabular opacity-70">
              @{profile.username}
            </span>
          </div>
        )}

        <div className={isTwoColumnTemplate ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start' : 'space-y-6'}>
          {/* Identity Carrier */}
          <aside className={isTwoColumnTemplate ? 'lg:col-span-5 lg:sticky lg:top-24 space-y-5' : 'space-y-5'}>
            <div
              style={{
                backgroundColor: tokens.surface,
                borderColor: tokens.border,
                borderRadius: tokens.radius,
              }}
              className="border p-6 space-y-5"
            >
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-current/15 bg-slate-200 dark:bg-zinc-800">
                  {profile.avatarUrl && !imgFallbackMap['avatar'] ? (
                    <img
                      src={profile.avatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFallbackMap((prev) => ({ ...prev, avatar: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg font-bold">
                      {displayName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <h1 className={`text-2xl font-bold tracking-tight ${isEditorial ? 'font-editorial text-3xl' : ''}`}>
                    {displayName}
                  </h1>
                  <p className="text-xs font-tabular opacity-65">
                    <span dir="ltr" className="inline-block">@{profile.username}</span>
                  </p>
                  {headline && <p className="text-sm font-medium opacity-90 pt-0.5">{headline}</p>}
                </div>
              </div>

              {bio && <p className="text-sm leading-relaxed opacity-80">{bio}</p>}

              {location && (
                <p className="inline-flex items-center gap-1.5 text-xs opacity-70">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{location}</span>
                </p>
              )}

              {!isPreview && (
                <div className="pt-2 border-t border-current/10">
                  <ShareAndQrBar
                    locale={locale}
                    dict={dict}
                    username={profile.username}
                    displayName={displayName}
                    headline={headline}
                  />
                </div>
              )}
            </div>
          </aside>

          {/* Modular Blocks Stream */}
          <div className={isTwoColumnTemplate ? 'lg:col-span-7 space-y-5' : 'space-y-5'}>
            {profile.blocks.map((block) => renderBlock(block))}

            {!profile.hideBranding && (
              <div className="pt-6 text-center">
                <Link
                  href={`/${locale}`}
                  className="inline-flex items-center gap-1.5 text-xs opacity-65 hover:opacity-100 transition-opacity"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{dict.profile.createYourOwn}</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-3xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label={dict.common.close}
                className="rounded-lg bg-white/10 hover:bg-white/20 p-2 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              className="w-full max-h-[75vh] object-contain rounded-lg"
            />
            {lightboxImage.caption && (
              <p className="text-sm text-white/85 text-center">{lightboxImage.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
