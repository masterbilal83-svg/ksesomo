const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'api',
  'app',
  'auth',
  'billing',
  'blog',
  'contact',
  'dashboard',
  'demo',
  'docs',
  'drop',
  'drops',
  'edit',
  'explore',
  'framekit',
  'help',
  'home',
  'index',
  'launch',
  'launch-kit',
  'legal',
  'login',
  'logout',
  'mail',
  'mod',
  'moderator',
  'new',
  'null',
  'official',
  'pricing',
  'privacy',
  'profile',
  'profiles',
  'register',
  'robots',
  'root',
  'security',
  'settings',
  'signin',
  'signup',
  'sitemap',
  'staff',
  'status',
  'support',
  'system',
  'team',
  'terms',
  'u',
  'undefined',
  'user',
  'users',
  'verify',
  'www',
]);

export interface UsernameValidationResult {
  valid: boolean;
  normalized: string;
  errorCode?: 'EMPTY' | 'TOO_SHORT' | 'TOO_LONG' | 'INVALID_CHARS' | 'RESERVED';
}

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export function validateUsername(input: string): UsernameValidationResult {
  const normalized = normalizeUsername(input);
  if (!normalized) {
    return { valid: false, normalized, errorCode: 'EMPTY' };
  }
  if (normalized.length < 3) {
    return { valid: false, normalized, errorCode: 'TOO_SHORT' };
  }
  if (normalized.length > 30) {
    return { valid: false, normalized, errorCode: 'TOO_LONG' };
  }
  if (!/^[a-z0-9][a-z0-9_-]*[a-z0-9]$/.test(normalized) || /[-_]{2,}/.test(normalized)) {
    return { valid: false, normalized, errorCode: 'INVALID_CHARS' };
  }
  if (RESERVED_USERNAMES.has(normalized)) {
    return { valid: false, normalized, errorCode: 'RESERVED' };
  }
  return { valid: true, normalized };
}

export function isReservedUsername(input: string): boolean {
  return RESERVED_USERNAMES.has(normalizeUsername(input));
}
