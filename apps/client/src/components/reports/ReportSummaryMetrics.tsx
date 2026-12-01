import React from 'react';
import { useTranslation } from 'react-i18next';
import { IReportStats } from '@myspend/libs';
import { TrendingUp, TrendingDown, Wallet, CalendarDays, PiggyBank } from 'lucide-react';

const formatVND = (amount: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

interface ReportSummaryMetricsProps {
  stats: IReportStats;
}

export const ReportSummaryMetrics: React.FC<ReportSummaryMetricsProps> = ({ stats }) => {
  const { t } = useTranslation();
  const { totalSpending, previousPeriodSpending, averageDailySpending, remainingBudget, budgetLimit } = stats;

  const diff = totalSpending - previousPeriodSpending;
  const percentChange = previousPeriodSpending > 0
    ? Math.round((diff / previousPeriodSpending) * 100)
    : 0;
  const isIncrease = diff > 0;
  const budgetUtilization = budgetLimit > 0
    ? Math.min(100, Math.round((totalSpending / budgetLimit) * 100))
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
      {/* Total Spending Card */}
      <div className="bg-white p-6 rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="p-2.5 bg-[#eef6ee] text-[#006c49] rounded-2xl">
            <Wallet className="w-5 h-5" />
          </div>
          {percentChange !== 0 && (
            <div
              className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                isIncrease
                  ? 'bg-[#fc7c78]/15 text-[#c53030]'
                  : 'bg-[#eef6ee] text-[#006c49]'
              }`}
            >
              {isIncrease ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>{Math.abs(percentChange)}%</span>
            </div>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6c7a71]">
            {t('reports.totalSpending')}
          </p>
          <h3 className="text-2xl font-bold text-[#161d19] mt-1 tabular-nums">
            {formatVND(totalSpending)}
          </h3>
        </div>
      </div>

      {/* Avg Daily Card */}
      <div className="bg-white p-6 rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="p-2.5 bg-[#eef6ee] text-[#4b41e1] rounded-2xl">
            <CalendarDays className="w-5 h-5" />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6c7a71]">
            {t('reports.avgDaily')}
          </p>
          <h3 className="text-2xl font-bold text-[#161d19] mt-1 tabular-nums">
            {formatVND(averageDailySpending)}
          </h3>
        </div>
      </div>

      {/* Budget Remaining Card */}
      <div className="bg-white p-6 rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="p-2.5 bg-[#eef6ee] text-[#006c49] rounded-2xl">
            <PiggyBank className="w-5 h-5" />
          </div>
          {budgetLimit > 0 && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#eef6ee] text-[#006c49]">
              {t('reports.remainingPercent', { percent: Math.max(0, 100 - budgetUtilization) })}
            </span>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6c7a71]">
            {t('reports.remainingBudget')}
          </p>
          {budgetLimit > 0 ? (
            <>
              <h3 className="text-2xl font-bold text-[#161d19] mt-1 tabular-nums">
                {formatVND(remainingBudget)}
              </h3>
              <div className="mt-3 h-2 w-full bg-[#eef6ee] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    budgetUtilization > 90
                      ? 'bg-[#fc7c78]'
                      : budgetUtilization > 70
                      ? 'bg-[#f59e0b]'
                      : 'bg-[#10b981]'
                  }`}
                  style={{ width: `${budgetUtilization}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-[#6c7a71] italic mt-2">{t('reports.unbudgeted')}</p>
          )}
        </div>
      </div>
    </div>
  );
};
