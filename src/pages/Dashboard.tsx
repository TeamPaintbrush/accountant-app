import React from 'react';
import { format } from 'date-fns';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Download,
} from 'lucide-react';
import { useAppStore, generateReconciliationsCSV, downloadCSV } from '../store/useAppStore';
import StatCard from '../components/UI/StatCard';
import Badge from '../components/UI/Badge';
import ReconciliationBarChart from '../components/Charts/ReconciliationBarChart';
import AccountStatusDonut from '../components/Charts/AccountStatusDonut';
import { useToast } from '../hooks/useToast';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { accounts, reconciliations, settings, activeBusinessId } = useAppStore();
  // Filter to active business only
  const filteredAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);
  const filteredRecs = reconciliations.filter((r) => !r.businessId || r.businessId === activeBusinessId);
  const { toast } = useToast();
  const navigate = useNavigate();

  const totalAccounts = filteredAccounts.length;
  const reconciled = filteredAccounts.filter((a) => a.status === 'Reconciled').length;
  const pending = filteredAccounts.filter((a) => a.status === 'Pending').length;
  const discrepancies = filteredAccounts.filter((a) => a.status === 'Discrepancy').length;

  const recentRecs = filteredRecs.slice(0, 6);

  const handleExportCSV = () => {
    const csv = generateReconciliationsCSV(filteredRecs);
    downloadCSV(csv, `reconciliations-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    toast.success('Export Complete', 'Reconciliations exported to CSV');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Welcome back, {settings.userName.split(' ')[0]}!
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {format(new Date(), "EEEE, MMMM d, yyyy")} &bull; {settings.companyName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => navigate('/reconciliation')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
          >
            New Reconciliation
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Accounts"
          value={totalAccounts}
          icon={BookOpen}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          trend={{ value: 8, label: 'vs last month', positive: true }}
          subtitle="Chart of accounts"
        />
        <StatCard
          title="Reconciled"
          value={reconciled}
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          trend={{ value: 12, label: 'vs last month', positive: true }}
          subtitle={`${Math.round((reconciled / totalAccounts) * 100)}% completion rate`}
        />
        <StatCard
          title="Pending Review"
          value={pending}
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          trend={{ value: -5, label: 'vs last month', positive: false }}
          subtitle="Awaiting reconciliation"
        />
        <StatCard
          title="Discrepancies"
          value={discrepancies}
          icon={AlertTriangle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
          trend={{ value: -2, label: 'vs last month', positive: true }}
          subtitle="Requires immediate attention"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="xl:col-span-3">
          <ReconciliationBarChart />
        </div>
        <div className="xl:col-span-2">
          <AccountStatusDonut />
        </div>
      </div>

      {/* Recent Reconciliations Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Recent Reconciliations</h3>
            <p className="text-xs text-gray-500 mt-0.5">Latest reconciliation activity</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/reconciliation')}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Account ID
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Account Name
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Difference
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentRecs.map((rec) => (
                <tr key={rec.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      {rec.id}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-gray-900">{rec.accountName}</span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-500">
                    {format(new Date(rec.statementDate), 'MMM d, yyyy')}
                  </td>
                  <td className="px-5 py-3.5 text-right font-medium text-gray-900">
                    ${rec.bookBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span
                      className={`font-medium ${
                        rec.difference === 0
                          ? 'text-emerald-600'
                          : rec.difference > 0
                          ? 'text-red-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {rec.difference === 0
                        ? '—'
                        : `$${Math.abs(rec.difference).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge status={rec.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => navigate('/reconciliation')}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      {rec.status === 'Discrepancy' ? 'Investigate' : 'View'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
