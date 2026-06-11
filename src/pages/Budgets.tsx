import React, { useState, useMemo } from 'react';
import { Target, Plus, Trash2, Edit2, ChevronDown, ChevronRight, Download } from 'lucide-react';
import { useAppStore, downloadCSV } from '../store/useAppStore';
import type { Budget, BudgetLine } from '../types';
import { getAccountBalance } from '../utils/journalUtils';
import { useToast } from '../hooks/useToast';
import { format } from 'date-fns';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthKey(year: number, month: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}`;
}

function monthLabel(key: string) {
  const [y, m] = key.split('-');
  return `${MONTHS[parseInt(m, 10) - 1]} ${y}`;
}

function variance(budget: number, actual: number) {
  return actual - budget; // positive = over budget
}

// ─── Budget modal (create / edit header) ─────────────────────────────────────
interface BudgetModalProps {
  initial?: Budget | null;
  onSave: (name: string, fiscalYear: number) => void;
  onClose: () => void;
}

const BudgetModal: React.FC<BudgetModalProps> = ({ initial, onSave, onClose }) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [fiscalYear, setFiscalYear] = useState(initial?.fiscalYear ?? new Date().getFullYear());

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">{initial ? 'Edit Budget' : 'New Budget'}</h3>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSave(name.trim(), fiscalYear); }}
          className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Budget Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required
              placeholder="e.g. FY2026 Operating Budget"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Fiscal Year</label>
            <input type="number" value={fiscalYear} onChange={(e) => setFiscalYear(parseInt(e.target.value, 10))}
              min={2000} max={2100}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700">
              {initial ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────
const Budgets: React.FC = () => {
  const { accounts, journalEntries, budgets, activeBusinessId, addBudget, updateBudget, deleteBudget } = useAppStore();
  const { toast } = useToast();

  const bizAccounts = useMemo(
    () => accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId),
    [accounts, activeBusinessId]
  );
  const bizEntries = useMemo(
    () => journalEntries.filter((e) => e.businessId === activeBusinessId),
    [journalEntries, activeBusinessId]
  );
  const bizBudgets = useMemo(
    () => budgets.filter((b) => !b.businessId || b.businessId === activeBusinessId),
    [budgets, activeBusinessId]
  );

  const [showModal, setShowModal] = useState(false);
  const [editBudget, setEditBudget] = useState<Budget | null>(null);
  const [activeBudgetId, setActiveBudgetId] = useState<string | null>(bizBudgets[0]?.id ?? null);
  const [expandedAccounts, setExpandedAccounts] = useState<Set<string>>(new Set());

  const activeBudget = bizBudgets.find((b) => b.id === activeBudgetId) ?? null;

  // Months for the active budget's fiscal year
  const months = useMemo(() => {
    if (!activeBudget) return [];
    return Array.from({ length: 12 }, (_, i) => monthKey(activeBudget.fiscalYear, i));
  }, [activeBudget]);

  // Build a lookup: accountId → month → budgeted amount
  const budgetMatrix = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    activeBudget?.lines.forEach((l) => {
      if (!map[l.accountId]) map[l.accountId] = {};
      map[l.accountId][l.period] = l.budgetedAmount;
    });
    return map;
  }, [activeBudget]);

  // Build actual amounts from journal entries: accountId → month → actual
  const actualMatrix = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    months.forEach((monthStr) => {
      const [y, m] = monthStr.split('-');
      const startDate = `${y}-${m}-01`;
      const lastDay = new Date(parseInt(y, 10), parseInt(m, 10), 0).getDate();
      const endDate = `${y}-${m}-${String(lastDay).padStart(2, '0')}`;
      bizAccounts.forEach((acct) => {
        if (!map[acct.id]) map[acct.id] = {};
        map[acct.id][monthStr] = getAccountBalance(acct.id, bizEntries, acct.normalBalance, endDate) -
          getAccountBalance(acct.id, bizEntries, acct.normalBalance, startDate.replace(`-${m}-01`, `-${m}-00`));
      });
    });
    return map;
  }, [months, bizAccounts, bizEntries]);

  // Filter accounts to those in the budget or that are income/expense
  const relevantAccounts = useMemo(
    () => bizAccounts.filter((a) => a.type === 'Revenue' || a.type === 'Expense' || budgetMatrix[a.id]),
    [bizAccounts, budgetMatrix]
  );

  const handleSaveBudget = (name: string, fiscalYear: number) => {
    if (editBudget) {
      updateBudget(editBudget.id, { name, fiscalYear });
      toast.success('Updated', 'Budget updated.');
    } else {
      const b: Budget = {
        id: `bud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        fiscalYear,
        lines: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        businessId: activeBusinessId,
      };
      addBudget(b);
      setActiveBudgetId(b.id);
      toast.success('Created', 'Budget created.');
    }
    setShowModal(false);
    setEditBudget(null);
  };

  const handleDeleteBudget = (id: string) => {
    if (!window.confirm('Delete this budget? This cannot be undone.')) return;
    deleteBudget(id);
    const remaining = bizBudgets.filter((b) => b.id !== id);
    setActiveBudgetId(remaining[0]?.id ?? null);
    toast.success('Deleted', 'Budget deleted.');
  };

  const handleCellChange = (accountId: string, accountNumber: string, accountName: string, period: string, rawValue: string) => {
    if (!activeBudget) return;
    const amount = parseFloat(rawValue) || 0;
    const existingLine = activeBudget.lines.find((l) => l.accountId === accountId && l.period === period);
    let updatedLines: BudgetLine[];
    if (existingLine) {
      updatedLines = activeBudget.lines.map((l) =>
        l.id === existingLine.id ? { ...l, budgetedAmount: amount } : l
      );
    } else {
      const newLine: BudgetLine = {
        id: `bl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        accountId, accountNumber, accountName, period, budgetedAmount: amount,
      };
      updatedLines = [...activeBudget.lines, newLine];
    }
    updateBudget(activeBudget.id, { lines: updatedLines });
  };

  const handleExport = () => {
    if (!activeBudget) return;
    const headers = ['Account #', 'Account Name', ...months.map(monthLabel), 'Annual Budget', 'Annual Actual', 'Variance'];
    const rows = relevantAccounts.map((acct) => {
      const budRow = months.map((m) => (budgetMatrix[acct.id]?.[m] ?? 0).toFixed(2));
      const totalBudget = months.reduce((s, m) => s + (budgetMatrix[acct.id]?.[m] ?? 0), 0);
      const totalActual = months.reduce((s, m) => s + (actualMatrix[acct.id]?.[m] ?? 0), 0);
      return [acct.number, `"${acct.name}"`, ...budRow, totalBudget.toFixed(2), totalActual.toFixed(2), variance(totalBudget, totalActual).toFixed(2)];
    });
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csv, `budget-${activeBudget.name.replace(/\s+/g, '-')}-${activeBudget.fiscalYear}.csv`);
    toast.success('Exported', 'Budget exported to CSV.');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Budgets</h2>
          <p className="text-sm text-gray-500 mt-0.5">Set monthly targets and compare budget vs. actuals from journal entries</p>
        </div>
        <div className="flex items-center gap-2">
          {activeBudget && (
            <button type="button" onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm">
              <Download className="w-4 h-4" /> Export
            </button>
          )}
          <button type="button" onClick={() => { setEditBudget(null); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm">
            <Plus className="w-4 h-4" /> New Budget
          </button>
        </div>
      </div>

      {/* Budget selector */}
      {bizBudgets.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-medium text-gray-500">Budget:</span>
            {bizBudgets.map((b) => (
              <div key={b.id} className="flex items-center gap-1">
                <button type="button" onClick={() => setActiveBudgetId(b.id)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${activeBudgetId === b.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                  {b.name} ({b.fiscalYear})
                </button>
                <button type="button" onClick={() => { setEditBudget(b); setShowModal(true); }}
                  aria-label="Edit budget"
                  className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDeleteBudget(b.id)}
                  aria-label="Delete budget"
                  className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Budget grid */}
      {!activeBudget ? (
        <div className="bg-white rounded-xl border border-gray-200 py-16 text-center text-gray-400">
          <Target className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm font-medium text-gray-600">No budgets yet</p>
          <p className="text-xs mt-1">Create a budget to start tracking targets against actuals.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs min-w-[900px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="sticky left-0 bg-gray-50 text-left px-4 py-3 font-semibold text-gray-500 uppercase tracking-wide w-48">Account</th>
                  <th className="text-left px-3 py-3 font-semibold text-gray-500 uppercase tracking-wide w-20">Type</th>
                  {months.map((m) => (
                    <th key={m} className="text-right px-2 py-3 font-semibold text-gray-500 uppercase tracking-wide w-24">{monthLabel(m)}</th>
                  ))}
                  <th className="text-right px-4 py-3 font-semibold text-gray-700 uppercase tracking-wide w-28 bg-blue-50/60">Annual</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-700 uppercase tracking-wide w-28 bg-emerald-50/60">Actual</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-700 uppercase tracking-wide w-28 bg-amber-50/60">Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {relevantAccounts.length === 0 ? (
                  <tr>
                    <td colSpan={months.length + 4} className="px-4 py-12 text-center text-gray-400">
                      No revenue or expense accounts found. Add accounts in Chart of Accounts first.
                    </td>
                  </tr>
                ) : relevantAccounts.map((acct) => {
                  const annualBudget = months.reduce((s, m) => s + (budgetMatrix[acct.id]?.[m] ?? 0), 0);
                  const annualActual = months.reduce((s, m) => s + (actualMatrix[acct.id]?.[m] ?? 0), 0);
                  const vari = variance(annualBudget, annualActual);

                  return (
                    <tr key={acct.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="sticky left-0 bg-white px-4 py-2">
                        <div className="font-medium text-gray-900 truncate max-w-[160px]" title={acct.name}>{acct.name}</div>
                        <div className="font-mono text-gray-400">{acct.number}</div>
                      </td>
                      <td className="px-3 py-2 text-gray-500">{acct.type}</td>
                      {months.map((m) => {
                        const val = budgetMatrix[acct.id]?.[m] ?? 0;
                        return (
                          <td key={m} className="px-2 py-2">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={val || ''}
                              onChange={(e) => handleCellChange(acct.id, acct.number, acct.name, m, e.target.value)}
                              placeholder="—"
                              className="w-full px-2 py-1 text-right text-gray-900 bg-transparent border border-transparent hover:border-gray-200 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded-lg text-xs"
                            />
                          </td>
                        );
                      })}
                      <td className="px-4 py-2 text-right font-semibold text-gray-900 bg-blue-50/40">
                        {annualBudget > 0 ? `$${annualBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold text-gray-900 bg-emerald-50/40">
                        {annualActual !== 0 ? `$${Math.abs(annualActual).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className={`px-4 py-2 text-right font-semibold bg-amber-50/40 ${vari > 0 ? 'text-red-600' : vari < 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
                        {annualBudget === 0 && annualActual === 0 ? '—' : (
                          `${vari > 0 ? '+' : ''}$${Math.abs(vari).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {relevantAccounts.length > 0 && (
                <tfoot>
                  <tr className="bg-gray-50 border-t-2 border-gray-200 font-bold">
                    <td className="sticky left-0 bg-gray-50 px-4 py-3 text-sm text-gray-900" colSpan={2}>TOTALS</td>
                    {months.map((m) => {
                      const totalBudget = relevantAccounts.reduce((s, a) => s + (budgetMatrix[a.id]?.[m] ?? 0), 0);
                      return (
                        <td key={m} className="px-2 py-3 text-right font-mono text-xs text-gray-700">
                          {totalBudget > 0 ? `$${totalBudget.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-right font-mono text-sm text-gray-900 bg-blue-50/40">
                      ${relevantAccounts.reduce((s, a) => s + months.reduce((ms, m) => ms + (budgetMatrix[a.id]?.[m] ?? 0), 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm text-gray-900 bg-emerald-50/40">
                      ${Math.abs(relevantAccounts.reduce((s, a) => s + months.reduce((ms, m) => ms + (actualMatrix[a.id]?.[m] ?? 0), 0), 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm bg-amber-50/40">
                      {(() => {
                        const tb = relevantAccounts.reduce((s, a) => s + months.reduce((ms, m) => ms + (budgetMatrix[a.id]?.[m] ?? 0), 0), 0);
                        const ta = relevantAccounts.reduce((s, a) => s + months.reduce((ms, m) => ms + (actualMatrix[a.id]?.[m] ?? 0), 0), 0);
                        const v = variance(tb, ta);
                        return <span className={v > 0 ? 'text-red-600' : v < 0 ? 'text-emerald-600' : 'text-gray-400'}>
                          {v !== 0 ? `${v > 0 ? '+' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                        </span>;
                      })()}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400">
            Click any cell to enter a budget amount. Actuals are computed live from posted journal entries.
          </div>
        </div>
      )}

      {showModal && (
        <BudgetModal
          initial={editBudget}
          onSave={handleSaveBudget}
          onClose={() => { setShowModal(false); setEditBudget(null); }}
        />
      )}
    </div>
  );
};

export default Budgets;
