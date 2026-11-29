import { PrismaClient } from '@prisma/client';
import { getDatabaseUrl } from './env';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaUrl?: string;
};

export function isDatabaseConfigured(): boolean {
  const url = getDatabaseUrl();
  return url.startsWith('postgres://') || url.startsWith('postgresql://');
}

export function getPrisma(): PrismaClient | null {
  if (!isDatabaseConfigured()) {
    return null;
  }
  const dbUrl = getDatabaseUrl();
  if (!globalForPrisma.prisma || globalForPrisma.prismaUrl !== dbUrl) {
    globalForPrisma.prisma = new PrismaClient({
      datasourceUrl: dbUrl,
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
    globalForPrisma.prismaUrl = dbUrl;
  }
  return globalForPrisma.prisma;
}

export interface DatabaseHealth {
  configured: boolean;
  connected: boolean;
  latencyMs: number | null;
  status: 'CONNECTED' | 'NOT_CONFIGURED' | 'UNREACHABLE';
  message: string;
}

export async function checkDatabaseHealth(): Promise<DatabaseHealth> {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      latencyMs: null,
      status: 'NOT_CONFIGURED',
      message: 'PostgreSQL NETLIFY_DB_URL / DATABASE_URL is not configured.',
    };
  }

  const prisma = getPrisma();
  if (!prisma) {
    return {
      configured: false,
      connected: false,
      latencyMs: null,
      status: 'NOT_CONFIGURED',
      message: 'PostgreSQL client unavailable.',
    };
  }

  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return {
      configured: true,
      connected: true,
      latencyMs: Date.now() - start,
      status: 'CONNECTED',
      message: 'PostgreSQL connection verified.',
    };
  } catch {
    return {
      configured: true,
      connected: false,
      latencyMs: Date.now() - start,
      status: 'UNREACHABLE',
      message: 'PostgreSQL database could not be reached. Verify Netlify Database provisioning and migrations.',
    };
  }
}
