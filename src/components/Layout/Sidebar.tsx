import React, { useState, useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Scale, FileText, BarChart3, BookOpen, Settings,
  TrendingUp, LogOut, ChevronLeft, ChevronRight, Building2,
  ChevronDown, Check, Plus, Trash2,
  BookMarked, ClipboardList, ListChecks, Target,
  Clock, Wrench, FolderOpen, Users, ShieldCheck, Files,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useToast } from '../../hooks/useToast';
import Modal from '../UI/Modal';
import { Business } from '../../types';

const navGroups = [
  {
    label: 'Core',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/accounts', icon: BookOpen, label: 'Chart of Accounts' },
    ],
  },
  {
    label: 'Transactions',
    items: [
      { to: '/journal', icon: BookMarked, label: 'Journal Entries' },
      { to: '/ledger', icon: ClipboardList, label: 'General Ledger' },
      { to: '/reconciliation', icon: Scale, label: 'Reconciliation' },
    ],
  },
  {
    label: 'Reporting',
    items: [
      { to: '/trial-balance', icon: ListChecks, label: 'Trial Balance' },
      { to: '/financials', icon: TrendingUp, label: 'Financial Statements' },
      { to: '/budgets', icon: Target, label: 'Budget vs Actual' },
      { to: '/reports', icon: BarChart3, label: 'Reports' },
    ],
  },
  {
    label: 'Management',
    items: [
      { to: '/aging', icon: Clock, label: 'AR/AP Aging' },
      { to: '/fixed-assets', icon: Wrench, label: 'Fixed Assets' },
      { to: '/working-papers', icon: FolderOpen, label: 'Working Papers' },
      { to: '/templates', icon: FileText, label: 'Templates' },
      { to: '/documents', icon: Files, label: 'Documents' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { to: '/users', icon: Users, label: 'Users' },
      { to: '/audit-log', icon: ShieldCheck, label: 'Audit Trail' },
      { to: '/settings', icon: Settings, label: 'Settings' },
    ],
  },
];

const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const currencies = ['USD','EUR','GBP','CAD','AUD','JPY','CHF','MXN','BRL','INR'];
const dateFormats = ['MM/DD/YYYY','DD/MM/YYYY','YYYY-MM-DD'];
const industries = [
  'Accounting & Finance','Construction','Healthcare','Hospitality','Legal',
  'Manufacturing','Non-Profit','Real Estate','Retail','Services','Technology',
  'Transportation','Other',
];

const defaultForm = { name: '', industry: '', fiscalYearStart: 'January', currency: 'USD', dateFormat: 'MM/DD/YYYY' };

const Sidebar: React.FC = () => {
  const {
    settings, sidebarCollapsed, setSidebarCollapsed,
    businesses, activeBusinessId, addBusiness, switchBusiness, deleteBusiness,
  } = useAppStore();
  const { toast } = useToast();

  const [bizOpen, setBizOpen] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setBizOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const activeBiz = businesses.find((b) => b.id === activeBusinessId);
  const initials = settings.userName.split(' ').map((n) => n[0]).join('').slice(0, 2);

  const handleAdd = () => {
    if (!form.name.trim()) { toast.error('Missing Name', 'Business name is required.'); return; }
    const biz: Business = {
      id: `biz-${Date.now()}`,
      name: form.name.trim(),
      industry: form.industry || undefined,
      fiscalYearStart: form.fiscalYearStart,
      currency: form.currency,
      dateFormat: form.dateFormat,
      createdAt: new Date().toISOString(),
    };
    addBusiness(biz);
    switchBusiness(biz.id);
    setForm(defaultForm);
    setShowAdd(false);
    toast.success('Business Created', `Now viewing "${biz.name}"`);
  };

  const handleDelete = (id: string) => {
    if (businesses.length <= 1) { toast.error('Cannot Delete', 'You need at least one business.'); return; }
    deleteBusiness(id);
    setShowDelete(null);
    toast.success('Business Removed', 'The business has been deleted.');
  };

  const fieldCls = 'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 bg-white appearance-none';
  const labelCls = 'block text-xs font-medium text-gray-600 mb-1.5';

  return (
    <>
      <aside
        className={`flex flex-col h-screen bg-blue-600 text-white fixed left-0 top-0 z-40 shadow-xl transition-all duration-300 ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        {/* Logo + collapse toggle */}
        <div className={`flex items-center border-b border-blue-500/50 min-h-[60px] ${sidebarCollapsed ? 'flex-col justify-center gap-1 py-2 px-1' : 'justify-between px-3 py-3.5'}`}>
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">ReconcileIQ</p>
                <p className="text-xs text-blue-200 leading-tight">Accounting Suite</p>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-7 h-7 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Business switcher */}
        <div className="px-2 py-2 border-b border-blue-500/40 relative" ref={dropRef}>
          <button
            type="button"
            onClick={() => setBizOpen(!bizOpen)}
            title={sidebarCollapsed ? (activeBiz?.name ?? 'Businesses') : 'Switch business'}
            aria-label={`Business switcher: ${activeBiz?.name ?? 'Select Business'}`}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded-xl bg-blue-700/50 hover:bg-blue-700/80 border border-blue-500/30 transition-colors ${sidebarCollapsed ? 'justify-center' : ''}`}
          >
            <Building2 className="w-4 h-4 text-blue-200 flex-shrink-0" />
            {!sidebarCollapsed && (
              <>
                <span className="text-xs font-semibold text-white truncate flex-1 text-left">
                  {activeBiz?.name ?? 'Select Business'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-blue-300 flex-shrink-0 transition-transform duration-200 ${bizOpen ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>

          {bizOpen && (
            <div className={`absolute z-50 mt-1 bg-white rounded-xl shadow-xl border border-gray-200 py-1 overflow-hidden ${sidebarCollapsed ? 'left-16 top-0 w-64' : 'left-2 right-2'}`}>
              <p className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Businesses ({businesses.length})
              </p>
              <div className="max-h-56 overflow-y-auto">
                {businesses.map((biz) => (
                  <div
                    key={biz.id}
                    onClick={() => { switchBusiness(biz.id); setBizOpen(false); toast.success('Switched', `Now viewing ${biz.name}`); }}
                    className={`flex items-center gap-2.5 px-3 py-2.5 cursor-pointer group transition-colors ${biz.id === activeBusinessId ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-white">{biz.name[0].toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{biz.name}</p>
                      {biz.industry && <p className="text-xs text-gray-400 truncate">{biz.industry}</p>}
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {biz.id === activeBusinessId && <Check className="w-4 h-4 text-blue-600" />}
                      {businesses.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setShowDelete(biz.id); setBizOpen(false); }}
                          title={`Remove ${biz.name}`}
                          aria-label={`Remove ${biz.name}`}
                          className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 mt-1 pt-1">
                <button
                  type="button"
                  onClick={() => { setBizOpen(false); setShowAdd(true); }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-blue-600 hover:bg-blue-50 font-medium"
                >
                  <Plus className="w-4 h-4" /> Add New Business
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-3 overflow-y-auto space-y-3">
          {navGroups.map((group) => (
            <div key={group.label}>
              {!sidebarCollapsed && (
                <p className="px-3 text-xs font-semibold text-blue-300/70 uppercase tracking-wider mb-1">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ to, icon: Icon, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/dashboard'}
                    title={sidebarCollapsed ? label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 group ${sidebarCollapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2'} ${
                        isActive ? 'bg-white/20 text-white shadow-sm' : 'text-blue-100 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className={`flex items-center justify-center flex-shrink-0 rounded-lg transition-colors ${sidebarCollapsed ? 'w-9 h-9' : 'w-6 h-6'} ${isActive ? 'bg-white/20' : 'group-hover:bg-white/10'}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        {!sidebarCollapsed && (
                          <>
                            <span className="truncate">{label}</span>
                            {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white flex-shrink-0" />}
                          </>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* User profile */}
        <div className={`pb-3 ${sidebarCollapsed ? 'px-1' : 'px-2'}`}>
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center" title={settings.userName}>
                <span className="text-xs font-bold">{initials}</span>
              </div>
              <button type="button" onClick={() => toast.info('Demo Mode', 'Authentication is not enabled in this version.')} title="Sign out" aria-label="Sign out" className="text-blue-300 hover:text-white transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="bg-blue-700/50 rounded-xl p-3 border border-blue-500/30">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold">{initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{settings.userName}</p>
                    <p className="text-xs text-blue-300 truncate">{settings.userRole}</p>
                  </div>
                  <button type="button" onClick={() => toast.info('Demo Mode', 'Authentication is not enabled in this version.')} title="Sign out" aria-label="Sign out" className="text-blue-300 hover:text-white transition-colors flex-shrink-0">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-center text-xs text-blue-400 mt-2 truncate px-1">
                {activeBiz?.name ?? settings.companyName}
              </p>
            </>
          )}
        </div>
      </aside>

      {/* Add Business Modal */}
      <Modal isOpen={showAdd} onClose={() => { setShowAdd(false); setForm(defaultForm); }} title="Add New Business" size="md">
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Business Name <span className="text-red-500">*</span></label>
            <input type="text" placeholder="e.g. Smith & Associates LLC" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={fieldCls.replace('appearance-none', '')} />
          </div>
          <div>
            <label className={labelCls}>Industry <span className="text-gray-400">(optional)</span></label>
            <select aria-label="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className={fieldCls}>
              <option value="">Select industry...</option>
              {industries.map((i) => <option key={i}>{i}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Fiscal Year Start</label>
              <select aria-label="Fiscal Year Start" value={form.fiscalYearStart} onChange={(e) => setForm({ ...form, fiscalYearStart: e.target.value })} className={fieldCls}>
                {months.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Currency</label>
              <select aria-label="Currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className={fieldCls}>
                {currencies.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Date Format</label>
            <select aria-label="Date Format" value={form.dateFormat} onChange={(e) => setForm({ ...form, dateFormat: e.target.value })} className={fieldCls}>
              {dateFormats.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
            Each business gets its own isolated accounts, reconciliations, and reports. Switch between any number of businesses from the sidebar at any time.
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => { setShowAdd(false); setForm(defaultForm); }} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
            <button type="button" onClick={handleAdd} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors">Create Business</button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!showDelete} onClose={() => setShowDelete(null)} title="Remove Business" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Permanently delete <strong>{businesses.find((b) => b.id === showDelete)?.name}</strong>? All accounts, reconciliations, and reports for this business will be removed.
          </p>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowDelete(null)} className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">Cancel</button>
            <button type="button" onClick={() => handleDelete(showDelete!)} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700">Delete Business</button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Sidebar;
