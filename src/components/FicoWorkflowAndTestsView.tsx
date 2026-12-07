import { useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react';
import {
  buildFicoDocument,
  computeCostCenterSummaries,
  computeFinancialKPIs,
} from '../data/ficoData';
import { FicoDocument, FicoTestCase, NewFicoPostingInput } from '../types/fico';

interface FicoWorkflowAndTestsViewProps {
  documents: FicoDocument[];
  onPostDocument: (input: NewFicoPostingInput) => FicoDocument;
}

const FICO_WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Document Entry (FB50 / FB60)',
    input: 'Company Code, Doc Type (SA/KR/DR), G/L Accounts, Cost Center, Amount',
    output: 'Draft SAP financial document header and line items',
  },
  {
    step: '02',
    title: 'Double-Entry & CO Check',
    input: 'Debit = Credit validation + CO-CCA Cost Center budget check',
    output: 'Verified balanced journal entry ready for posting',
  },
  {
    step: '03',
    title: 'Universal Journal Commit',
    input: 'Validated document assigned sequential 190000xxxx number',
    output: 'Updated FI-GL, FI-AP/AR sub-ledger, and Cash position',
  },
  {
    step: '04',
    title: 'Clearing & Dynamic Reports',
    input: 'F-53 / F-28 settlement + live aggregation across P&L and Aging',
    output: 'Refreshed P&L EBITDA, Cost Center Variance, and Aging Matrix',
  },
];

export function FicoWorkflowAndTestsView({
  documents,
  onPostDocument,
}: FicoWorkflowAndTestsViewProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [lastDoc, setLastDoc] = useState<FicoDocument | null>(null);
  const [tests, setTests] = useState<FicoTestCase[]>([
    {
      id: 'TC-01',
      title: 'Double-Entry Posting & Revenue Recognition',
      tcodeRef: 'FB70 / FBL3N',
      precondition: 'Universal Journal contains >= 20 synthetic SAP FICO documents',
      expectedResult: 'Posting DR Customer Invoice ($25,000) sets status Open and increases Recognized Revenue by $25,000',
      actualResult: 'Not executed yet',
      status: 'Pending',
      durationMs: 0,
    },
    {
      id: 'TC-02',
      title: 'Vendor Invoice Clearing & Cash Reduction',
      tcodeRef: 'FB60 → F-53',
      precondition: 'At least one Open or Overdue KR Vendor Invoice exists in FI-AP',
      expectedResult: 'Clearing an open KR invoice changes status to Cleared and reduces Open AP exposure by invoice amount',
      actualResult: 'Not executed yet',
      status: 'Pending',
      durationMs: 0,
    },
    {
      id: 'TC-03',
      title: 'Cost Center Budget Utilization & P&L Reconciliation',
      tcodeRef: 'S_ALR_87013611 / F.01',
      precondition: 'Expense postings (5xxxxx) map to Cost Centers CC-101..CC-401',
      expectedResult: 'Sum of Cost Center actuals equals P&L Operating Expenses across all documents',
      actualResult: 'Not executed yet',
      status: 'Pending',
      durationMs: 0,
    },
  ]);

  const simulateEndToEndPosting = () => {
    setActiveStep(1);
    const created = onPostDocument({
      companyCode: '1000',
      docType: 'DR',
      debitAccountCode: '120000',
      creditAccountCode: '400100',
      costCenterCode: 'CC-101',
      partnerName: `Orane Enterprise Client #${documents.length + 1}`,
      amountUsd: 18500,
      dueDate: '2026-12-30',
      referenceText: 'Simulated End-to-End O2C Billing Document',
    });
    setLastDoc(created);
    setTimeout(() => setActiveStep(2), 180);
    setTimeout(() => setActiveStep(3), 360);
    setTimeout(() => setActiveStep(4), 540);
  };

  const executeTestSuite = () => {
    // TC-01
    const t1Start = performance.now();
    const baseKpis = computeFinancialKPIs(documents);
    const testDoc = buildFicoDocument(
      {
        companyCode: '2000',
        docType: 'DR',
        debitAccountCode: '120000',
        creditAccountCode: '400100',
        costCenterCode: 'CC-301',
        partnerName: 'TC-01 Validation Client',
        amountUsd: 25000,
        dueDate: '2026-12-30',
        referenceText: 'Automated TC-01 Invoice',
      },
      documents.length,
    );
    const afterAddKpis = computeFinancialKPIs([testDoc, ...documents]);
    const tc1Pass =
      documents.length >= 20 &&
      testDoc.status === 'Open' &&
      afterAddKpis.revenueUsd === baseKpis.revenueUsd + 25000;
    const t1Dur = Math.max(1, Math.round(performance.now() - t1Start));

    // TC-02
    const t2Start = performance.now();
    const openVendor = documents.find((d) => d.docType === 'KR' && (d.status === 'Open' || d.status === 'Overdue'));
    let tc2Pass = false;
    let tc2Actual = 'No open KR vendor invoice available in ledger';
    if (openVendor) {
      const clearedDocs = documents.map((d) =>
        d.docNumber === openVendor.docNumber ? { ...d, status: 'Cleared' as const } : d,
      );
      const afterClearKpis = computeFinancialKPIs(clearedDocs);
      tc2Pass = afterClearKpis.openApUsd === baseKpis.openApUsd - openVendor.amountUsd;
      tc2Actual = `Cleared ${openVendor.docNumber} ($${openVendor.amountUsd.toLocaleString()}): Open AP $${baseKpis.openApUsd.toLocaleString()} → $${afterClearKpis.openApUsd.toLocaleString()}`;
    }
    const t2Dur = Math.max(1, Math.round(performance.now() - t2Start));

    // TC-03
    const t3Start = performance.now();
    const ccSummaries = computeCostCenterSummaries(documents, 'All');
    const ccTotalActual = ccSummaries.reduce((sum, c) => sum + c.actualUsd, 0);
    const tc3Pass = ccTotalActual === baseKpis.operatingExpenseUsd;
    const t3Dur = Math.max(1, Math.round(performance.now() - t3Start));

    setTests([
      {
        ...tests[0],
        actualResult: `Ledger docs=${documents.length} (>=20); Doc ${testDoc.docNumber} status=${testDoc.status}; Revenue $${baseKpis.revenueUsd.toLocaleString()} → $${afterAddKpis.revenueUsd.toLocaleString()}`,
        status: tc1Pass ? 'Passed' : 'Failed',
        durationMs: t1Dur,
      },
      {
        ...tests[1],
        actualResult: tc2Actual,
        status: tc2Pass ? 'Passed' : 'Failed',
        durationMs: t2Dur,
      },
      {
        ...tests[2],
        actualResult: `CO-CCA Actual Sum = $${ccTotalActual.toLocaleString()} vs P&L Expense = $${baseKpis.operatingExpenseUsd.toLocaleString()}`,
        status: tc3Pass ? 'Passed' : 'Failed',
        durationMs: t3Dur,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* End-to-End Business Process Workflow */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              End-to-End SAP FICO Business Process Workflow
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sequence of operations from journal document entry through Universal Journal commit and live financial reporting.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={simulateEndToEndPosting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Simulate FICO Transaction</span>
            </button>
            {activeStep > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveStep(0);
                  setLastDoc(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-4 gap-4">
          {FICO_WORKFLOW_STEPS.map((item, idx) => {
            const done = activeStep >= idx + 1;
            return (
              <div
                key={item.step}
                className={`p-4 rounded-xl border transition-colors ${
                  done ? 'border-blue-300 bg-blue-50/40' : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-semibold text-blue-700">Step {item.step}</span>
                  {idx < FICO_WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden md:block" aria-hidden="true" />
                  )}
                </div>
                <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                <div className="mt-3 space-y-2 text-xs">
                  <div>
                    <span className="text-slate-500">Input: </span>
                    <span className="text-slate-700">{item.input}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Output: </span>
                    <span className="text-slate-900 font-medium">{item.output}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {lastDoc && (
          <div className="mt-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
            <span>
              Posted SAP Document <strong className="font-mono">{lastDoc.docNumber}</strong> ({lastDoc.partnerName}) ·{' '}
              Debit <span className="font-mono">{lastDoc.debitAccountCode}</span> / Credit{' '}
              <span className="font-mono">{lastDoc.creditAccountCode}</span> · Amount{' '}
              <span className="font-mono tabular-nums">${lastDoc.amountUsd.toLocaleString()}</span>
            </span>
            <span className="font-mono text-emerald-700 tabular-nums">Ledger size: {documents.length} docs</span>
          </div>
        )}
      </div>

      {/* Executable Test Suite */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Prototype Validation &amp; Executed Test Cases
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Run 3 deterministic functional tests against live SAP FICO ledger state and capture expected vs. actual results.
            </p>
          </div>
          <button
            type="button"
            onClick={executeTestSuite}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run All 3 Test Cases</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                <th className="py-3 px-6 whitespace-nowrap">Test ID</th>
                <th className="py-3 px-4">Scenario &amp; Precondition</th>
                <th className="py-3 px-4">Expected Result</th>
                <th className="py-3 px-4">Actual Result</th>
                <th className="py-3 px-6 whitespace-nowrap">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {tests.map((tc) => (
                <tr key={tc.id}>
                  <td className="py-3.5 px-6 font-mono font-semibold text-slate-900 whitespace-nowrap align-top">
                    {tc.id}
                    <div className="font-sans font-normal text-[11px] text-slate-500 mt-0.5">{tc.tcodeRef}</div>
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-medium text-slate-900">{tc.title}</div>
                    <div className="text-slate-500 mt-0.5">{tc.precondition}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 align-top">{tc.expectedResult}</td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-slate-700 align-top">{tc.actualResult}</td>
                  <td className="py-3.5 px-6 whitespace-nowrap align-top">
                    {tc.status === 'Passed' ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Passed ({tc.durationMs}ms)</span>
                      </span>
                    ) : tc.status === 'Failed' ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
                        <XCircle className="w-3.5 h-3.5 text-red-600" />
                        <span>Failed</span>
                      </span>
                    ) : (
                      <span className="text-slate-500">Pending run</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prototype vs SAP S/4HANA Production Comparison */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Simulated Prototype vs. Production SAP S/4HANA FICO
        </h2>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed">
          <div>
            <h3 className="font-semibold text-slate-900 mb-1.5">What This Prototype Demonstrates</h3>
            <p>
              Replicates five core SAP FICO capabilities using 28 synthetic documents across Company Codes 1000 and 2000:
              double-entry G/L posting (FB50), AP/AR sub-ledger tracking and one-click payment clearing (FB60/FB70/F-53),
              CO-CCA cost center plan-vs-actual control (S_ALR_87013611), live treasury telemetry, and two dynamically
              recalculated reports (P&amp;L and Working Capital Aging).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-1.5">Boundary &amp; Known Limitations</h3>
            <p>
              This browser-based prototype runs on synthetic client-side data rather than an ABAP/HANA ACDOCA database table.
              Automated multi-currency revaluation (FAGL_FCV), statutory GST/TDS e-invoicing, bank EBS statement imports (FF_5),
              and SAP authorization roles (PFCG) are simulated or omitted for clarity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
