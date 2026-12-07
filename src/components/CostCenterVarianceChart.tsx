import { CostCenterSummary } from '../types/fico';
import { FicoStatusIndicator } from './FicoStatusIndicator';

interface CostCenterVarianceChartProps {
  centers: CostCenterSummary[];
}

export function CostCenterVarianceChart({ centers }: CostCenterVarianceChartProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
      <div>
        <div className="pb-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">CO-CCA Cost Center Budget vs. Actual</h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time plan utilization across SAP Cost Centers (Warning at 85%, Over Budget &gt; 100%).
          </p>
        </div>

        <div className="mt-4 space-y-4">
          {centers.map((cc) => {
            const barPct = Math.min(100, cc.utilizationPct);
            const barColor =
              cc.health === 'Over Budget'
                ? 'bg-red-600'
                : cc.health === 'Near Limit'
                  ? 'bg-amber-500'
                  : 'bg-blue-600';

            return (
              <div key={cc.code} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 truncate">
                    <span className="font-mono font-semibold text-slate-900">{cc.code}</span>
                    <span className="text-slate-600"> · {cc.name}</span>
                  </div>
                  <FicoStatusIndicator status={cc.health} />
                </div>

                <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                  <div
                    className={`h-full rounded-xs transition-all duration-300 ${barColor}`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                  <span>
                    Actual ${cc.actualUsd.toLocaleString()} / Plan ${cc.budgetUsd.toLocaleString()}
                  </span>
                  <span>{cc.utilizationPct}% used</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
        <span>Controlling Area: ORN1</span>
        <span className="font-mono tabular-nums">T-Code: S_ALR_87013611</span>
      </div>
    </div>
  );
}
