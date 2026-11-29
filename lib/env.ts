import crypto from 'node:crypto';
import { getConnectionString } from '@netlify/database';

export interface IntegrationStatus {
  databaseConfigured: boolean;
  databaseProvider: 'postgresql';
  appUrlConfigured: boolean;
  sessionSecretConfigured: boolean;
  blobsConfigured: boolean;
  netlifyRuntime: boolean;
  isProduction: boolean;
  emailRecoveryAvailable: boolean;
  paymentsEnabled: boolean;
  missingRequiredVars: string[];
}

export function isNonEmptyEnv(name: string): boolean {
  const val = process.env[name];
  return typeof val === 'string' && val.trim().length > 0;
}

export function resolveNetlifyDatabaseConnectionString(): string {
  try {
    const conn = getConnectionString();
    if (typeof conn === 'string' && conn.trim().length > 0) {
      return conn.trim();
    }
  } catch {
    // MissingDatabaseConnectionError when outside Netlify Database runtime; fall through cleanly.
  }

  return process.env.NETLIFY_DB_URL?.trim() || '';
}

export function getDatabaseUrl(): string {
  const netlifyUrl = resolveNetlifyDatabaseConnectionString();
  if (netlifyUrl) {
    return netlifyUrl;
  }
  return process.env.DATABASE_URL?.trim() || '';
}

export function getDirectDatabaseUrl(): string {
  return getDatabaseUrl();
}

export function isNetlifyRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY === 'true' ||
      isNonEmptyEnv('CONTEXT') ||
      isNonEmptyEnv('SITE_ID') ||
      isNonEmptyEnv('NETLIFY_BLOBS_CONTEXT')
  );
}

export function isBlobsConfigured(): boolean {
  return isNetlifyRuntime();
}

export function getAppUrl(): string {
  const candidates = [
    process.env.APP_URL?.trim(),
    process.env.URL?.trim(),
    process.env.DEPLOY_PRIME_URL?.trim(),
  ];
  for (const raw of candidates) {
    if (raw && (raw.startsWith('https://') || raw.startsWith('http://'))) {
      return raw.replace(/\/+$/, '');
    }
  }
  return 'http://localhost:3000';
}

const globalForSecret = globalThis as unknown as {
  __framekitDevEphemeralSecret?: string;
};

/**
 * Resolves the cryptographic secret for session token HMAC and daily analytics hashing.
 * In production, SESSION_SECRET is strictly required (no hardcoded fallback).
 * In local non-production preview/tests, generates a per-process CSPRNG secret in memory.
 */
export function getRuntimeSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'SESSION_SECRET_MISSING: Configure SESSION_SECRET (min 32 bytes hex) in Netlify Environment Variables.'
    );
  }

  if (!globalForSecret.__framekitDevEphemeralSecret) {
    globalForSecret.__framekitDevEphemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForSecret.__framekitDevEphemeralSecret;
}

export function getIntegrationStatus(): IntegrationStatus {
  const databaseConfigured = getDatabaseUrl().length > 0;
  const appUrlConfigured =
    isNonEmptyEnv('APP_URL') || isNonEmptyEnv('URL') || isNonEmptyEnv('DEPLOY_PRIME_URL');
  const sessionSecretConfigured = isNonEmptyEnv('SESSION_SECRET');
  const netlifyRuntime = isNetlifyRuntime();
  const blobsConfigured = isBlobsConfigured();
  const isProduction = process.env.NODE_ENV === 'production';

  const missingRequiredVars: string[] = [];
  if (!databaseConfigured) {
    missingRequiredVars.push('NETLIFY_DB_URL (or DATABASE_URL)');
  }
  if (!sessionSecretConfigured) {
    missingRequiredVars.push('SESSION_SECRET');
  }

  return {
    databaseConfigured,
    databaseProvider: 'postgresql',
    appUrlConfigured,
    sessionSecretConfigured,
    blobsConfigured,
    netlifyRuntime,
    isProduction,
    emailRecoveryAvailable: false,
    paymentsEnabled: false,
    missingRequiredVars,
  };
}
