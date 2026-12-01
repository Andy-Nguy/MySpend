import React, { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { ICategoryBreakdownItem } from '@myspend/libs';
import { CategoryIcon } from '../categories/CategoryIconPicker';

const COLORS = [
  '#10b981', // emerald-500
  '#645efb', // indigo
  '#fc7c78', // coral
  '#f59e0b', // amber-500
  '#06b6d4', // cyan-500
  '#006c49', // deep emerald
  '#8b5cf6', // purple-500
  '#ec4899', // pink-500
];

const formatVND = (amount: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

interface ICategoryDonutChartProps {
  items: ICategoryBreakdownItem[];
  loading?: boolean;
}

export const CategoryDonutChart: React.FC<ICategoryDonutChartProps> = ({ items, loading }) => {
  const { i18n } = useTranslation();
  const isVi = i18n.language.startsWith('vi');
  const [chartType, setChartType] = useState<'donut' | 'bar'>('donut');

  const totalAmount = items.reduce((sum, item) => sum + item.total, 0);

  if (loading) {
    return (
      <div className="h-96 bg-white rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#eef6ee] border-t-[#006c49] rounded-full animate-spin" />
          <p className="text-sm text-[#6c7a71] font-medium">
            {isVi ? 'Đang phân tích dữ liệu...' : 'Analyzing data...'}
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="h-80 bg-white rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center">
          <PieIcon className="w-7 h-7" />
        </div>
        <p className="text-sm font-medium text-[#6c7a71]">
          {isVi
            ? 'Không có dữ liệu chi tiêu trong khoảng thời gian này.'
            : 'No spending data in this time range.'}
        </p>
      </div>
    );
  }

  const chartData = items.map((item, index) => ({
    name: item.categoryName,
    value: item.total,
    percentage: item.percentage,
    icon: item.icon,
    color: COLORS[index % COLORS.length],
  }));

  return (
    <div className="bg-white rounded-[28px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-bold text-[#161d19] text-lg">
          {isVi ? 'Cơ cấu Chi tiêu' : 'Spending Breakdown'}
        </h3>
        <Segmented
          value={chartType}
          onChange={(val) => setChartType(val as 'donut' | 'bar')}
          options={[
            { label: 'Donut', value: 'donut' },
            { label: 'Bar', value: 'bar' },
          ]}
          className="!bg-[#eef6ee] !p-1 !rounded-2xl"
        />
      </div>

      <div className="h-72 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'donut' ? (
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={74}
                outerRadius={104}
                paddingAngle={4}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                formatter={(val: number) => [formatVND(val), isVi ? 'Tổng tiền' : 'Total']}
                contentStyle={{
                  borderRadius: '16px',
                  border: 'none',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                }}
              />
            </PieChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef6ee" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6c7a71', fontSize: 11 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6c7a71', fontSize: 11 }}
                tickFormatter={(val) => `${Math.round(val / 1000)}k`}
              />
              <Tooltip
                formatter={(val: number) => [formatVND(val), isVi ? 'Tổng tiền' : 'Total']}
                contentStyle={{
                  borderRadius: '16px',
                  border: 'none',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>

        {chartType === 'donut' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[11px] font-bold text-[#6c7a71] uppercase tracking-wider">
              {isVi ? 'Tổng chi' : 'Total'}
            </span>
            <span className="text-lg sm:text-xl font-extrabold text-[#161d19] tabular-nums">
              {formatVND(totalAmount || 0)}
            </span>
          </div>
        )}
      </div>

      {/* Ranked Category List */}
      <div className="space-y-3.5 pt-6 border-t border-[#eef6ee]">
        {chartData.map((item) => (
          <div
            key={item.name}
            className="p-3.5 rounded-2xl bg-[#f4fbf4]/70 hover:bg-[#eef6ee] transition-colors"
          >
            <div className="flex items-center justify-between text-sm mb-2 gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <div className="p-1.5 rounded-xl bg-white text-[#161d19] shadow-sm flex-shrink-0">
                  <CategoryIcon slug={item.icon} className="w-4 h-4" />
                </div>
                <span className="font-semibold text-[#161d19] truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-2.5 flex-shrink-0">
                <span className="font-bold text-[#161d19] tabular-nums">{formatVND(item.value)}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-[#6c7a71]">
                  {item.percentage}%
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-white rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-500 rounded-full"
                style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
