export type CompanyCode = '1000' | '2000';
export type DocumentType = 'SA' | 'KR' | 'DR' | 'KZ' | 'DZ';
export type LedgerModule = 'FI-GL' | 'FI-AP' | 'FI-AR' | 'CO-CCA';
export type ClearingStatus = 'Posted' | 'Open' | 'Cleared' | 'Overdue';
export type TimeRange = '15m' | '1h' | '24h' | '7d';
export type FicoNavSection = 'overview' | 'ledger' | 'reports' | 'workflow' | 'artifacts';

export interface GlAccount {
  code: string;
  name: string;
  category: 'Asset' | 'Liability' | 'Revenue' | 'Expense';
}

export interface CostCenter {
  code: string;
  name: string;
  companyCode: CompanyCode;
  owner: string;
  annualBudgetUsd: number;
}

export interface FicoDocument {
  docNumber: string;
  companyCode: CompanyCode;
  postingDate: string;
  dueDate: string;
  fiscalPeriod: string;
  docType: DocumentType;
  module: LedgerModule;
  debitAccountCode: string;
  debitAccountName: string;
  creditAccountCode: string;
  creditAccountName: string;
  costCenterCode: string;
  partnerName: string;
  amountUsd: number;
  currency: 'USD' | 'INR' | 'EUR';
  localAmount: number;
  status: ClearingStatus;
  referenceText: string;
}

export interface NewFicoPostingInput {
  companyCode: CompanyCode;
  docType: DocumentType;
  debitAccountCode: string;
  creditAccountCode: string;
  costCenterCode: string;
  partnerName: string;
  amountUsd: number;
  dueDate: string;
  referenceText: string;
}

export interface FinancialTimePoint {
  timestamp: string;
  postingVolumeUsd: number;
  cashBalanceUsd: number;
  txPerMinute: number;
  openPayablesUsd: number;
}

export interface CostCenterSummary {
  code: string;
  name: string;
  companyCode: CompanyCode;
  owner: string;
  budgetUsd: number;
  actualUsd: number;
  varianceUsd: number;
  utilizationPct: number;
  health: 'Within Plan' | 'Near Limit' | 'Over Budget';
}

export interface AgingBucketRow {
  bucket: 'Current' | '1–30 Days' | '31–60 Days' | '60+ Days Overdue';
  apCount: number;
  apAmountUsd: number;
  arCount: number;
  arAmountUsd: number;
}

export interface FicoTestCase {
  id: string;
  title: string;
  tcodeRef: string;
  precondition: string;
  expectedResult: string;
  actualResult: string;
  status: 'Passed' | 'Failed' | 'Pending';
  durationMs: number;
}
