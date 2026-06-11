import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppStore } from '../../store/useAppStore';

const COLORS = {
  Asset: '#2563eb',
  Liability: '#7c3aed',
  Equity: '#059669',
  Revenue: '#0891b2',
  Expense: '#dc2626',
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { color: string } }>;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3">
        <div className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: payload[0].payload.color }}
          />
          <span className="text-sm font-medium text-gray-700">{payload[0].name}</span>
        </div>
        <p className="text-xs text-gray-500 mt-1">{payload[0].value} accounts</p>
      </div>
    );
  }
  return null;
};

const AccountStatusDonut: React.FC = () => {
  const accounts = useAppStore((state) => state.accounts);

  const categoryData = Object.entries(
    accounts.reduce<Record<string, number>>((acc, account) => {
      acc[account.type] = (acc[account.type] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({
    name,
    value,
    color: COLORS[name as keyof typeof COLORS] || '#6b7280',
  }));

  const total = categoryData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="mb-6">
        <h3 className="text-base font-semibold text-gray-900">Account Status by Category</h3>
        <p className="text-xs text-gray-500 mt-0.5">{total} total accounts</p>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex-shrink-0 relative">
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={72}
                paddingAngle={3}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold text-gray-900">{total}</span>
            <span className="text-xs text-gray-400">Accounts</span>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          {categoryData.map((entry) => {
            const pct = Math.round((entry.value / total) * 100);
            return (
              <div key={entry.name} className="flex items-center gap-3">
                <span
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-700">{entry.name}</span>
                    <span className="text-xs text-gray-500">{entry.value}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: entry.color }}
                    />
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-500 w-8 text-right">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AccountStatusDonut;
