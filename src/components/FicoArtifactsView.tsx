import { useMemo, useState } from 'react';
import { Check, Copy, Download, Printer } from 'lucide-react';
import { computeFinancialKPIs, downloadTextFile } from '../data/ficoData';
import { FicoDocument } from '../types/fico';

interface FicoArtifactsViewProps {
  documents: FicoDocument[];
}

export function FicoArtifactsView({ documents }: FicoArtifactsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const kpis = useMemo(() => computeFinancialKPIs(documents), [documents]);

  const sections = useMemo(
    () => [
      {
        id: 'quiz-1',
        title: 'Quiz 1 — Software Selection and Business Relevance (5 Marks)',
        items: [
          {
            q: '1(a) Selected Enterprise Software & Primary Purpose',
            a: 'SAP S/4HANA Finance & Controlling (SAP FICO). Its primary purpose is to unify Financial Accounting (FI-GL, FI-AP, FI-AR, FI-AA) with Management Controlling (CO-CCA, CO-PA) inside the Universal Journal (ACDOCA) for real-time statutory reporting, payables/receivables control, and profitability management.',
          },
          {
            q: '1(b) Relevance to the Orane Consulting Job Interview',
            a: 'Orane Consulting is an established SAP implementation and digital transformation partner serving Indian and global enterprises. Demonstrating hands-on fluency in SAP FICO transaction flows (FB50, FB60, FB70, F-53), company code structures, cost center accounting, and live reporting directly prepares candidates for Functional Consultant / Business Analyst interviews at Orane.',
          },
          {
            q: '1(c) Three Business Problems Addressed',
            a: '(1) Delayed period-end reconciliation between sub-ledgers (AP/AR) and the General Ledger; (2) Uncontrolled department spending due to lack of real-time Cost Center plan-vs-actual visibility; (3) Working capital leakage from untracked overdue customer receivables and missed vendor payment schedules.',
          },
          {
            q: '1(d) Reference Enterprise Screens & Reports Purpose',
            a: 'Modeled after SAP Fiori / GUI screens: FB50 (G/L Account Document Entry), FBL3N/FBL1N (Line Item Display), S_ALR_87013611 (Cost Center Plan/Actual Variance Report), and F.01 (Financial Statement / P&L). These reports empower CFOs and controllers to audit cash flow, margin, and budget compliance.',
          },
        ],
      },
      {
        id: 'quiz-2',
        title: 'Quiz 2 — Functional Understanding (5 Marks)',
        items: [
          {
            q: '2(a) Five Important Functionalities',
            a: '1. Double-Entry General Ledger Posting (FB50); 2. Accounts Payable & Vendor Invoice Management (FB60); 3. Accounts Receivable & Customer Billing (FB70); 4. Automated/One-Click Payment Clearing (F-53 / F-28); 5. Cost Center Plan-vs-Actual Variance Control (CO-CCA) & Dynamic Reporting.',
          },
          {
            q: '2(b) End-to-End Business Process Supported',
            a: 'Procure-to-Pay (P2P) Financial Settlement: Vendor invoice capture (KR / FB60) → Double-entry & Cost Center validation → Sub-ledger AP accrual → Outgoing Payment Clearing (F-53) → Real-time Cash & P&L/Aging report recalculation.',
          },
          {
            q: '2(c) Key Inputs and Outputs',
            a: 'Inputs: Company Code (1000/2000), Document Type (SA/KR/DR), Debit & Credit G/L Codes, Cost Center, Amount (USD), Due Date. Outputs: Unique 10-digit Document Number, Balanced Universal Journal Entry, Updated Cash Clearing Balance, Cost Center Utilization %, and Aging Exposure.',
          },
          {
            q: '2(d) Managerial Decision-Making Use',
            a: 'A finance manager uses the Cost Center Variance Report to freeze non-essential spending when a department crosses 85% budget utilization, and uses the AP/AR Aging Audit to prioritize collection calls on 60+ day overdue receivables before scheduling vendor payment runs.',
          },
        ],
      },
      {
        id: 'assignment-1',
        title: 'Individual Assignment 1 — Prototype Design (7.5 Marks)',
        items: [
          {
            q: '3(a) Target Users & Business Requirements',
            a: 'Target users include Financial Controllers (need real-time P&L and G/L accuracy), AP/AR Analysts (need aging visibility and fast clearing), and Practice Heads (need live Cost Center budget tracking across Company Codes 1000 India and 2000 US).',
          },
          {
            q: '3(b)–3(d) Designed Screens, Workflow & Replicated Functionalities',
            a: 'The prototype implements four integrated workspaces: (1) FICO Overview Dashboard with live G/L posting stream & CO-CCA variance bars; (2) Universal Journal & Sub-Ledger grid with FB50/FB60 posting modal and FB03/F-53 clearing drawer; (3) Dynamic P&L and AP/AR Aging Reports; (4) End-to-End Workflow Simulator & Test Runner.',
          },
          {
            q: '3(e) Value Proposition & Expected Limitations',
            a: 'Value proposition: Instant, interactive simulation of SAP FICO accounting mechanics without requiring SAP GUI server access. Limitations: Uses synthetic browser state (no live HANA ACDOCA database), omits automated FX revaluation (FAGL_FCV), and excludes role-based PFCG security profiles.',
          },
        ],
      },
      {
        id: 'quiz-3-assn-2',
        title: 'Quiz 3 & Assignment 2 — Prototype Validation & Working Evidence (12.5 Marks)',
        items: [
          {
            q: 'Live Dataset & Metrics Snapshot',
            a: `Currently active in this prototype: ${documents.length} synthetic SAP FICO documents (>= 20 required), Recognized Revenue $${kpis.revenueUsd.toLocaleString()}, Operating Expenses $${kpis.operatingExpenseUsd.toLocaleString()}, EBITDA $${kpis.ebitdaUsd.toLocaleString()}, Open AR $${kpis.openArUsd.toLocaleString()}, Open AP $${kpis.openApUsd.toLocaleString()}, Cash Position $${kpis.cashPositionUsd.toLocaleString()}.`,
          },
          {
            q: 'Functional Gap Identified & Correction Applied',
            a: 'Identified Gap: Posting identical Debit and Credit G/L accounts or leaving open AP invoices un-cleared skews working capital accuracy. Correction Implemented: Added strict double-entry validation in the FB50 modal (blocking matching Debit/Credit G/L codes) and added one-click F-53/F-28 clearing inside the document inspection drawer that dynamically reduces Open AP/AR and updates Cash.',
          },
          {
            q: 'Three Executed Test Cases & Group Interview Readiness (Assn 2 & 6)',
            a: 'Execute TC-01 (Double-Entry Posting), TC-02 (Vendor Invoice Clearing), and TC-03 (Cost Center & P&L Reconciliation) live inside the "Workflow & Tests" tab to capture Passed status screenshots for submission and Orane Consulting interview walkthroughs.',
          },
        ],
      },
    ],
    [documents.length, kpis],
  );

  const buildFullMarkdown = () => {
    const lines: string[] = [
      '# SAP FICO Prototype — Assignment Artifacts & Interview Readiness Pack',
      `Generated: ${new Date().toISOString()}`,
      `Active Synthetic Documents: ${documents.length}`,
      '',
    ];
    sections.forEach((sec) => {
      lines.push(`## ${sec.title}`);
      lines.push('');
      sec.items.forEach((item) => {
        lines.push(`### ${item.q}`);
        lines.push(item.a);
        lines.push('');
      });
    });
    return lines.join('\n');
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked in sandboxed iframe; fallback silent
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              SAP FICO Assignment Artifacts &amp; Interview Pack
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Structured submission artifacts mapped to DBS Global University MBA Semester III assessments and Orane Consulting SAP FICO interview prep.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => downloadTextFile('sap-fico-assignment-artifacts.md', buildFullMarkdown())}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Artifact Pack (.md)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {sections.map((sec) => {
          const sectionText = sec.items.map((i) => `${i.q}\n${i.a}`).join('\n\n');
          return (
            <section key={sec.id} className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">{sec.title}</h2>
                <button
                  type="button"
                  onClick={() => handleCopy(sec.id, sectionText)}
                  className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedId === sec.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Section</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {sec.items.map((item) => (
                  <div key={item.q} className="py-3.5 first:pt-0 last:pb-0">
                    <h3 className="text-xs font-semibold text-slate-900">{item.q}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
