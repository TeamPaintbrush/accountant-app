import React, { useState } from 'react';
import { format } from 'date-fns';
import { ShieldCheck, Search, Filter } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { AuditAction } from '../types';

const ACTION_COLORS: Record<AuditAction, string> = {
  CREATE: 'bg-emerald-50 text-emerald-700',
  UPDATE: 'bg-blue-50 text-blue-700',
  DELETE: 'bg-red-50 text-red-700',
  LOGIN: 'bg-gray-50 text-gray-600',
  EXPORT: 'bg-purple-50 text-purple-700',
  PERIOD_LOCK: 'bg-amber-50 text-amber-700',
  APPROVAL: 'bg-cyan-50 text-cyan-700',
  VOID: 'bg-orange-50 text-orange-700',
};

const AuditLog: React.FC = () => {
  const { auditLogs, activeBusinessId } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState<AuditAction | 'All'>('All');

  const logs = auditLogs
    .filter((l) => !l.businessId || l.businessId === activeBusinessId)
    .filter((l) => {
      const matchAction = filterAction === 'All' || l.action === filterAction;
      const matchSearch = !search ||
        l.entityLabel.toLowerCase().includes(search.toLowerCase()) ||
        l.performedBy.toLowerCase().includes(search.toLowerCase()) ||
        l.entityType.toLowerCase().includes(search.toLowerCase());
      return matchAction && matchSearch;
    });

  const actions: (AuditAction | 'All')[] = ['All', 'CREATE', 'UPDATE', 'DELETE', 'APPROVAL', 'PERIOD_LOCK', 'EXPORT', 'VOID'];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Audit Trail</h2>
        <p className="text-sm text-gray-500 mt-0.5">Immutable log of all actions — {auditLogs.length.toLocaleString()} total entries</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by label, user, or entity type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 flex-wrap gap-0.5">
            {actions.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setFilterAction(a)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
                  filterAction === a ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-900">{logs.length.toLocaleString()} entries</p>
        </div>
        {logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {['Timestamp', 'Action', 'Entity Type', 'Description', 'Performed By'].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5 text-xs text-gray-500 whitespace-nowrap">
                      {format(new Date(log.timestamp), 'MMM d, yyyy HH:mm:ss')}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ACTION_COLORS[log.action]}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">{log.entityType}</td>
                    <td className="px-5 py-3.5 text-sm text-gray-900 max-w-xs truncate" title={log.entityLabel}>
                      {log.entityLabel}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-700">{log.performedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center text-gray-400">
            <ShieldCheck className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No audit entries found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLog;
