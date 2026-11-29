import { z } from 'zod';
import { sanitizeExternalUrl, sanitizePlainText } from './security';

export const CollectionItemInputSchema = z.object({
  titleEn: z.string().min(1).max(140),
  titleAr: z.string().max(140).optional().default(''),
  description: z.string().max(400).optional().default(''),
  url: z.string().max(1024).optional().default(''),
  imageUrl: z.string().max(1024).optional().default(''),
  mediaId: z.string().uuid().optional().nullable(),
});

export const CreateCollectionSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/),
  titleEn: z.string().min(2).max(120),
  titleAr: z.string().max(120).optional().default(''),
  descriptionEn: z.string().max(320).optional().default(''),
  descriptionAr: z.string().max(320).optional().default(''),
  isVisible: z.boolean().optional().default(true),
  items: z.array(CollectionItemInputSchema).max(24).optional().default([]),
});

export const UpdateCollectionSchema = z.object({
  id: z.string().uuid(),
  titleEn: z.string().min(2).max(120).optional(),
  titleAr: z.string().max(120).optional(),
  descriptionEn: z.string().max(320).optional(),
  descriptionAr: z.string().max(320).optional(),
  sortOrder: z.number().int().min(0).max(500).optional(),
  isVisible: z.boolean().optional(),
  items: z.array(CollectionItemInputSchema).max(24).optional(),
});

export function sanitizeMediaOrExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/api/media/') || trimmed.startsWith('/images/')) {
    return trimmed.slice(0, 1024);
  }
  return sanitizeExternalUrl(trimmed);
}

export function normalizeCollectionItems(
  items: Array<z.infer<typeof CollectionItemInputSchema>>
) {
  return items.map((item, idx) => ({
    titleEn: sanitizePlainText(item.titleEn, 140),
    titleAr: sanitizePlainText(item.titleAr || item.titleEn, 140),
    description: item.description ? sanitizePlainText(item.description, 400) : null,
    url: item.url ? sanitizeExternalUrl(item.url) : null,
    imageUrl: sanitizeMediaOrExternalUrl(item.imageUrl),
    mediaId: item.mediaId || null,
    sortOrder: idx,
  }));
}
