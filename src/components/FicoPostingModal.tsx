import { FormEvent, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { COST_CENTERS, GL_ACCOUNTS, inferInitialStatus } from '../data/ficoData';
import { CompanyCode, DocumentType, NewFicoPostingInput } from '../types/fico';
import { FicoStatusIndicator } from './FicoStatusIndicator';

interface FicoPostingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: NewFicoPostingInput) => void;
}

const DEFAULT_FORM: NewFicoPostingInput = {
  companyCode: '1000',
  docType: 'KR',
  debitAccountCode: '510200',
  creditAccountCode: '200100',
  costCenterCode: 'CC-101',
  partnerName: '',
  amountUsd: 12500,
  dueDate: '2026-12-30',
  referenceText: '',
};

export function FicoPostingModal({ isOpen, onClose, onSubmit }: FicoPostingModalProps) {
  const [form, setForm] = useState<NewFicoPostingInput>(DEFAULT_FORM);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewStatus = useMemo(
    () => inferInitialStatus(form.docType, form.dueDate),
    [form.docType, form.dueDate],
  );

  if (!isOpen) return null;

  const handleDocTypeChange = (docType: DocumentType) => {
    let debit = form.debitAccountCode;
    let credit = form.creditAccountCode;
    if (docType === 'KR') {
      debit = '510200';
      credit = '200100';
    } else if (docType === 'DR') {
      debit = '120000';
      credit = '400100';
    } else if (docType === 'SA') {
      debit = '500100';
      credit = '100100';
    } else if (docType === 'KZ') {
      debit = '200100';
      credit = '100100';
    } else if (docType === 'DZ') {
      debit = '100100';
      credit = '120000';
    }
    setForm({ ...form, docType, debitAccountCode: debit, creditAccountCode: credit });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.partnerName.trim()) {
      setErrorMsg('Partner, vendor, or internal run description is required.');
      return;
    }
    if (form.debitAccountCode === form.creditAccountCode) {
      setErrorMsg('Double-entry rule violation: Debit and Credit G/L accounts cannot be identical.');
      return;
    }
    if (form.amountUsd <= 0) {
      setErrorMsg('Posting amount must be greater than $0.');
      return;
    }
    setErrorMsg(null);
    onSubmit({
      ...form,
      partnerName: form.partnerName.trim(),
      referenceText: form.referenceText.trim() || `${form.docType} Posting — ${form.partnerName.trim()}`,
    });
    setForm(DEFAULT_FORM);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fb50-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="fb50-title" className="text-base font-semibold text-slate-900">
              Post Financial Document (FB50 / FB60 / FB70)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Balanced double-entry journal posting into the Universal Journal with Cost Center assignment.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="companyCode">
                Company Code
              </label>
              <select
                id="companyCode"
                value={form.companyCode}
                onChange={(e) => setForm({ ...form, companyCode: e.target.value as CompanyCode })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="1000">1000 — Orane India</option>
                <option value="2000">2000 — Orane US</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="docType">
                Document Type
              </label>
              <select
                id="docType"
                value={form.docType}
                onChange={(e) => handleDocTypeChange(e.target.value as DocumentType)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white"
              >
                <option value="SA">SA — G/L Document</option>
                <option value="KR">KR — Vendor Invoice (AP)</option>
                <option value="DR">DR — Customer Invoice (AR)</option>
                <option value="KZ">KZ — Vendor Payment</option>
                <option value="DZ">DZ — Customer Receipt</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="costCenterCode">
                Cost Center (CO-CCA)
              </label>
              <select
                id="costCenterCode"
                value={form.costCenterCode}
                onChange={(e) => setForm({ ...form, costCenterCode: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {COST_CENTERS.map((cc) => (
                  <option key={cc.code} value={cc.code}>
                    {cc.code} — {cc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="partnerName">
                Vendor / Customer / Partner
              </label>
              <input
                id="partnerName"
                type="text"
                placeholder="e.g. Tata Steel Digital Ops"
                value={form.partnerName}
                onChange={(e) => setForm({ ...form, partnerName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5" htmlFor="referenceText">
                Document Header Text
              </label>
              <input
                id="referenceText"
                type="text"
                placeholder="e.g. S/4HANA FI-AA Migration Phase 2"
                value={form.referenceText}
                onChange={(e) => setForm({ ...form, referenceText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-800 mb-3">Double-Entry Line Items (Debit = Credit)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1" htmlFor="debitAccount">
                  Debit Account (Posting Key 40)
                </label>
                <select
                  id="debitAccount"
                  value={form.debitAccountCode}
                  onChange={(e) => setForm({ ...form, debitAccountCode: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                >
                  {GL_ACCOUNTS.map((acc) => (
                    <option key={acc.code} value={acc.code}>
                      {acc.code} · {acc.name} ({acc.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1" htmlFor="creditAccount">
                  Credit Account (Posting Key 50)
                </label>
                <select
                  id="creditAccount"
                  value={form.creditAccountCode}
                  onChange={(e) => setForm({ ...form, creditAccountCode: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                >
                  {GL_ACCOUNTS.map((acc) => (
                    <option key={acc.code} value={acc.code}>
                      {acc.code} · {acc.name} ({acc.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-600 mb-1" htmlFor="amountUsd">
                Amount (Group Currency USD)
              </label>
              <input
                id="amountUsd"
                type="number"
                min={1}
                step={100}
                value={form.amountUsd}
                onChange={(e) => setForm({ ...form, amountUsd: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-600 mb-1" htmlFor="dueDate">
                Baseline Due Date
              </label>
              <input
                id="dueDate"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span>Initial Clearing State:</span>
              <FicoStatusIndicator status={previewStatus} />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                Post Document
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
