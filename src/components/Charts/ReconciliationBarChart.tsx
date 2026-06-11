import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { MonthlyActivity } from '../../types';

const data: MonthlyActivity[] = [
  { month: 'Jan', reconciled: 18, pending: 3, discrepancies: 1 },
  { month: 'Feb', reconciled: 22, pending: 4, discrepancies: 2 },
  { month: 'Mar', reconciled: 15, pending: 5, discrepancies: 1 },
  { month: 'Apr', reconciled: 20, pending: 2, discrepancies: 0 },
  { month: 'May', reconciled: 25, pending: 3, discrepancies: 1 },
  { month: 'Jun', reconciled: 19, pending: 6, discrepancies: 2 },
  { month: 'Jul', reconciled: 23, pending: 4, discrepancies: 1 },
  { month: 'Aug', reconciled: 28, pending: 2, discrepancies: 0 },
  { month: 'Sep', reconciled: 21, pending: 5, discrepancies: 2 },
  { month: 'Oct', reconciled: 24, pending: 3, discrepancies: 1 },
  { month: 'Nov', reconciled: 26, pending: 4, discrepancies: 0 },
  { month: 'Dec', reconciled: 20, pending: 2, discrepancies: 1 },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3">
        <p className="text-sm font-semibold text-gray-700 mb-2">{label}</p>
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2 text-xs">
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-gray-500">{entry.name}:</span>
            <span className="font-medium text-gray-700">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const ReconciliationBarChart: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Monthly Reconciliation Activity</h3>
          <p className="text-xs text-gray-500 mt-0.5">Fiscal Year 2026</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-600" />
            <span className="text-gray-500">Reconciled</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-400" />
            <span className="text-gray-500">Pending</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-red-400" />
            <span className="text-gray-500">Discrepancies</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} barGap={3} barSize={12}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            width={30}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f9fafb' }} />
          <Bar dataKey="reconciled" name="Reconciled" fill="#2563eb" radius={[4, 4, 0, 0]} />
          <Bar dataKey="pending" name="Pending" fill="#fbbf24" radius={[4, 4, 0, 0]} />
          <Bar dataKey="discrepancies" name="Discrepancies" fill="#f87171" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ReconciliationBarChart;
