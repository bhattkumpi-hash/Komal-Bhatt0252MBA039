import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import {
  computeAgingBuckets,
  computeCostCenterSummaries,
  computeFinancialKPIs,
  downloadCsv,
} from '../data/ficoData';
import { CompanyCode, FicoDocument } from '../types/fico';
import { FicoStatusIndicator } from './FicoStatusIndicator';

interface FicoReportsViewProps {
  documents: FicoDocument[];
}

export function FicoReportsView({ documents }: FicoReportsViewProps) {
  const [activeReport, setActiveReport] = useState<'pnl' | 'aging'>('pnl');
  const [companyFilter, setCompanyFilter] = useState<'All' | CompanyCode>('All');

  const scopedDocs = useMemo(() => {
    if (companyFilter === 'All') return documents;
    return documents.filter((d) => d.companyCode === companyFilter);
  }, [documents, companyFilter]);

  const kpis = useMemo(() => computeFinancialKPIs(scopedDocs), [scopedDocs]);
  const costCenters = useMemo(
    () => computeCostCenterSummaries(scopedDocs, companyFilter),
    [scopedDocs, companyFilter],
  );
  const agingRows = useMemo(() => computeAgingBuckets(scopedDocs), [scopedDocs]);

  const ebitdaMarginPct =
    kpis.revenueUsd > 0 ? ((kpis.ebitdaUsd / kpis.revenueUsd) * 100).toFixed(1) : '0.0';

  const netWorkingCapitalDelta = kpis.openArUsd - kpis.openApUsd;
  const totalOverdueAmount = agingRows
    .filter((r) => r.bucket !== 'Current')
    .reduce((sum, r) => sum + r.apAmountUsd + r.arAmountUsd, 0);

  const handleExport = () => {
    if (activeReport === 'pnl') {
      downloadCsv(
        `sap-fico-pnl-cost-centers-${companyFilter.toLowerCase()}.csv`,
        ['Cost Center', 'Name', 'Company Code', 'Owner', 'Budget (USD)', 'Actual (USD)', 'Variance (USD)', 'Utilization (%)', 'Status'],
        costCenters.map((c) => [
          c.code,
          c.name,
          c.companyCode,
          c.owner,
          c.budgetUsd,
          c.actualUsd,
          c.varianceUsd,
          c.utilizationPct,
          c.health,
        ]),
      );
    } else {
      downloadCsv(
        `sap-fico-ap-ar-aging-${companyFilter.toLowerCase()}.csv`,
        ['Aging Bucket', 'AP Open Count', 'AP Amount (USD)', 'AR Open Count', 'AR Amount (USD)'],
        agingRows.map((r) => [r.bucket, r.apCount, r.apAmountUsd, r.arCount, r.arAmountUsd]),
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Dynamic SAP FICO Financial Reports</h1>
            <p className="text-xs text-slate-500 mt-1">
              Both reports aggregate dynamically from {scopedDocs.length} posted documents in the Universal Journal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter report by Company Code"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value as 'All' | CompanyCode)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
            >
              <option value="All">All Company Codes</option>
              <option value="1000">CoCd 1000 — Orane India</option>
              <option value="2000">CoCd 2000 — Orane US</option>
            </select>

            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeReport === 'pnl'}
              onClick={() => setActiveReport('pnl')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeReport === 'pnl' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Report 1: Income Statement &amp; Cost Center Variance
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeReport === 'aging'}
              onClick={() => setActiveReport('aging')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeReport === 'aging' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Report 2: AP/AR Working Capital Aging Audit
            </button>
          </div>
        </div>
      </div>

      {activeReport === 'pnl' ? (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Income Statement (P&amp;L) &amp; CO-CCA Budget Variance (F.01 / S_ALR_87013611)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Scope: {companyFilter === 'All' ? 'Consolidated Group (1000 + 2000)' : `Company Code ${companyFilter}`} · Fiscal Year 2026
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {scopedDocs.length} documents
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5">
              <div>
                <div className="text-xs text-slate-500">Recognized Revenue (4xxxxx)</div>
                <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
                  ${kpis.revenueUsd.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Operating Expenses (5xxxxx)</div>
                <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
                  ${kpis.operatingExpenseUsd.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Operating EBITDA / Margin</div>
                <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
                  ${kpis.ebitdaUsd.toLocaleString()} <span className="text-sm text-slate-500">({ebitdaMarginPct}%)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Cost Center Plan vs. Actual Variance</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                    <th className="py-3 px-6">Cost Center</th>
                    <th className="py-3 px-4">CoCd · Owner</th>
                    <th className="py-3 px-4 text-right">Plan Budget</th>
                    <th className="py-3 px-4 text-right">Actual Spend</th>
                    <th className="py-3 px-4 text-right">Remaining Variance</th>
                    <th className="py-3 px-4 text-right">Utilization</th>
                    <th className="py-3 px-6">Control Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {costCenters.map((cc) => (
                    <tr key={cc.code} className="hover:bg-slate-50/70">
                      <td className="py-3 px-6">
                        <div className="font-mono font-semibold text-slate-900">{cc.code}</div>
                        <div className="text-slate-600">{cc.name}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {cc.companyCode} · {cc.owner}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        ${cc.budgetUsd.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 font-medium">
                        ${cc.actualUsd.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                        ${cc.varianceUsd.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                        {cc.utilizationPct}%
                      </td>
                      <td className="py-3 px-6">
                        <FicoStatusIndicator status={cc.health} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-700">
              <strong className="text-slate-900">Controller Decision Insight:</strong>{' '}
              Operating margin stands at {ebitdaMarginPct}% across {scopedDocs.length} posted documents. Cost centers exceeding 85% budget utilization should trigger a CO internal order freeze or mid-quarter budget supplement via KP06.
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  AP/AR Working Capital Aging &amp; Liquidity Audit (FBL1N / FBL5N)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Open customer receivables vs. open vendor payables evaluated against baseline due dates as of 2026-12-02.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {kpis.overdueCount} overdue item{kpis.overdueCount === 1 ? '' : 's'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5">
              <div>
                <div className="text-xs text-slate-500">Open Receivables (FI-AR)</div>
                <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
                  ${kpis.openArUsd.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Open Payables (FI-AP)</div>
                <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
                  ${kpis.openApUsd.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Net AR–AP Position / Overdue</div>
                <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1">
                  ${netWorkingCapitalDelta.toLocaleString()}{' '}
                  <span className="text-sm text-red-700">(${totalOverdueAmount.toLocaleString()} overdue)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Aging Bucket Exposure Matrix</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                    <th className="py-3 px-6">Aging Bucket</th>
                    <th className="py-3 px-4 text-right">Open AP Items</th>
                    <th className="py-3 px-4 text-right">AP Exposure (USD)</th>
                    <th className="py-3 px-4 text-right">Open AR Items</th>
                    <th className="py-3 px-6 text-right">AR Exposure (USD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {agingRows.map((row) => (
                    <tr key={row.bucket} className="hover:bg-slate-50/70">
                      <td className="py-3 px-6 font-medium text-slate-900">{row.bucket}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">{row.apCount}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                        ${row.apAmountUsd.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">{row.arCount}</td>
                      <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-900 font-medium">
                        ${row.arAmountUsd.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-700">
              <strong className="text-slate-900">Treasury Action Plan:</strong>{' '}
              Prioritize automated dunning (F150) for overdue customer receivables and execute scheduled F110 payment runs for overdue vendor invoices from the G/L &amp; Sub-Ledger drawer to eliminate late-fee exposure.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
