import React, { useMemo } from 'react';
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
      short: year.replace(' Year', ' Yr').replace('Graduate / MSc', 'Grad'),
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
        { label: 'Approved', count: approved, pct: (approved / total) * 100, color: '#16A34A' },
        { label: 'Pending', count: pending, pct: (pending / total) * 100, color: '#3B8BFF' },
        { label: 'Rejected', count: rejected, pct: (rejected / total) * 100, color: '#DC2626' },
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
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Chart 1: Membership by Department */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0B1F3B]">Applications by Department</h3>
            <p className="text-xs text-[#5B6B7F]">Live distribution across JJU departments</p>
          </div>
          <span className="rounded-lg bg-[#F6F8FB] px-2.5 py-1 text-xs font-semibold text-[#0B1F3B]">
            {applications.length} Total
          </span>
        </div>

        <div className="mt-5 space-y-3">
          {departmentCounts.length === 0 ? (
            <p className="text-sm text-[#5B6B7F]">No applicant records yet.</p>
          ) : (
            departmentCounts.map((item) => {
              const widthPct = Math.round((item.count / maxDeptCount) * 100);
              return (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-[#0B1F3B] pr-2">{item.label}</span>
                    <span className="font-bold text-[#3B8BFF]">{item.count}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F6F8FB]">
                    <div
                      className="h-full rounded-full bg-[#3B8BFF] transition-all duration-500"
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
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <h3 className="text-base font-bold text-[#0B1F3B]">Application Status Distribution</h3>
          <p className="text-xs text-[#5B6B7F]">Breakdown of Approved, Pending, and Rejected</p>
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#F6F8FB"
                strokeWidth="18"
              />
              {statusStats.total > 0 &&
                statusStats.items.map((item) => {
                  const segLength = (item.pct / 100) * circumference;
                  const dashOffset = -offsetAcc;
                  offsetAcc += segLength;
                  if (item.count === 0) return null;
                  return (
                    <circle
                      key={item.label}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={item.color}
                      strokeWidth="18"
                      strokeDasharray={`${segLength} ${circumference}`}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-2xl font-extrabold text-[#0B1F3B]">
                {statusStats.total}
              </span>
              <span className="text-[11px] font-medium text-[#5B6B7F]">Applicants</span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-3">
            {statusStats.items.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl border border-neutral-100 bg-[#F6F8FB]/60 px-3.5 py-2.5"
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-[#0B1F3B]">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
                <span className="text-sm font-bold text-[#0B1F3B]">
                  {item.count}{' '}
                  <span className="text-xs font-normal text-[#5B6B7F]">
                    ({statusStats.total ? Math.round(item.pct) : 0}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart 3: Membership by Academic Year */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <h3 className="text-base font-bold text-[#0B1F3B]">Membership by Academic Year</h3>
          <p className="text-xs text-[#5B6B7F]">Student year representation</p>
        </div>

        <div className="mt-6 flex h-48 items-end justify-between gap-2 border-b border-neutral-200 pb-2 pt-4">
          {yearCounts.map((item) => {
            const heightPct = item.count === 0 ? 4 : Math.max(12, Math.round((item.count / maxYearCount) * 100));
            return (
              <div key={item.year} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-bold text-[#0B1F3B]">{item.count}</span>
                <div className="flex w-full max-w-[44px] flex-1 items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      item.count > 0 ? 'bg-[#0B1F3B] hover:bg-[#3B8BFF]' : 'bg-neutral-200'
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
            <span key={item.year} className="flex-1 text-[11px] font-medium text-[#5B6B7F]">
              {item.short}
            </span>
          ))}
        </div>
      </div>

      {/* Chart 4: Cumulative Membership Growth */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <h3 className="text-base font-bold text-[#0B1F3B]">Membership Growth</h3>
          <p className="text-xs text-[#5B6B7F]">Cumulative applications over time (localStorage)</p>
        </div>

        {growthSeries.length === 0 ? (
          <p className="mt-8 text-sm text-[#5B6B7F]">No timestamped application data yet.</p>
        ) : (
          <div className="mt-5">
            {(() => {
              const maxCum = Math.max(1, ...growthSeries.map((g) => g.cumulative));
              const svgW = 420;
              const svgH = 160;
              const padX = 24;
              const padY = 20;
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

              return (
                <div>
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full overflow-visible">
                    <line
                      x1={padX}
                      y1={padY + innerH}
                      x2={svgW - padX}
                      y2={padY + innerH}
                      stroke="#E5E7EB"
                      strokeWidth="1"
                    />
                    {points.length > 1 && (
                      <>
                        <path d={areaPath} fill="#3B8BFF" fillOpacity="0.12" />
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
                          strokeWidth="2"
                        />
                        <text
                          x={p.x}
                          y={p.y - 10}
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
                  <div className="mt-1 flex justify-between px-4 text-[11px] font-medium text-[#5B6B7F]">
                    {growthSeries.map((pt) => (
                      <span key={pt.month}>
                        {pt.month} (+{pt.added})
                      </span>
                    ))}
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
