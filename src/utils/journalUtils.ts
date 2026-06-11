import { Account, JournalEntry, AccountType } from '../types';

export interface LedgerLine {
  entryId: string;
  entryNumber: string;
  date: string;
  description: string;
  reference?: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface TrialBalanceLine {
  accountId: string;
  accountNumber: string;
  accountName: string;
  accountType: AccountType;
  normalBalance: 'Debit' | 'Credit';
  totalDebit: number;
  totalCredit: number;
  balance: number; // positive = debit normal, positive = credit normal depending on type
}

export interface FinancialGroup {
  label: string;
  accounts: { accountId: string; accountName: string; accountNumber: string; balance: number }[];
  total: number;
}

// Returns all posted journal lines for a given account, with running balance
export function getAccountLedger(
  accountId: string,
  journalEntries: JournalEntry[],
  normalBalance: 'Debit' | 'Credit' = 'Debit'
): LedgerLine[] {
  const relevant = journalEntries
    .filter((e) => e.status === 'Posted' && e.lines.some((l) => l.accountId === accountId))
    .sort((a, b) => a.date.localeCompare(b.date));

  let running = 0;
  const lines: LedgerLine[] = [];

  relevant.forEach((entry) => {
    entry.lines
      .filter((l) => l.accountId === accountId)
      .forEach((l) => {
        if (normalBalance === 'Debit') {
          running += l.debit - l.credit;
        } else {
          running += l.credit - l.debit;
        }
        lines.push({
          entryId: entry.id,
          entryNumber: entry.entryNumber,
          date: entry.date,
          description: entry.description,
          reference: entry.reference,
          debit: l.debit,
          credit: l.credit,
          runningBalance: running,
        });
      });
  });

  return lines;
}

// Net balance for an account from posted journal entries
export function getAccountBalance(
  accountId: string,
  journalEntries: JournalEntry[],
  normalBalance: 'Debit' | 'Credit' = 'Debit',
  asOfDate?: string
): number {
  let balance = 0;
  journalEntries
    .filter((e) => e.status === 'Posted' && (!asOfDate || e.date <= asOfDate))
    .forEach((e) => {
      e.lines
        .filter((l) => l.accountId === accountId)
        .forEach((l) => {
          balance += normalBalance === 'Debit' ? l.debit - l.credit : l.credit - l.debit;
        });
    });
  return balance;
}

// Trial Balance — one row per account
export function getTrialBalance(
  accounts: Account[],
  journalEntries: JournalEntry[],
  asOfDate?: string
): TrialBalanceLine[] {
  return accounts.map((acct) => {
    let totalDebit = 0;
    let totalCredit = 0;
    journalEntries
      .filter((e) => e.status === 'Posted' && (!asOfDate || e.date <= asOfDate))
      .forEach((e) => {
        e.lines
          .filter((l) => l.accountId === acct.id)
          .forEach((l) => {
            totalDebit += l.debit;
            totalCredit += l.credit;
          });
      });

    const balance = acct.normalBalance === 'Debit'
      ? totalDebit - totalCredit
      : totalCredit - totalDebit;

    return {
      accountId: acct.id,
      accountNumber: acct.number,
      accountName: acct.name,
      accountType: acct.type,
      normalBalance: acct.normalBalance,
      totalDebit,
      totalCredit,
      balance,
    };
  }).filter((l) => l.totalDebit !== 0 || l.totalCredit !== 0);
}

// P&L — revenue minus expenses from posted entries within date range
export function computePnL(
  accounts: Account[],
  journalEntries: JournalEntry[],
  startDate: string,
  endDate: string
): { revenue: FinancialGroup[]; expenses: FinancialGroup[]; netIncome: number } {
  const filtered = journalEntries.filter(
    (e) => e.status === 'Posted' && e.date >= startDate && e.date <= endDate
  );

  const revenueAccounts = accounts.filter((a) => a.type === 'Revenue');
  const expenseAccounts = accounts.filter((a) => a.type === 'Expense');

  const toGroup = (accts: Account[], label: string): FinancialGroup => {
    const items = accts.map((a) => ({
      accountId: a.id,
      accountName: a.name,
      accountNumber: a.number,
      balance: getAccountBalance(a.id, filtered, a.normalBalance),
    }));
    return { label, accounts: items, total: items.reduce((s, i) => s + i.balance, 0) };
  };

  const revenue = [toGroup(revenueAccounts, 'Revenue')];
  const expenses = [toGroup(expenseAccounts, 'Expenses')];
  const netIncome = revenue[0].total - expenses[0].total;

  return { revenue, expenses, netIncome };
}

// Balance Sheet — assets, liabilities, equity as of a date
export function computeBalanceSheet(
  accounts: Account[],
  journalEntries: JournalEntry[],
  asOfDate: string
): {
  assets: FinancialGroup[];
  liabilities: FinancialGroup[];
  equity: FinancialGroup[];
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
} {
  const posted = journalEntries.filter((e) => e.status === 'Posted' && e.date <= asOfDate);

  const groupByType = (type: AccountType, label: string): FinancialGroup => {
    const accts = accounts.filter((a) => a.type === type);
    const items = accts.map((a) => ({
      accountId: a.id,
      accountName: a.name,
      accountNumber: a.number,
      balance: getAccountBalance(a.id, posted, a.normalBalance),
    }));
    return { label, accounts: items, total: items.reduce((s, i) => s + i.balance, 0) };
  };

  const assets = [groupByType('Asset', 'Assets')];
  const liabilities = [groupByType('Liability', 'Liabilities')];
  const equity = [groupByType('Equity', "Shareholders' Equity")];

  const totalAssets = assets[0].total;
  const totalLiabilitiesAndEquity = liabilities[0].total + equity[0].total;

  return { assets, liabilities, equity, totalAssets, totalLiabilitiesAndEquity };
}
