import React, { useMemo } from 'react';
import {
  BarChart3,
  Building2,
  CalendarRange,
  GraduationCap,
  TrendingUp,
} from 'lucide-react';
import type { AcademicYear, MembershipApplication } from '../../types';

interface AdminChartsProps {
  applications: MembershipApplication[];
}

const YEAR_ORDER: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Graduate / MSc',
];

const CARD_CLASS =
  'admin-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_28px_-18px_rgba(11,31,59,0.25)] sm:p-6';

const CHART_ICON_WRAP =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#3B8BFF]';

export const AdminCharts: React.FC<AdminChartsProps> = ({ applications }) => {
  // 1. Membership by Department
  const departmentCounts = useMemo(() => {
    const map = new Map<string, number>();
    applications.forEach((app) => {
      const key = app.department || 'Unspecified';
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [applications]);

  const maxDeptCount = Math.max(1, ...departmentCounts.map((d) => d.count));

  // 2. Membership by Academic Year
  const yearCounts = useMemo(() => {
    return YEAR_ORDER.map((year) => ({
      year,
      short: year
        .replace(' Year', ' Yr')
        .replace('1st Yr', '1st')
        .replace('2nd Yr', '2nd')
        .replace('3rd Yr', '3rd')
        .replace('4th Yr', '4th')
        .replace('5th Yr', '5th')
        .replace('Graduate / MSc', 'Grad'),
      count: applications.filter((app) => app.academicYear === year).length,
    }));
  }, [applications]);

  const maxYearCount = Math.max(1, ...yearCounts.map((y) => y.count));

  // 3. Application Status Distribution
  const statusStats = useMemo(() => {
    const approved = applications.filter((a) => a.status === 'Approved').length;
    const pending = applications.filter((a) => a.status === 'Pending').length;
    const rejected = applications.filter((a) => a.status === 'Rejected').length;
    const total = Math.max(1, applications.length);
    return {
      total: applications.length,
      items: [
        { label: 'Approved', count: approved, pct: (approved / total) * 100, color: '#10B981' },
        { label: 'Pending', count: pending, pct: (pending / total) * 100, color: '#3B8BFF' },
        { label: 'Rejected', count: rejected, pct: (rejected / total) * 100, color: '#F43F5E' },
      ],
    };
  }, [applications]);

  // 4. Membership Growth Timeline (grouped by YYYY-MM)
  const growthSeries = useMemo(() => {
    const map = new Map<string, number>();
    applications.forEach((app) => {
      const date = new Date(app.submittedAt);
      if (Number.isNaN(date.getTime())) return;
      const ym = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      map.set(ym, (map.get(ym) ?? 0) + 1);
    });
    const sorted = Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    let cumulative = 0;
    return sorted.map(([month, added]) => {
      cumulative += added;
      const [y, m] = month.split('-');
      const label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      return { month: label, added, cumulative };
    });
  }, [applications]);

  // Donut stroke math
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {/* Chart 1: Membership by Department */}
      <div className={CARD_CLASS}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className={CHART_ICON_WRAP}>
              <Building2 className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-base font-extrabold text-[#0B1F3B]">
                Applications by Department
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Live distribution across JJU departments
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-lg bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-bold text-[#0B1F3B] ring-1 ring-slate-200/70">
            {applications.length} Total
          </span>
        </div>

        <div className="mt-5 space-y-3.5">
          {departmentCounts.length === 0 ? (
            <p className="rounded-xl bg-[#F8FAFD] px-4 py-6 text-center text-sm text-slate-500">
              No applicant records yet.
            </p>
          ) : (
            departmentCounts.map((item) => {
              const widthPct = Math.max(4, Math.round((item.count / maxDeptCount) * 100));
              return (
                <div key={item.label}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                    <span className="truncate font-semibold text-[#0B1F3B]">{item.label}</span>
                    <span className="shrink-0 rounded-md bg-[#EEF5FF] px-2 py-0.5 text-[10px] font-bold text-[#3B8BFF]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5FA]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#3B8BFF] to-[#2F6BD8] transition-all duration-700 ease-out"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chart 2: Application Status Distribution (SVG Donut) */}
      <div className={CARD_CLASS}>
        <div className="flex items-start gap-3">
          <span className={CHART_ICON_WRAP}>
            <BarChart3 className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-extrabold text-[#0B1F3B]">
              Application Status Distribution
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Breakdown of Approved, Pending and Rejected
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#F1F5FA" strokeWidth="16" />
              {statusStats.total > 0 &&
                statusStats.items.map((item) => {
                  if (item.count === 0) return null;
                  const segLength = (item.pct / 100) * circumference;
                  const dashOffset = -offsetAcc;
                  offsetAcc += segLength;
                  return (
                    <circle
                      key={item.label}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={item.color}
                      strokeWidth="16"
                      strokeLinecap="butt"
                      strokeDasharray={`${segLength} ${circumference}`}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-700"
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-3xl font-extrabold leading-none text-[#0B1F3B]">
                {statusStats.total}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-slate-500">Applicants</span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-2.5">
            {statusStats.items.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFD] px-3.5 py-2.5"
              >
                <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-[#0B1F3B]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
                <span className="shrink-0 text-sm font-bold text-[#0B1F3B]">
                  {item.count}{' '}
                  <span className="text-[11px] font-medium text-slate-500">
                    ({statusStats.total ? Math.round(item.pct) : 0}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart 3: Membership by Academic Year */}
      <div className={CARD_CLASS}>
        <div className="flex items-start gap-3">
          <span className={CHART_ICON_WRAP}>
            <GraduationCap className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-extrabold text-[#0B1F3B]">
              Membership by Academic Year
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">Student year representation</p>
          </div>
        </div>

        <div className="mt-6 flex h-48 items-end justify-between gap-2 border-b border-slate-200 pb-2 pt-4">
          {yearCounts.map((item) => {
            const heightPct =
              item.count === 0 ? 4 : Math.max(14, Math.round((item.count / maxYearCount) * 100));
            return (
              <div
                key={item.year}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-[11px] font-bold text-[#0B1F3B]">{item.count}</span>
                <div className="flex w-full max-w-[44px] flex-1 items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-700 ease-out ${
                      item.count > 0
                        ? 'bg-gradient-to-t from-[#0B1F3B] to-[#3B8BFF] hover:from-[#3B8BFF] hover:to-[#6FB0FF]'
                        : 'bg-slate-200'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${item.year}: ${item.count}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between gap-2 text-center">
          {yearCounts.map((item) => (
            <span
              key={item.year}
              className="flex-1 truncate text-[11px] font-semibold text-slate-500"
              title={item.year}
            >
              {item.short}
            </span>
          ))}
        </div>
      </div>

      {/* Chart 4: Cumulative Membership Growth */}
      <div className={CARD_CLASS}>
        <div className="flex items-start gap-3">
          <span className={CHART_ICON_WRAP}>
            <TrendingUp className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-extrabold text-[#0B1F3B]">
              Membership Growth
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">Cumulative applications over time</p>
          </div>
        </div>

        {growthSeries.length === 0 ? (
          <div className="mt-5 flex flex-col items-center rounded-xl bg-[#F8FAFD] px-4 py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#3B8BFF]">
              <CalendarRange className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-bold text-[#0B1F3B]">No timeline data yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Timestamped applications will draw the growth curve here.
            </p>
          </div>
        ) : (
          <div className="mt-5">
            {(() => {
              const maxCum = Math.max(1, ...growthSeries.map((g) => g.cumulative));
              const svgW = 420;
              const svgH = 170;
              const padX = 26;
              const padY = 22;
              const innerW = svgW - padX * 2;
              const innerH = svgH - padY * 2;

              const points = growthSeries.map((pt, i) => {
                const x =
                  growthSeries.length === 1
                    ? svgW / 2
                    : padX + (i / (growthSeries.length - 1)) * innerW;
                const y = padY + innerH - (pt.cumulative / maxCum) * innerH;
                return { x, y, ...pt };
              });

              const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
              const areaPath =
                points.length > 0
                  ? `M ${points[0].x},${padY + innerH} ` +
                    points.map((p) => `L ${p.x},${p.y}`).join(' ') +
                    ` L ${points[points.length - 1].x},${padY + innerH} Z`
                  : '';

              const labelEvery = Math.max(1, Math.ceil(points.length / 5));

              return (
                <div>
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full overflow-visible">
                    <defs>
                      <linearGradient id="admin-growth-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3B8BFF" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#3B8BFF" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    {[0, 0.5, 1].map((ratio) => (
                      <line
                        key={ratio}
                        x1={padX}
                        y1={padY + innerH * ratio}
                        x2={svgW - padX}
                        y2={padY + innerH * ratio}
                        stroke="#E8EEF6"
                        strokeWidth="1"
                        strokeDasharray={ratio === 1 ? undefined : '4 4'}
                      />
                    ))}
                    {points.length > 1 && (
                      <>
                        <path d={areaPath} fill="url(#admin-growth-fill)" />
                        <polyline
                          fill="none"
                          stroke="#3B8BFF"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={polyline}
                        />
                      </>
                    )}
                    {points.map((p) => (
                      <g key={p.month}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="5"
                          fill="#0B1F3B"
                          stroke="#FFFFFF"
                          strokeWidth="2.5"
                        />
                        <text
                          x={p.x}
                          y={p.y - 11}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="700"
                          fill="#0B1F3B"
                        >
                          {p.cumulative}
                        </text>
                      </g>
                    ))}
                  </svg>
                  <div className="mt-1 flex justify-between gap-1 px-2 text-[10px] font-medium text-slate-500">
                    {growthSeries.map((pt, index) =>
                      index % labelEvery === 0 || index === growthSeries.length - 1 ? (
                        <span key={pt.month} className="flex flex-col items-center">
                          <span>{pt.month}</span>
                          <span className="text-[9px] font-bold text-[#3B8BFF]">+{pt.added}</span>
                        </span>
                      ) : null
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
