import React from 'react';
import { Info, Zap, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IReportStats, ICategoryBreakdownItem } from '@myspend/libs';

interface ReportInsightsProps {
  stats: IReportStats;
  breakdown: ICategoryBreakdownItem[];
}

export const ReportInsights: React.FC<ReportInsightsProps> = ({ stats, breakdown }) => {
  const { i18n } = useTranslation();
  const isVi = i18n.language.startsWith('vi');
  const { totalSpending, previousPeriodSpending } = stats;
  const topCategory = breakdown[0];

  const diff = totalSpending - previousPeriodSpending;
  const isIncrease = diff > 0;
  const percentChange = previousPeriodSpending > 0
    ? Math.round((diff / previousPeriodSpending) * 100)
    : 0;

  const insights: Array<{
    tone: 'warning' | 'success' | 'info';
    title: string;
    message: string;
    icon: React.ReactNode;
    iconBg: string;
  }> = [];

  if (percentChange !== 0) {
    insights.push({
      tone: isIncrease ? 'warning' : 'success',
      title: isIncrease
        ? (isVi ? 'Chi tiêu tăng' : 'Spending increased')
        : (isVi ? 'Chi tiêu giảm' : 'Spending decreased'),
      message: isVi
        ? `Chi tiêu của bạn ${isIncrease ? 'cao hơn' : 'thấp hơn'} ${Math.abs(percentChange)}% so với kỳ trước.`
        : `Your spending is ${Math.abs(percentChange)}% ${isIncrease ? 'higher' : 'lower'} than the previous period.`,
      icon: isIncrease ? (
        <TrendingUp className="w-4 h-4 text-[#c53030]" />
      ) : (
        <Zap className="w-4 h-4 text-[#006c49]" />
      ),
      iconBg: isIncrease ? 'bg-[#fc7c78]/15' : 'bg-[#eef6ee]',
    });
  }

  if (topCategory) {
    insights.push({
      tone: 'info',
      title: isVi ? 'Danh mục chủ đạo' : 'Top category',
      message: isVi
        ? `${topCategory.categoryName} chiếm ${topCategory.percentage}% tổng chi tiêu của bạn.`
        : `${topCategory.categoryName} accounts for ${topCategory.percentage}% of your total spending.`,
      icon: <Info className="w-4 h-4 text-[#4b41e1]" />,
      iconBg: 'bg-[#eef6ee]',
    });
  }

  if (insights.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {insights.map((insight, idx) => (
        <div
          key={idx}
          className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-start gap-3.5"
        >
          <div className={`p-2.5 rounded-2xl flex-shrink-0 ${insight.iconBg}`}>
            {insight.icon}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-[#161d19]">{insight.title}</p>
            <p className="text-xs text-[#3c4a42] mt-1 leading-relaxed">{insight.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
