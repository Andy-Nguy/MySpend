import React, { useState } from 'react';
import { DatePicker, Segmented, Select } from 'antd';
import { PieChart as PieIcon, Calendar, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { Header } from '../components/dashboard/Header';
import { CategoryDonutChart } from '../components/reports/CategoryDonutChart';
import { ReportSummaryMetrics } from '../components/reports/ReportSummaryMetrics';
import { ReportInsights } from '../components/reports/ReportInsights';
import { QuickAddTransaction } from '../components/transactions/QuickAddTransaction';
import { MobileBottomNav } from '../components/dashboard/MobileBottomNav';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useCategoryBreakdown, useReportStats } from '../hooks/useReports';
import { useCategories } from '../hooks/useCategories';

const { RangePicker } = DatePicker;

export const ReportsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [filterMode, setFilterMode] = useState<'today' | 'week' | 'month' | 'custom'>('month');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [customRange, setCustomRange] = useState<[string, string]>([
    dayjs().startOf('month').format('YYYY-MM-DD'),
    dayjs().endOf('month').format('YYYY-MM-DD'),
  ]);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const { data: categories } = useCategories();
  const isVi = i18n.language.startsWith('vi');

  const fromDate =
    filterMode === 'today'
      ? dayjs().startOf('day').format('YYYY-MM-DD')
      : filterMode === 'week'
      ? dayjs().startOf('week').format('YYYY-MM-DD')
      : filterMode === 'month'
      ? dayjs().startOf('month').format('YYYY-MM-DD')
      : customRange[0];
  const toDate =
    filterMode === 'today'
      ? dayjs().endOf('day').format('YYYY-MM-DD')
      : filterMode === 'week'
      ? dayjs().endOf('week').format('YYYY-MM-DD')
      : filterMode === 'month'
      ? dayjs().endOf('month').format('YYYY-MM-DD')
      : customRange[1];

  const { data: breakdownItems, isLoading: isBreakdownLoading, isFetching: isBreakdownFetching } = useCategoryBreakdown(fromDate, toDate, selectedCategory);
  const { data: stats, isLoading: isStatsLoading } = useReportStats(fromDate, toDate, selectedCategory);

  const handleRangeChange = (dates: any) => {
    if (dates && dates[0] && dates[1]) {
      setCustomRange([dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]);
    }
  };

  const isLoading = isBreakdownLoading || isStatsLoading;

  return (
    <div className="min-h-screen bg-[#f4fbf4] text-[#161d19] pb-24 lg:pb-16 overflow-x-hidden">
      <Header onOpenAddTransaction={() => setIsQuickAddOpen(true)} />

      <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 space-y-6">
        {/* Top Title Strip */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center shadow-sm flex-shrink-0">
              <PieIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#161d19] leading-tight">
                {t('reports.title')}
              </h1>
              <p className="text-sm text-[#3c4a42]">{t('reports.subtitle')}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsQuickAddOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-2xl bg-[#10b981] hover:bg-[#006c49] text-[#00422b] hover:text-white font-semibold text-sm shadow-[0_4px_16px_rgba(16,185,129,0.22)] transition-all flex-shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t('dashboard.quickRecord')}</span>
          </button>
        </section>

        {/* Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <Segmented
              value={filterMode}
              onChange={(val) => setFilterMode(val as 'today' | 'week' | 'month' | 'custom')}
              options={[
                { label: isVi ? 'Hôm nay' : 'Today', value: 'today' },
                { label: isVi ? 'Tuần này' : 'This Week', value: 'week' },
                { label: isVi ? 'Tháng này' : 'This Month', value: 'month' },
                { label: isVi ? 'Tùy chọn' : 'Custom', value: 'custom' },
              ]}
              className="!bg-[#eef6ee] !p-1 !rounded-2xl w-full md:w-auto"
            />

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Select
                placeholder={isVi ? 'Tất cả danh mục' : 'All categories'}
                className="w-full md:w-56"
                size="large"
                allowClear
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={categories?.map((cat) => ({
                  label: cat.name,
                  value: cat.id,
                }))}
              />
            </div>
          </div>

          {filterMode === 'custom' && (
            <div className="flex items-center justify-center md:justify-end gap-2.5 pt-3 border-t border-[#eef6ee]">
              <Calendar className="w-4 h-4 text-[#006c49]" />
              <RangePicker
                size="large"
                className="!rounded-2xl"
                format="DD/MM/YYYY"
                defaultValue={[dayjs().startOf('month'), dayjs().endOf('month')]}
                onChange={handleRangeChange}
              />
            </div>
          )}
        </div>

        {isLoading && !breakdownItems ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <LoadingSpinner size="lg" tip={isVi ? 'Đang phân tích dữ liệu...' : 'Analyzing data...'} />
          </div>
        ) : (
          <>
            {/* Summary Metrics */}
            {stats && <ReportSummaryMetrics stats={stats} />}

            {/* Smart Insights */}
            {stats && breakdownItems && <ReportInsights stats={stats} breakdown={breakdownItems} />}

            {/* Chart & List */}
            <CategoryDonutChart
              items={breakdownItems || []}
              loading={isBreakdownFetching}
            />
          </>
        )}
      </main>

      {/* Quick Add Transaction Drawer */}
      <QuickAddTransaction open={isQuickAddOpen} onClose={() => setIsQuickAddOpen(false)} />

      {/* Mobile Bottom Nav */}
      <MobileBottomNav onOpenAddTransaction={() => setIsQuickAddOpen(true)} />
    </div>
  );
};

export default ReportsPage;
