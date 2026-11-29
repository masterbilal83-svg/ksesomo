import test from 'node:test';
import assert from 'node:assert/strict';
import { switchLocalePath, buildAlternateUrls } from './routing';

test('switchLocalePath preserves public profile route across locales', () => {
  assert.equal(switchLocalePath('/ar/u/samira', 'en'), '/en/u/samira');
  assert.equal(switchLocalePath('/en/u/samira', 'ar'), '/ar/u/samira');
});

test('switchLocalePath preserves Drop slug, query string, and hash', () => {
  assert.equal(
    switchLocalePath('/ar/u/samira/drops/summer-project', 'en', '?ref=ig', '#rsvp'),
    '/en/u/samira/drops/summer-project?ref=ig#rsvp'
  );
  assert.equal(
    switchLocalePath('/ar/pricing', 'en', '?plan=plus'),
    '/en/pricing?plan=plus'
  );
});

test('buildAlternateUrls generates hreflang alternates for en and ar', () => {
  const urls = buildAlternateUrls('https://framekit.example', '/u/samira');
  assert.equal(urls.en, 'https://framekit.example/en/u/samira');
  assert.equal(urls.ar, 'https://framekit.example/ar/u/samira');
});
