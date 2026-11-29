import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getStore } from '@netlify/blobs';
import { isBlobsConfigured, isNetlifyRuntime } from '../env';
import { validateUploadSignature } from '../validation/security';

export const NETLIFY_MEDIA_STORE = 'framekit-media';

function generateRandomObjectKey(userId: string, ext: string): string {
  const safeUser = userId.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 36) || 'user';
  const rand = crypto.randomUUID();
  return `uploads/${safeUser}/${rand}${ext}`;
}

export interface StoredObjectResult {
  objectKey: string;
  publicUrl: string | null;
  storageKind: 'netlify_blobs' | 'local_dev';
}

export interface StorageProvider {
  kind: 'netlify_blobs' | 'local_dev' | 'unconfigured';
  putObject(params: {
    userId: string;
    bytes: Uint8Array;
    mimeType: string;
    fileName: string;
    isPrivate: boolean;
    allowPdf: boolean;
  }): Promise<StoredObjectResult>;
  getObject(params: {
    objectKey: string;
    storageKind: string;
    isPrivate: boolean;
  }): Promise<Uint8Array | null>;
  deleteObject(params: {
    objectKey: string;
    storageKind: string;
    isPrivate: boolean;
  }): Promise<void>;
}

export function isValidMediaObjectKey(objectKey: string): boolean {
  return /^uploads\/[a-zA-Z0-9-]{1,36}\/[a-f0-9-]{36}\.(jpg|jpeg|png|webp|pdf)$/i.test(objectKey);
}

export function getStorageProvider(): StorageProvider {
  if (isBlobsConfigured()) {
    const store = getStore(NETLIFY_MEDIA_STORE);
    return {
      kind: 'netlify_blobs',
      async putObject({ userId, bytes, mimeType, fileName, isPrivate, allowPdf }) {
        const validation = validateUploadSignature(bytes, mimeType, fileName, allowPdf);
        if (!validation.valid || !validation.ext) {
          throw new Error(validation.error || 'INVALID_FILE');
        }

        const objectKey = generateRandomObjectKey(userId, validation.ext);
        const arrayBuffer = Uint8Array.from(bytes).buffer;
        await store.set(objectKey, arrayBuffer, {
          metadata: {
            userId,
            mimeType,
            isPrivate: String(isPrivate),
            uploadedAt: new Date().toISOString(),
          },
        });

        return {
          objectKey,
          publicUrl: `/api/media/${objectKey}`,
          storageKind: 'netlify_blobs',
        };
      },
      async getObject({ objectKey }) {
        if (!isValidMediaObjectKey(objectKey)) return null;
        const result = await store.get(objectKey, { type: 'arrayBuffer' });
        if (!result) return null;
        return new Uint8Array(result);
      },
      async deleteObject({ objectKey }) {
        if (!isValidMediaObjectKey(objectKey)) return;
        await store.delete(objectKey);
      },
    };
  }

  // Local filesystem storage permitted ONLY in non-production, non-Netlify local preview.
  if (process.env.NODE_ENV === 'development' && !isNetlifyRuntime()) {
    return {
      kind: 'local_dev',
      async putObject({ userId, bytes, mimeType, fileName, isPrivate, allowPdf }) {
        const validation = validateUploadSignature(bytes, mimeType, fileName, allowPdf);
        if (!validation.valid || !validation.ext) {
          throw new Error(validation.error || 'INVALID_FILE');
        }
        const objectKey = generateRandomObjectKey(userId, validation.ext);
        const baseDir = isPrivate
          ? path.resolve(process.cwd(), '.local_private_uploads')
          : path.resolve(process.cwd(), 'public', 'local_dev_uploads');

        const resolved = path.resolve(baseDir, objectKey);
        if (!resolved.startsWith(baseDir + path.sep)) {
          throw new Error('PATH_TRAVERSAL_BLOCKED');
        }

        await fs.mkdir(path.dirname(resolved), { recursive: true });
        await fs.writeFile(resolved, Buffer.from(bytes));

        return {
          objectKey,
          publicUrl: isPrivate ? `/api/media/${objectKey}` : `/local_dev_uploads/${objectKey}`,
          storageKind: 'local_dev',
        };
      },
      async getObject({ objectKey, isPrivate }) {
        if (!isValidMediaObjectKey(objectKey)) return null;
        const baseDir = isPrivate
          ? path.resolve(process.cwd(), '.local_private_uploads')
          : path.resolve(process.cwd(), 'public', 'local_dev_uploads');
        const resolved = path.resolve(baseDir, objectKey);
        if (!resolved.startsWith(baseDir + path.sep)) return null;
        try {
          const buf = await fs.readFile(resolved);
          return new Uint8Array(buf);
        } catch {
          return null;
        }
      },
      async deleteObject({ objectKey, isPrivate }) {
        if (!isValidMediaObjectKey(objectKey)) return;
        const baseDir = isPrivate
          ? path.resolve(process.cwd(), '.local_private_uploads')
          : path.resolve(process.cwd(), 'public', 'local_dev_uploads');
        const resolved = path.resolve(baseDir, objectKey);
        if (!resolved.startsWith(baseDir + path.sep)) return;
        await fs.rm(resolved, { force: true });
      },
    };
  }

  return {
    kind: 'unconfigured',
    async putObject() {
      throw new Error(
        'STORAGE_NOT_CONFIGURED: Netlify Blobs runtime context is required for production media uploads.'
      );
    },
    async getObject() {
      return null;
    },
    async deleteObject() {
      return;
    },
  };
}
