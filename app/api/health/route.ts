import { NextResponse } from 'next/server';
import pkg from '@/package.json';
import { checkDatabaseHealth } from '@/lib/db';
import { getIntegrationStatus } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [db, integrations] = await Promise.all([
    checkDatabaseHealth(),
    Promise.resolve(getIntegrationStatus()),
  ]);

  return NextResponse.json(
    {
      ok: db.connected,
      service: 'framekit',
      version: pkg.version,
      platform: 'netlify',
      timestampUtc: new Date().toISOString(),
      database: {
        provider: integrations.databaseProvider,
        configured: db.configured,
        connected: db.connected,
        status: db.status,
        latencyMs: db.latencyMs,
      },
      integrations: {
        blobsConfigured: integrations.blobsConfigured,
        netlifyRuntime: integrations.netlifyRuntime,
        sessionSecretConfigured: integrations.sessionSecretConfigured,
        emailRecoveryAvailable: integrations.emailRecoveryAvailable,
        paymentsEnabled: integrations.paymentsEnabled,
      },
      missingRequiredVars: integrations.missingRequiredVars,
    },
    { status: 200 }
  );
}
