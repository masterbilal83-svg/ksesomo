'use client';

import { useState } from 'react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import type {
  AnalyticsRange,
  AnalyticsSummaryTotals,
} from '@/lib/analytics/summary-helpers';

interface DailyPoint {
  date: string;
  views: number;
  uniqueVisitors: number;
  linkClicks: number;
  qrScans: number;
  collectionViews: number;
  dropViews: number;
}

interface AnalyticsDashboardProps {
  locale: Locale;
  dict: Dictionary;
  initialRange: AnalyticsRange;
  initialTotals: AnalyticsSummaryTotals;
  initialDailySeries: DailyPoint[];
  isAuthenticated: boolean;
}

export function AnalyticsDashboard({
  locale,
  dict,
  initialRange,
  initialTotals,
  initialDailySeries,
  isAuthenticated,
}: AnalyticsDashboardProps) {
  const [range, setRange] = useState<AnalyticsRange>(initialRange);
  const [totals, setTotals] = useState<AnalyticsSummaryTotals>(initialTotals);
  const [dailySeries, setDailySeries] = useState<DailyPoint[]>(initialDailySeries);
  const [loading, setLoading] = useState(false);

  const isAr = locale === 'ar';

  async function selectRange(nextRange: AnalyticsRange) {
    setRange(nextRange);
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/summary?range=${nextRange}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        totals: AnalyticsSummaryTotals | null;
        dailySeries: DailyPoint[];
      };
      if (data.totals) {
        setTotals(data.totals);
        setDailySeries(data.dailySeries || []);
      }
    } finally {
      setLoading(false);
    }
  }

  const maxViews = Math.max(1, ...dailySeries.map((d) => d.views));
  const totalDevices = totals.deviceMobile + totals.deviceDesktop;
  const totalReferrers =
    totals.referrerDirect +
    totals.referrerSocial +
    totals.referrerSearch +
    totals.referrerOther;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            {dict.analytics.heading}
          </h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400">{dict.analytics.subheading}</p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1">
          {(['7d', '30d', '90d'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => selectRange(opt)}
              aria-pressed={range === opt}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                range === opt
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt === '7d'
                ? isAr
                  ? '٧ أيام'
                  : '7 days'
                : opt === '30d'
                  ? isAr
                    ? '٣٠ يوماً'
                    : '30 days'
                  : isAr
                    ? '٩٠ يوماً'
                    : '90 days'}
            </button>
          ))}
        </div>
      </div>

      {/* 6 KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: dict.analytics.views, value: totals.views },
          { label: dict.analytics.uniqueVisitors, value: totals.uniqueVisitors },
          { label: dict.analytics.linkClicks, value: totals.linkClicks },
          { label: dict.analytics.qrScans, value: totals.qrScans },
          {
            label: isAr ? 'زيارات المجموعات' : 'Collection Views',
            value: totals.collectionViews,
          },
          {
            label: isAr ? 'زيارات الـ Drops' : 'Drop Views',
            value: totals.dropViews,
          },
        ].map((stat, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-1"
          >
            <p className="text-xs text-slate-500 dark:text-zinc-400">{stat.label}</p>
            <p className="text-2xl font-bold font-tabular text-slate-900 dark:text-zinc-100">
              {loading ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      {dailySeries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900 dark:text-zinc-100">
            {dict.analytics.emptyState}
          </p>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-lg mx-auto">
            {dict.analytics.privacyNote}
          </p>
        </div>
      ) : (
        <>
          {/* Daily Trend Bars + Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {isAr ? 'النشاط اليومي (UTC)' : 'Daily Profile Views (UTC)'}
                </h2>
                <span className="text-xs text-slate-500 dark:text-zinc-400 font-tabular">
                  {dailySeries.length} {isAr ? 'يوم نشط' : 'active days'}
                </span>
              </div>

              <div className="h-44 flex items-end gap-1.5 pt-4 border-b border-slate-100 dark:border-zinc-800">
                {dailySeries.slice(-30).map((point) => {
                  const pct = Math.max(4, Math.round((point.views / maxViews) * 100));
                  return (
                    <div
                      key={point.date}
                      className="flex-1 flex flex-col items-center justify-end gap-1 group min-w-[6px]"
                      title={`${point.date}: ${point.views} views, ${point.linkClicks} clicks`}
                    >
                      <div
                        style={{ height: `${pct}%` }}
                        className="w-full max-w-[24px] rounded-t bg-indigo-600/85 dark:bg-indigo-500/85 group-hover:bg-indigo-700 transition-colors"
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 font-tabular">
                <span>{dailySeries[0]?.date}</span>
                <span>{dailySeries[dailySeries.length - 1]?.date}</span>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-5">
              <div className="space-y-2.5">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {isAr ? 'الأجهزة' : 'Devices'}
                </h2>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-zinc-400">
                      {isAr ? 'الهاتف' : 'Mobile'}
                    </span>
                    <span className="font-semibold font-tabular">
                      {totals.deviceMobile}
                      {totalDevices > 0
                        ? ` (${Math.round((totals.deviceMobile / totalDevices) * 100)}%)`
                        : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-zinc-400">
                      {isAr ? 'سطح المكتب' : 'Desktop'}
                    </span>
                    <span className="font-semibold font-tabular">
                      {totals.deviceDesktop}
                      {totalDevices > 0
                        ? ` (${Math.round((totals.deviceDesktop / totalDevices) * 100)}%)`
                        : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-zinc-800">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {isAr ? 'مصادر الزيارة' : 'Referrer Categories'}
                </h2>
                <div className="space-y-2 text-xs">
                  {[
                    { label: isAr ? 'مباشر' : 'Direct', val: totals.referrerDirect },
                    { label: isAr ? 'اجتماعي' : 'Social', val: totals.referrerSocial },
                    { label: isAr ? 'محركات البحث' : 'Search', val: totals.referrerSearch },
                    { label: isAr ? 'أخرى' : 'Other', val: totals.referrerOther },
                  ].map((refRow) => (
                    <div key={refRow.label} className="flex justify-between">
                      <span className="text-slate-600 dark:text-zinc-400">{refRow.label}</span>
                      <span className="font-semibold font-tabular">
                        {refRow.val}
                        {totalReferrers > 0
                          ? ` (${Math.round((refRow.val / totalReferrers) * 100)}%)`
                          : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Daily UTC Table */}
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">Date (UTC)</th>
                  <th className="py-3 px-4 text-end font-semibold">{dict.analytics.views}</th>
                  <th className="py-3 px-4 text-end font-semibold">
                    {dict.analytics.uniqueVisitors}
                  </th>
                  <th className="py-3 px-4 text-end font-semibold">{dict.analytics.linkClicks}</th>
                  <th className="py-3 px-4 text-end font-semibold">{dict.analytics.qrScans}</th>
                  <th className="py-3 px-4 text-end font-semibold">
                    {isAr ? 'الـ Drops' : 'Drops'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...dailySeries].reverse().map((row) => (
                  <tr key={row.date} className="border-b border-slate-100 dark:border-zinc-800/60">
                    <td className="py-2.5 px-4 font-tabular">{row.date}</td>
                    <td className="py-2.5 px-4 text-end font-tabular">{row.views}</td>
                    <td className="py-2.5 px-4 text-end font-tabular">{row.uniqueVisitors}</td>
                    <td className="py-2.5 px-4 text-end font-tabular">{row.linkClicks}</td>
                    <td className="py-2.5 px-4 text-end font-tabular">{row.qrScans}</td>
                    <td className="py-2.5 px-4 text-end font-tabular">{row.dropViews}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
