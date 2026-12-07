import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  FileSpreadsheet,
  GitBranch,
  Landmark,
  Menu,
  Pause,
  Play,
  Plus,
  Table2,
  X,
} from 'lucide-react';
import { CostCenterVarianceChart } from './components/CostCenterVarianceChart';
import { FicoArtifactsView } from './components/FicoArtifactsView';
import { FicoDocumentDrawer } from './components/FicoDocumentDrawer';
import { FicoLedgerView } from './components/FicoLedgerView';
import { FicoPostingModal } from './components/FicoPostingModal';
import { FicoRealtimeChart } from './components/FicoRealtimeChart';
import { FicoReportsView } from './components/FicoReportsView';
import { FicoStatusIndicator } from './components/FicoStatusIndicator';
import { FicoWorkflowAndTestsView } from './components/FicoWorkflowAndTestsView';
import {
  buildFicoDocument,
  computeAgingBuckets,
  computeCostCenterSummaries,
  computeFinancialKPIs,
  generateInitialFinancialStream,
  generateNextFinancialTick,
  INITIAL_FICO_DOCUMENTS,
} from './data/ficoData';
import {
  FicoDocument,
  FicoNavSection,
  FinancialTimePoint,
  NewFicoPostingInput,
  TimeRange,
} from './types/fico';

const NAV_ITEMS: { id: FicoNavSection; label: string; icon: typeof Landmark }[] = [
  { id: 'overview', label: 'FICO Overview', icon: Landmark },
  { id: 'ledger', label: 'G/L & Sub-Ledger', icon: Table2 },
  { id: 'reports', label: 'Dynamic Reports', icon: FileSpreadsheet },
  { id: 'workflow', label: 'Workflow & Tests', icon: GitBranch },
  { id: 'artifacts', label: 'Course Artifacts', icon: BookOpen },
];

const SECTION_TITLES: Record<FicoNavSection, string> = {
  overview: 'SAP FICO Executive Overview',
  ledger: 'Universal Journal & Sub-Ledger',
  reports: 'Dynamic Financial Reports',
  workflow: 'Workflow & Validation Tests',
  artifacts: 'MBA Assignment Artifacts',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<FicoNavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [documents, setDocuments] = useState<FicoDocument[]>(INITIAL_FICO_DOCUMENTS);
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');
  const [timeSeries, setTimeSeries] = useState<FinancialTimePoint[]>(() =>
    generateInitialFinancialStream('1h'),
  );
  const [isStreaming, setIsStreaming] = useState(true);

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<FicoDocument | null>(null);

  useEffect(() => {
    if (!isStreaming) return;
    const timer = window.setInterval(() => {
      setTimeSeries((prev) => {
        if (prev.length === 0) return prev;
        const next = generateNextFinancialTick(prev[prev.length - 1]);
        return [...prev.slice(1), next];
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [isStreaming]);

  const handleTimeRangeChange = (range: TimeRange) => {
    setTimeRange(range);
    setTimeSeries(generateInitialFinancialStream(range));
  };

  const handlePostDocument = (input: NewFicoPostingInput): FicoDocument => {
    const newDoc = buildFicoDocument(input, documents.length);
    setDocuments((prev) => [newDoc, ...prev]);

    setTimeSeries((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const updatedLast: FinancialTimePoint = {
        ...last,
        postingVolumeUsd: last.postingVolumeUsd + input.amountUsd,
        txPerMinute: last.txPerMinute + 1,
      };
      return [...prev.slice(0, -1), updatedLast];
    });
    return newDoc;
  };

  const handleClearDocument = (docNumber: string) => {
    const target = documents.find((d) => d.docNumber === docNumber);
    if (!target) return;

    const isPayable = target.docType === 'KR';
    const clearingDoc = buildFicoDocument(
      {
        companyCode: target.companyCode,
        docType: isPayable ? 'KZ' : 'DZ',
        debitAccountCode: isPayable ? '200100' : '100100',
        creditAccountCode: isPayable ? '100100' : '120000',
        costCenterCode: target.costCenterCode,
        partnerName: target.partnerName,
        amountUsd: target.amountUsd,
        dueDate: '2026-12-02',
        referenceText: `Clearing settlement for Doc ${target.docNumber}`,
      },
      documents.length,
    );

    setDocuments((prev) => [
      clearingDoc,
      ...prev.map((d) => (d.docNumber === docNumber ? { ...d, status: 'Cleared' as const } : d)),
    ]);
    setSelectedDocument((prev) =>
      prev && prev.docNumber === docNumber ? { ...prev, status: 'Cleared' } : prev,
    );
  };

  const handleDeleteDocument = (docNumber: string) => {
    setDocuments((prev) => prev.filter((d) => d.docNumber !== docNumber));
  };

  const kpis = useMemo(() => computeFinancialKPIs(documents), [documents]);
  const costCenters = useMemo(() => computeCostCenterSummaries(documents, 'All'), [documents]);
  const agingBuckets = useMemo(() => computeAgingBuckets(documents), [documents]);

  const navigateTo = (section: FicoNavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('overview');
            }}
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap"
          >
            <Landmark className="w-5 h-5 text-blue-600 shrink-0" aria-hidden="true" />
            <span>SAP FICO Pulse</span>
          </a>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <div className="font-medium text-slate-700">Synthetic S/4HANA Prototype</div>
          <div className="font-mono tabular-nums">{documents.length} docs · CoCd 1000 &amp; 2000</div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Landmark className="w-5 h-5 text-blue-600" />
                <span>SAP FICO Pulse</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer ${
                      active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500">SAP FICO</span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 truncate">{SECTION_TITLES[activeSection]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsStreaming((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isStreaming ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isStreaming ? 'Pause Stream' : 'Resume Stream'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post G/L Entry</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">
          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* 4-Column Executive Financial KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-medium text-slate-500">Cash &amp; Bank Clearing (100100)</div>
                  <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1.5">
                    ${kpis.cashPositionUsd.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    CoCd 1000 &amp; 2000 consolidated
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-medium text-slate-500">Recognized Revenue &amp; EBITDA</div>
                  <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1.5">
                    ${kpis.revenueUsd.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    EBITDA: ${kpis.ebitdaUsd.toLocaleString()}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-medium text-slate-500">Open Receivables (FI-AR)</div>
                  <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1.5">
                    ${kpis.openArUsd.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    Open Payables: ${kpis.openApUsd.toLocaleString()}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="text-xs font-medium text-slate-500">Operating Expenses (5xxxxx)</div>
                  <div className="text-2xl font-semibold font-mono text-slate-900 tabular-nums mt-1.5">
                    ${kpis.operatingExpenseUsd.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    {kpis.overdueCount} overdue AP/AR item{kpis.overdueCount === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              {/* Real-Time Chart + Cost Center Variance Split */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                <div className="xl:col-span-8">
                  <FicoRealtimeChart
                    data={timeSeries}
                    timeRange={timeRange}
                    onTimeRangeChange={handleTimeRangeChange}
                    isStreaming={isStreaming}
                  />
                </div>
                <div className="xl:col-span-4 flex">
                  <div className="w-full flex flex-col">
                    <CostCenterVarianceChart centers={costCenters} />
                  </div>
                </div>
              </div>

              {/* Aging Matrix + Recent Universal Journal Postings */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-semibold text-slate-900">AP / AR Aging Snapshot</h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Open payables and receivables grouped by days past due.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateTo('reports')}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                      >
                        Full audit
                      </button>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-2 pr-3 font-medium">Bucket</th>
                            <th className="py-2 px-3 text-right font-medium">Open AP</th>
                            <th className="py-2 pl-3 text-right font-medium">Open AR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {agingBuckets.map((b) => (
                            <tr key={b.bucket}>
                              <td className="py-2.5 pr-3 font-medium text-slate-900">{b.bucket}</td>
                              <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                                ${b.apAmountUsd.toLocaleString()}
                              </td>
                              <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-900 font-medium">
                                ${b.arAmountUsd.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                    <span>Sub-ledgers reconciled to G/L 120000 &amp; 200100</span>
                    <span className="font-mono">FBL1N / FBL5N</span>
                  </div>
                </div>

                <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Recent SAP FICO Postings</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Click any document to inspect line items or execute F-53 / F-28 clearing.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('ledger')}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      View all {documents.length} docs
                    </button>
                  </div>

                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                          <th className="py-2.5 px-5">Partner / Doc</th>
                          <th className="py-2.5 px-3">Type</th>
                          <th className="py-2.5 px-3">G/L Flow</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                          <th className="py-2.5 px-5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {documents.slice(0, 6).map((d) => (
                          <tr
                            key={d.docNumber}
                            onClick={() => setSelectedDocument(d)}
                            className="hover:bg-slate-50 cursor-pointer"
                          >
                            <td className="py-2.5 px-5">
                              <div className="font-medium text-slate-900">{d.partnerName}</div>
                              <div className="font-mono text-[11px] text-slate-500">
                                {d.docNumber} · CoCd {d.companyCode}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                              {d.docType} · {d.module}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                              {d.debitAccountCode} → {d.creditAccountCode}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                              ${d.amountUsd.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-5 whitespace-nowrap">
                              <FicoStatusIndicator status={d.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'ledger' && (
            <FicoLedgerView
              documents={documents}
              onSelectDocument={setSelectedDocument}
              onOpenPostModal={() => setIsPostModalOpen(true)}
            />
          )}

          {activeSection === 'reports' && <FicoReportsView documents={documents} />}

          {activeSection === 'workflow' && (
            <FicoWorkflowAndTestsView documents={documents} onPostDocument={handlePostDocument} />
          )}

          {activeSection === 'artifacts' && <FicoArtifactsView documents={documents} />}
        </main>
      </div>

      {/* Modals & Drawers */}
      <FicoPostingModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onSubmit={handlePostDocument}
      />

      <FicoDocumentDrawer
        doc={selectedDocument}
        onClose={() => setSelectedDocument(null)}
        onClearDocument={handleClearDocument}
        onDeleteDocument={handleDeleteDocument}
      />
    </div>
  );
}
