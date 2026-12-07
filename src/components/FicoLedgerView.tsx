import { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Plus, Search } from 'lucide-react';
import { downloadCsv } from '../data/ficoData';
import { ClearingStatus, CompanyCode, FicoDocument, LedgerModule } from '../types/fico';
import { FicoStatusIndicator } from './FicoStatusIndicator';

interface FicoLedgerViewProps {
  documents: FicoDocument[];
  onSelectDocument: (doc: FicoDocument) => void;
  onOpenPostModal: () => void;
}

type SortField = 'docNumber' | 'postingDate' | 'amountUsd';

export function FicoLedgerView({
  documents,
  onSelectDocument,
  onOpenPostModal,
}: FicoLedgerViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ClearingStatus>('All');
  const [moduleFilter, setModuleFilter] = useState<'All' | LedgerModule>('All');
  const [companyFilter, setCompanyFilter] = useState<'All' | CompanyCode>('All');
  const [sortField, setSortField] = useState<SortField>('docNumber');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents
      .filter((d) => {
        if (statusFilter !== 'All' && d.status !== statusFilter) return false;
        if (moduleFilter !== 'All' && d.module !== moduleFilter) return false;
        if (companyFilter !== 'All' && d.companyCode !== companyFilter) return false;
        if (q) {
          return (
            d.docNumber.toLowerCase().includes(q) ||
            d.partnerName.toLowerCase().includes(q) ||
            d.debitAccountCode.includes(q) ||
            d.creditAccountCode.includes(q) ||
            d.costCenterCode.toLowerCase().includes(q) ||
            d.referenceText.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const av = a[sortField];
        const bv = b[sortField];
        if (typeof av === 'number' && typeof bv === 'number') {
          return sortDir === 'asc' ? av - bv : bv - av;
        }
        return sortDir === 'asc'
          ? String(av).localeCompare(String(bv))
          : String(bv).localeCompare(String(av));
      });
  }, [documents, query, statusFilter, moduleFilter, companyFilter, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((p) => (p === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleExport = () => {
    downloadCsv(
      'sap-fico-universal-journal.csv',
      [
        'Doc Number',
        'Company Code',
        'Posting Date',
        'Due Date',
        'Doc Type',
        'Module',
        'Debit G/L',
        'Credit G/L',
        'Cost Center',
        'Partner',
        'Amount (USD)',
        'Status',
        'Reference',
      ],
      filtered.map((d) => [
        d.docNumber,
        d.companyCode,
        d.postingDate,
        d.dueDate,
        d.docType,
        d.module,
        `${d.debitAccountCode} ${d.debitAccountName}`,
        `${d.creditAccountCode} ${d.creditAccountName}`,
        d.costCenterCode,
        d.partnerName,
        d.amountUsd,
        d.status,
        d.referenceText,
      ]),
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              Universal Journal &amp; Sub-Ledger (FBL3N / FBL1N / FBL5N)
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Showing {filtered.length} of {documents.length} synthetic SAP FICO postings. Click any document to inspect line items or clear open AP/AR balances.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
              onClick={onOpenPostModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post G/L Entry</span>
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search doc number, partner, G/L code, cost center..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg" role="group" aria-label="Status filter">
              {(['All', 'Open', 'Overdue', 'Cleared', 'Posted'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === st ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by SAP module"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value as 'All' | LedgerModule)}
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
            >
              <option value="All">All Modules</option>
              <option value="FI-GL">FI-GL</option>
              <option value="FI-AP">FI-AP</option>
              <option value="FI-AR">FI-AR</option>
              <option value="CO-CCA">CO-CCA</option>
            </select>

            <select
              aria-label="Filter by Company Code"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value as 'All' | CompanyCode)}
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700"
            >
              <option value="All">All CoCds</option>
              <option value="1000">1000 (India)</option>
              <option value="2000">2000 (US)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-900">No matching SAP documents found</p>
            <p className="text-xs text-slate-500 mt-1">
              Reset active filters or post a new balanced G/L document.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
                setModuleFilter('All');
                setCompanyFilter('All');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('docNumber')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Document / Partner</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 whitespace-nowrap">CoCd · Type</th>
                  <th className="py-3 px-3 whitespace-nowrap">Debit → Credit G/L</th>
                  <th className="py-3 px-3 whitespace-nowrap">Cost Center</th>
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('postingDate')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Posting Date</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('amountUsd')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      <span>Amount (USD)</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((d) => (
                  <tr
                    key={d.docNumber}
                    onClick={() => onSelectDocument(d)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-slate-900">{d.partnerName}</div>
                      <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {d.docNumber} · {d.module}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                      {d.companyCode} · {d.docType}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                      {d.debitAccountCode} → {d.creditAccountCode}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 whitespace-nowrap">
                      {d.costCenterCode}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {d.postingDate}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      ${d.amountUsd.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <FicoStatusIndicator status={d.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
