import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregateAnalyticsRows, parseAnalyticsRange } from './summary-helpers';

test('parseAnalyticsRange maps 7d, 30d, and 90d strictly', () => {
  assert.deepEqual(parseAnalyticsRange('7d'), { range: '7d', days: 7 });
  assert.deepEqual(parseAnalyticsRange('90d'), { range: '90d', days: 90 });
  assert.deepEqual(parseAnalyticsRange('30d'), { range: '30d', days: 30 });
  assert.deepEqual(parseAnalyticsRange('invalid'), { range: '30d', days: 30 });
});

test('aggregateAnalyticsRows sums KPIs and merges daily series across profile and drops', () => {
  const { totals, dailySeries } = aggregateAnalyticsRows([
    {
      dayUtc: new Date('2026-11-28T00:00:00.000Z'),
      views: 10,
      uniqueVisitors: 7,
      linkClicks: 4,
      qrScans: 1,
      collectionViews: 2,
      dropViews: 0,
      deviceMobile: 6,
      deviceDesktop: 4,
      referrerDirect: 5,
      referrerSocial: 4,
      referrerSearch: 1,
      referrerOther: 0,
    },
    {
      dayUtc: new Date('2026-11-28T00:00:00.000Z'),
      views: 0,
      uniqueVisitors: 2,
      linkClicks: 1,
      qrScans: 0,
      collectionViews: 0,
      dropViews: 5,
      deviceMobile: 3,
      deviceDesktop: 2,
      referrerDirect: 2,
      referrerSocial: 3,
      referrerSearch: 0,
      referrerOther: 0,
    },
    {
      dayUtc: new Date('2026-11-27T00:00:00.000Z'),
      views: 4,
      uniqueVisitors: 3,
      linkClicks: 2,
      qrScans: 1,
      collectionViews: 1,
      dropViews: 1,
      deviceMobile: 2,
      deviceDesktop: 2,
      referrerDirect: 4,
      referrerSocial: 0,
      referrerSearch: 0,
      referrerOther: 0,
    },
  ]);

  assert.equal(totals.views, 14);
  assert.equal(totals.uniqueVisitors, 12);
  assert.equal(totals.linkClicks, 7);
  assert.equal(totals.qrScans, 2);
  assert.equal(totals.collectionViews, 3);
  assert.equal(totals.dropViews, 6);
  assert.equal(totals.deviceMobile, 11);
  assert.equal(totals.deviceDesktop, 8);
  assert.equal(totals.referrerSocial, 7);

  assert.equal(dailySeries.length, 2);
  assert.equal(dailySeries[0]?.date, '2026-11-27');
  assert.equal(dailySeries[1]?.date, '2026-11-28');
  assert.equal(dailySeries[1]?.dropViews, 5);
});
