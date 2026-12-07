import {
  AgingBucketRow,
  ClearingStatus,
  CompanyCode,
  CostCenter,
  CostCenterSummary,
  DocumentType,
  FicoDocument,
  FinancialTimePoint,
  GlAccount,
  LedgerModule,
  NewFicoPostingInput,
  TimeRange,
} from '../types/fico';

export const GL_ACCOUNTS: GlAccount[] = [
  { code: '100100', name: 'Cash & Bank Clearing', category: 'Asset' },
  { code: '120000', name: 'Accounts Receivable (Domestic)', category: 'Asset' },
  { code: '150000', name: 'Enterprise Software Assets', category: 'Asset' },
  { code: '200100', name: 'Accounts Payable (Vendors)', category: 'Liability' },
  { code: '220000', name: 'Accrued Taxes & Statutory', category: 'Liability' },
  { code: '400100', name: 'SAP Consulting Revenue', category: 'Revenue' },
  { code: '400200', name: 'Managed Services Revenue', category: 'Revenue' },
  { code: '500100', name: 'Consultant Payroll & Benefits', category: 'Expense' },
  { code: '510200', name: 'Cloud Infrastructure & Hosting', category: 'Expense' },
  { code: '520300', name: 'Vendor Subcontracting Expense', category: 'Expense' },
  { code: '530400', name: 'Travel & Client Deployment', category: 'Expense' },
];

export const COST_CENTERS: CostCenter[] = [
  { code: 'CC-101', name: 'SAP S/4HANA Practice', companyCode: '1000', owner: 'R. Deshmukh', annualBudgetUsd: 160000 },
  { code: 'CC-201', name: 'Enterprise Cloud Delivery', companyCode: '1000', owner: 'A. Nair', annualBudgetUsd: 115000 },
  { code: 'CC-301', name: 'North America Advisory', companyCode: '2000', owner: 'M. Vance', annualBudgetUsd: 145000 },
  { code: 'CC-401', name: 'Corporate Finance & Shared Ops', companyCode: '1000', owner: 'S. Kulkarni', annualBudgetUsd: 85000 },
];

export const INITIAL_FICO_DOCUMENTS: FicoDocument[] = [
  {
    docNumber: '1900000128',
    companyCode: '1000',
    postingDate: '2026-12-01',
    dueDate: '2026-12-31',
    fiscalPeriod: '12/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400100',
    creditAccountName: 'SAP Consulting Revenue',
    costCenterCode: 'CC-101',
    partnerName: 'Bharat Heavy Logistics Ltd',
    amountUsd: 48500,
    currency: 'INR',
    localAmount: 4074000,
    status: 'Open',
    referenceText: 'S/4HANA FI-GL Rollout Milestone 2',
  },
  {
    docNumber: '1900000127',
    companyCode: '1000',
    postingDate: '2026-11-29',
    dueDate: '2026-12-29',
    fiscalPeriod: '11/2026',
    docType: 'KR',
    module: 'FI-AP',
    debitAccountCode: '510200',
    debitAccountName: 'Cloud Infrastructure & Hosting',
    creditAccountCode: '200100',
    creditAccountName: 'Accounts Payable (Vendors)',
    costCenterCode: 'CC-201',
    partnerName: 'Nimbus Hyperscale Cloud',
    amountUsd: 24200,
    currency: 'USD',
    localAmount: 24200,
    status: 'Open',
    referenceText: 'SAP HANA Production Cluster Nov',
  },
  {
    docNumber: '1900000126',
    companyCode: '2000',
    postingDate: '2026-11-28',
    dueDate: '2026-11-28',
    fiscalPeriod: '11/2026',
    docType: 'DZ',
    module: 'FI-AR',
    debitAccountCode: '100100',
    debitAccountName: 'Cash & Bank Clearing',
    creditAccountCode: '120000',
    creditAccountName: 'Accounts Receivable (Domestic)',
    costCenterCode: 'CC-301',
    partnerName: 'Meridian Manufacturing Inc',
    amountUsd: 62000,
    currency: 'USD',
    localAmount: 62000,
    status: 'Cleared',
    referenceText: 'Wire receipt INV-8841 cleared',
  },
  {
    docNumber: '1900000125',
    companyCode: '1000',
    postingDate: '2026-11-26',
    dueDate: '2026-11-26',
    fiscalPeriod: '11/2026',
    docType: 'SA',
    module: 'CO-CCA',
    debitAccountCode: '500100',
    debitAccountName: 'Consultant Payroll & Benefits',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-101',
    partnerName: 'Internal Payroll Run Nov',
    amountUsd: 54000,
    currency: 'INR',
    localAmount: 4536000,
    status: 'Posted',
    referenceText: 'Monthly SAP FICO Consultant Payroll',
  },
  {
    docNumber: '1900000124',
    companyCode: '1000',
    postingDate: '2026-11-22',
    dueDate: '2026-10-15',
    fiscalPeriod: '11/2026',
    docType: 'KR',
    module: 'FI-AP',
    debitAccountCode: '520300',
    debitAccountName: 'Vendor Subcontracting Expense',
    creditAccountCode: '200100',
    creditAccountName: 'Accounts Payable (Vendors)',
    costCenterCode: 'CC-201',
    partnerName: 'Vortex Security Auditors',
    amountUsd: 18400,
    currency: 'USD',
    localAmount: 18400,
    status: 'Overdue',
    referenceText: 'SOX & FICO Segregation of Duties Audit',
  },
  {
    docNumber: '1900000123',
    companyCode: '2000',
    postingDate: '2026-11-20',
    dueDate: '2026-12-20',
    fiscalPeriod: '11/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400200',
    creditAccountName: 'Managed Services Revenue',
    costCenterCode: 'CC-301',
    partnerName: 'Summit Pharma Corp',
    amountUsd: 39000,
    currency: 'USD',
    localAmount: 39000,
    status: 'Open',
    referenceText: 'AMS Support Retainer Q4',
  },
  {
    docNumber: '1900000122',
    companyCode: '1000',
    postingDate: '2026-11-18',
    dueDate: '2026-11-18',
    fiscalPeriod: '11/2026',
    docType: 'KZ',
    module: 'FI-AP',
    debitAccountCode: '200100',
    debitAccountName: 'Accounts Payable (Vendors)',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-401',
    partnerName: 'Apex Legal Advisory',
    amountUsd: 12500,
    currency: 'INR',
    localAmount: 1050000,
    status: 'Cleared',
    referenceText: 'Payment run F110 vendor settlement',
  },
  {
    docNumber: '1900000121',
    companyCode: '1000',
    postingDate: '2026-11-15',
    dueDate: '2026-11-15',
    fiscalPeriod: '11/2026',
    docType: 'SA',
    module: 'CO-CCA',
    debitAccountCode: '530400',
    debitAccountName: 'Travel & Client Deployment',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-101',
    partnerName: 'Onsite Client Workshop',
    amountUsd: 14800,
    currency: 'INR',
    localAmount: 1243200,
    status: 'Posted',
    referenceText: 'Mumbai-Delhi FICO Blueprinting Travel',
  },
  {
    docNumber: '1900000120',
    companyCode: '2000',
    postingDate: '2026-11-12',
    dueDate: '2026-09-25',
    fiscalPeriod: '11/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400100',
    creditAccountName: 'SAP Consulting Revenue',
    costCenterCode: 'CC-301',
    partnerName: 'Pacific Rim Retail Group',
    amountUsd: 31500,
    currency: 'USD',
    localAmount: 31500,
    status: 'Overdue',
    referenceText: 'CO-PA Profitability Analysis Phase 1',
  },
  {
    docNumber: '1900000119',
    companyCode: '1000',
    postingDate: '2026-11-10',
    dueDate: '2026-11-10',
    fiscalPeriod: '11/2026',
    docType: 'SA',
    module: 'FI-GL',
    debitAccountCode: '150000',
    debitAccountName: 'Enterprise Software Assets',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-401',
    partnerName: 'SAP Enterprise Licensing',
    amountUsd: 28000,
    currency: 'EUR',
    localAmount: 26320,
    status: 'Posted',
    referenceText: 'Asset Capitalization FI-AA Integration',
  },
  {
    docNumber: '1900000118',
    companyCode: '1000',
    postingDate: '2026-11-08',
    dueDate: '2026-11-25',
    fiscalPeriod: '11/2026',
    docType: 'KR',
    module: 'FI-AP',
    debitAccountCode: '510200',
    debitAccountName: 'Cloud Infrastructure & Hosting',
    creditAccountCode: '200100',
    creditAccountName: 'Accounts Payable (Vendors)',
    costCenterCode: 'CC-201',
    partnerName: 'Stratos Data Centers',
    amountUsd: 36400,
    currency: 'USD',
    localAmount: 36400,
    status: 'Overdue',
    referenceText: 'DR Replication Sandbox Hosting',
  },
  {
    docNumber: '1900000117',
    companyCode: '2000',
    postingDate: '2026-11-05',
    dueDate: '2026-11-05',
    fiscalPeriod: '11/2026',
    docType: 'DZ',
    module: 'FI-AR',
    debitAccountCode: '100100',
    debitAccountName: 'Cash & Bank Clearing',
    creditAccountCode: '120000',
    creditAccountName: 'Accounts Receivable (Domestic)',
    costCenterCode: 'CC-301',
    partnerName: 'Ironwood Energy Partners',
    amountUsd: 52000,
    currency: 'USD',
    localAmount: 52000,
    status: 'Cleared',
    referenceText: 'ACH Settlement INV-8790',
  },
  {
    docNumber: '1900000116',
    companyCode: '1000',
    postingDate: '2026-11-03',
    dueDate: '2026-11-03',
    fiscalPeriod: '11/2026',
    docType: 'SA',
    module: 'CO-CCA',
    debitAccountCode: '500100',
    debitAccountName: 'Consultant Payroll & Benefits',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-201',
    partnerName: 'Cloud Delivery Payroll',
    amountUsd: 42500,
    currency: 'INR',
    localAmount: 3570000,
    status: 'Posted',
    referenceText: 'Basis & Cloud Integration Team Cost',
  },
  {
    docNumber: '1900000115',
    companyCode: '1000',
    postingDate: '2026-10-30',
    dueDate: '2026-12-10',
    fiscalPeriod: '10/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400100',
    creditAccountName: 'SAP Consulting Revenue',
    costCenterCode: 'CC-101',
    partnerName: 'Indus Auto Components',
    amountUsd: 44000,
    currency: 'INR',
    localAmount: 3696000,
    status: 'Open',
    referenceText: 'Material Ledger & Actual Costing',
  },
  {
    docNumber: '1900000114',
    companyCode: '2000',
    postingDate: '2026-10-28',
    dueDate: '2026-10-28',
    fiscalPeriod: '10/2026',
    docType: 'SA',
    module: 'CO-CCA',
    debitAccountCode: '500100',
    debitAccountName: 'Consultant Payroll & Benefits',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-301',
    partnerName: 'US Advisory Payroll',
    amountUsd: 68500,
    currency: 'USD',
    localAmount: 68500,
    status: 'Posted',
    referenceText: 'NA FICO Senior Architects Payroll',
  },
  {
    docNumber: '1900000113',
    companyCode: '1000',
    postingDate: '2026-10-25',
    dueDate: '2026-11-18',
    fiscalPeriod: '10/2026',
    docType: 'KR',
    module: 'FI-AP',
    debitAccountCode: '520300',
    debitAccountName: 'Vendor Subcontracting Expense',
    creditAccountCode: '200100',
    creditAccountName: 'Accounts Payable (Vendors)',
    costCenterCode: 'CC-101',
    partnerName: 'Zenith ABAP Labs',
    amountUsd: 21800,
    currency: 'INR',
    localAmount: 1831200,
    status: 'Overdue',
    referenceText: 'Custom BAPI & Fiori UI5 Extensions',
  },
  {
    docNumber: '1900000112',
    companyCode: '1000',
    postingDate: '2026-10-22',
    dueDate: '2026-10-22',
    fiscalPeriod: '10/2026',
    docType: 'SA',
    module: 'FI-GL',
    debitAccountCode: '510200',
    debitAccountName: 'Cloud Infrastructure & Hosting',
    creditAccountCode: '220000',
    creditAccountName: 'Accrued Taxes & Statutory',
    costCenterCode: 'CC-401',
    partnerName: 'GST Input Credit Accrual',
    amountUsd: 16200,
    currency: 'INR',
    localAmount: 1360800,
    status: 'Posted',
    referenceText: 'Monthly GST & TDS Statutory Accrual',
  },
  {
    docNumber: '1900000111',
    companyCode: '2000',
    postingDate: '2026-10-19',
    dueDate: '2026-12-19',
    fiscalPeriod: '10/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400200',
    creditAccountName: 'Managed Services Revenue',
    costCenterCode: 'CC-301',
    partnerName: 'Clearwater Healthcare',
    amountUsd: 35600,
    currency: 'USD',
    localAmount: 35600,
    status: 'Open',
    referenceText: 'SAP Treasury & Cash Mgmt Support',
  },
  {
    docNumber: '1900000110',
    companyCode: '1000',
    postingDate: '2026-10-16',
    dueDate: '2026-10-16',
    fiscalPeriod: '10/2026',
    docType: 'KZ',
    module: 'FI-AP',
    debitAccountCode: '200100',
    debitAccountName: 'Accounts Payable (Vendors)',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-201',
    partnerName: 'Nimbus Hyperscale Cloud',
    amountUsd: 19800,
    currency: 'USD',
    localAmount: 19800,
    status: 'Cleared',
    referenceText: 'Cleared Oct Cloud Invoice',
  },
  {
    docNumber: '1900000109',
    companyCode: '1000',
    postingDate: '2026-10-12',
    dueDate: '2026-10-12',
    fiscalPeriod: '10/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400100',
    creditAccountName: 'SAP Consulting Revenue',
    costCenterCode: 'CC-101',
    partnerName: 'Reliance Precision Tools',
    amountUsd: 58000,
    currency: 'INR',
    localAmount: 4872000,
    status: 'Cleared',
    referenceText: 'Central Finance (CFIN) Implementation',
  },
  {
    docNumber: '1900000108',
    companyCode: '1000',
    postingDate: '2026-10-09',
    dueDate: '2026-10-09',
    fiscalPeriod: '10/2026',
    docType: 'SA',
    module: 'CO-CCA',
    debitAccountCode: '530400',
    debitAccountName: 'Travel & Client Deployment',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-401',
    partnerName: 'Executive Summit Travel',
    amountUsd: 26400,
    currency: 'INR',
    localAmount: 2217600,
    status: 'Posted',
    referenceText: 'Q4 Audit & Board Governance Travel',
  },
  {
    docNumber: '1900000107',
    companyCode: '2000',
    postingDate: '2026-10-06',
    dueDate: '2026-11-05',
    fiscalPeriod: '10/2026',
    docType: 'KR',
    module: 'FI-AP',
    debitAccountCode: '520300',
    debitAccountName: 'Vendor Subcontracting Expense',
    creditAccountCode: '200100',
    creditAccountName: 'Accounts Payable (Vendors)',
    costCenterCode: 'CC-301',
    partnerName: 'Beacon Tax Consultants',
    amountUsd: 29400,
    currency: 'USD',
    localAmount: 29400,
    status: 'Overdue',
    referenceText: 'US Sales Tax Vertex Integration',
  },
  {
    docNumber: '1900000106',
    companyCode: '1000',
    postingDate: '2026-10-03',
    dueDate: '2026-10-03',
    fiscalPeriod: '10/2026',
    docType: 'SA',
    module: 'CO-CCA',
    debitAccountCode: '500100',
    debitAccountName: 'Consultant Payroll & Benefits',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-101',
    partnerName: 'SAP Practice Oct Payroll',
    amountUsd: 51200,
    currency: 'INR',
    localAmount: 4300800,
    status: 'Posted',
    referenceText: 'Core FICO Delivery Team Payroll',
  },
  {
    docNumber: '1900000105',
    companyCode: '1000',
    postingDate: '2026-09-29',
    dueDate: '2026-12-28',
    fiscalPeriod: '09/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400200',
    creditAccountName: 'Managed Services Revenue',
    costCenterCode: 'CC-201',
    partnerName: 'Deccan Agro Industries',
    amountUsd: 27800,
    currency: 'INR',
    localAmount: 2335200,
    status: 'Open',
    referenceText: 'SAP Cloud ALM Monitoring Subscription',
  },
  {
    docNumber: '1900000104',
    companyCode: '2000',
    postingDate: '2026-09-25',
    dueDate: '2026-09-25',
    fiscalPeriod: '09/2026',
    docType: 'SA',
    module: 'FI-GL',
    debitAccountCode: '500100',
    debitAccountName: 'Consultant Payroll & Benefits',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-301',
    partnerName: 'US Advisory Sep Payroll',
    amountUsd: 49500,
    currency: 'USD',
    localAmount: 49500,
    status: 'Posted',
    referenceText: 'North America Delivery Cost Run',
  },
  {
    docNumber: '1900000103',
    companyCode: '1000',
    postingDate: '2026-09-21',
    dueDate: '2026-09-21',
    fiscalPeriod: '09/2026',
    docType: 'SA',
    module: 'CO-CCA',
    debitAccountCode: '510200',
    debitAccountName: 'Cloud Infrastructure & Hosting',
    creditAccountCode: '100100',
    creditAccountName: 'Cash & Bank Clearing',
    costCenterCode: 'CC-401',
    partnerName: 'Shared IT Infrastructure',
    amountUsd: 38200,
    currency: 'INR',
    localAmount: 3208800,
    status: 'Posted',
    referenceText: 'ERP Security & GRC Licensing',
  },
  {
    docNumber: '1900000102',
    companyCode: '1000',
    postingDate: '2026-09-18',
    dueDate: '2026-10-18',
    fiscalPeriod: '09/2026',
    docType: 'KR',
    module: 'FI-AP',
    debitAccountCode: '530400',
    debitAccountName: 'Travel & Client Deployment',
    creditAccountCode: '200100',
    creditAccountName: 'Accounts Payable (Vendors)',
    costCenterCode: 'CC-101',
    partnerName: 'Global Corporate Travel',
    amountUsd: 16900,
    currency: 'INR',
    localAmount: 1419600,
    status: 'Cleared',
    referenceText: 'Client Go-Live Travel Settlement',
  },
  {
    docNumber: '1900000101',
    companyCode: '2000',
    postingDate: '2026-09-15',
    dueDate: '2026-09-15',
    fiscalPeriod: '09/2026',
    docType: 'DR',
    module: 'FI-AR',
    debitAccountCode: '120000',
    debitAccountName: 'Accounts Receivable (Domestic)',
    creditAccountCode: '400100',
    creditAccountName: 'SAP Consulting Revenue',
    costCenterCode: 'CC-301',
    partnerName: 'Vanguard Aerospace Corp',
    amountUsd: 74000,
    currency: 'USD',
    localAmount: 74000,
    status: 'Cleared',
    referenceText: 'SAP S/4HANA Finance Transformation Phase 1',
  },
];

export function generateInitialFinancialStream(range: TimeRange): FinancialTimePoint[] {
  const count = range === '15m' ? 18 : range === '1h' ? 24 : range === '24h' ? 24 : 20;
  const now = new Date('2026-12-02T13:00:00');
  const stepMs =
    range === '15m'
      ? 50 * 1000
      : range === '1h'
        ? 150 * 1000
        : range === '24h'
          ? 3600 * 1000
          : 8 * 3600 * 1000;

  let cash = 482000;
  const points: FinancialTimePoint[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const t = new Date(now.getTime() - i * stepMs);
    const wave = Math.sin(i * 0.55) * 14500 + Math.cos(i * 0.3) * 7200;
    const postingVolumeUsd = Math.max(22000, Math.round(68000 + wave));
    cash = Math.max(410000, Math.round(cash + Math.sin(i * 0.6) * 4800));
    const txPerMinute = Math.max(12, Math.round(38 + Math.sin(i * 0.7) * 11));
    const openPayablesUsd = Math.max(82000, Math.round(130000 + Math.cos(i * 0.4) * 18000));

    const label =
      range === '7d'
        ? `${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}h`
        : `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}:${String(t.getSeconds()).padStart(2, '0')}`;

    points.push({
      timestamp: label,
      postingVolumeUsd,
      cashBalanceUsd: cash,
      txPerMinute,
      openPayablesUsd,
    });
  }
  return points;
}

export function generateNextFinancialTick(prev: FinancialTimePoint): FinancialTimePoint {
  const now = new Date();
  const label = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  const postingVolumeUsd = Math.max(24000, Math.min(125000, Math.round(prev.postingVolumeUsd + (Math.random() - 0.48) * 9500)));
  const cashBalanceUsd = Math.max(390000, Math.min(680000, Math.round(prev.cashBalanceUsd + (Math.random() - 0.47) * 5200)));
  const txPerMinute = Math.max(14, Math.min(72, Math.round(prev.txPerMinute + (Math.random() - 0.5) * 6)));

  return {
    timestamp: label,
    postingVolumeUsd,
    cashBalanceUsd,
    txPerMinute,
    openPayablesUsd: prev.openPayablesUsd,
  };
}

export function inferModuleFromDocType(docType: DocumentType): LedgerModule {
  if (docType === 'KR' || docType === 'KZ') return 'FI-AP';
  if (docType === 'DR' || docType === 'DZ') return 'FI-AR';
  return 'FI-GL';
}

export function inferInitialStatus(docType: DocumentType, dueDate: string): ClearingStatus {
  if (docType === 'KZ' || docType === 'DZ') return 'Cleared';
  if (docType === 'SA') return 'Posted';
  const today = '2026-12-01';
  return dueDate < today ? 'Overdue' : 'Open';
}

export function buildFicoDocument(input: NewFicoPostingInput, existingCount: number): FicoDocument {
  const debitAcc = GL_ACCOUNTS.find((a) => a.code === input.debitAccountCode);
  const creditAcc = GL_ACCOUNTS.find((a) => a.code === input.creditAccountCode);
  const seq = 1900000129 + existingCount;
  const currency = input.companyCode === '1000' ? 'INR' : 'USD';
  const localAmount = currency === 'INR' ? Math.round(input.amountUsd * 84) : input.amountUsd;

  return {
    docNumber: String(seq),
    companyCode: input.companyCode,
    postingDate: '2026-12-02',
    dueDate: input.dueDate || '2026-12-31',
    fiscalPeriod: '12/2026',
    docType: input.docType,
    module: inferModuleFromDocType(input.docType),
    debitAccountCode: input.debitAccountCode,
    debitAccountName: debitAcc?.name ?? input.debitAccountCode,
    creditAccountCode: input.creditAccountCode,
    creditAccountName: creditAcc?.name ?? input.creditAccountCode,
    costCenterCode: input.costCenterCode,
    partnerName: input.partnerName,
    amountUsd: input.amountUsd,
    currency,
    localAmount,
    status: inferInitialStatus(input.docType, input.dueDate),
    referenceText: input.referenceText,
  };
}

export function computeCostCenterSummaries(
  docs: FicoDocument[],
  companyFilter: 'All' | CompanyCode = 'All',
): CostCenterSummary[] {
  const centers = companyFilter === 'All' ? COST_CENTERS : COST_CENTERS.filter((c) => c.companyCode === companyFilter);

  return centers.map((cc) => {
    const actualUsd = docs
      .filter(
        (d) =>
          d.costCenterCode === cc.code &&
          d.debitAccountCode.startsWith('5'), // Expense G/L accounts 5xxxxx
      )
      .reduce((sum, d) => sum + d.amountUsd, 0);

    const varianceUsd = cc.annualBudgetUsd - actualUsd;
    const utilizationPct = cc.annualBudgetUsd > 0 ? Number(((actualUsd / cc.annualBudgetUsd) * 100).toFixed(1)) : 0;
    const health =
      utilizationPct > 100 ? 'Over Budget' : utilizationPct >= 85 ? 'Near Limit' : 'Within Plan';

    return {
      code: cc.code,
      name: cc.name,
      companyCode: cc.companyCode,
      owner: cc.owner,
      budgetUsd: cc.annualBudgetUsd,
      actualUsd,
      varianceUsd,
      utilizationPct,
      health,
    };
  });
}

export function computeAgingBuckets(docs: FicoDocument[]): AgingBucketRow[] {
  const refDate = new Date('2026-12-02T00:00:00');
  const buckets: Record<AgingBucketRow['bucket'], AgingBucketRow> = {
    Current: { bucket: 'Current', apCount: 0, apAmountUsd: 0, arCount: 0, arAmountUsd: 0 },
    '1–30 Days': { bucket: '1–30 Days', apCount: 0, apAmountUsd: 0, arCount: 0, arAmountUsd: 0 },
    '31–60 Days': { bucket: '31–60 Days', apCount: 0, apAmountUsd: 0, arCount: 0, arAmountUsd: 0 },
    '60+ Days Overdue': { bucket: '60+ Days Overdue', apCount: 0, apAmountUsd: 0, arCount: 0, arAmountUsd: 0 },
  };

  docs
    .filter((d) => (d.docType === 'KR' || d.docType === 'DR') && (d.status === 'Open' || d.status === 'Overdue'))
    .forEach((d) => {
      const due = new Date(`${d.dueDate}T00:00:00`);
      const daysPast = Math.floor((refDate.getTime() - due.getTime()) / (1000 * 3600 * 24));
      let key: AgingBucketRow['bucket'] = 'Current';
      if (daysPast > 60) key = '60+ Days Overdue';
      else if (daysPast > 30) key = '31–60 Days';
      else if (daysPast > 0) key = '1–30 Days';

      if (d.docType === 'KR') {
        buckets[key].apCount += 1;
        buckets[key].apAmountUsd += d.amountUsd;
      } else {
        buckets[key].arCount += 1;
        buckets[key].arAmountUsd += d.amountUsd;
      }
    });

  return Object.values(buckets);
}

export function computeFinancialKPIs(docs: FicoDocument[]) {
  const revenueUsd = docs
    .filter((d) => d.creditAccountCode.startsWith('4'))
    .reduce((sum, d) => sum + d.amountUsd, 0);

  const operatingExpenseUsd = docs
    .filter((d) => d.debitAccountCode.startsWith('5'))
    .reduce((sum, d) => sum + d.amountUsd, 0);

  const openApUsd = docs
    .filter((d) => d.docType === 'KR' && (d.status === 'Open' || d.status === 'Overdue'))
    .reduce((sum, d) => sum + d.amountUsd, 0);

  const openArUsd = docs
    .filter((d) => d.docType === 'DR' && (d.status === 'Open' || d.status === 'Overdue'))
    .reduce((sum, d) => sum + d.amountUsd, 0);

  const overdueCount = docs.filter((d) => d.status === 'Overdue').length;

  // Cash delta from inflows (DZ/revenue cash) minus outflows (KZ/expense cash) starting from opening reserve $320,000
  const cashInflows = docs
    .filter((d) => d.debitAccountCode === '100100')
    .reduce((sum, d) => sum + d.amountUsd, 0);
  const cashOutflows = docs
    .filter((d) => d.creditAccountCode === '100100')
    .reduce((sum, d) => sum + d.amountUsd, 0);
  const cashPositionUsd = 540000 + cashInflows - cashOutflows;

  return {
    revenueUsd,
    operatingExpenseUsd,
    ebitdaUsd: revenueUsd - operatingExpenseUsd,
    openApUsd,
    openArUsd,
    overdueCount,
    cashPositionUsd,
  };
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
