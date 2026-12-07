import { useMemo, useState } from 'react';
import { FinancialTimePoint, TimeRange } from '../types/fico';

interface FicoRealtimeChartProps {
  data: FinancialTimePoint[];
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  isStreaming: boolean;
}

type FinancialSeriesKey = 'postingVolumeUsd' | 'cashBalanceUsd' | 'txPerMinute';

export function FicoRealtimeChart({
  data,
  timeRange,
  onTimeRangeChange,
  isStreaming,
}: FicoRealtimeChartProps) {
  const [metric, setMetric] = useState<FinancialSeriesKey>('postingVolumeUsd');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 760;
  const height = 250;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const metricConfig = useMemo(() => {
    if (metric === 'postingVolumeUsd') {
      return { label: 'G/L Posting Volume', color: '#2563EB', fill: 'rgba(37, 99, 235, 0.10)', isUsd: true };
    }
    if (metric === 'cashBalanceUsd') {
      return { label: 'Cash & Bank Position', color: '#0F766E', fill: 'rgba(15, 118, 110, 0.10)', isUsd: true };
    }
    return { label: 'Journal Postings / min', color: '#475569', fill: 'rgba(71, 85, 105, 0.10)', isUsd: false };
  }, [metric]);

  const { yTicks, points, linePath, areaPath } = useMemo(() => {
    const vals = data.map((d) => d[metric]);
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const spread = Math.max(10, rawMax - rawMin);
    const minV = Math.max(0, Math.floor((rawMin - spread * 0.18) / 10) * 10);
    const maxV = Math.ceil((rawMax + spread * 0.18) / 10) * 10;
    const range = Math.max(1, maxV - minV);

    const pts = data.map((d, i) => {
      const x = padLeft + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2);
      const y = padTop + innerH - ((d[metric] - minV) / range) * innerH;
      return { x, y, datum: d };
    });

    const line = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const area =
      pts.length > 0
        ? `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
        : '';

    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      value: Math.round(minV + range * t),
      y: padTop + innerH - t * innerH,
    }));

    return { yTicks: ticks, points: pts, linePath: line, areaPath: area };
  }, [data, metric, innerW, innerH]);

  const latest = data[data.length - 1];
  const hovered = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;
  const activeDatum = hovered ? hovered.datum : latest;

  const formatY = (val: number) => {
    if (!metricConfig.isUsd) return String(val);
    if (val >= 1000) return `$${Math.round(val / 1000)}k`;
    return `$${val}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">Real-Time G/L &amp; Treasury Stream</h2>
            <span className="text-xs text-slate-500">
              <span aria-hidden="true">· </span>
              {isStreaming ? 'Live Universal Journal feed' : 'Feed paused'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Monitor rolling G/L posting volume, cash clearing balances, and document throughput across company codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg" role="group" aria-label="Financial metric">
            {(
              [
                ['postingVolumeUsd', 'Posting Volume'],
                ['cashBalanceUsd', 'Cash Position'],
                ['txPerMinute', 'Docs / min'],
              ] as [FinancialSeriesKey, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMetric(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  metric === key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg" role="group" aria-label="Timeframe">
            {(['15m', '1h', '24h', '7d'] as TimeRange[]).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => onTimeRangeChange(range)}
                className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  timeRange === range ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeDatum && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 border-b border-slate-100">
          <div>
            <div className="text-xs text-slate-500">{hovered ? 'Sample Timestamp' : 'Latest Interval'}</div>
            <div className="text-sm font-mono font-medium text-slate-900 tabular-nums mt-0.5">
              {activeDatum.timestamp}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Posting Volume</div>
            <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              ${activeDatum.postingVolumeUsd.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Cash Clearing Balance</div>
            <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              ${activeDatum.cashBalanceUsd.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Journal Throughput</div>
            <div className="text-sm font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
              {activeDatum.txPerMinute} docs/min
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 relative select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`${metricConfig.label} real-time chart`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono tabular-nums"
              >
                {formatY(tick.value)}
              </text>
            </g>
          ))}

          {areaPath && <path d={areaPath} fill={metricConfig.fill} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={metricConfig.color}
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {points.map((pt, idx) => {
            const step = Math.max(1, Math.floor(points.length / 5));
            const showLabel = idx === 0 || idx === points.length - 1 || idx % step === 0;
            if (!showLabel) return null;
            return (
              <text
                key={`${pt.datum.timestamp}-${idx}`}
                x={pt.x}
                y={height - 8}
                textAnchor={idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle'}
                className="fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {pt.datum.timestamp}
              </text>
            );
          })}

          {hovered && (
            <g>
              <line
                x1={hovered.x}
                y1={padTop}
                x2={hovered.x}
                y2={padTop + innerH}
                stroke="#94A3B8"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={hovered.x}
                cy={hovered.y}
                r={5}
                fill="#FFFFFF"
                stroke={metricConfig.color}
                strokeWidth="2.5"
              />
            </g>
          )}

          {points.map((pt, idx) => {
            const colW = innerW / Math.max(1, points.length - 1);
            return (
              <rect
                key={`hit-${idx}`}
                x={pt.x - colW / 2}
                y={padTop}
                width={colW}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
