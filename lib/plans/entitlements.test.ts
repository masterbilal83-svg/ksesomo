import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAddBlock,
  canCreateDrop,
  canUploadMedia,
  canUseThemeMinPlan,
  formatMinorCurrency,
  getPlanQuotas,
} from './entitlements';

test('entitlement quota checks enforce FREE vs PLUS vs PRO limits', () => {
  assert.equal(canAddBlock('FREE', 7), true);
  assert.equal(canAddBlock('FREE', 8), false);
  assert.equal(canAddBlock('PLUS', 23), true);
  assert.equal(canCreateDrop('FREE', 2), false);
  assert.equal(canCreateDrop('PRO', 20), true);
  assert.equal(canUseThemeMinPlan('FREE', 'PLUS'), false);
  assert.equal(canUseThemeMinPlan('PRO', 'PLUS'), true);
  assert.equal(canUploadMedia('FREE', 24 * 1024 * 1024, 2 * 1024 * 1024), false);
  assert.equal(getPlanQuotas('FREE').customDomainAllowed, false);
  assert.equal(getPlanQuotas('PRO').customDomainAllowed, true);
});

test('formatMinorCurrency formats integer minor units without floating-point errors', () => {
  assert.equal(formatMinorCurrency(399, 'USD', 'en'), '$3.99');
  assert.equal(formatMinorCurrency(0, 'USD', 'en'), '$0');
  assert.match(formatMinorCurrency(899, 'USD', 'ar'), /٨٫٩٩|8\.99/);
});
