export interface PromoteAdminUserRecord {
  id: string;
  email: string;
  role: 'USER' | 'MODERATOR' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED' | 'PENDING_DELETION';
}

export interface PromoteAdminRepository {
  ping(): Promise<void>;
  findUserByEmail(email: string): Promise<PromoteAdminUserRecord | null>;
  updateUserRole(userId: string, role: 'ADMIN'): Promise<PromoteAdminUserRecord>;
}

export type PromoteAdminResult =
  | { ok: true; status: 'PROMOTED'; userId: string; email: string; previousRole: string }
  | { ok: true; status: 'ALREADY_ADMIN'; userId: string; email: string }
  | { ok: false; error: 'INVALID_EMAIL' | 'USER_NOT_FOUND' | 'USER_SUSPENDED' | 'DATABASE_CONNECTION_FAILED' };

export async function promoteUserToAdmin(
  repo: PromoteAdminRepository,
  rawEmail: string
): Promise<PromoteAdminResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'INVALID_EMAIL' };
  }

  try {
    await repo.ping();
  } catch {
    return { ok: false, error: 'DATABASE_CONNECTION_FAILED' };
  }

  const existing = await repo.findUserByEmail(email);
  if (!existing) {
    return { ok: false, error: 'USER_NOT_FOUND' };
  }

  if (existing.status === 'SUSPENDED') {
    return { ok: false, error: 'USER_SUSPENDED' };
  }

  if (existing.role === 'ADMIN') {
    return { ok: true, status: 'ALREADY_ADMIN', userId: existing.id, email: existing.email };
  }

  const updated = await repo.updateUserRole(existing.id, 'ADMIN');
  return {
    ok: true,
    status: 'PROMOTED',
    userId: updated.id,
    email: updated.email,
    previousRole: existing.role,
  };
}
