import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { ListChecks, Download } from 'lucide-react';
import { useAppStore, downloadCSV } from '../store/useAppStore';
import { getTrialBalance } from '../utils/journalUtils';
import { useToast } from '../hooks/useToast';

const TrialBalance: React.FC = () => {
  const { accounts, journalEntries, activeBusinessId } = useAppStore();
  const { toast } = useToast();
  const [asOfDate, setAsOfDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const bizAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);
  const bizEntries = journalEntries.filter((e) => e.businessId === activeBusinessId);

  const lines = useMemo(
    () => getTrialBalance(bizAccounts, bizEntries, asOfDate),
    [bizAccounts, bizEntries, asOfDate]
  );

  const totalDebits = lines.reduce((s, l) => s + l.totalDebit, 0);
  const totalCredits = lines.reduce((s, l) => s + l.totalCredit, 0);
  const isBalanced = Math.round(totalDebits * 100) === Math.round(totalCredits * 100);

  const handleExport = () => {
    const headers = ['Account #', 'Account Name', 'Type', 'Debit', 'Credit'];
    const rows = lines.map((l) => [l.accountNumber, `"${l.accountName}"`, l.accountType, l.totalDebit.toFixed(2), l.totalCredit.toFixed(2)]);
    const totalsRow = ['', '"TOTALS"', '', totalDebits.toFixed(2), totalCredits.toFixed(2)];
    const csv = [headers.join(','), ...rows.map((r) => r.join(',')), totalsRow.join(',')].join('\n');
    downloadCSV(csv, `trial-balance-${asOfDate}.csv`);
    toast.success('Exported', 'Trial balance exported to CSV.');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Trial Balance</h2>
          <p className="text-sm text-gray-500 mt-0.5">Computed from posted journal entries</p>
        </div>
        <div className="flex items-center gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">As of Date</label>
            <input type="date" value={asOfDate} onChange={(e) => setAsOfDate(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <button type="button" onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 mt-5">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Balance indicator */}
      <div className={`flex items-center gap-3 p-4 rounded-xl border ${isBalanced ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
        <ListChecks className={`w-5 h-5 flex-shrink-0 ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`} />
        <div>
          <p className={`text-sm font-semibold ${isBalanced ? 'text-emerald-800' : 'text-red-800'}`}>
            {isBalanced ? 'Balanced — Total Debits = Total Credits' : `Out of Balance — Difference: $${Math.abs(totalDebits - totalCredits).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          </p>
          <p className={`text-xs mt-0.5 ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`}>
            As of {format(new Date(asOfDate), 'MMMM d, yyyy')} · {lines.length} accounts with activity
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Account #</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Account Name</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Debit</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Credit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {lines.length > 0 ? lines.map((line) => (
                <tr key={line.accountId} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{line.accountNumber}</span>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-gray-900">{line.accountName}</td>
                  <td className="px-5 py-3.5 text-xs text-gray-500">{line.accountType}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm text-gray-900">
                    {line.totalDebit > 0 ? `$${line.totalDebit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm text-gray-900">
                    {line.totalCredit > 0 ? `$${line.totalCredit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center text-gray-400 text-sm">
                    No posted journal entries found. Post entries on the Journal Entries page.
                  </td>
                </tr>
              )}
            </tbody>
            {lines.length > 0 && (
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-200">
                  <td colSpan={3} className="px-5 py-3.5 text-sm font-bold text-gray-900">TOTALS</td>
                  <td className={`px-5 py-3.5 text-right font-bold font-mono ${isBalanced ? 'text-emerald-700' : 'text-red-600'}`}>
                    ${totalDebits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className={`px-5 py-3.5 text-right font-bold font-mono ${isBalanced ? 'text-emerald-700' : 'text-red-600'}`}>
                    ${totalCredits.toLocaleString('en-US', { minimumFractionDigits: 2 })}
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

export default TrialBalance;
