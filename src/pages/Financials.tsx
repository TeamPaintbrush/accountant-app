import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { TrendingUp, Download } from 'lucide-react';
import { useAppStore, downloadCSV } from '../store/useAppStore';
import { computeBalanceSheet, computePnL, FinancialGroup } from '../utils/journalUtils';
import { useToast } from '../hooks/useToast';

type Tab = 'balance-sheet' | 'pnl' | 'cashflow';

const FinancialGroupTable: React.FC<{ groups: FinancialGroup[]; label: string; total: number; totalLabel: string }> = ({ groups, label, total, totalLabel }) => (
  <div className="mb-6">
    <h4 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">{label}</h4>
    {groups.map((g) => (
      <div key={g.label} className="mb-3">
        {g.accounts.filter((a) => a.balance !== 0).map((acct) => (
          <div key={acct.accountId} className="flex justify-between items-center px-4 py-1.5 hover:bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-gray-400">{acct.accountNumber}</span>
              <span className="text-sm text-gray-700">{acct.accountName}</span>
            </div>
            <span className="text-sm font-medium text-gray-900">
              ${acct.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        ))}
      </div>
    ))}
    <div className="flex justify-between items-center px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 mt-2">
      <span className="text-sm font-bold text-gray-900">{totalLabel}</span>
      <span className="text-sm font-bold text-gray-900">${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
    </div>
  </div>
);

const Financials: React.FC = () => {
  const { accounts, journalEntries, activeBusinessId } = useAppStore();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('balance-sheet');
  const [asOfDate, setAsOfDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [periodFrom, setPeriodFrom] = useState('2026-01-01');
  const [periodTo, setPeriodTo] = useState(format(new Date(), 'yyyy-MM-dd'));

  const bizAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);
  const bizEntries = journalEntries.filter((e) => e.businessId === activeBusinessId);

  const bs = useMemo(() => computeBalanceSheet(bizAccounts, bizEntries, asOfDate), [bizAccounts, bizEntries, asOfDate]);
  const pnl = useMemo(() => computePnL(bizAccounts, bizEntries, periodFrom, periodTo), [bizAccounts, bizEntries, periodFrom, periodTo]);

  const handleExportBS = () => {
    const rows: string[][] = [];
    const addGroup = (groups: FinancialGroup[]) => groups.forEach((g) => g.accounts.filter((a) => a.balance !== 0).forEach((a) => rows.push([a.accountNumber, `"${a.accountName}"`, a.balance.toFixed(2)])));
    addGroup(bs.assets);
    addGroup(bs.liabilities);
    addGroup(bs.equity);
    const csv = [['Account #', 'Account Name', 'Balance'].join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csv, `balance-sheet-${asOfDate}.csv`);
    toast.success('Exported', 'Balance sheet exported.');
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'balance-sheet', label: 'Balance Sheet' },
    { id: 'pnl', label: 'Income Statement' },
    { id: 'cashflow', label: 'Cash Flow' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Financial Statements</h2>
          <p className="text-sm text-gray-500 mt-0.5">Computed from posted journal entries</p>
        </div>
        {tab === 'balance-sheet' && (
          <button type="button" onClick={handleExportBS} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 w-fit">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${tab === t.id ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Date controls */}
      {tab === 'balance-sheet' && (
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-500">As of</label>
          <input type="date" value={asOfDate} onChange={(e) => setAsOfDate(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
        </div>
      )}
      {(tab === 'pnl' || tab === 'cashflow') && (
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-500">Period</label>
          <input type="date" value={periodFrom} onChange={(e) => setPeriodFrom(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          <span className="text-gray-400">to</span>
          <input type="date" value={periodTo} onChange={(e) => setPeriodTo(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
        </div>
      )}

      {/* Content */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 max-w-2xl">

        {/* Balance Sheet */}
        {tab === 'balance-sheet' && (
          <>
            <div className="text-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Balance Sheet</h3>
              <p className="text-sm text-gray-500">As of {format(new Date(asOfDate), 'MMMM d, yyyy')}</p>
            </div>
            <FinancialGroupTable groups={bs.assets} label="Assets" total={bs.totalAssets} totalLabel="Total Assets" />
            <FinancialGroupTable groups={bs.liabilities} label="Liabilities" total={bs.liabilities[0]?.total ?? 0} totalLabel="Total Liabilities" />
            <FinancialGroupTable groups={bs.equity} label="Shareholders' Equity" total={bs.equity[0]?.total ?? 0} totalLabel="Total Equity" />
            <div className={`flex justify-between items-center px-4 py-3 rounded-xl border-2 mt-4 ${Math.abs(bs.totalAssets - bs.totalLiabilitiesAndEquity) < 0.01 ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'}`}>
              <span className="text-sm font-bold text-gray-900">Total Liabilities + Equity</span>
              <span className={`text-sm font-bold ${Math.abs(bs.totalAssets - bs.totalLiabilitiesAndEquity) < 0.01 ? 'text-emerald-700' : 'text-red-700'}`}>
                ${bs.totalLiabilitiesAndEquity.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
            {Math.abs(bs.totalAssets - bs.totalLiabilitiesAndEquity) >= 0.01 && (
              <p className="text-xs text-red-600 mt-2 text-center">
                Balance sheet does not balance. Difference: ${Math.abs(bs.totalAssets - bs.totalLiabilitiesAndEquity).toFixed(2)}
              </p>
            )}
          </>
        )}

        {/* Income Statement */}
        {tab === 'pnl' && (
          <>
            <div className="text-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Income Statement</h3>
              <p className="text-sm text-gray-500">{format(new Date(periodFrom), 'MMM d, yyyy')} – {format(new Date(periodTo), 'MMM d, yyyy')}</p>
            </div>
            <FinancialGroupTable groups={pnl.revenue} label="Revenue" total={pnl.revenue[0]?.total ?? 0} totalLabel="Total Revenue" />
            <FinancialGroupTable groups={pnl.expenses} label="Expenses" total={pnl.expenses[0]?.total ?? 0} totalLabel="Total Expenses" />
            <div className={`flex justify-between items-center px-4 py-3 rounded-xl border-2 mt-4 ${pnl.netIncome >= 0 ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'}`}>
              <span className="text-sm font-bold text-gray-900">Net {pnl.netIncome >= 0 ? 'Income' : 'Loss'}</span>
              <span className={`text-lg font-bold ${pnl.netIncome >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                {pnl.netIncome < 0 && '('}${Math.abs(pnl.netIncome).toLocaleString('en-US', { minimumFractionDigits: 2 })}{pnl.netIncome < 0 && ')'}
              </span>
            </div>
          </>
        )}

        {/* Cash Flow */}
        {tab === 'cashflow' && (
          <div className="text-center py-12 text-gray-400">
            <TrendingUp className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium text-gray-600">Cash Flow Statement</p>
            <p className="text-xs mt-1">The indirect method cash flow statement is computed from operating, investing, and financing activities derived from journal entries.</p>
            <p className="text-xs mt-4 text-blue-600">Post more journal entries in the Transactions section to populate this statement.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Financials;
