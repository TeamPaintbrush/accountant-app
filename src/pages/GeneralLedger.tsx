import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { ClipboardList, ChevronDown, Download } from 'lucide-react';
import { useAppStore, downloadCSV } from '../store/useAppStore';
import { getAccountLedger } from '../utils/journalUtils';
import { useToast } from '../hooks/useToast';

const GeneralLedger: React.FC = () => {
  const { accounts, journalEntries, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const bizAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);
  const bizEntries = journalEntries.filter((e) => e.businessId === activeBusinessId);

  const [selectedAccountId, setSelectedAccountId] = useState(bizAccounts[0]?.id || '');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));

  const selectedAccount = bizAccounts.find((a) => a.id === selectedAccountId);

  const allLines = useMemo(
    () => getAccountLedger(selectedAccountId, bizEntries, selectedAccount?.normalBalance ?? 'Debit'),
    [selectedAccountId, bizEntries, selectedAccount?.normalBalance]
  );

  const lines = useMemo(
    () => allLines.filter((l) => l.date >= dateFrom && l.date <= dateTo),
    [allLines, dateFrom, dateTo]
  );

  const totalDebits = lines.reduce((s, l) => s + l.debit, 0);
  const totalCredits = lines.reduce((s, l) => s + l.credit, 0);

  const handleExport = () => {
    const headers = ['Entry #', 'Date', 'Description', 'Reference', 'Debit', 'Credit', 'Balance'];
    const rows = lines.map((l) => [l.entryNumber, l.date, `"${l.description}"`, l.reference || '', l.debit.toFixed(2), l.credit.toFixed(2), l.runningBalance.toFixed(2)]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csv, `ledger-${selectedAccount?.number}-${dateFrom}-to-${dateTo}.csv`);
    toast.success('Exported', 'General ledger exported to CSV.');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">General Ledger</h2>
          <p className="text-sm text-gray-500 mt-0.5">Per-account transaction history with running balance</p>
        </div>
        <button type="button" onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Account</label>
            <div className="relative">
              <select value={selectedAccountId} onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 pr-9"
                aria-label="Account">
                {bizAccounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.number} – {a.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">From</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">To</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
        </div>

        {selectedAccount && (
          <div className="mt-4 flex items-center gap-6 pt-4 border-t border-gray-100">
            <div className="text-xs text-gray-500">Account <strong className="text-gray-900">{selectedAccount.number}</strong></div>
            <div className="text-xs text-gray-500">Type <strong className="text-gray-900">{selectedAccount.type}</strong></div>
            <div className="text-xs text-gray-500">Normal Balance <strong className="text-gray-900">{selectedAccount.normalBalance}</strong></div>
            <div className="text-xs text-gray-500">{lines.length} transactions</div>
          </div>
        )}
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Entry #</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Reference</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Debit</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Credit</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {lines.length > 0 ? lines.map((line, idx) => (
                <tr key={`${line.entryId}-${idx}`} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{line.entryNumber}</span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500 text-xs">{format(new Date(line.date), 'MMM d, yyyy')}</td>
                  <td className="px-5 py-3.5 text-gray-900">{line.description}</td>
                  <td className="px-5 py-3.5 text-xs text-gray-400">{line.reference || '—'}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm text-gray-900">
                    {line.debit > 0 ? `$${line.debit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm text-gray-900">
                    {line.credit > 0 ? `$${line.credit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                  </td>
                  <td className={`px-5 py-3.5 text-right font-bold font-mono text-sm ${line.runningBalance >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
                    ${Math.abs(line.runningBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    {line.runningBalance < 0 && <span className="text-xs ml-1">CR</span>}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-gray-400 text-sm">
                    No posted transactions for this account in the selected date range.
                  </td>
                </tr>
              )}
            </tbody>
            {lines.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-200">
                  <td colSpan={4} className="px-5 py-3.5 text-sm font-bold text-gray-900">PERIOD TOTALS</td>
                  <td className="px-5 py-3.5 text-right font-bold font-mono text-sm text-gray-900">
                    ${totalDebits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold font-mono text-sm text-gray-900">
                    ${totalCredits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold font-mono text-sm text-blue-700">
                    {lines.length > 0 && `$${Math.abs(lines[lines.length - 1].runningBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};

export default GeneralLedger;
