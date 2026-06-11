import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  Plus,
  Search,
  Filter,
  Download,
  ChevronDown,
  Pencil,
  Trash2,
  BookOpen,
} from 'lucide-react';
import { useAppStore, generateAccountsCSV, downloadCSV } from '../store/useAppStore';
import { Account, AccountType, NormalBalance } from '../types';
import Badge from '../components/UI/Badge';
import Modal from '../components/UI/Modal';
import { useToast } from '../hooks/useToast';

const accountTypes: AccountType[] = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];

const typeColors: Record<AccountType, string> = {
  Asset: 'bg-blue-50 text-blue-700 border-blue-200',
  Liability: 'bg-purple-50 text-purple-700 border-purple-200',
  Equity: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Revenue: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Expense: 'bg-rose-50 text-rose-700 border-rose-200',
};

const defaultFormState = {
  number: '',
  name: '',
  type: 'Asset' as AccountType,
  normalBalance: 'Debit' as NormalBalance,
  balance: '',
};

const Accounts: React.FC = () => {
  const { accounts, addAccount, updateAccount, deleteAccount, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const bizAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);

  const [filterType, setFilterType] = useState<AccountType | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [form, setForm] = useState(defaultFormState);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = bizAccounts.filter((a) => {
    const matchesType = filterType === 'All' || a.type === filterType;
    const matchesSearch =
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.number.includes(searchQuery);
    return matchesType && matchesSearch;
  });

  // Group by type
  const grouped: Partial<Record<AccountType, Account[]>> = {};
  filtered.forEach((a) => {
    if (!grouped[a.type]) grouped[a.type] = [];
    grouped[a.type]!.push(a);
  });

  const openAddModal = () => {
    setEditingAccount(null);
    setForm(defaultFormState);
    setShowModal(true);
  };

  const openEditModal = (account: Account) => {
    setEditingAccount(account);
    setForm({
      number: account.number,
      name: account.name,
      type: account.type,
      normalBalance: account.normalBalance,
      balance: account.balance.toString(),
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.number || !form.name) {
      toast.error('Missing Fields', 'Account number and name are required.');
      return;
    }

    if (editingAccount) {
      updateAccount(editingAccount.id, {
        number: form.number,
        name: form.name,
        type: form.type,
        normalBalance: form.normalBalance,
        balance: parseFloat(form.balance) || 0,
      });
      toast.success('Account Updated', `${form.name} has been updated.`);
    } else {
      const newAccount: Account = {
        id: `acc-${Date.now()}`,
        number: form.number,
        name: form.name,
        type: form.type,
        normalBalance: form.normalBalance,
        lastReconciled: null,
        status: 'Pending',
        balance: parseFloat(form.balance) || 0,
      };
      addAccount(newAccount);
      toast.success('Account Added', `${form.name} has been added to the chart of accounts.`);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    deleteAccount(id);
    setDeleteConfirm(null);
    toast.success('Account Deleted', 'The account has been removed.');
  };

  const handleExport = () => {
    const csv = generateAccountsCSV(bizAccounts);
    downloadCSV(csv, `chart-of-accounts-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    toast.success('Export Complete', 'Chart of accounts exported to CSV.');
  };

  const totals = {
    total: bizAccounts.length,
    reconciled: bizAccounts.filter((a) => a.status === 'Reconciled').length,
    pending: bizAccounts.filter((a) => a.status === 'Pending').length,
    discrepancy: bizAccounts.filter((a) => a.status === 'Discrepancy').length,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Chart of Accounts</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {totals.total} accounts &bull; {totals.reconciled} reconciled &bull;{' '}
            {totals.pending} pending &bull; {totals.discrepancy} discrepancies
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Account
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search accounts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1">
            {(['All', ...accountTypes] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  filterType === type
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Accounts Table */}
      {Object.entries(grouped).length > 0 ? (
        <div className="space-y-4">
          {(Object.entries(grouped) as [AccountType, Account[]][]).map(([type, accs]) => (
            <div key={type} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${typeColors[type]}`}>
                  {type}
                </span>
                <span className="text-xs text-gray-500">{accs.length} accounts</span>
                <span className="text-xs text-gray-500 ml-auto">
                  Total: ${accs.reduce((s, a) => s + a.balance, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50/50">
                      {['Account #', 'Account Name', 'Normal Balance', 'Balance', 'Last Reconciled', 'Status', 'Actions'].map(
                        (h) => (
                          <th
                            key={h}
                            className={`px-5 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider ${
                              h === 'Balance' ? 'text-right' : 'text-left'
                            }`}
                          >
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {accs.map((account) => (
                      <tr key={account.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                            {account.number}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-gray-900">{account.name}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                              account.normalBalance === 'Debit'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-purple-50 text-purple-700'
                            }`}
                          >
                            {account.normalBalance}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-semibold text-gray-900">
                          ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs">
                          {account.lastReconciled
                            ? format(new Date(account.lastReconciled), 'MMM d, yyyy')
                            : <span className="text-gray-300">Never</span>}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge status={account.status} />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(account)}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirm(account.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-gray-400 bg-white rounded-xl border border-gray-200">
          <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No accounts found.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingAccount ? 'Edit Account' : 'Add New Account'}
        size="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Account Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 1000"
                value={form.number}
                onChange={(e) => setForm({ ...form, number: e.target.value })}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Account Type <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as AccountType })}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white pr-9"
                >
                  {accountTypes.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Account Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Cash – Operating Account"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Normal Balance</label>
              <div className="relative">
                <select
                  value={form.normalBalance}
                  onChange={(e) => setForm({ ...form, normalBalance: e.target.value as NormalBalance })}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white pr-9"
                >
                  <option>Debit</option>
                  <option>Credit</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Opening Balance</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={form.balance}
                  onChange={(e) => setForm({ ...form, balance: e.target.value })}
                  className="w-full pl-7 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </div>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors"
            >
              {editingAccount ? 'Save Changes' : 'Add Account'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Account"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete this account? This action cannot be undone and will remove
            all associated data.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setDeleteConfirm(null)}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleDelete(deleteConfirm!)}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700"
            >
              Delete Account
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Accounts;
