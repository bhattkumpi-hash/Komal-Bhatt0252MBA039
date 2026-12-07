import { CheckCircle2, Trash2, X } from 'lucide-react';
import { FicoDocument } from '../types/fico';
import { FicoStatusIndicator } from './FicoStatusIndicator';

interface FicoDocumentDrawerProps {
  doc: FicoDocument | null;
  onClose: () => void;
  onClearDocument: (docNumber: string) => void;
  onDeleteDocument: (docNumber: string) => void;
}

export function FicoDocumentDrawer({
  doc,
  onClose,
  onClearDocument,
  onDeleteDocument,
}: FicoDocumentDrawerProps) {
  if (!doc) return null;

  const canClear = (doc.docType === 'KR' || doc.docType === 'DR') && (doc.status === 'Open' || doc.status === 'Overdue');

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30" role="dialog" aria-modal="true">
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <div className="text-xs font-mono text-slate-500">
              Doc {doc.docNumber} · CoCd {doc.companyCode} · {doc.docType}
            </div>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">{doc.partnerName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Close document inspection"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="text-xs text-slate-500">
              Module {doc.module} · Period {doc.fiscalPeriod}
            </div>
            <FicoStatusIndicator status={doc.status} />
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 mb-3">Double-Entry Journal Breakdown</h3>
            <div className="space-y-2.5">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500">Debit (PK 40) · {doc.debitAccountCode}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    ${doc.amountUsd.toLocaleString()}
                  </span>
                </div>
                <div className="text-xs font-medium text-slate-800 mt-1">{doc.debitAccountName}</div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500">Credit (PK 50) · {doc.creditAccountCode}</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    ${doc.amountUsd.toLocaleString()}
                  </span>
                </div>
                <div className="text-xs font-medium text-slate-800 mt-1">{doc.creditAccountName}</div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
            <h3 className="font-semibold text-slate-900">Document Header &amp; Controlling</h3>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Posting Date</span>
              <span className="font-mono text-slate-900 tabular-nums">{doc.postingDate}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Baseline Due Date</span>
              <span className="font-mono text-slate-900 tabular-nums">{doc.dueDate}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Cost Center</span>
              <span className="font-mono text-slate-900">{doc.costCenterCode}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Local Currency Amount</span>
              <span className="font-mono text-slate-900 tabular-nums">
                {doc.currency} {doc.localAmount.toLocaleString()}
              </span>
            </div>
            <div className="pt-2">
              <div className="text-slate-500 mb-1">Reference / Line Description</div>
              <div className="text-slate-800">{doc.referenceText}</div>
            </div>
          </div>

          {canClear && (
            <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2.5">
              <div className="text-xs font-semibold text-slate-900">
                Execute Clearing ({doc.docType === 'KR' ? 'T-Code F-53 Outgoing Payment' : 'T-Code F-28 Incoming Receipt'})
              </div>
              <p className="text-xs text-slate-600">
                Clearing marks this open item as settled and posts a matching cash-clearing document into G/L 100100.
              </p>
              <button
                type="button"
                onClick={() => onClearDocument(doc.docNumber)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Clear Open Item &amp; Post Cash Settlement</span>
              </button>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
          <button
            type="button"
            onClick={() => {
              onDeleteDocument(doc.docNumber);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reverse / Remove</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
