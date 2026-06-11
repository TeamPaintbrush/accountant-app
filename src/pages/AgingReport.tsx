import React, { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, Clock, ChevronDown, Pencil } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { AgingRecord, AgingType, AgingBucket } from '../types';
import { BUCKET_COLORS, AGING_BUCKET_ORDER, computeBucket } from '../utils/agingUtils';
import Modal from '../components/UI/Modal';
import { useToast } from '../hooks/useToast';

const defaultForm = {
  type: 'AR' as AgingType,
  contactName: '',
  invoiceNumber: '',
  invoiceDate: format(new Date(), 'yyyy-MM-dd'),
  dueDate: format(new Date(), 'yyyy-MM-dd'),
  originalAmount: '',
  outstandingAmount: '',
  accountId: '',
  notes: '',
};

const AgingReport: React.FC = () => {
  const { agingRecords, addAgingRecord, updateAgingRecord, deleteAgingRecord, accounts, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const bizRecords = agingRecords.filter((r) => !r.businessId || r.businessId === activeBusinessId);
  const bizAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);

  const [typeFilter, setTypeFilter] = useState<AgingType | 'All'>('All');
  const [bucketFilter, setBucketFilter] = useState<AgingBucket | 'All'>('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AgingRecord | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);

  const filtered = bizRecords.filter((r) => {
    const matchType = typeFilter === 'All' || r.type === typeFilter;
    const matchBucket = bucketFilter === 'All' || r.bucket === bucketFilter;
    return matchType && matchBucket;
  });

  const bucketTotals = AGING_BUCKET_ORDER.reduce((acc, b) => ({
    ...acc,
    [b]: bizRecords.filter((r) => r.bucket === b).reduce((s, r) => s + r.outstandingAmount, 0),
  }), {} as Record<AgingBucket, number>);

  const grandTotal = bizRecords.reduce((s, r) => s + r.outstandingAmount, 0);

  const openAdd = () => { setEditing(null); setForm({ ...defaultForm, accountId: bizAccounts[0]?.id || '' }); setShowModal(true); };
  const openEdit = (r: AgingRecord) => {
    setEditing(r);
    setForm({ type: r.type, contactName: r.contactName, invoiceNumber: r.invoiceNumber, invoiceDate: r.invoiceDate, dueDate: r.dueDate, originalAmount: r.originalAmount.toString(), outstandingAmount: r.outstandingAmount.toString(), accountId: r.accountId, notes: r.notes || '' });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.contactName || !form.invoiceNumber || !form.dueDate || !form.outstandingAmount) {
      toast.error('Missing Fields', 'Contact, invoice #, due date, and amount are required.');
      return;
    }
    const { bucket, daysOverdue } = computeBucket(form.dueDate);
    if (editing) {
      updateAgingRecord(editing.id, { ...form, originalAmount: parseFloat(form.originalAmount) || 0, outstandingAmount: parseFloat(form.outstandingAmount) || 0, bucket, daysOverdue });
      toast.success('Updated', 'Aging record updated.');
    } else {
      const record: AgingRecord = {
        id: `aging-${Date.now()}`, type: form.type, contactName: form.contactName,
        invoiceNumber: form.invoiceNumber, invoiceDate: form.invoiceDate, dueDate: form.dueDate,
        originalAmount: parseFloat(form.originalAmount) || 0, outstandingAmount: parseFloat(form.outstandingAmount) || 0,
        bucket, daysOverdue, accountId: form.accountId, notes: form.notes || undefined,
        businessId: activeBusinessId, createdAt: new Date().toISOString(),
      };
      addAgingRecord(record);
      toast.success('Added', `${form.type} record for ${form.contactName} added.`);
    }
    setShowModal(false);
  };

  const inputCls = 'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400';

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">AR/AP Aging</h2>
          <p className="text-sm text-gray-500 mt-0.5">Track outstanding invoices and payables by age</p>
        </div>
        <button type="button" onClick={openAdd} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Add Record
        </button>
      </div>

      {/* Aging buckets summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {AGING_BUCKET_ORDER.map((bucket) => (
          <div key={bucket} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-gray-500 truncate">{bucket}</p>
            <p className="text-lg font-bold text-gray-900 mt-1">${(bucketTotals[bucket] ?? 0).toLocaleString('en-US', { minimumFractionDigits: 0 })}</p>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full mt-1 inline-block ${BUCKET_COLORS[bucket]}`}>{bucket}</span>
          </div>
        ))}
      </div>

      {/* Type + Bucket filter */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1">
          {(['All', 'AR', 'AP'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTypeFilter(t)}
              className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-all ${typeFilter === t ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}>
              {t === 'All' ? 'All Types' : t === 'AR' ? 'Receivables' : 'Payables'}
            </button>
          ))}
        </div>
        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 flex-wrap gap-0.5">
          <button type="button" onClick={() => setBucketFilter('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${bucketFilter === 'All' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}>
            All Ages
          </button>
          {AGING_BUCKET_ORDER.map((b) => (
            <button key={b} type="button" onClick={() => setBucketFilter(b)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${bucketFilter === b ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}>
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-900">{filtered.length} records · Total Outstanding: <span className="text-blue-700">${grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></p>
        </div>
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {['Type', 'Contact', 'Invoice #', 'Invoice Date', 'Due Date', 'Original', 'Outstanding', 'Age', 'Actions'].map((h) => (
                    <th key={h} className={`px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${h === 'Original' || h === 'Outstanding' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${rec.type === 'AR' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>{rec.type}</span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-gray-900">{rec.contactName}</td>
                    <td className="px-5 py-3.5 text-xs font-mono text-gray-600">{rec.invoiceNumber}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{format(new Date(rec.invoiceDate), 'MMM d, yyyy')}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-500">{format(new Date(rec.dueDate), 'MMM d, yyyy')}</td>
                    <td className="px-5 py-3.5 text-right text-gray-700">${rec.originalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-gray-900">${rec.outstandingAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${BUCKET_COLORS[rec.bucket]}`}>{rec.bucket}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => openEdit(rec)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => setDeleteConfirm(rec.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center text-gray-400">
            <Clock className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No aging records found.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Aging Record' : 'Add Aging Record'} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Type</label>
              <div className="relative">
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AgingType })} className={`${inputCls} appearance-none pr-9 bg-white`} aria-label="Type">
                  <option value="AR">AR – Receivable</option><option value="AP">AP – Payable</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Account</label>
              <div className="relative">
                <select value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} className={`${inputCls} appearance-none pr-9 bg-white`} aria-label="Account">
                  {bizAccounts.map((a) => <option key={a.id} value={a.id}>{a.number} – {a.name}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Contact Name <span className="text-red-500">*</span></label>
            <input type="text" placeholder="Customer or vendor name" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Invoice # <span className="text-red-500">*</span></label>
              <input type="text" placeholder="INV-0001" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Invoice Date</label>
              <input type="date" value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Due Date <span className="text-red-500">*</span></label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Original Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <input type="number" step="0.01" placeholder="0.00" value={form.originalAmount} onChange={(e) => setForm({ ...form, originalAmount: e.target.value })} className={`${inputCls} pl-7`} />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Outstanding Amount <span className="text-red-500">*</span></label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input type="number" step="0.01" placeholder="0.00" value={form.outstandingAmount} onChange={(e) => setForm({ ...form, outstandingAmount: e.target.value })} className={`${inputCls} pl-7`} />
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={handleSubmit} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700">{editing ? 'Save Changes' : 'Add Record'}</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Record" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Delete this aging record? This cannot be undone.</p>
          <div className="flex gap-3">
            <button type="button" onClick={() => setDeleteConfirm(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={() => { deleteAgingRecord(deleteConfirm!); setDeleteConfirm(null); toast.success('Deleted', 'Record removed.'); }} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AgingReport;
