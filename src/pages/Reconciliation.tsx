import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import {
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Save,
  ChevronDown,
  History,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { TransactionItem, ReconciliationRecord } from '../types';
import Badge from '../components/UI/Badge';
import { useToast } from '../hooks/useToast';

const generateId = () => `item-${Date.now()}-${Math.floor(Math.random() * 9999)}`;

const emptyItem = (): TransactionItem => ({
  id: generateId(),
  description: '',
  amount: 0,
  date: format(new Date(), 'yyyy-MM-dd'),
});

const Reconciliation: React.FC = () => {
  const { accounts, reconciliations, addReconciliation, updateAccount, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const filteredAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);
  const filteredRecs = reconciliations.filter((r) => !r.businessId || r.businessId === activeBusinessId);

  const [selectedAccountId, setSelectedAccountId] = useState(filteredAccounts[0]?.id || '');
  const [statementDate, setStatementDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [bookBalance, setBookBalance] = useState('');
  const [bankBalance, setBankBalance] = useState('');
  const [depositsInTransit, setDepositsInTransit] = useState<TransactionItem[]>([emptyItem()]);
  const [outstandingChecks, setOutstandingChecks] = useState<TransactionItem[]>([emptyItem()]);
  const [notes, setNotes] = useState('');
  const [showHistory, setShowHistory] = useState(true);

  const selectedAccount = filteredAccounts.find((a) => a.id === selectedAccountId);

  // Calculations
  const totalDepositsInTransit = depositsInTransit.reduce((sum, item) => sum + (item.amount || 0), 0);
  const totalOutstandingChecks = outstandingChecks.reduce((sum, item) => sum + (item.amount || 0), 0);

  const parsedBookBalance = parseFloat(bookBalance) || 0;
  const parsedBankBalance = parseFloat(bankBalance) || 0;

  const adjustedBankBalance = parsedBankBalance + totalDepositsInTransit - totalOutstandingChecks;
  const difference = parsedBookBalance - adjustedBankBalance;
  const isBalanced = Math.abs(difference) < 0.005;

  const historyForAccount = useMemo(
    () => filteredRecs.filter((r) => r.accountId === selectedAccountId),
    [filteredRecs, selectedAccountId]
  );

  // Item helpers
  const addDepositItem = () =>
    setDepositsInTransit((prev) => [...prev, emptyItem()]);

  const removeDepositItem = (id: string) =>
    setDepositsInTransit((prev) => prev.filter((i) => i.id !== id));

  const updateDepositItem = (id: string, field: keyof TransactionItem, value: string | number) =>
    setDepositsInTransit((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );

  const addCheckItem = () =>
    setOutstandingChecks((prev) => [...prev, emptyItem()]);

  const removeCheckItem = (id: string) =>
    setOutstandingChecks((prev) => prev.filter((i) => i.id !== id));

  const updateCheckItem = (id: string, field: keyof TransactionItem, value: string | number) =>
    setOutstandingChecks((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );

  const handleSubmit = () => {
    if (!selectedAccountId || !bookBalance || !bankBalance) {
      toast.error('Missing Information', 'Please fill in all required fields');
      return;
    }

    const status = isBalanced ? 'Reconciled' : 'Discrepancy';

    const rec: ReconciliationRecord = {
      id: `rec-${Date.now()}`,
      accountId: selectedAccountId,
      accountName: selectedAccount?.name || '',
      statementDate,
      bookBalance: parsedBookBalance,
      bankBalance: parsedBankBalance,
      depositsInTransit: depositsInTransit.filter((i) => i.description || i.amount),
      outstandingChecks: outstandingChecks.filter((i) => i.description || i.amount),
      adjustedBookBalance: parsedBookBalance,
      adjustedBankBalance,
      difference,
      status,
      createdAt: new Date().toISOString(),
      notes,
      workflowStatus: 'Draft',
      periodLocked: false,
      attachments: [],
    };

    addReconciliation(rec);
    updateAccount(selectedAccountId, {
      status,
      lastReconciled: statementDate,
    });

    if (isBalanced) {
      toast.success('Reconciliation Complete', `${selectedAccount?.name} is now balanced.`);
    } else {
      toast.warning(
        'Discrepancy Found',
        `Difference of $${Math.abs(difference).toFixed(2)} recorded.`
      );
    }

    // Reset form
    setBookBalance('');
    setBankBalance('');
    setDepositsInTransit([emptyItem()]);
    setOutstandingChecks([emptyItem()]);
    setNotes('');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Account Reconciliation</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Compare your book balance with your bank statement
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            <History className="w-4 h-4" />
            History
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm"
          >
            <Save className="w-4 h-4" />
            Save Reconciliation
          </button>
        </div>
      </div>

      {/* Status Indicator */}
      {(bookBalance || bankBalance) && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl border ${
            isBalanced
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          {isBalanced ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          )}
          <div>
            <p
              className={`text-sm font-semibold ${
                isBalanced ? 'text-emerald-800' : 'text-red-800'
              }`}
            >
              {isBalanced ? 'Balanced — Ready to Submit' : `Unbalanced — Difference: $${Math.abs(difference).toFixed(2)}`}
            </p>
            <p className={`text-xs mt-0.5 ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`}>
              {isBalanced
                ? 'Book balance matches adjusted bank balance.'
                : 'Investigate outstanding items or statement errors.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form Left Column */}
        <div className="xl:col-span-2 space-y-5">
          {/* Account & Date */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Reconciliation Setup</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Account <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 pr-9"
                  >
                    {filteredAccounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.number} – {a.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Statement Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={statementDate}
                  onChange={(e) => setStatementDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Balances */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Balance Entry</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Book Balance (per ledger) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">$</span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={bookBalance}
                    onChange={(e) => setBookBalance(e.target.value)}
                    className="w-full pl-7 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Bank Balance (per statement) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">$</span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={bankBalance}
                    onChange={(e) => setBankBalance(e.target.value)}
                    className="w-full pl-7 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Deposits in Transit */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Deposits in Transit</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Deposits recorded in books but not yet on bank statement
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-emerald-600">
                  +${totalDepositsInTransit.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={addDepositItem}
                  className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Row
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {depositsInTransit.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-5 flex-shrink-0 text-center">{index + 1}</span>
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateDepositItem(item.id, 'description', e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                  <input
                    type="date"
                    value={item.date}
                    onChange={(e) => updateDepositItem(item.id, 'date', e.target.value)}
                    className="w-36 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">$</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={item.amount || ''}
                      onChange={(e) => updateDepositItem(item.id, 'amount', parseFloat(e.target.value) || 0)}
                      className="w-28 pl-6 pr-2 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDepositItem(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    aria-label="Remove deposit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Outstanding Checks */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Outstanding Checks</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Checks issued but not yet cleared the bank
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-red-600">
                  -${totalOutstandingChecks.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={addCheckItem}
                  className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Row
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {outstandingChecks.map((item, index) => (
                <div key={item.id} className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-5 flex-shrink-0 text-center">{index + 1}</span>
                  <input
                    type="text"
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateCheckItem(item.id, 'description', e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                  <input
                    type="date"
                    value={item.date}
                    onChange={(e) => updateCheckItem(item.id, 'date', e.target.value)}
                    className="w-36 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                  />
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">$</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={item.amount || ''}
                      onChange={(e) => updateCheckItem(item.id, 'amount', parseFloat(e.target.value) || 0)}
                      className="w-28 pl-6 pr-2 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCheckItem(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    aria-label="Remove check"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-gray-900 mb-2">Notes</label>
            <textarea
              rows={3}
              placeholder="Add any notes or comments about this reconciliation..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none"
            />
          </div>
        </div>

        {/* Right Summary Column */}
        <div className="space-y-5">
          {/* Account Info */}
          {selectedAccount && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Account Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Account #</span>
                  <span className="text-xs font-semibold text-gray-900 font-mono">
                    {selectedAccount.number}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Type</span>
                  <span className="text-xs font-medium text-gray-900">{selectedAccount.type}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Normal Balance</span>
                  <span className="text-xs font-medium text-gray-900">
                    {selectedAccount.normalBalance}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Last Reconciled</span>
                  <span className="text-xs font-medium text-gray-900">
                    {selectedAccount.lastReconciled
                      ? format(new Date(selectedAccount.lastReconciled), 'MMM d, yyyy')
                      : 'Never'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">Current Status</span>
                  <Badge status={selectedAccount.status} />
                </div>
              </div>
            </div>
          )}

          {/* Adjusted Balance Summary */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Adjusted Balance Summary</h3>
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs font-medium text-blue-700 mb-1">Book Balance</p>
                <p className="text-lg font-bold text-blue-900">
                  ${parsedBookBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs font-medium text-gray-600 mb-1">Bank Balance</p>
                <p className="text-base font-semibold text-gray-900">
                  ${parsedBankBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <div className="mt-2 space-y-1 text-xs text-gray-500">
                  <div className="flex justify-between">
                    <span>+ Deposits in Transit</span>
                    <span className="text-emerald-600">+${totalDepositsInTransit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>− Outstanding Checks</span>
                    <span className="text-red-600">-${totalOutstandingChecks.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <div
                className={`p-3 rounded-lg border-2 ${
                  isBalanced
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <p
                  className={`text-xs font-medium mb-1 ${
                    isBalanced ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  Adjusted Bank Balance
                </p>
                <p
                  className={`text-lg font-bold ${
                    isBalanced ? 'text-emerald-900' : 'text-red-900'
                  }`}
                >
                  ${adjustedBankBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <div
                  className={`mt-2 pt-2 border-t ${
                    isBalanced ? 'border-emerald-200' : 'border-red-200'
                  }`}
                >
                  <div className="flex justify-between text-xs">
                    <span className={isBalanced ? 'text-emerald-600' : 'text-red-600'}>
                      Difference
                    </span>
                    <span
                      className={`font-bold ${isBalanced ? 'text-emerald-700' : 'text-red-700'}`}
                    >
                      ${Math.abs(difference).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white rounded-xl shadow-sm transition-colors ${
              isBalanced
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Save className="w-4 h-4" />
            {isBalanced ? 'Submit as Reconciled' : 'Save with Discrepancy'}
          </button>
        </div>
      </div>

      {/* Reconciliation History */}
      {showHistory && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Reconciliation History</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {historyForAccount.length > 0
                  ? `${historyForAccount.length} records for selected account`
                  : 'No history for selected account'}
              </p>
            </div>
          </div>
          {historyForAccount.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    {['Statement Date', 'Book Balance', 'Bank Balance', 'Difference', 'Status', 'Created'].map(
                      (h) => (
                        <th
                          key={h}
                          className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {historyForAccount.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50/60">
                      <td className="px-5 py-3.5 text-gray-700">
                        {format(new Date(rec.statementDate), 'MMM d, yyyy')}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-gray-900">
                        ${rec.bookBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-gray-700">
                        ${rec.bankBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`font-medium ${
                            rec.difference === 0 ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {rec.difference === 0 ? '—' : `$${Math.abs(rec.difference).toFixed(2)}`}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge status={rec.status} />
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs">
                        {format(new Date(rec.createdAt), 'MMM d, yyyy HH:mm')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center text-gray-400">
              <History className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">No reconciliation history for this account.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reconciliation;
