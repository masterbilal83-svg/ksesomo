import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeExternalUrl,
  parseSafeEmbedUrl,
  sanitizePlainText,
  generateVCard,
  validateUploadSignature,
  validateCustomDomainHostname,
} from './security';
import { validateUsername } from './username';
import {
  CreateCollectionSchema,
  normalizeCollectionItems,
  sanitizeMediaOrExternalUrl,
} from './collections';
import { isValidMediaObjectKey } from '../storage/provider';
import { hashPassword, verifyPassword, hashToken } from '../auth/crypto';

test('sanitizeExternalUrl blocks javascript: and data: schemes', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(
    sanitizeExternalUrl('https://instagram.com/framekit'),
    'https://instagram.com/framekit'
  );
});

test('parseSafeEmbedUrl enforces allowlist and normalizes YouTube', () => {
  assert.equal(parseSafeEmbedUrl('https://evil.example/embed/123'), null);
  const yt = parseSafeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.deepEqual(yt, {
    provider: 'youtube',
    embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
  });
});

test('sanitizePlainText removes script tags and HTML', () => {
  const cleaned = sanitizePlainText('<script>alert(1)</script>Hello <b>World</b>');
  assert.equal(cleaned, 'Hello World');
});

test('validateUsername blocks reserved platform handles and invalid syntax', () => {
  assert.equal(validateUsername('admin').valid, false);
  assert.equal(validateUsername('dashboard').valid, false);
  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('Samira_01').normalized, 'samira_01');
  assert.equal(validateUsername('Samira_01').valid, true);
});

test('validateUploadSignature blocks executables and verifies PNG magic bytes', () => {
  const exeCheck = validateUploadSignature(
    new Uint8Array([0x4d, 0x5a, 0x90, 0x00]),
    'application/octet-stream',
    'payload.exe',
    false
  );
  assert.equal(exeCheck.valid, false);

  const validPng = validateUploadSignature(
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]),
    'image/png',
    'photo.png',
    false
  );
  assert.equal(validPng.valid, true);

  const spoofedPng = validateUploadSignature(
    new Uint8Array([0x3c, 0x73, 0x76, 0x67]),
    'image/png',
    'evil.png',
    false
  );
  assert.equal(spoofedPng.valid, false);
});

test('validateCustomDomainHostname rejects loopback and private hosts', () => {
  assert.equal(validateCustomDomainHostname('127.0.0.1'), null);
  assert.equal(validateCustomDomainHostname('localhost'), null);
  assert.equal(validateCustomDomainHostname('links.samira.studio'), 'links.samira.studio');
});

test('generateVCard formats safe vCard 3.0 output', () => {
  const vcf = generateVCard({
    displayName: 'Samira Al-Mansoor',
    email: 'studio@example.com',
    website: 'https://example.com',
  });
  assert.match(vcf, /BEGIN:VCARD/);
  assert.match(vcf, /FN:Samira Al-Mansoor/);
  assert.match(vcf, /END:VCARD/);
});

test('collection validation & sanitization enforce safe slugs and URLs', () => {
  const valid = CreateCollectionSchema.safeParse({
    slug: 'featured-work',
    titleEn: 'Featured Work',
    items: [
      {
        titleEn: '<b>Design System</b>',
        url: 'javascript:alert(1)',
        imageUrl: '/api/media/uploads/user-1/550e8400-e29b-41d4-a716-446655440000.png',
      },
    ],
  });
  assert.equal(valid.success, true);

  const badSlug = CreateCollectionSchema.safeParse({
    slug: 'Bad Slug!',
    titleEn: 'Featured',
  });
  assert.equal(badSlug.success, false);

  assert.equal(sanitizeMediaOrExternalUrl('javascript:alert(1)'), null);
  assert.equal(
    sanitizeMediaOrExternalUrl('/api/media/uploads/u1/550e8400-e29b-41d4-a716-446655440000.webp'),
    '/api/media/uploads/u1/550e8400-e29b-41d4-a716-446655440000.webp'
  );

  if (valid.success) {
    const normalized = normalizeCollectionItems(valid.data.items);
    assert.equal(normalized[0]?.titleEn, 'Design System');
    assert.equal(normalized[0]?.url, null);
  }
});

test('isValidMediaObjectKey prevents path traversal and enforces UUID naming', () => {
  assert.equal(
    isValidMediaObjectKey('uploads/abc-123/550e8400-e29b-41d4-a716-446655440000.png'),
    true
  );
  assert.equal(isValidMediaObjectKey('../secret.png'), false);
  assert.equal(
    isValidMediaObjectKey('uploads/abc-123/550e8400-e29b-41d4-a716-446655440000.svg'),
    false
  );
});

test('password scrypt hashing & token HMAC hashing verify accurately', async () => {
  const hashed = await hashPassword('FramekitStrong2026!');
  assert.equal(await verifyPassword('FramekitStrong2026!', hashed), true);
  assert.equal(await verifyPassword('WrongPassword123', hashed), false);

  const tokenA = hashToken('opaque-session-token');
  const tokenB = hashToken('opaque-session-token');
  assert.equal(tokenA, tokenB);
  assert.equal(tokenA.length, 64);
});
