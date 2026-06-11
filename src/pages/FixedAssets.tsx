import React, { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, Wrench, ChevronDown, Pencil, ChevronRight } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { FixedAsset, DepreciationMethod } from '../types';
import { getDepreciationSchedule, getAnnualDepreciation } from '../utils/depreciationUtils';
import Modal from '../components/UI/Modal';
import { useToast } from '../hooks/useToast';

const STATUS_COLORS = {
  Active: 'bg-emerald-50 text-emerald-700',
  Disposed: 'bg-gray-50 text-gray-500',
  'Fully-Depreciated': 'bg-amber-50 text-amber-700',
};

const defaultForm = {
  assetNumber: '', name: '', description: '', accountId: '',
  purchaseDate: format(new Date(), 'yyyy-MM-dd'),
  purchaseCost: '', salvageValue: '', usefulLifeYears: '5',
  depreciationMethod: 'Straight-Line' as DepreciationMethod, notes: '',
};

const FixedAssets: React.FC = () => {
  const { fixedAssets, addFixedAsset, updateFixedAsset, disposeFixedAsset, accounts, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const bizAssets = fixedAssets.filter((a) => a.businessId === activeBusinessId);
  const bizAccounts = accounts.filter((a) => (!a.businessId || a.businessId === activeBusinessId) && a.type === 'Asset');

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<FixedAsset | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [disposeId, setDisposeId] = useState<string | null>(null);
  const [disposeDate, setDisposeDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [disposeProceeds, setDisposeProceeds] = useState('');
  const [form, setForm] = useState(defaultForm);

  const openAdd = () => { setEditing(null); setForm({ ...defaultForm, accountId: bizAccounts[0]?.id || '', assetNumber: `FA-${String(bizAssets.length + 1).padStart(3, '0')}` }); setShowModal(true); };
  const openEdit = (a: FixedAsset) => {
    setEditing(a);
    setForm({ assetNumber: a.assetNumber, name: a.name, description: a.description || '', accountId: a.accountId, purchaseDate: a.purchaseDate, purchaseCost: a.purchaseCost.toString(), salvageValue: a.salvageValue.toString(), usefulLifeYears: a.usefulLifeYears.toString(), depreciationMethod: a.depreciationMethod, notes: a.notes || '' });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.name || !form.purchaseCost) { toast.error('Missing Fields', 'Name and cost are required.'); return; }
    const cost = parseFloat(form.purchaseCost) || 0;
    const salvage = parseFloat(form.salvageValue) || 0;
    const life = parseInt(form.usefulLifeYears) || 5;
    const annualDepr = (cost - salvage) / life;
    if (editing) {
      updateFixedAsset(editing.id, { name: form.name, description: form.description || undefined, accountId: form.accountId, purchaseCost: cost, salvageValue: salvage, usefulLifeYears: life, depreciationMethod: form.depreciationMethod, notes: form.notes || undefined });
      toast.success('Asset Updated', `${form.name} updated.`);
    } else {
      const asset: FixedAsset = {
        id: `fa-${Date.now()}`, assetNumber: form.assetNumber, name: form.name, description: form.description || undefined, accountId: form.accountId, purchaseDate: form.purchaseDate, purchaseCost: cost, salvageValue: salvage, usefulLifeYears: life, depreciationMethod: form.depreciationMethod, accumulatedDepreciation: 0, currentBookValue: cost, status: 'Active', notes: form.notes || undefined, businessId: activeBusinessId,
      };
      addFixedAsset(asset);
      toast.success('Asset Added', `${form.name} added. Annual depreciation: $${annualDepr.toFixed(2)}`);
    }
    setShowModal(false);
  };

  const handleDispose = () => {
    if (!disposeId) return;
    disposeFixedAsset(disposeId, disposeDate, parseFloat(disposeProceeds) || 0);
    setDisposeId(null);
    toast.success('Asset Disposed', 'Asset marked as disposed.');
  };

  const totalCost = bizAssets.reduce((s, a) => s + a.purchaseCost, 0);
  const totalAccumDepr = bizAssets.reduce((s, a) => s + a.accumulatedDepreciation, 0);
  const totalBookValue = bizAssets.reduce((s, a) => s + a.currentBookValue, 0);

  const inputCls = 'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400';

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Fixed Assets</h2>
          <p className="text-sm text-gray-500 mt-0.5">{bizAssets.filter((a) => a.status === 'Active').length} active assets</p>
        </div>
        <button type="button" onClick={openAdd} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-sm">
          <Plus className="w-4 h-4" /> Add Asset
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Cost', value: totalCost, color: 'text-blue-700' },
          { label: 'Accumulated Depreciation', value: totalAccumDepr, color: 'text-amber-700' },
          { label: 'Total Book Value', value: totalBookValue, color: 'text-emerald-700' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className={`text-xl font-bold mt-1 ${s.color}`}>${s.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          </div>
        ))}
      </div>

      {/* Assets list */}
      {bizAssets.length > 0 ? (
        <div className="space-y-3">
          {bizAssets.map((asset) => {
            const schedule = getDepreciationSchedule(asset);
            const annualDepr = getAnnualDepreciation(asset);
            const isExpanded = expandedId === asset.id;
            return (
              <div key={asset.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex items-center gap-4 px-5 py-4">
                  <button type="button" onClick={() => setExpandedId(isExpanded ? null : asset.id)} className="p-1 text-gray-400 hover:text-gray-600 rounded" aria-label="Toggle schedule">
                    <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{asset.assetNumber}</span>
                      <span className="font-semibold text-gray-900">{asset.name}</span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[asset.status]}`}>{asset.status}</span>
                    </div>
                    <div className="flex items-center gap-6 mt-1.5 text-xs text-gray-500">
                      <span>Cost: <strong className="text-gray-700">${asset.purchaseCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></span>
                      <span>Book Value: <strong className="text-gray-700">${asset.currentBookValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong></span>
                      <span>Method: <strong className="text-gray-700">{asset.depreciationMethod}</strong></span>
                      <span>Annual Depr: <strong className="text-amber-700">${annualDepr.toFixed(2)}</strong></span>
                      <span>Purchased: <strong className="text-gray-700">{format(new Date(asset.purchaseDate), 'MMM d, yyyy')}</strong></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {asset.status === 'Active' && (
                      <button type="button" onClick={() => { setDisposeId(asset.id); setDisposeDate(format(new Date(), 'yyyy-MM-dd')); setDisposeProceeds(''); }} className="px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg" title="Dispose">Dispose</button>
                    )}
                    <button type="button" onClick={() => openEdit(asset)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="Edit"><Pencil className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* Depreciation Schedule */}
                {isExpanded && (
                  <div className="border-t border-gray-100 px-5 pb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-3 mb-2">Depreciation Schedule</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-gray-50">
                            {['Year', 'Opening BV', 'Depreciation', 'Accumulated', 'Closing BV'].map((h) => (
                              <th key={h} className="px-3 py-2 text-left font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {schedule.map((row) => (
                            <tr key={row.year} className="hover:bg-gray-50/60">
                              <td className="px-3 py-2 font-medium text-gray-700">Year {row.year}</td>
                              <td className="px-3 py-2 text-gray-900">${row.openingBookValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                              <td className="px-3 py-2 text-amber-700">${row.depreciationAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                              <td className="px-3 py-2 text-gray-700">${row.accumulatedDepreciation.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                              <td className="px-3 py-2 font-semibold text-gray-900">${row.closingBookValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-20 text-center text-gray-400 bg-white rounded-xl border border-gray-200">
          <Wrench className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No fixed assets yet. Add your first asset above.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Asset' : 'Add Fixed Asset'} size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Asset # <span className="text-red-500">*</span></label>
              <input type="text" value={form.assetNumber} onChange={(e) => setForm({ ...form, assetNumber: e.target.value })} className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">GL Account</label>
              <div className="relative">
                <select value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })} className={`${inputCls} appearance-none pr-9 bg-white`} aria-label="Account">
                  {bizAccounts.map((a) => <option key={a.id} value={a.id}>{a.number} – {a.name}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Asset Name <span className="text-red-500">*</span></label>
            <input type="text" placeholder="e.g. CNC Milling Machine" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Purchase Date</label>
              <input type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Useful Life (years)</label>
              <input type="number" min="1" max="50" value={form.usefulLifeYears} onChange={(e) => setForm({ ...form, usefulLifeYears: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Purchase Cost <span className="text-red-500">*</span></label>
              <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <input type="number" step="0.01" placeholder="0.00" value={form.purchaseCost} onChange={(e) => setForm({ ...form, purchaseCost: e.target.value })} className={`${inputCls} pl-7`} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Salvage Value</label>
              <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <input type="number" step="0.01" placeholder="0.00" value={form.salvageValue} onChange={(e) => setForm({ ...form, salvageValue: e.target.value })} className={`${inputCls} pl-7`} />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Depreciation Method</label>
            <div className="relative">
              <select value={form.depreciationMethod} onChange={(e) => setForm({ ...form, depreciationMethod: e.target.value as DepreciationMethod })} className={`${inputCls} appearance-none pr-9 bg-white`} aria-label="Depreciation method">
                <option>Straight-Line</option><option>Declining-Balance</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={handleSubmit} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700">{editing ? 'Save Changes' : 'Add Asset'}</button>
          </div>
        </div>
      </Modal>

      {/* Dispose Modal */}
      <Modal isOpen={!!disposeId} onClose={() => setDisposeId(null)} title="Dispose Asset" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Record disposal of this asset. A journal entry should be posted to close out the asset account.</p>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Disposal Date</label>
            <input type="date" value={disposeDate} onChange={(e) => setDisposeDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Proceeds from Sale</label>
            <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input type="number" step="0.01" placeholder="0.00" value={disposeProceeds} onChange={(e) => setDisposeProceeds(e.target.value)} className={`${inputCls} pl-7`} />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setDisposeId(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={handleDispose} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-amber-600 rounded-xl hover:bg-amber-700">Confirm Disposal</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default FixedAssets;
