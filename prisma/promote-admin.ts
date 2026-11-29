import { getConnectionString } from '@netlify/database';
import { PrismaClient } from '@prisma/client';
import { promoteUserToAdmin } from '../lib/admin/promote';

/**
 * Operator-only CLI helper to promote an already-registered user to ADMIN.
 * Safe and idempotent; supports Netlify Database (@netlify/database / NETLIFY_DB_URL)
 * and local PostgreSQL (DATABASE_URL).
 *
 * Usage:
 *   npm run db:promote-admin -- operator@yourdomain.com
 */
function resolveCliDatabaseUrl(): string {
  try {
    const conn = getConnectionString();
    if (typeof conn === 'string' && conn.trim().length > 0) {
      return conn.trim();
    }
  } catch {
    // Fall back to explicit env vars when outside Netlify Database runtime.
  }

  return process.env.NETLIFY_DB_URL?.trim() || process.env.DATABASE_URL?.trim() || '';
}

async function main() {
  const targetEmail = process.argv[2] ?? '';
  if (!targetEmail || !targetEmail.includes('@')) {
    console.error('Usage: npm run db:promote-admin -- <registered-user-email>');
    process.exit(1);
  }

  const resolvedDbUrl = resolveCliDatabaseUrl();
  if (!resolvedDbUrl) {
    console.error(
      'Database connection string missing. Configure NETLIFY_DB_URL (Netlify Database) or DATABASE_URL (local PostgreSQL).'
    );
    process.exit(1);
  }

  const prisma = new PrismaClient({ datasourceUrl: resolvedDbUrl });
  try {
    const result = await promoteUserToAdmin(
      {
        async ping() {
          await prisma.$queryRaw`SELECT 1`;
        },
        async findUserByEmail(email) {
          return prisma.user.findUnique({
            where: { email },
            select: { id: true, email: true, role: true, status: true },
          });
        },
        async updateUserRole(userId, role) {
          return prisma.user.update({
            where: { id: userId },
            data: { role },
            select: { id: true, email: true, role: true, status: true },
          });
        },
      },
      targetEmail
    );

    if (!result.ok) {
      if (result.error === 'USER_NOT_FOUND') {
        console.error('No registered account found for that email. Register the account normally first.');
      } else if (result.error === 'USER_SUSPENDED') {
        console.error('Cannot promote a suspended user account. Reactivate the account first.');
      } else if (result.error === 'DATABASE_CONNECTION_FAILED') {
        console.error('Could not connect to PostgreSQL. Verify your database service and migrations.');
      } else {
        console.error('Invalid email argument.');
      }
      process.exit(1);
    }

    if (result.status === 'ALREADY_ADMIN') {
      console.log(`Account ${result.email} (${result.userId}) is already an ADMIN. No changes made.`);
    } else {
      console.log(
        `Promoted ${result.email} (${result.userId}) from ${result.previousRole} to ADMIN.`
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : 'Admin promotion failed.');
  process.exit(1);
});
