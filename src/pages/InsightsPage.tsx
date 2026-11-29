import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { CATEGORIES, getCategoryById } from '../utils/constants';
import { formatINR, formatDate } from '../utils/format';
import EmptyState from '../components/EmptyState';

export default function InsightsPage() {
  const [monthOffset, setMonthOffset] = useState(0);

  const monthDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);

  const monthStr = useMemo(() => {
    const y = monthDate.getFullYear();
    const m = String(monthDate.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }, [monthDate]);

  const monthLabel = useMemo(() => {
    return monthDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }, [monthDate]);

  // Get month start/end
  const startDate = `${monthStr}-01`;
  const endDate = useMemo(() => {
    const d = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
    return `${monthStr}-${String(d.getDate()).padStart(2, '0')}`;
  }, [monthStr, monthDate]);

  const entries = useLiveQuery(async () => {
    return db.entries
      .where('date')
      .between(startDate, endDate, true, true)
      .toArray();
  }, [startDate, endDate]);

  // Category breakdown
  const categoryData = useMemo(() => {
    if (!entries?.length) return [];
    const map = new Map<string, number>();
    for (const e of entries) {
      map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    }
    return Array.from(map.entries())
      .map(([id, amount]) => ({
        category: getCategoryById(id),
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [entries]);

  // Daily spending
  const dailyData = useMemo(() => {
    if (!entries?.length) return [];
    const map = new Map<string, number>();
    for (const e of entries) {
      map.set(e.date, (map.get(e.date) ?? 0) + e.amount);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, amount]) => ({ date, amount }));
  }, [entries]);

  // Previous month for comparison
  const prevMonthStr = useMemo(() => {
    const d = new Date(monthDate);
    d.setMonth(d.getMonth() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }, [monthDate]);

  const prevEntries = useLiveQuery(async () => {
    const pStart = `${prevMonthStr}-01`;
    const pEnd = (() => {
      const d = new Date(monthDate.getFullYear(), monthDate.getMonth(), 0);
      return `${prevMonthStr}-${String(d.getDate()).padStart(2, '0')}`;
    })();
    return db.entries.where('date').between(pStart, pEnd, true, true).toArray();
  }, [prevMonthStr]);

  // Last 6 months trend data for Month-over-Month line chart
  const sixMonthsData = useLiveQuery(async () => {
    const months: { label: string; total: number; key: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(monthDate);
      d.setMonth(d.getMonth() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const start = `${y}-${m}-01`;
      const lastDay = new Date(y, d.getMonth() + 1, 0).getDate();
      const end = `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
      const mEntries = await db.entries.where('date').between(start, end, true, true).toArray();
      const mTotal = mEntries.reduce((s, e) => s + e.amount, 0);
      months.push({
        label: d.toLocaleDateString('en-IN', { month: 'short' }),
        total: mTotal,
        key: `${y}-${m}`,
      });
    }
    return months;
  }, [monthDate]);

  const total = useMemo(() => entries?.reduce((s, e) => s + e.amount, 0) ?? 0, [entries]);
  const prevTotal = useMemo(() => prevEntries?.reduce((s, e) => s + e.amount, 0) ?? 0, [prevEntries]);
  const avgDaily = dailyData.length > 0 ? total / dailyData.length : 0;
  const topCategory = categoryData[0]?.category.name ?? '-';
  const txCount = entries?.length ?? 0;

  // Donut chart
  const donutSize = 160;
  const donutRadius = 60;
  const donutStroke = 24;

  const donutSegments = useMemo(() => {
    if (total === 0) return [];
    let offset = 0;
    const circumference = 2 * Math.PI * donutRadius;
    return categoryData.map((d) => {
      const pct = d.amount / total;
      const dash = pct * circumference;
      const segment = { ...d, dash, gap: circumference - dash, offset, pct };
      offset += dash;
      return segment;
    });
  }, [categoryData, total]);

  // Bar chart
  const maxDaily = useMemo(() => Math.max(...dailyData.map((d) => d.amount), 1), [dailyData]);
  const barChartHeight = 120;
  const barChartWidth = Math.max(dailyData.length * 24, 300);

  return (
    <div className="min-h-screen pb-[60px]">
      {/* Month selector */}
      <div className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          onClick={() => setMonthOffset((p) => p - 1)}
          className="p-2 rounded-lg text-muted hover:text-text dark:text-[#8B8A83] dark:hover:text-[#E8E6DC] focus:outline-none focus:ring-2 focus:ring-accent"
          aria-label="Previous month"
        >
          <ChevronLeft size={20} strokeWidth={1.5} />
        </button>
        <h2 className="text-base font-serif font-medium text-text dark:text-[#E8E6DC]">
          {monthLabel}
        </h2>
        <button
          type="button"
          onClick={() => setMonthOffset((p) => Math.min(p + 1, 0))}
          disabled={monthOffset >= 0}
          className="p-2 rounded-lg text-muted hover:text-text dark:text-[#8B8A83] disabled:opacity-30 focus:outline-none focus:ring-2 focus:ring-accent"
          aria-label="Next month"
        >
          <ChevronRight size={20} strokeWidth={1.5} />
        </button>
      </div>

      {!entries?.length ? (
        <EmptyState message="No entries this month." />
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 gap-px mx-4 rounded-lg overflow-hidden border border-hairline dark:border-dark-hairline">
            {[
              { label: 'Total', value: formatINR(total) },
              { label: 'Daily avg', value: formatINR(Math.round(avgDaily)) },
              { label: 'Top category', value: topCategory },
              { label: 'Transactions', value: String(txCount) },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-surface dark:bg-dark-surface px-3 py-2.5"
              >
                <div className="text-xs text-muted dark:text-[#8B8A83]">{stat.label}</div>
                <div className="text-sm font-medium tabular-nums text-text dark:text-[#E8E6DC] mt-0.5">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* Donut chart */}
          <div className="px-4 py-4">
            <h3 className="text-sm font-serif font-medium text-text dark:text-[#E8E6DC] mb-3">
              By category
            </h3>
            <div className="flex items-start gap-4">
              <svg
                width={donutSize}
                height={donutSize}
                viewBox={`0 0 ${donutSize} ${donutSize}`}
                className="flex-shrink-0"
              >
                {donutSegments.map((seg, i) => (
                  <circle
                    key={seg.category.id}
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    fill="none"
                    stroke={seg.category.color}
                    strokeWidth={donutStroke}
                    strokeDasharray={`${seg.dash} ${seg.gap}`}
                    strokeDashoffset={-seg.offset}
                    transform={`rotate(-90 ${donutSize / 2} ${donutSize / 2})`}
                  />
                ))}
                <text
                  x={donutSize / 2}
                  y={donutSize / 2 - 4}
                  textAnchor="middle"
                  className="text-xs fill-muted dark:fill-[#8B8A83]"
                >
                  Total
                </text>
                <text
                  x={donutSize / 2}
                  y={donutSize / 2 + 12}
                  textAnchor="middle"
                  className="text-sm font-medium tabular-nums fill-text dark:fill-[#E8E6DC]"
                >
                  {formatINR(total)}
                </text>
              </svg>
              <div className="flex-1 space-y-1.5 min-w-0">
                {categoryData.map((d) => (
                  <div key={d.category.id} className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: d.category.color }}
                    />
                    <span className="text-xs text-muted dark:text-[#8B8A83] truncate flex-1">
                      {d.category.name}
                    </span>
                    <span className="text-xs tabular-nums text-text dark:text-[#E8E6DC]">
                      {formatINR(d.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bar chart */}
          <div className="px-4 py-4">
            <h3 className="text-sm font-serif font-medium text-text dark:text-[#E8E6DC] mb-3">
              Daily spending
            </h3>
            <div className="overflow-x-auto">
              <svg
                width={barChartWidth}
                height={barChartHeight + 24}
                viewBox={`0 0 ${barChartWidth} ${barChartHeight + 24}`}
              >
                {dailyData.map((d, i) => {
                  const barH = (d.amount / maxDaily) * barChartHeight;
                  const x = i * 24 + 4;
                  const barW = 16;
                  return (
                    <g key={d.date}>
                      <rect
                        x={x}
                        y={barChartHeight - barH}
                        width={barW}
                        height={barH}
                        rx={2}
                        fill="var(--color-accent)"
                        opacity={0.75}
                      />
                      <text
                        x={x + barW / 2}
                        y={barChartHeight + 14}
                        textAnchor="middle"
                        className="text-[9px] fill-muted dark:fill-[#8B8A83]"
                      >
                        {d.date.split('-')[2]}
                      </text>
                      {barH > 16 && (
                        <text
                          x={x + barW / 2}
                          y={barChartHeight - barH - 4}
                          textAnchor="middle"
                          className="text-[8px] tabular-nums fill-muted dark:fill-[#8B8A83]"
                        >
                          {d.amount >= 1000
                            ? `${(d.amount / 1000).toFixed(1)}k`
                            : d.amount}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Month-over-month line chart */}
          <div className="px-4 py-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-serif font-medium text-text dark:text-[#E8E6DC]">
                Month-over-month trend
              </h3>
              {prevTotal > 0 && (
                <span
                  className={`text-xs tabular-nums font-medium ${
                    total > prevTotal ? 'text-pending' : 'text-paid'
                  }`}
                >
                  {total > prevTotal ? '+' : ''}
                  {(((total - prevTotal) / prevTotal) * 100).toFixed(0)}% vs last month
                </span>
              )}
            </div>

            {sixMonthsData && sixMonthsData.length > 0 && (
              <div className="rounded-lg border border-hairline dark:border-dark-hairline bg-surface dark:bg-dark-surface p-3">
                {(() => {
                  const chartW = 300;
                  const chartH = 100;
                  const padX = 24;
                  const padY = 20;
                  const maxVal = Math.max(...sixMonthsData.map((d) => d.total), 1);
                  const stepX = (chartW - 2 * padX) / (sixMonthsData.length - 1);

                  const points = sixMonthsData.map((d, i) => {
                    const x = padX + i * stepX;
                    const y = chartH - padY - (d.total / maxVal) * (chartH - 2 * padY);
                    return { x, y, ...d };
                  });

                  const pathD = points.reduce(
                    (acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
                    ''
                  );

                  return (
                    <svg
                      width="100%"
                      height={chartH + 16}
                      viewBox={`0 0 ${chartW} ${chartH + 16}`}
                      className="overflow-visible"
                    >
                      {/* Baseline */}
                      <line
                        x1={padX}
                        y1={chartH - padY}
                        x2={chartW - padX}
                        y2={chartH - padY}
                        stroke="var(--color-hairline)"
                        strokeWidth={1}
                      />

                      {/* Trend line */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke="var(--color-accent)"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Points and direct labels */}
                      {points.map((p) => (
                        <g key={p.key}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={3.5}
                            fill="var(--color-accent)"
                          />
                          {p.total > 0 && (
                            <text
                              x={p.x}
                              y={p.y - 7}
                              textAnchor="middle"
                              className="text-[9px] tabular-nums font-medium fill-text dark:fill-[#E8E6DC]"
                            >
                              {p.total >= 1000
                                ? `${(p.total / 1000).toFixed(1)}k`
                                : p.total}
                            </text>
                          )}
                          <text
                            x={p.x}
                            y={chartH + 8}
                            textAnchor="middle"
                            className="text-[10px] fill-muted dark:fill-[#8B8A83]"
                          >
                            {p.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  );
                })()}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
