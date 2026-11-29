export type AnalyticsRange = '7d' | '30d' | '90d';

export function parseAnalyticsRange(raw: string | null | undefined): {
  range: AnalyticsRange;
  days: number;
} {
  if (raw === '7d') return { range: '7d', days: 7 };
  if (raw === '90d') return { range: '90d', days: 90 };
  return { range: '30d', days: 30 };
}

export function getAnalyticsCutoffDate(days: number): Date {
  const safeDays = Math.max(1, Math.min(365, Math.floor(days)));
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - safeDays);
  return d;
}

export interface AnalyticsDailyRow {
  dayUtc: Date | string;
  views: number;
  uniqueVisitors: number;
  linkClicks: number;
  qrScans: number;
  collectionViews: number;
  dropViews: number;
  deviceMobile: number;
  deviceDesktop: number;
  referrerDirect: number;
  referrerSocial: number;
  referrerSearch: number;
  referrerOther: number;
}

export interface AnalyticsSummaryTotals {
  views: number;
  uniqueVisitors: number;
  linkClicks: number;
  qrScans: number;
  collectionViews: number;
  dropViews: number;
  deviceMobile: number;
  deviceDesktop: number;
  referrerDirect: number;
  referrerSocial: number;
  referrerSearch: number;
  referrerOther: number;
}

export function aggregateAnalyticsRows(rows: AnalyticsDailyRow[]): {
  totals: AnalyticsSummaryTotals;
  dailySeries: Array<{
    date: string;
    views: number;
    uniqueVisitors: number;
    linkClicks: number;
    qrScans: number;
    collectionViews: number;
    dropViews: number;
  }>;
} {
  const byDate = new Map<
    string,
    {
      date: string;
      views: number;
      uniqueVisitors: number;
      linkClicks: number;
      qrScans: number;
      collectionViews: number;
      dropViews: number;
    }
  >();

  const totals: AnalyticsSummaryTotals = {
    views: 0,
    uniqueVisitors: 0,
    linkClicks: 0,
    qrScans: 0,
    collectionViews: 0,
    dropViews: 0,
    deviceMobile: 0,
    deviceDesktop: 0,
    referrerDirect: 0,
    referrerSocial: 0,
    referrerSearch: 0,
    referrerOther: 0,
  };

  for (const r of rows) {
    totals.views += r.views;
    totals.uniqueVisitors += r.uniqueVisitors;
    totals.linkClicks += r.linkClicks;
    totals.qrScans += r.qrScans;
    totals.collectionViews += r.collectionViews;
    totals.dropViews += r.dropViews;
    totals.deviceMobile += r.deviceMobile;
    totals.deviceDesktop += r.deviceDesktop;
    totals.referrerDirect += r.referrerDirect;
    totals.referrerSocial += r.referrerSocial;
    totals.referrerSearch += r.referrerSearch;
    totals.referrerOther += r.referrerOther;

    const isoDate =
      typeof r.dayUtc === 'string'
        ? r.dayUtc.slice(0, 10)
        : r.dayUtc.toISOString().slice(0, 10);

    const existing = byDate.get(isoDate) ?? {
      date: isoDate,
      views: 0,
      uniqueVisitors: 0,
      linkClicks: 0,
      qrScans: 0,
      collectionViews: 0,
      dropViews: 0,
    };

    existing.views += r.views;
    existing.uniqueVisitors += r.uniqueVisitors;
    existing.linkClicks += r.linkClicks;
    existing.qrScans += r.qrScans;
    existing.collectionViews += r.collectionViews;
    existing.dropViews += r.dropViews;

    byDate.set(isoDate, existing);
  }

  const dailySeries = Array.from(byDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return { totals, dailySeries };
}
