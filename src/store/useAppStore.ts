import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Account,
  ReconciliationRecord,
  Report,
  BackupRecord,
  AppSettings,
  ToastMessage,
  Business,
  JournalEntry,
  FixedAsset,
  DepreciationEntry,
  AgingRecord,
  Budget,
  AuditLog,
  AuditAction,
  WorkingPaper,
  AppUser,
  AccountingPeriod,
  RecurringTransaction,
  AppDocument,
} from '../types';

// ─── State Interface ─────────────────────────────────────────────────────────

interface AppState {
  // Businesses
  businesses: Business[];
  activeBusinessId: string;

  // Core Data
  accounts: Account[];
  reconciliations: ReconciliationRecord[];
  reports: Report[];
  backups: BackupRecord[];
  settings: AppSettings;
  toasts: ToastMessage[];

  // New Accounting Data
  journalEntries: JournalEntry[];
  fixedAssets: FixedAsset[];
  depreciationEntries: DepreciationEntry[];
  agingRecords: AgingRecord[];
  budgets: Budget[];
  auditLogs: AuditLog[];
  workingPapers: WorkingPaper[];
  appUsers: AppUser[];
  accountingPeriods: AccountingPeriod[];
  recurringTransactions: RecurringTransaction[];
  documents: AppDocument[];

  // UI State
  sidebarCollapsed: boolean;

  // Business Actions
  addBusiness: (b: Business) => void;
  switchBusiness: (id: string) => void;
  updateBusiness: (id: string, updates: Partial<Business>) => void;
  deleteBusiness: (id: string) => void;

  // Account Actions
  addAccount: (account: Account) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;

  // Reconciliation Actions
  addReconciliation: (rec: ReconciliationRecord) => void;
  updateReconciliation: (id: string, updates: Partial<ReconciliationRecord>) => void;

  // Report Actions
  addReport: (report: Report) => void;

  // Backup Actions
  addBackup: (backup: BackupRecord) => void;

  // Settings Actions
  updateSettings: (updates: Partial<AppSettings>) => void;

  // UI Actions
  setSidebarCollapsed: (v: boolean) => void;

  // Toast Actions
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;

  // Journal Entry Actions
  addJournalEntry: (entry: JournalEntry) => void;
  updateJournalEntry: (id: string, updates: Partial<JournalEntry>) => void;
  postJournalEntry: (id: string) => void;
  voidJournalEntry: (id: string, reason: string) => void;

  // Fixed Asset Actions
  addFixedAsset: (asset: FixedAsset) => void;
  updateFixedAsset: (id: string, updates: Partial<FixedAsset>) => void;
  disposeFixedAsset: (id: string, date: string, proceeds: number) => void;
  addDepreciationEntry: (entry: DepreciationEntry) => void;

  // Aging Actions
  addAgingRecord: (record: AgingRecord) => void;
  updateAgingRecord: (id: string, updates: Partial<AgingRecord>) => void;
  deleteAgingRecord: (id: string) => void;

  // Budget Actions
  addBudget: (budget: Budget) => void;
  updateBudget: (id: string, updates: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;

  // Audit (append-only — no delete)
  appendAuditLog: (log: Omit<AuditLog, 'id'>) => void;

  // Working Paper Actions
  addWorkingPaper: (wp: WorkingPaper) => void;
  updateWorkingPaper: (id: string, updates: Partial<WorkingPaper>) => void;
  deleteWorkingPaper: (id: string) => void;

  // User Actions
  addAppUser: (user: AppUser) => void;
  updateAppUser: (id: string, updates: Partial<AppUser>) => void;
  deleteAppUser: (id: string) => void;

  // Accounting Period Actions
  addAccountingPeriod: (period: AccountingPeriod) => void;
  togglePeriodStatus: (id: string) => void;

  // Recurring Transaction Actions
  addRecurringTransaction: (rt: RecurringTransaction) => void;
  updateRecurringTransaction: (id: string, updates: Partial<RecurringTransaction>) => void;
  deleteRecurringTransaction: (id: string) => void;

  // Document Actions
  addDocument: (doc: AppDocument) => void;
  removeDocument: (id: string) => void;
  updateDocument: (id: string, updates: Partial<AppDocument>) => void;
}

// ─── Default / Sample Data ───────────────────────────────────────────────────

const defaultBusiness: Business = {
  id: 'biz-001',
  name: 'Acme Corp LLC',
  industry: 'Manufacturing',
  fiscalYearStart: 'January',
  currency: 'USD',
  dateFormat: 'MM/DD/YYYY',
  createdAt: '2026-01-01T00:00:00Z',
};

const defaultSettings: AppSettings = {
  companyName: 'Acme Corp LLC',
  fiscalYearStart: 'January',
  currency: 'USD',
  dateFormat: 'MM/DD/YYYY',
  userName: 'Jordan Williams',
  userEmail: 'jordan.williams@acmecorp.com',
  userRole: 'Senior Accountant',
  autoBackupEnabled: true,
  backupLocation: 'Local',
  backupFormat: 'JSON',
  backupRetentionDays: 30,
  backupBeforeReconciliation: true,
  weeklyBackup: true,
  monthlyBackup: true,
  emailAlerts: true,
  discrepancyAlerts: true,
  sessionTimeout: 30,
  theme: 'light',
};

const sampleAccounts: Account[] = [
  { id: 'acc-001', number: '1000', name: 'Cash – Operating Account', type: 'Asset', normalBalance: 'Debit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 142580.45, businessId: 'biz-001' },
  { id: 'acc-002', number: '1010', name: 'Cash – Payroll Account', type: 'Asset', normalBalance: 'Debit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 38200.00, businessId: 'biz-001' },
  { id: 'acc-003', number: '1200', name: 'Accounts Receivable', type: 'Asset', normalBalance: 'Debit', lastReconciled: '2026-02-15', status: 'Pending', balance: 87340.20, businessId: 'biz-001' },
  { id: 'acc-004', number: '1300', name: 'Inventory', type: 'Asset', normalBalance: 'Debit', lastReconciled: '2026-01-31', status: 'Discrepancy', balance: 215600.00, businessId: 'biz-001' },
  { id: 'acc-005', number: '1400', name: 'Prepaid Expenses', type: 'Asset', normalBalance: 'Debit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 12450.00, businessId: 'biz-001' },
  { id: 'acc-006', number: '1500', name: 'Fixed Assets – Equipment', type: 'Asset', normalBalance: 'Debit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 540000.00, businessId: 'biz-001' },
  { id: 'acc-007', number: '2000', name: 'Accounts Payable', type: 'Liability', normalBalance: 'Credit', lastReconciled: '2026-02-20', status: 'Pending', balance: 63200.50, businessId: 'biz-001' },
  { id: 'acc-008', number: '2100', name: 'Accrued Liabilities', type: 'Liability', normalBalance: 'Credit', lastReconciled: '2026-01-31', status: 'Discrepancy', balance: 28750.00, businessId: 'biz-001' },
  { id: 'acc-009', number: '2200', name: 'Notes Payable', type: 'Liability', normalBalance: 'Credit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 150000.00, businessId: 'biz-001' },
  { id: 'acc-010', number: '3000', name: 'Common Stock', type: 'Equity', normalBalance: 'Credit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 500000.00, businessId: 'biz-001' },
  { id: 'acc-011', number: '3100', name: 'Retained Earnings', type: 'Equity', normalBalance: 'Credit', lastReconciled: '2026-01-31', status: 'Reconciled', balance: 284030.15, businessId: 'biz-001' },
  { id: 'acc-012', number: '4000', name: 'Sales Revenue', type: 'Revenue', normalBalance: 'Credit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 892400.00, businessId: 'biz-001' },
  { id: 'acc-013', number: '4100', name: 'Service Revenue', type: 'Revenue', normalBalance: 'Credit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 124500.00, businessId: 'biz-001' },
  { id: 'acc-014', number: '5000', name: 'Cost of Goods Sold', type: 'Expense', normalBalance: 'Debit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 412300.00, businessId: 'biz-001' },
  { id: 'acc-015', number: '5100', name: 'Payroll Expense', type: 'Expense', normalBalance: 'Debit', lastReconciled: '2026-02-28', status: 'Reconciled', balance: 238600.00, businessId: 'biz-001' },
];

const sampleReconciliations: ReconciliationRecord[] = [
  {
    id: 'rec-001', accountId: 'acc-001', accountName: 'Cash – Operating Account',
    statementDate: '2026-02-28', bookBalance: 142580.45, bankBalance: 142580.45,
    depositsInTransit: [{ id: 'dit-001', description: 'Customer Payment – Invoice 4821', amount: 8500.00, date: '2026-02-28' }],
    outstandingChecks: [
      { id: 'oc-001', description: 'Check #4412 – Office Supplies', amount: 342.50, date: '2026-02-26' },
      { id: 'oc-002', description: 'Check #4413 – Vendor Payment', amount: 1200.00, date: '2026-02-27' },
    ],
    adjustedBookBalance: 142580.45, adjustedBankBalance: 142580.45, difference: 0,
    status: 'Reconciled', createdAt: '2026-03-01T09:15:00Z',
    notes: 'February bank reconciliation complete.', businessId: 'biz-001',
    workflowStatus: 'Approved', approvedBy: 'Jordan Williams', approvedAt: '2026-03-01T10:00:00Z',
    periodLocked: true, attachments: [],
  },
  {
    id: 'rec-002', accountId: 'acc-002', accountName: 'Cash – Payroll Account',
    statementDate: '2026-02-28', bookBalance: 38200.00, bankBalance: 38200.00,
    depositsInTransit: [], outstandingChecks: [],
    adjustedBookBalance: 38200.00, adjustedBankBalance: 38200.00, difference: 0,
    status: 'Reconciled', createdAt: '2026-03-01T10:00:00Z', businessId: 'biz-001',
    workflowStatus: 'Approved', periodLocked: true, attachments: [],
  },
  {
    id: 'rec-003', accountId: 'acc-004', accountName: 'Inventory',
    statementDate: '2026-02-28', bookBalance: 215600.00, bankBalance: 214875.00,
    depositsInTransit: [], outstandingChecks: [],
    adjustedBookBalance: 215600.00, adjustedBankBalance: 214875.00, difference: 725.00,
    status: 'Discrepancy', createdAt: '2026-03-02T14:30:00Z',
    notes: 'Variance of $725 under investigation – possible write-off required.', businessId: 'biz-001',
    workflowStatus: 'Submitted', submittedBy: 'Jordan Williams', submittedAt: '2026-03-02T15:00:00Z',
    periodLocked: false, attachments: [],
  },
  {
    id: 'rec-004', accountId: 'acc-003', accountName: 'Accounts Receivable',
    statementDate: '2026-02-15', bookBalance: 87340.20, bankBalance: 87340.20,
    depositsInTransit: [{ id: 'dit-002', description: 'Wire Transfer – Client XYZ', amount: 15000.00, date: '2026-02-15' }],
    outstandingChecks: [],
    adjustedBookBalance: 87340.20, adjustedBankBalance: 87340.20, difference: 0,
    status: 'Pending', createdAt: '2026-02-16T08:45:00Z', businessId: 'biz-001',
    workflowStatus: 'Draft', periodLocked: false, attachments: [],
  },
  {
    id: 'rec-005', accountId: 'acc-007', accountName: 'Accounts Payable',
    statementDate: '2026-02-20', bookBalance: 63200.50, bankBalance: 63200.50,
    depositsInTransit: [],
    outstandingChecks: [{ id: 'oc-003', description: 'Vendor Invoice #V-8821', amount: 4800.00, date: '2026-02-18' }],
    adjustedBookBalance: 63200.50, adjustedBankBalance: 63200.50, difference: 0,
    status: 'Pending', createdAt: '2026-02-21T11:00:00Z', businessId: 'biz-001',
    workflowStatus: 'Draft', periodLocked: false, attachments: [],
  },
];

const sampleReports: Report[] = [
  { id: 'rpt-001', name: 'February 2026 Reconciliation Summary', type: 'Reconciliation Summary Report', generatedDate: '2026-03-01', account: 'All Accounts', period: 'Feb 2026', status: 'Ready', businessId: 'biz-001' },
  { id: 'rpt-002', name: 'Q1 2026 Outstanding Items', type: 'Outstanding Items Report', generatedDate: '2026-03-05', account: 'Accounts Receivable', period: 'Q1 2026', status: 'Ready', businessId: 'biz-001' },
  { id: 'rpt-003', name: 'Inventory Discrepancy Analysis', type: 'Discrepancy Analysis Report', generatedDate: '2026-03-02', account: 'Inventory', period: 'Feb 2026', status: 'Ready', businessId: 'biz-001' },
  { id: 'rpt-004', name: 'February Month-End Close', type: 'Month-End Close Report', generatedDate: '2026-03-03', account: 'All Accounts', period: 'Feb 2026', status: 'Ready', businessId: 'biz-001' },
];

const sampleBackups: BackupRecord[] = [
  { id: 'bkp-001', timestamp: '2026-03-25T23:59:00Z', size: '2.4 MB', location: 'Local', format: 'JSON', status: 'Success', trigger: 'Scheduled' },
  { id: 'bkp-002', timestamp: '2026-03-24T23:59:00Z', size: '2.3 MB', location: 'Local', format: 'JSON', status: 'Success', trigger: 'Scheduled' },
  { id: 'bkp-003', timestamp: '2026-03-23T23:59:00Z', size: '2.3 MB', location: 'Local', format: 'JSON', status: 'Success', trigger: 'Scheduled' },
  { id: 'bkp-004', timestamp: '2026-03-22T23:59:00Z', size: '2.2 MB', location: 'Local', format: 'JSON', status: 'Success', trigger: 'Scheduled' },
  { id: 'bkp-005', timestamp: '2026-03-22T14:30:00Z', size: '2.2 MB', location: 'Local', format: 'JSON', status: 'Success', trigger: 'Manual' },
];

const sampleJournalEntries: JournalEntry[] = [
  {
    id: 'je-001', entryNumber: 'JE-2026-0001', date: '2026-01-31',
    description: 'January payroll expense', reference: 'PR-2026-01',
    lines: [
      { id: 'jl-001', accountId: 'acc-015', accountNumber: '5100', accountName: 'Payroll Expense', debit: 38600.00, credit: 0 },
      { id: 'jl-002', accountId: 'acc-002', accountNumber: '1010', accountName: 'Cash – Payroll Account', debit: 0, credit: 38600.00 },
    ],
    status: 'Posted', createdBy: 'Jordan Williams', createdAt: '2026-01-31T17:00:00Z', postedAt: '2026-01-31T17:05:00Z', businessId: 'biz-001',
  },
  {
    id: 'je-002', entryNumber: 'JE-2026-0002', date: '2026-02-01',
    description: 'Revenue recognition – January sales', reference: 'INV-4820',
    lines: [
      { id: 'jl-003', accountId: 'acc-003', accountNumber: '1200', accountName: 'Accounts Receivable', debit: 45200.00, credit: 0 },
      { id: 'jl-004', accountId: 'acc-012', accountNumber: '4000', accountName: 'Sales Revenue', debit: 0, credit: 45200.00 },
    ],
    status: 'Posted', createdBy: 'Jordan Williams', createdAt: '2026-02-01T09:00:00Z', postedAt: '2026-02-01T09:10:00Z', businessId: 'biz-001',
  },
  {
    id: 'je-003', entryNumber: 'JE-2026-0003', date: '2026-02-15',
    description: 'Equipment purchase – CNC Machine', reference: 'PO-8821',
    lines: [
      { id: 'jl-005', accountId: 'acc-006', accountNumber: '1500', accountName: 'Fixed Assets – Equipment', debit: 75000.00, credit: 0 },
      { id: 'jl-006', accountId: 'acc-007', accountNumber: '2000', accountName: 'Accounts Payable', debit: 0, credit: 75000.00 },
    ],
    status: 'Posted', createdBy: 'Jordan Williams', createdAt: '2026-02-15T14:00:00Z', postedAt: '2026-02-15T14:15:00Z', businessId: 'biz-001',
  },
  {
    id: 'je-004', entryNumber: 'JE-2026-0004', date: '2026-03-01',
    description: 'Prepaid insurance amortization', reference: 'ADJ-2026-03',
    lines: [
      { id: 'jl-007', accountId: 'acc-014', accountNumber: '5000', accountName: 'Cost of Goods Sold', debit: 1200.00, credit: 0 },
      { id: 'jl-008', accountId: 'acc-005', accountNumber: '1400', accountName: 'Prepaid Expenses', debit: 0, credit: 1200.00 },
    ],
    status: 'Draft', createdBy: 'Jordan Williams', createdAt: '2026-03-01T08:00:00Z', businessId: 'biz-001',
  },
];

const sampleFixedAssets: FixedAsset[] = [
  {
    id: 'fa-001', assetNumber: 'FA-001', name: 'CNC Milling Machine', description: 'Industrial CNC machine – Plant A',
    accountId: 'acc-006', purchaseDate: '2024-03-15', purchaseCost: 120000.00, salvageValue: 10000.00,
    usefulLifeYears: 10, depreciationMethod: 'Straight-Line',
    accumulatedDepreciation: 22000.00, currentBookValue: 98000.00, status: 'Active', businessId: 'biz-001',
  },
  {
    id: 'fa-002', assetNumber: 'FA-002', name: 'Delivery Truck', description: '2023 Ford Transit – Fleet #3',
    accountId: 'acc-006', purchaseDate: '2023-07-01', purchaseCost: 48000.00, salvageValue: 5000.00,
    usefulLifeYears: 5, depreciationMethod: 'Declining-Balance',
    accumulatedDepreciation: 19200.00, currentBookValue: 28800.00, status: 'Active', businessId: 'biz-001',
  },
];

const sampleAgingRecords: AgingRecord[] = [
  { id: 'ar-001', type: 'AR', contactName: 'Riverside Manufacturing', invoiceNumber: 'INV-4801', invoiceDate: '2026-01-15', dueDate: '2026-02-14', originalAmount: 18500.00, outstandingAmount: 18500.00, bucket: '31-60 Days', daysOverdue: 40, accountId: 'acc-003', businessId: 'biz-001', createdAt: '2026-01-15T00:00:00Z' },
  { id: 'ar-002', type: 'AR', contactName: 'Apex Solutions LLC', invoiceNumber: 'INV-4815', invoiceDate: '2026-02-01', dueDate: '2026-03-03', originalAmount: 9200.00, outstandingAmount: 9200.00, bucket: 'Current', daysOverdue: 0, accountId: 'acc-003', businessId: 'biz-001', createdAt: '2026-02-01T00:00:00Z' },
  { id: 'ar-003', type: 'AP', contactName: 'Industrial Supplies Co.', invoiceNumber: 'V-8800', invoiceDate: '2025-12-01', dueDate: '2025-12-31', originalAmount: 14200.00, outstandingAmount: 14200.00, bucket: '90+ Days', daysOverdue: 95, accountId: 'acc-007', businessId: 'biz-001', createdAt: '2025-12-01T00:00:00Z' },
  { id: 'ar-004', type: 'AP', contactName: 'Office Pro Supplies', invoiceNumber: 'V-9100', invoiceDate: '2026-02-15', dueDate: '2026-03-17', originalAmount: 3400.00, outstandingAmount: 3400.00, bucket: 'Current', daysOverdue: 0, accountId: 'acc-007', businessId: 'biz-001', createdAt: '2026-02-15T00:00:00Z' },
];

const sampleBudgets: Budget[] = [
  {
    id: 'bgt-001', name: 'FY2026 Operating Budget', fiscalYear: 2026,
    lines: [
      { id: 'bl-001', accountId: 'acc-012', accountName: 'Sales Revenue', accountNumber: '4000', period: '2026-01', budgetedAmount: 75000 },
      { id: 'bl-002', accountId: 'acc-012', accountName: 'Sales Revenue', accountNumber: '4000', period: '2026-02', budgetedAmount: 80000 },
      { id: 'bl-003', accountId: 'acc-012', accountName: 'Sales Revenue', accountNumber: '4000', period: '2026-03', budgetedAmount: 82000 },
      { id: 'bl-004', accountId: 'acc-014', accountName: 'Cost of Goods Sold', accountNumber: '5000', period: '2026-01', budgetedAmount: 35000 },
      { id: 'bl-005', accountId: 'acc-014', accountName: 'Cost of Goods Sold', accountNumber: '5000', period: '2026-02', budgetedAmount: 37000 },
      { id: 'bl-006', accountId: 'acc-014', accountName: 'Cost of Goods Sold', accountNumber: '5000', period: '2026-03', budgetedAmount: 38000 },
      { id: 'bl-007', accountId: 'acc-015', accountName: 'Payroll Expense', accountNumber: '5100', period: '2026-01', budgetedAmount: 38000 },
      { id: 'bl-008', accountId: 'acc-015', accountName: 'Payroll Expense', accountNumber: '5100', period: '2026-02', budgetedAmount: 38000 },
      { id: 'bl-009', accountId: 'acc-015', accountName: 'Payroll Expense', accountNumber: '5100', period: '2026-03', budgetedAmount: 40000 },
    ],
    createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z', businessId: 'biz-001',
  },
];

const sampleWorkingPapers: WorkingPaper[] = [
  {
    id: 'wp-001', title: 'February 2026 Month-End Close', period: 'Feb 2026',
    engagementType: 'Month-End Close', overallStatus: 'Completed',
    sections: [
      { id: 'wps-001', title: 'Cash Reconciliation', status: 'Completed', preparedBy: 'Jordan Williams', reviewedBy: 'Jordan Williams', preparedAt: '2026-03-01T09:00:00Z', reviewedAt: '2026-03-01T10:00:00Z', attachments: [] },
      { id: 'wps-002', title: 'Accounts Receivable Aging', status: 'Completed', preparedBy: 'Jordan Williams', preparedAt: '2026-03-01T11:00:00Z', attachments: [] },
      { id: 'wps-003', title: 'Inventory Count Variance', status: 'In Progress', preparedBy: 'Jordan Williams', preparedAt: '2026-03-02T14:00:00Z', notes: 'Variance of $725 pending investigation.', attachments: [] },
    ],
    createdBy: 'Jordan Williams', createdAt: '2026-03-01T08:00:00Z', updatedAt: '2026-03-02T14:30:00Z', businessId: 'biz-001',
  },
];

const sampleAppUsers: AppUser[] = [
  { id: 'usr-001', name: 'Jordan Williams', email: 'jordan.williams@acmecorp.com', role: 'Admin', status: 'Active', lastLogin: '2026-03-26T08:00:00Z', createdAt: '2026-01-01T00:00:00Z', businessIds: ['biz-001'] },
  { id: 'usr-002', name: 'Alex Chen', email: 'alex.chen@acmecorp.com', role: 'Preparer', status: 'Active', lastLogin: '2026-03-25T17:00:00Z', createdAt: '2026-01-15T00:00:00Z', businessIds: ['biz-001'] },
  { id: 'usr-003', name: 'Sam Rivera', email: 's.rivera@acmecorp.com', role: 'Reviewer', status: 'Active', lastLogin: '2026-03-24T09:00:00Z', createdAt: '2026-02-01T00:00:00Z', businessIds: ['biz-001'] },
];

const sampleAccountingPeriods: AccountingPeriod[] = [
  { id: 'per-001', label: 'January 2026', period: '2026-01', status: 'Closed', closedBy: 'Jordan Williams', closedAt: '2026-02-03T10:00:00Z', businessId: 'biz-001' },
  { id: 'per-002', label: 'February 2026', period: '2026-02', status: 'Closed', closedBy: 'Jordan Williams', closedAt: '2026-03-03T10:00:00Z', businessId: 'biz-001' },
  { id: 'per-003', label: 'March 2026', period: '2026-03', status: 'Open', businessId: 'biz-001' },
  { id: 'per-004', label: 'April 2026', period: '2026-04', status: 'Open', businessId: 'biz-001' },
];

const sampleRecurringTransactions: RecurringTransaction[] = [
  {
    id: 'rt-001', name: 'Monthly Rent', description: 'Office lease payment – 123 Main St',
    frequency: 'Monthly', nextDueDate: '2026-04-01', isActive: true, lastPostedDate: '2026-03-01',
    lines: [
      { id: 'rl-001', accountId: 'acc-014', accountNumber: '5000', accountName: 'Cost of Goods Sold', debit: 4500.00, credit: 0 },
      { id: 'rl-002', accountId: 'acc-001', accountNumber: '1000', accountName: 'Cash – Operating Account', debit: 0, credit: 4500.00 },
    ],
    businessId: 'biz-001', createdAt: '2026-01-01T00:00:00Z',
  },
];

const sampleAuditLogs: AuditLog[] = [
  { id: 'al-001', timestamp: '2026-03-01T09:15:00Z', action: 'CREATE', entityType: 'ReconciliationRecord', entityId: 'rec-001', entityLabel: 'Cash – Operating Account reconciliation', performedBy: 'Jordan Williams', businessId: 'biz-001' },
  { id: 'al-002', timestamp: '2026-03-01T10:00:00Z', action: 'APPROVAL', entityType: 'ReconciliationRecord', entityId: 'rec-001', entityLabel: 'Cash – Operating Account reconciliation approved', performedBy: 'Jordan Williams', businessId: 'biz-001' },
  { id: 'al-003', timestamp: '2026-03-02T14:30:00Z', action: 'CREATE', entityType: 'ReconciliationRecord', entityId: 'rec-003', entityLabel: 'Inventory reconciliation – discrepancy found', performedBy: 'Jordan Williams', businessId: 'biz-001' },
  { id: 'al-004', timestamp: '2026-03-03T10:00:00Z', action: 'PERIOD_LOCK', entityType: 'AccountingPeriod', entityId: 'per-002', entityLabel: 'February 2026 period closed', performedBy: 'Jordan Williams', businessId: 'biz-001' },
  { id: 'al-005', timestamp: '2026-03-05T09:00:00Z', action: 'CREATE', entityType: 'JournalEntry', entityId: 'je-002', entityLabel: 'JE-2026-0002 posted', performedBy: 'Jordan Williams', businessId: 'biz-001' },
];

// ─── Store ───────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      // Audit helper — keeps logic DRY across all mutating actions
      const audit = (
        action: AuditAction,
        entityType: string,
        entityId: string,
        entityLabel: string,
        changes?: Record<string, { before: unknown; after: unknown }>
      ) => {
        const state = get();
        const log: AuditLog = {
          id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
          action,
          entityType,
          entityId,
          entityLabel,
          performedBy: state.settings.userName,
          businessId: state.activeBusinessId,
          ...(changes ? { changes } : {}),
        };
        set((s) => ({ auditLogs: [log, ...s.auditLogs].slice(0, 10000) }));
      };

      return {
        businesses: [defaultBusiness],
        activeBusinessId: 'biz-001',
        accounts: sampleAccounts,
        reconciliations: sampleReconciliations,
        reports: sampleReports,
        backups: sampleBackups,
        settings: defaultSettings,
        toasts: [],
        sidebarCollapsed: false,

        // New collections
        journalEntries: sampleJournalEntries,
        fixedAssets: sampleFixedAssets,
        depreciationEntries: [],
        agingRecords: sampleAgingRecords,
        budgets: sampleBudgets,
        auditLogs: sampleAuditLogs,
        workingPapers: sampleWorkingPapers,
        appUsers: sampleAppUsers,
        accountingPeriods: sampleAccountingPeriods,
        recurringTransactions: sampleRecurringTransactions,
        documents: [],

        // ── Business Actions ────────────────────────────────────────────────
        addBusiness: (b) => {
          set((state) => ({ businesses: [...state.businesses, b] }));
          audit('CREATE', 'Business', b.id, `Business "${b.name}" created`);
        },

        switchBusiness: (id) => set({ activeBusinessId: id }),

        updateBusiness: (id, updates) => {
          set((state) => ({
            businesses: state.businesses.map((b) => (b.id === id ? { ...b, ...updates } : b)),
          }));
          audit('UPDATE', 'Business', id, `Business updated`);
        },

        deleteBusiness: (id) =>
          set((state) => {
            const remaining = state.businesses.filter((b) => b.id !== id);
            const newActiveId = state.activeBusinessId === id
              ? (remaining[0]?.id || '')
              : state.activeBusinessId;
            return {
              businesses: remaining,
              activeBusinessId: newActiveId,
              accounts: state.accounts.filter((a) => a.businessId !== id),
              reconciliations: state.reconciliations.filter((r) => r.businessId !== id),
              reports: state.reports.filter((r) => r.businessId !== id),
              journalEntries: state.journalEntries.filter((j) => j.businessId !== id),
              fixedAssets: state.fixedAssets.filter((f) => f.businessId !== id),
              depreciationEntries: state.depreciationEntries.filter((d) => d.businessId !== id),
              agingRecords: state.agingRecords.filter((a) => a.businessId !== id),
              budgets: state.budgets.filter((b) => b.businessId !== id),
              workingPapers: state.workingPapers.filter((w) => w.businessId !== id),
              accountingPeriods: state.accountingPeriods.filter((p) => p.businessId !== id),
              recurringTransactions: state.recurringTransactions.filter((r) => r.businessId !== id),
            };
          }),

        // ── Account Actions ─────────────────────────────────────────────────
        addAccount: (account) => {
          const withBiz = { ...account, businessId: get().activeBusinessId };
          set((state) => ({ accounts: [...state.accounts, withBiz] }));
          audit('CREATE', 'Account', account.id, `Account ${account.number} – ${account.name} created`);
        },

        updateAccount: (id, updates) => {
          set((state) => ({
            accounts: state.accounts.map((a) => (a.id === id ? { ...a, ...updates } : a)),
          }));
          audit('UPDATE', 'Account', id, `Account updated`);
        },

        deleteAccount: (id) => {
          const acct = get().accounts.find((a) => a.id === id);
          set((state) => ({ accounts: state.accounts.filter((a) => a.id !== id) }));
          audit('DELETE', 'Account', id, `Account ${acct?.number} – ${acct?.name} deleted`);
        },

        // ── Reconciliation Actions ──────────────────────────────────────────
        addReconciliation: (rec) => {
          const withBiz = { ...rec, businessId: get().activeBusinessId };
          set((state) => ({ reconciliations: [withBiz, ...state.reconciliations] }));
          audit('CREATE', 'ReconciliationRecord', rec.id, `Reconciliation for ${rec.accountName} created`);
        },

        updateReconciliation: (id, updates) => {
          set((state) => ({
            reconciliations: state.reconciliations.map((r) => r.id === id ? { ...r, ...updates } : r),
          }));
          if (updates.workflowStatus) {
            audit('APPROVAL', 'ReconciliationRecord', id, `Reconciliation workflow: ${updates.workflowStatus}`);
          } else {
            audit('UPDATE', 'ReconciliationRecord', id, `Reconciliation updated`);
          }
        },

        // ── Report Actions ──────────────────────────────────────────────────
        addReport: (report) => {
          set((state) => ({
            reports: [{ ...report, businessId: get().activeBusinessId }, ...state.reports],
          }));
          audit('CREATE', 'Report', report.id, `Report "${report.name}" generated`);
        },

        // ── Backup Actions ──────────────────────────────────────────────────
        addBackup: (backup) =>
          set((state) => ({ backups: [backup, ...state.backups].slice(0, 50) })),

        // ── Settings Actions ────────────────────────────────────────────────
        updateSettings: (updates) =>
          set((state) => ({ settings: { ...state.settings, ...updates } })),

        // ── UI Actions ──────────────────────────────────────────────────────
        setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

        // ── Toast Actions ───────────────────────────────────────────────────
        addToast: (toast) => {
          const id = `toast-${Date.now()}-${Math.random()}`;
          set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
          setTimeout(() => get().removeToast(id), 5000);
        },

        removeToast: (id) =>
          set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

        // ── Journal Entry Actions ───────────────────────────────────────────
        addJournalEntry: (entry) => {
          const withBiz = { ...entry, businessId: get().activeBusinessId };
          set((state) => ({ journalEntries: [withBiz, ...state.journalEntries] }));
          audit('CREATE', 'JournalEntry', entry.id, `${entry.entryNumber} – ${entry.description}`);
        },

        updateJournalEntry: (id, updates) => {
          set((state) => ({
            journalEntries: state.journalEntries.map((j) => j.id === id ? { ...j, ...updates } : j),
          }));
          audit('UPDATE', 'JournalEntry', id, `Journal entry updated`);
        },

        postJournalEntry: (id) => {
          const entry = get().journalEntries.find((j) => j.id === id);
          if (!entry) return;
          set((state) => ({
            journalEntries: state.journalEntries.map((j) =>
              j.id === id ? { ...j, status: 'Posted', postedAt: new Date().toISOString() } : j
            ),
          }));
          audit('UPDATE', 'JournalEntry', id, `${entry.entryNumber} posted`);
        },

        voidJournalEntry: (id, reason) => {
          const entry = get().journalEntries.find((j) => j.id === id);
          if (!entry) return;
          set((state) => ({
            journalEntries: state.journalEntries.map((j) =>
              j.id === id ? { ...j, status: 'Voided', voidedAt: new Date().toISOString(), voidReason: reason } : j
            ),
          }));
          audit('VOID', 'JournalEntry', id, `${entry.entryNumber} voided: ${reason}`);
        },

        // ── Fixed Asset Actions ─────────────────────────────────────────────
        addFixedAsset: (asset) => {
          const withBiz = { ...asset, businessId: get().activeBusinessId };
          set((state) => ({ fixedAssets: [...state.fixedAssets, withBiz] }));
          audit('CREATE', 'FixedAsset', asset.id, `Asset ${asset.assetNumber} – ${asset.name} added`);
        },

        updateFixedAsset: (id, updates) => {
          set((state) => ({
            fixedAssets: state.fixedAssets.map((f) => f.id === id ? { ...f, ...updates } : f),
          }));
          audit('UPDATE', 'FixedAsset', id, `Fixed asset updated`);
        },

        disposeFixedAsset: (id, date, proceeds) => {
          const asset = get().fixedAssets.find((f) => f.id === id);
          set((state) => ({
            fixedAssets: state.fixedAssets.map((f) =>
              f.id === id ? { ...f, status: 'Disposed', disposalDate: date, disposalProceeds: proceeds } : f
            ),
          }));
          audit('UPDATE', 'FixedAsset', id, `Asset ${asset?.assetNumber} disposed on ${date}`);
        },

        addDepreciationEntry: (entry) => {
          const withBiz = { ...entry, businessId: get().activeBusinessId };
          set((state) => ({ depreciationEntries: [...state.depreciationEntries, withBiz] }));
          audit('CREATE', 'DepreciationEntry', entry.id, `Depreciation entry for period ${entry.period}`);
        },

        // ── Aging Actions ───────────────────────────────────────────────────
        addAgingRecord: (record) => {
          const withBiz = { ...record, businessId: get().activeBusinessId };
          set((state) => ({ agingRecords: [withBiz, ...state.agingRecords] }));
          audit('CREATE', 'AgingRecord', record.id, `${record.type} – ${record.contactName} ${record.invoiceNumber} added`);
        },

        updateAgingRecord: (id, updates) => {
          set((state) => ({
            agingRecords: state.agingRecords.map((a) => a.id === id ? { ...a, ...updates } : a),
          }));
          audit('UPDATE', 'AgingRecord', id, `Aging record updated`);
        },

        deleteAgingRecord: (id) => {
          const rec = get().agingRecords.find((a) => a.id === id);
          set((state) => ({ agingRecords: state.agingRecords.filter((a) => a.id !== id) }));
          audit('DELETE', 'AgingRecord', id, `${rec?.type} – ${rec?.invoiceNumber} deleted`);
        },

        // ── Budget Actions ──────────────────────────────────────────────────
        addBudget: (budget) => {
          const withBiz = { ...budget, businessId: get().activeBusinessId };
          set((state) => ({ budgets: [...state.budgets, withBiz] }));
          audit('CREATE', 'Budget', budget.id, `Budget "${budget.name}" created`);
        },

        updateBudget: (id, updates) => {
          set((state) => ({
            budgets: state.budgets.map((b) => b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b),
          }));
          audit('UPDATE', 'Budget', id, `Budget updated`);
        },

        deleteBudget: (id) => {
          const bgt = get().budgets.find((b) => b.id === id);
          set((state) => ({ budgets: state.budgets.filter((b) => b.id !== id) }));
          audit('DELETE', 'Budget', id, `Budget "${bgt?.name}" deleted`);
        },

        // ── Audit (append-only) ─────────────────────────────────────────────
        appendAuditLog: (log) =>
          set((state) => ({
            auditLogs: [{ ...log, id: `al-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }, ...state.auditLogs].slice(0, 10000),
          })),

        // ── Working Paper Actions ───────────────────────────────────────────
        addWorkingPaper: (wp) => {
          const withBiz = { ...wp, businessId: get().activeBusinessId };
          set((state) => ({ workingPapers: [withBiz, ...state.workingPapers] }));
          audit('CREATE', 'WorkingPaper', wp.id, `Working paper "${wp.title}" created`);
        },

        updateWorkingPaper: (id, updates) => {
          set((state) => ({
            workingPapers: state.workingPapers.map((w) => w.id === id ? { ...w, ...updates, updatedAt: new Date().toISOString() } : w),
          }));
          audit('UPDATE', 'WorkingPaper', id, `Working paper updated`);
        },

        deleteWorkingPaper: (id) => {
          const wp = get().workingPapers.find((w) => w.id === id);
          set((state) => ({ workingPapers: state.workingPapers.filter((w) => w.id !== id) }));
          audit('DELETE', 'WorkingPaper', id, `Working paper "${wp?.title}" deleted`);
        },

        // ── User Actions ────────────────────────────────────────────────────
        addAppUser: (user) => {
          set((state) => ({ appUsers: [...state.appUsers, user] }));
          audit('CREATE', 'AppUser', user.id, `User ${user.name} (${user.role}) added`);
        },

        updateAppUser: (id, updates) => {
          set((state) => ({
            appUsers: state.appUsers.map((u) => u.id === id ? { ...u, ...updates } : u),
          }));
          audit('UPDATE', 'AppUser', id, `User updated`);
        },

        deleteAppUser: (id) => {
          const user = get().appUsers.find((u) => u.id === id);
          set((state) => ({ appUsers: state.appUsers.filter((u) => u.id !== id) }));
          audit('DELETE', 'AppUser', id, `User ${user?.name} removed`);
        },

        // ── Accounting Period Actions ────────────────────────────────────────
        addAccountingPeriod: (period) => {
          const withBiz = { ...period, businessId: get().activeBusinessId };
          set((state) => ({ accountingPeriods: [...state.accountingPeriods, withBiz] }));
        },

        togglePeriodStatus: (id) => {
          const period = get().accountingPeriods.find((p) => p.id === id);
          if (!period) return;
          const isClosing = period.status === 'Open';
          set((state) => ({
            accountingPeriods: state.accountingPeriods.map((p) =>
              p.id === id
                ? {
                    ...p,
                    status: isClosing ? 'Closed' : 'Open',
                    closedBy: isClosing ? get().settings.userName : undefined,
                    closedAt: isClosing ? new Date().toISOString() : undefined,
                  }
                : p
            ),
          }));
          audit('PERIOD_LOCK', 'AccountingPeriod', id, `Period ${period.label} ${isClosing ? 'closed' : 're-opened'}`);
        },

        // ── Recurring Transaction Actions ────────────────────────────────────
        addRecurringTransaction: (rt) => {
          const withBiz = { ...rt, businessId: get().activeBusinessId };
          set((state) => ({ recurringTransactions: [...state.recurringTransactions, withBiz] }));
          audit('CREATE', 'RecurringTransaction', rt.id, `Recurring transaction "${rt.name}" created`);
        },

        updateRecurringTransaction: (id, updates) => {
          set((state) => ({
            recurringTransactions: state.recurringTransactions.map((r) => r.id === id ? { ...r, ...updates } : r),
          }));
          audit('UPDATE', 'RecurringTransaction', id, `Recurring transaction updated`);
        },

        deleteRecurringTransaction: (id) => {
          const rt = get().recurringTransactions.find((r) => r.id === id);
          set((state) => ({ recurringTransactions: state.recurringTransactions.filter((r) => r.id !== id) }));
          audit('DELETE', 'RecurringTransaction', id, `Recurring transaction "${rt?.name}" deleted`);
        },

        // ── Document Actions ─────────────────────────────────────────────────
        addDocument: (doc) => {
          const withBiz = { ...doc, businessId: get().activeBusinessId };
          set((state) => ({ documents: [withBiz, ...state.documents] }));
        },
        removeDocument: (id) =>
          set((state) => ({ documents: state.documents.filter((d) => d.id !== id) })),
        updateDocument: (id, updates) =>
          set((state) => ({
            documents: state.documents.map((d) => d.id === id ? { ...d, ...updates } : d),
          })),
      };
    },
    {
      name: 'accountant-app-storage',
      partialize: (state) => ({
        businesses: state.businesses,
        activeBusinessId: state.activeBusinessId,
        accounts: state.accounts,
        reconciliations: state.reconciliations,
        reports: state.reports,
        backups: state.backups,
        settings: state.settings,
        sidebarCollapsed: state.sidebarCollapsed,
        journalEntries: state.journalEntries,
        fixedAssets: state.fixedAssets,
        depreciationEntries: state.depreciationEntries,
        agingRecords: state.agingRecords,
        budgets: state.budgets,
        auditLogs: state.auditLogs,
        workingPapers: state.workingPapers,
        appUsers: state.appUsers,
        accountingPeriods: state.accountingPeriods,
        recurringTransactions: state.recurringTransactions,
        documents: state.documents,
      }),
    }
  )
);

// ─── Backup Export ───────────────────────────────────────────────────────────

export const getAppDataForBackup = () => {
  const state = useAppStore.getState();
  return {
    businesses: state.businesses,
    accounts: state.accounts,
    reconciliations: state.reconciliations,
    reports: state.reports,
    journalEntries: state.journalEntries,
    fixedAssets: state.fixedAssets,
    agingRecords: state.agingRecords,
    budgets: state.budgets,
    workingPapers: state.workingPapers,
    appUsers: state.appUsers,
    accountingPeriods: state.accountingPeriods,
    recurringTransactions: state.recurringTransactions,
    settings: state.settings,
    exportedAt: new Date().toISOString(),
    version: '2.0.0',
  };
};

// ─── CSV Helpers ─────────────────────────────────────────────────────────────

export const generateAccountsCSV = (accounts: Account[]): string => {
  const headers = ['Account #', 'Account Name', 'Type', 'Normal Balance', 'Balance', 'Last Reconciled', 'Status'];
  const rows = accounts.map((a) => [
    a.number, `"${a.name}"`, a.type, a.normalBalance,
    a.balance.toFixed(2), a.lastReconciled || 'Never', a.status,
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
};

export const generateReconciliationsCSV = (recs: ReconciliationRecord[]): string => {
  const headers = ['ID', 'Account Name', 'Statement Date', 'Book Balance', 'Bank Balance', 'Difference', 'Status'];
  const rows = recs.map((r) => [
    r.id, `"${r.accountName}"`, r.statementDate,
    r.bookBalance.toFixed(2), r.bankBalance.toFixed(2), r.difference.toFixed(2), r.status,
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
};

export const generateJournalCSV = (entries: JournalEntry[]): string => {
  const headers = ['Entry #', 'Date', 'Description', 'Account #', 'Account Name', 'Debit', 'Credit', 'Status'];
  const rows: string[][] = [];
  entries.forEach((e) => {
    e.lines.forEach((l) => {
      rows.push([e.entryNumber, e.date, `"${e.description}"`, l.accountNumber, `"${l.accountName}"`, l.debit.toFixed(2), l.credit.toFixed(2), e.status]);
    });
  });
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
};

export const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
