// ─── Existing Types ─────────────────────────────────────────────────────────

export type AccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
export type NormalBalance = 'Debit' | 'Credit';
export type ReconciliationStatus = 'Reconciled' | 'Pending' | 'Discrepancy';
export type BackupLocation = 'Local' | 'Cloud';
export type BackupFormat = 'JSON' | 'CSV' | 'PDF';

// ─── New Union Types ─────────────────────────────────────────────────────────

export type JournalEntryStatus = 'Draft' | 'Posted' | 'Voided';
export type WorkflowStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
export type DepreciationMethod = 'Straight-Line' | 'Declining-Balance';
export type AssetStatus = 'Active' | 'Disposed' | 'Fully-Depreciated';
export type AgingBucket = 'Current' | '1-30 Days' | '31-60 Days' | '61-90 Days' | '90+ Days';
export type AgingType = 'AR' | 'AP';
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'EXPORT' | 'PERIOD_LOCK' | 'APPROVAL' | 'VOID';
export type UserRole = 'Admin' | 'Preparer' | 'Reviewer' | 'Client';
export type PeriodStatus = 'Open' | 'Closed';
export type WorkpaperStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Reviewed';
export type RecurringFrequency = 'Weekly' | 'Bi-Weekly' | 'Monthly' | 'Quarterly' | 'Annually';

// ─── Business ───────────────────────────────────────────────────────────────

export interface Business {
  id: string;
  name: string;
  industry?: string;
  fiscalYearStart: string;
  currency: string;
  dateFormat: string;
  createdAt: string;
}

// ─── Chart of Accounts ──────────────────────────────────────────────────────

export interface Account {
  id: string;
  number: string;
  name: string;
  type: AccountType;
  normalBalance: NormalBalance;
  lastReconciled: string | null;
  status: ReconciliationStatus;
  balance: number; // cached display value; authoritative balance computed from JournalEntries
  businessId?: string;
}

// ─── Reconciliation ──────────────────────────────────────────────────────────

export interface TransactionItem {
  id: string;
  description: string;
  amount: number;
  date: string;
}

export interface WorkpaperAttachment {
  id: string;
  name: string;
  fileType: string;
  uploadedDate: string;
  uploadedBy: string;
  description?: string;
}

export interface ReconciliationRecord {
  id: string;
  accountId: string;
  accountName: string;
  statementDate: string;
  bookBalance: number;
  bankBalance: number;
  depositsInTransit: TransactionItem[];
  outstandingChecks: TransactionItem[];
  adjustedBookBalance: number;
  adjustedBankBalance: number;
  difference: number;
  status: ReconciliationStatus;
  createdAt: string;
  notes?: string;
  businessId?: string;
  // Workflow
  workflowStatus: WorkflowStatus;
  submittedBy?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  // Period lock
  periodLocked: boolean;
  // Attachments (name/date only — no binary storage)
  attachments: WorkpaperAttachment[];
  // Bank import
  importedTransactions?: TransactionItem[];
}

// ─── Templates ───────────────────────────────────────────────────────────────

export interface Template {
  id: string;
  name: string;
  description: string;
  category: 'Bank' | 'Credit' | 'Payables' | 'Receivables' | 'Cash' | 'Investment' | 'Intercompany' | 'Month-End';
  icon: string;
  fields: string[];
}

// ─── Reports ─────────────────────────────────────────────────────────────────

export interface Report {
  id: string;
  name: string;
  type: string;
  generatedDate: string;
  account: string;
  period: string;
  status: 'Ready' | 'Processing' | 'Failed';
  businessId?: string;
}

// ─── Backup ──────────────────────────────────────────────────────────────────

export interface BackupRecord {
  id: string;
  timestamp: string;
  size: string;
  location: BackupLocation;
  format: BackupFormat;
  status: 'Success' | 'Failed';
  trigger: 'Scheduled' | 'Manual' | 'Pre-Reconciliation' | 'Weekly' | 'Monthly';
}

// ─── Settings ────────────────────────────────────────────────────────────────

export interface AppSettings {
  companyName: string;
  fiscalYearStart: string;
  currency: string;
  dateFormat: string;
  userName: string;
  userEmail: string;
  userRole: string;
  autoBackupEnabled: boolean;
  backupLocation: BackupLocation;
  backupFormat: BackupFormat;
  backupRetentionDays: number;
  backupBeforeReconciliation: boolean;
  weeklyBackup: boolean;
  monthlyBackup: boolean;
  emailAlerts: boolean;
  discrepancyAlerts: boolean;
  sessionTimeout: number;
  theme: 'light' | 'dark';
}

// ─── Toast ───────────────────────────────────────────────────────────────────

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

// ─── Monthly Activity (Charts) ───────────────────────────────────────────────

export interface MonthlyActivity {
  month: string;
  reconciled: number;
  pending: number;
  discrepancies: number;
}

// ─── Journal Entries ─────────────────────────────────────────────────────────

export interface JournalLine {
  id: string;
  accountId: string;
  accountNumber: string;
  accountName: string;
  debit: number;
  credit: number;
  description?: string;
}

export interface JournalEntry {
  id: string;
  entryNumber: string;
  date: string;
  description: string;
  reference?: string;
  lines: JournalLine[];
  status: JournalEntryStatus;
  createdBy: string;
  createdAt: string;
  postedAt?: string;
  voidedAt?: string;
  voidReason?: string;
  businessId: string;
  recurringTemplateId?: string;
}

// ─── Fixed Assets & Depreciation ─────────────────────────────────────────────

export interface FixedAsset {
  id: string;
  assetNumber: string;
  name: string;
  description?: string;
  accountId: string;
  purchaseDate: string;
  purchaseCost: number;
  salvageValue: number;
  usefulLifeYears: number;
  depreciationMethod: DepreciationMethod;
  accumulatedDepreciation: number;
  currentBookValue: number;
  status: AssetStatus;
  disposalDate?: string;
  disposalProceeds?: number;
  notes?: string;
  businessId: string;
}

export interface DepreciationEntry {
  id: string;
  assetId: string;
  period: string; // "YYYY-MM"
  amount: number;
  journalEntryId?: string;
  businessId: string;
  createdAt: string;
}

// ─── AR / AP Aging ───────────────────────────────────────────────────────────

export interface AgingRecord {
  id: string;
  type: AgingType;
  contactName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  originalAmount: number;
  outstandingAmount: number;
  bucket: AgingBucket;
  daysOverdue: number;
  accountId: string;
  notes?: string;
  businessId: string;
  createdAt: string;
}

// ─── Budgets ─────────────────────────────────────────────────────────────────

export interface BudgetLine {
  id: string;
  accountId: string;
  accountName: string;
  accountNumber: string;
  period: string; // "YYYY-MM"
  budgetedAmount: number;
}

export interface Budget {
  id: string;
  name: string;
  fiscalYear: number;
  lines: BudgetLine[];
  createdAt: string;
  updatedAt: string;
  businessId: string;
}

// ─── Audit Trail ─────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  timestamp: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  entityLabel: string;
  performedBy: string;
  changes?: Record<string, { before: unknown; after: unknown }>;
  businessId: string;
}

// ─── Working Papers ──────────────────────────────────────────────────────────

export interface WorkpaperSection {
  id: string;
  title: string;
  description?: string;
  status: WorkpaperStatus;
  preparedBy?: string;
  reviewedBy?: string;
  preparedAt?: string;
  reviewedAt?: string;
  notes?: string;
  attachments: WorkpaperAttachment[];
}

export interface WorkingPaper {
  id: string;
  title: string;
  period: string;
  engagementType: string;
  overallStatus: WorkpaperStatus;
  sections: WorkpaperSection[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  businessId: string;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive' | 'Pending';
  lastLogin?: string;
  createdAt: string;
  businessIds: string[];
}

// ─── Accounting Periods ──────────────────────────────────────────────────────

export interface AccountingPeriod {
  id: string;
  label: string;
  period: string; // "YYYY-MM"
  status: PeriodStatus;
  closedBy?: string;
  closedAt?: string;
  businessId: string;
}

// ─── Documents ───────────────────────────────────────────────────────────────

export type DocumentCategory =
  | 'Invoice' | 'Receipt' | 'Contract' | 'Report'
  | 'Statement' | 'Bank Statement' | 'Tax Document' | 'Other';

export interface AppDocument {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  category: DocumentCategory;
  uploadedAt: string;
  businessId: string;
  tags: string[];
  dataUrl: string;
}

// ─── Recurring Transactions ──────────────────────────────────────────────────

export interface RecurringTransaction {
  id: string;
  name: string;
  description: string;
  frequency: RecurringFrequency;
  nextDueDate: string;
  lines: JournalLine[];
  isActive: boolean;
  lastPostedDate?: string;
  businessId: string;
  createdAt: string;
}
