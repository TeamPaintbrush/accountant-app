import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { BookMarked, Plus, Trash2, ChevronDown, ChevronRight, CheckCircle, XCircle, FileText, Download } from 'lucide-react';
import { useAppStore, downloadCSV } from '../store/useAppStore';
import type { JournalEntry, JournalLine, JournalEntryStatus } from '../types';
import { useToast } from '../hooks/useToast';

const STATUS_CONFIG: Record<JournalEntryStatus, { color: string; label: string }> = {
  Draft:  { color: 'bg-amber-100 text-amber-700',   label: 'Draft' },
  Posted: { color: 'bg-emerald-100 text-emerald-700', label: 'Posted' },
  Voided: { color: 'bg-red-100 text-red-600',        label: 'Voided' },
};

const StatusBadge: React.FC<{ status: JournalEntryStatus }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status];
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>{cfg.label}</span>;
};

// ─── Blank line factory ───────────────────────────────────────────────────────
const blankLine = (): Omit<JournalLine, 'id'> => ({
  accountId: '', accountNumber: '', accountName: '', debit: 0, credit: 0, description: '',
});

interface LineItemRowProps {
  line: Omit<JournalLine, 'id'> & { id?: string };
  index: number;
  accounts: { id: string; number: string; name: string }[];
  onChange: (index: number, field: string, value: string | number) => void;
  onRemove: (index: number) => void;
  isLast: boolean;
}

const LineItemRow: React.FC<LineItemRowProps> = ({ line, index, accounts, onChange, onRemove, isLast }) => {
  const handleAccountChange = (accountId: string) => {
    const acct = accounts.find((a) => a.id === accountId);
    onChange(index, 'accountId', accountId);
    onChange(index, 'accountNumber', acct?.number ?? '');
    onChange(index, 'accountName', acct?.name ?? '');
  };

  return (
    <tr className="border-b border-gray-100 last:border-0">
      <td className="px-3 py-2">
        <select value={line.accountId} onChange={(e) => handleAccountChange(e.target.value)}
          className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-blue-400">
          <option value="">— Select account —</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.number} – {a.name}</option>
          ))}
        </select>
      </td>
      <td className="px-3 py-2">
        <input type="text" value={line.description ?? ''} onChange={(e) => onChange(index, 'description', e.target.value)}
          placeholder="Memo (optional)"
          className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400" />
      </td>
      <td className="px-3 py-2 w-32">
        <input type="number" min="0" step="0.01" value={line.debit || ''} onChange={(e) => onChange(index, 'debit', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          className="w-full px-2 py-1.5 text-xs text-right border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400" />
      </td>
      <td className="px-3 py-2 w-32">
        <input type="number" min="0" step="0.01" value={line.credit || ''} onChange={(e) => onChange(index, 'credit', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          className="w-full px-2 py-1.5 text-xs text-right border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400" />
      </td>
      <td className="px-3 py-2 w-10 text-center">
        {!isLast && (
          <button type="button" onClick={() => onRemove(index)}
            aria-label="Remove line"
            className="text-gray-300 hover:text-red-500 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </td>
    </tr>
  );
};

// ─── Entry form (new / edit) ──────────────────────────────────────────────────
interface EntryFormProps {
  initial?: JournalEntry | null;
  accounts: { id: string; number: string; name: string }[];
  nextNumber: string;
  onSave: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'businessId'>, post: boolean) => void;
  onClose: () => void;
}

const EntryForm: React.FC<EntryFormProps> = ({ initial, accounts, nextNumber, onSave, onClose }) => {
  const [entryNumber, setEntryNumber] = useState(initial?.entryNumber ?? nextNumber);
  const [date, setDate] = useState(initial?.date ?? format(new Date(), 'yyyy-MM-dd'));
  const [description, setDescription] = useState(initial?.description ?? '');
  const [reference, setReference] = useState(initial?.reference ?? '');
  const [createdBy, setCreatedBy] = useState(initial?.createdBy ?? '');
  const [lines, setLines] = useState<(Omit<JournalLine, 'id'> & { id?: string })[]>(
    initial ? initial.lines : [blankLine(), blankLine()]
  );

  const totalDebit = lines.reduce((s, l) => s + (l.debit || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (l.credit || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;
  const hasLines = lines.some((l) => l.accountId && (l.debit > 0 || l.credit > 0));

  const handleLineChange = (index: number, field: string, value: string | number) => {
    setLines((prev) => prev.map((l, i) => i === index ? { ...l, [field]: value } : l));
  };

  const handleAddLine = () => setLines((prev) => [...prev, blankLine()]);
  const handleRemoveLine = (index: number) => setLines((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = (post: boolean) => {
    if (!description.trim() || !date) return;
    const validLines = lines.filter((l) => l.accountId).map((l, i) => ({
      ...l,
      id: l.id ?? `jl-${Date.now()}-${i}`,
    })) as JournalLine[];
    if (validLines.length < 2) return;
    onSave({
      entryNumber: entryNumber.trim(),
      date,
      description: description.trim(),
      reference: reference.trim() || undefined,
      lines: validLines,
      status: post ? 'Posted' : 'Draft',
      createdBy: createdBy.trim(),
      postedAt: post ? new Date().toISOString() : undefined,
    }, post);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="px-6 py-5 border-b border-gray-100 flex-shrink-0">
          <h3 className="text-lg font-bold text-gray-900">{initial ? 'Edit Journal Entry' : 'New Journal Entry'}</h3>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          {/* Header fields */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Entry #</label>
              <input value={entryNumber} onChange={(e) => setEntryNumber(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Date *</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Reference</label>
              <input value={reference} onChange={(e) => setReference(e.target.value)}
                placeholder="Invoice #, etc."
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Prepared By</label>
              <input value={createdBy} onChange={(e) => setCreatedBy(e.target.value)}
                placeholder="Name"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Description *</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} required
              placeholder="e.g. Record monthly payroll, Depreciation accrual..."
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
          </div>

          {/* Line items */}
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-gray-50 px-3 py-2">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="text-left font-semibold text-gray-500 uppercase tracking-wide pb-1">Account</th>
                    <th className="text-left font-semibold text-gray-500 uppercase tracking-wide pb-1">Memo</th>
                    <th className="text-right font-semibold text-gray-500 uppercase tracking-wide pb-1 w-32">Debit ($)</th>
                    <th className="text-right font-semibold text-gray-500 uppercase tracking-wide pb-1 w-32">Credit ($)</th>
                    <th className="w-10" />
                  </tr>
                </thead>
              </table>
            </div>
            <div className="bg-white">
              <table className="w-full">
                <tbody>
                  {lines.map((line, idx) => (
                    <LineItemRow
                      key={idx}
                      line={line}
                      index={idx}
                      accounts={accounts}
                      onChange={handleLineChange}
                      onRemove={handleRemoveLine}
                      isLast={lines.length <= 2 && idx === lines.length - 1}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50 px-3 py-2 flex items-center justify-between">
              <button type="button" onClick={handleAddLine}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium">
                <Plus className="w-3.5 h-3.5" /> Add Line
              </button>
              <div className="flex items-center gap-6 text-xs font-mono">
                <div className="text-right">
                  <span className="text-gray-500 mr-2">Total Debit</span>
                  <span className="font-bold text-gray-900">${totalDebit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right">
                  <span className="text-gray-500 mr-2">Total Credit</span>
                  <span className="font-bold text-gray-900">${totalCredit.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className={`font-bold ${isBalanced ? 'text-emerald-600' : 'text-red-600'}`}>
                  {isBalanced ? '✓ Balanced' : `Diff: $${Math.abs(totalDebit - totalCredit).toFixed(2)}`}
                </div>
              </div>
            </div>
          </div>

          {!isBalanced && hasLines && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
              Entry must balance before posting. Debits and credits must be equal.
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3 flex-shrink-0">
          <button type="button" onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">
            Cancel
          </button>
          <button type="button" onClick={() => handleSubmit(false)}
            disabled={!description.trim() || !date}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50">
            Save as Draft
          </button>
          <button type="button" onClick={() => handleSubmit(true)}
            disabled={!isBalanced || !hasLines || !description.trim() || !date}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed">
            Post Entry
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Void modal ───────────────────────────────────────────────────────────────
interface VoidModalProps {
  entry: JournalEntry;
  onVoid: (reason: string) => void;
  onClose: () => void;
}
const VoidModal: React.FC<VoidModalProps> = ({ entry, onVoid, onClose }) => {
  const [reason, setReason] = useState('');
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="px-6 py-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Void Entry {entry.entryNumber}</h3>
          <p className="text-xs text-gray-500 mt-1">This cannot be undone. Voiding reverses the entry's impact on reports.</p>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Void Reason *</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} required
              placeholder="Explain why this entry is being voided..."
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 resize-none" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">
              Cancel
            </button>
            <button type="button" onClick={() => reason.trim() && onVoid(reason.trim())}
              disabled={!reason.trim()}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-xl hover:bg-red-700 disabled:opacity-40">
              Void Entry
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────
const JournalEntries: React.FC = () => {
  const { accounts, journalEntries, activeBusinessId, addJournalEntry, postJournalEntry, voidJournalEntry } = useAppStore();
  const { toast } = useToast();

  const bizAccounts = useMemo(
    () => accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId),
    [accounts, activeBusinessId]
  );
  const bizEntries = useMemo(
    () => journalEntries.filter((e) => e.businessId === activeBusinessId).sort((a, b) => b.date.localeCompare(a.date)),
    [journalEntries, activeBusinessId]
  );

  const [showForm, setShowForm] = useState(false);
  const [editEntry, setEditEntry] = useState<JournalEntry | null>(null);
  const [voidTarget, setVoidTarget] = useState<JournalEntry | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<JournalEntryStatus | 'All'>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = bizEntries;
    if (filterStatus !== 'All') list = list.filter((e) => e.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((e) =>
        e.description.toLowerCase().includes(q) ||
        e.entryNumber.toLowerCase().includes(q) ||
        (e.reference ?? '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [bizEntries, filterStatus, search]);

  const nextNumber = useMemo(() => {
    const nums = bizEntries.map((e) => parseInt(e.entryNumber.replace(/\D/g, ''), 10)).filter(Boolean);
    const max = nums.length > 0 ? Math.max(...nums) : 0;
    return `JE-${String(max + 1).padStart(4, '0')}`;
  }, [bizEntries]);

  const totals = useMemo(() => ({
    all: bizEntries.length,
    draft: bizEntries.filter((e) => e.status === 'Draft').length,
    posted: bizEntries.filter((e) => e.status === 'Posted').length,
    voided: bizEntries.filter((e) => e.status === 'Voided').length,
  }), [bizEntries]);

  const handleSave = (data: Omit<JournalEntry, 'id' | 'createdAt' | 'businessId'>, post: boolean) => {
    const entry: JournalEntry = {
      ...data,
      id: `je-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      businessId: activeBusinessId,
    };
    addJournalEntry(entry);
    if (post && entry.status === 'Posted') {
      // already set to Posted in the entry
    }
    toast.success(post ? 'Entry Posted' : 'Saved as Draft', post ? 'Journal entry has been posted.' : 'Draft saved.');
    setShowForm(false);
    setEditEntry(null);
  };

  const handlePost = (id: string) => {
    postJournalEntry(id);
    toast.success('Posted', 'Entry has been posted to the ledger.');
  };

  const handleVoid = (entry: JournalEntry, reason: string) => {
    voidJournalEntry(entry.id, reason);
    toast.success('Voided', `Entry ${entry.entryNumber} has been voided.`);
    setVoidTarget(null);
  };

  const handleExport = () => {
    const headers = ['Entry #', 'Date', 'Description', 'Reference', 'Status', 'Account #', 'Account Name', 'Debit', 'Credit'];
    const rows: string[][] = [];
    filtered.forEach((e) =>
      e.lines.forEach((l) => rows.push([
        e.entryNumber, e.date, `"${e.description}"`, e.reference ?? '', e.status,
        l.accountNumber, `"${l.accountName}"`, l.debit.toFixed(2), l.credit.toFixed(2),
      ]))
    );
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCSV(csv, `journal-entries-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    toast.success('Exported', 'Journal entries exported to CSV.');
  };

  const acctOptions = bizAccounts.map((a) => ({ id: a.id, number: a.number, name: a.name }));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Journal Entries</h2>
          <p className="text-sm text-gray-500 mt-0.5">Double-entry bookkeeping — post debits and credits to accounts</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm">
            <Download className="w-4 h-4" /> Export
          </button>
          <button type="button" onClick={() => { setEditEntry(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm">
            <Plus className="w-4 h-4" /> New Entry
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: totals.all, color: 'bg-gray-50 border-gray-200', text: 'text-gray-900' },
          { label: 'Draft', value: totals.draft, color: 'bg-amber-50 border-amber-200', text: 'text-amber-700' },
          { label: 'Posted', value: totals.posted, color: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700' },
          { label: 'Voided', value: totals.voided, color: 'bg-red-50 border-red-200', text: 'text-red-600' },
        ].map((c) => (
          <div key={c.label} className={`rounded-xl border p-4 ${c.color}`}>
            <p className="text-xs text-gray-500 font-medium">{c.label}</p>
            <p className={`text-2xl font-bold mt-1 ${c.text}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          {(['All', 'Draft', 'Posted', 'Voided'] as (JournalEntryStatus | 'All')[]).map((s) => (
            <button key={s} type="button" onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${filterStatus === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {s}
            </button>
          ))}
        </div>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search description, entry #, reference…"
          className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
      </div>

      {/* Entries list */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <BookMarked className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium text-gray-600">No journal entries</p>
            <p className="text-xs mt-1">Create a new entry to start recording transactions.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((entry) => {
              const isExpanded = expandedId === entry.id;
              const totalDebit = entry.lines.reduce((s, l) => s + l.debit, 0);
              const isVoided = entry.status === 'Voided';

              return (
                <div key={entry.id} className={isVoided ? 'opacity-60' : ''}>
                  {/* Entry row */}
                  <div className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50/60 transition-colors">
                    <button type="button" onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                      className="text-gray-400 hover:text-gray-700 flex-shrink-0">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>

                    <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded flex-shrink-0">
                      {entry.entryNumber}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-sm font-medium ${isVoided ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                          {entry.description}
                        </span>
                        {entry.reference && (
                          <span className="text-xs text-gray-400">Ref: {entry.reference}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-400">
                        <span>{format(new Date(entry.date + 'T00:00:00'), 'MMM d, yyyy')}</span>
                        <span>{entry.lines.length} lines</span>
                        {entry.createdBy && <span>By {entry.createdBy}</span>}
                        {entry.voidReason && <span className="text-red-500">Void: {entry.voidReason}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-mono text-sm font-semibold text-gray-900">
                        ${totalDebit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                      <StatusBadge status={entry.status} />
                      <div className="flex items-center gap-1">
                        {entry.status === 'Draft' && (
                          <button type="button" onClick={() => handlePost(entry.id)}
                            aria-label="Post entry"
                            className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Post Entry">
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        {entry.status === 'Posted' && (
                          <button type="button" onClick={() => setVoidTarget(entry)}
                            aria-label="Void entry"
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Void Entry">
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        {entry.status === 'Draft' && (
                          <button type="button" onClick={() => { setEditEntry(entry); setShowForm(true); }}
                            aria-label="Edit entry"
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                            <FileText className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded line items */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 px-5 pb-4">
                      <table className="w-full text-xs mt-3">
                        <thead>
                          <tr className="bg-gray-50 rounded-lg">
                            <th className="text-left px-3 py-2 font-semibold text-gray-500 uppercase tracking-wide rounded-l-lg">Account</th>
                            <th className="text-left px-3 py-2 font-semibold text-gray-500 uppercase tracking-wide">Memo</th>
                            <th className="text-right px-3 py-2 font-semibold text-gray-500 uppercase tracking-wide w-28">Debit</th>
                            <th className="text-right px-3 py-2 font-semibold text-gray-500 uppercase tracking-wide w-28 rounded-r-lg">Credit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {entry.lines.map((line) => (
                            <tr key={line.id}>
                              <td className="px-3 py-2 text-gray-900">
                                <span className="font-mono text-gray-400 mr-2">{line.accountNumber}</span>
                                {line.accountName}
                              </td>
                              <td className="px-3 py-2 text-gray-400">{line.description || '—'}</td>
                              <td className="px-3 py-2 text-right font-mono text-gray-900">
                                {line.debit > 0 ? `$${line.debit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                              </td>
                              <td className="px-3 py-2 text-right font-mono text-gray-900">
                                {line.credit > 0 ? `$${line.credit.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-gray-200">
                            <td colSpan={2} className="px-3 py-2 text-xs font-bold text-gray-700">TOTALS</td>
                            <td className="px-3 py-2 text-right font-bold font-mono text-gray-900">
                              ${entry.lines.reduce((s, l) => s + l.debit, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-3 py-2 text-right font-bold font-mono text-gray-900">
                              ${entry.lines.reduce((s, l) => s + l.credit, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                      {entry.postedAt && (
                        <p className="text-xs text-gray-400 mt-2 px-3">
                          Posted {format(new Date(entry.postedAt), 'MMM d, yyyy h:mm a')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Entry form modal */}
      {showForm && (
        <EntryForm
          initial={editEntry}
          accounts={acctOptions}
          nextNumber={nextNumber}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditEntry(null); }}
        />
      )}

      {/* Void modal */}
      {voidTarget && (
        <VoidModal
          entry={voidTarget}
          onVoid={(reason) => handleVoid(voidTarget, reason)}
          onClose={() => setVoidTarget(null)}
        />
      )}
    </div>
  );
};

export default JournalEntries;
