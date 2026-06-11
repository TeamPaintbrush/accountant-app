import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  FileBarChart,
  AlertCircle,
  TrendingDown,
  CalendarCheck,
  ClipboardList,
  BarChart2,
  Download,
  Play,
  FileText,
  ChevronDown,
} from 'lucide-react';
import { useAppStore, downloadCSV, generateReconciliationsCSV } from '../store/useAppStore';
import { Report } from '../types';
import Badge from '../components/UI/Badge';
import { useToast } from '../hooks/useToast';

interface ReportType {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  category: string;
}

const reportTypes: ReportType[] = [
  {
    id: 'rt-001',
    name: 'Reconciliation Summary Report',
    description: 'Comprehensive overview of all reconciliations within the period.',
    icon: FileBarChart,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    category: 'Summary',
  },
  {
    id: 'rt-002',
    name: 'Outstanding Items Report',
    description: 'Lists all uncleared deposits and outstanding checks across accounts.',
    icon: AlertCircle,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    category: 'Detail',
  },
  {
    id: 'rt-003',
    name: 'Discrepancy Analysis Report',
    description: 'Analyzes and categorizes all reconciliation discrepancies found.',
    icon: TrendingDown,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
    category: 'Analysis',
  },
  {
    id: 'rt-004',
    name: 'Month-End Close Report',
    description: 'Complete month-end checklist with sign-off tracking for all accounts.',
    icon: CalendarCheck,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    category: 'Compliance',
  },
  {
    id: 'rt-005',
    name: 'Audit Trail Report',
    description: 'Complete log of all reconciliation actions and changes for audit purposes.',
    icon: ClipboardList,
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    category: 'Audit',
  },
  {
    id: 'rt-006',
    name: 'Account Balance Report',
    description: 'Current and historical balances for all chart of accounts entries.',
    icon: BarChart2,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    category: 'Balance',
  },
];

const Reports: React.FC = () => {
  const { accounts, reconciliations, reports, addReport, activeBusinessId } = useAppStore();
  const { toast } = useToast();

  const bizAccounts = accounts.filter((a) => !a.businessId || a.businessId === activeBusinessId);
  const bizRecs = reconciliations.filter((r) => !r.businessId || r.businessId === activeBusinessId);
  const bizReports = reports.filter((r) => !r.businessId || r.businessId === activeBusinessId);

  const [selectedReportType, setSelectedReportType] = useState<ReportType | null>(null);
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedAccount, setSelectedAccount] = useState('All Accounts');

  const handleGenerate = () => {
    if (!selectedReportType) {
      toast.error('No Report Selected', 'Please select a report type first.');
      return;
    }

    const period = `${format(new Date(dateFrom), 'MMM yyyy')} – ${format(new Date(dateTo), 'MMM yyyy')}`;
    const newReport: Report = {
      id: `rpt-${Date.now()}`,
      name: `${selectedReportType.name} – ${format(new Date(), 'MMM d, yyyy')}`,
      type: selectedReportType.name,
      generatedDate: format(new Date(), 'yyyy-MM-dd'),
      account: selectedAccount,
      period,
      status: 'Ready',
    };
    addReport(newReport);
    toast.success('Report Generated', `${selectedReportType.name} is ready to download.`);
  };

  const handleDownload = (report: Report) => {
    // For CSV download, generate from reconciliations data
    const filtered = bizRecs.filter((r) => {
      const date = new Date(r.statementDate);
      return (
        date >= new Date(dateFrom) &&
        date <= new Date(dateTo) &&
        (selectedAccount === 'All Accounts' || r.accountName === selectedAccount)
      );
    });
    const csv = generateReconciliationsCSV(filtered);
    downloadCSV(csv, `${report.type.replace(/\s+/g, '-').toLowerCase()}-${report.generatedDate}.csv`);
    toast.success('Download Started', `${report.name} is downloading.`);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900">Reports</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Generate and download financial reconciliation reports
        </p>
      </div>

      {/* Report Generator */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Generate New Report</h3>

        {/* Report Type Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
          {reportTypes.map((rt) => {
            const Icon = rt.icon;
            const isSelected = selectedReportType?.id === rt.id;
            return (
              <button
                key={rt.id}
                type="button"
                onClick={() => setSelectedReportType(isSelected ? null : rt)}
                className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-blue-400 bg-blue-50 ring-2 ring-blue-200'
                    : 'border-gray-200 hover:border-blue-200 hover:bg-blue-50/30'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg ${rt.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-4 h-4 ${rt.iconColor}`} />
                </div>
                <div className="min-w-0">
                  <p className={`text-xs font-semibold leading-snug ${isSelected ? 'text-blue-900' : 'text-gray-800'}`}>
                    {rt.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 leading-snug hidden sm:block">
                    {rt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-gray-100 pt-5">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Date From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Date To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Account Filter</label>
            <div className="relative">
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 pr-9 bg-white"
              >
                <option>All Accounts</option>
                {bizAccounts.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.number} – {a.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={!selectedReportType}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl shadow-sm transition-colors ${
              selectedReportType
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            <Play className="w-4 h-4" />
            Generate Report
          </button>
          {selectedReportType && (
            <span className="text-xs text-gray-500">
              Selected: <strong className="text-gray-700">{selectedReportType.name}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Recent Reports Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Recent Reports</h3>
            <p className="text-xs text-gray-500 mt-0.5">{bizReports.length} reports available</p>
          </div>
        </div>
        {bizReports.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {['Report Name', 'Generated', 'Account', 'Period', 'Status', 'Download'].map(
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
                {bizReports.map((report) => (
                  <tr key={report.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-900 text-xs leading-snug">
                          {report.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">
                      {format(new Date(report.generatedDate), 'MMM d, yyyy')}
                    </td>
                    <td className="px-5 py-3.5 text-gray-700 text-xs">{report.account}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">{report.period}</td>
                    <td className="px-5 py-3.5">
                      <Badge status={report.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownload(report)}
                          className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" /> CSV
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-gray-400">
            <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">No reports generated yet.</p>
            <p className="text-xs mt-1">Select a report type above and click Generate.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
