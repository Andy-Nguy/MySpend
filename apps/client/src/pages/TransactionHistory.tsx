import React, { useMemo, useState } from 'react';
import { DatePicker, Pagination, Select } from 'antd';
import { History, Filter, Plus, RotateCcw, Search, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { Header } from '../components/dashboard/Header';
import { TransactionListItem } from '../components/transactions/TransactionListItem';
import { QuickAddTransaction } from '../components/transactions/QuickAddTransaction';
import { MobileBottomNav } from '../components/dashboard/MobileBottomNav';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useTransactions, useDeleteTransaction } from '../hooks/useTransactions';
import { useCategories } from '../hooks/useCategories';
import { CategoryTypeEnum, ITransaction } from '@myspend/libs';
import { TransactionsDialog } from '../components/transactions/TransactionsDialog';

const { RangePicker } = DatePicker;

export const TransactionHistoryPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isVi = i18n.language.startsWith('vi');
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [dateRange, setDateRange] = useState<[string | undefined, string | undefined]>([
    undefined,
    undefined,
  ]);
  const [searchText, setSearchText] = useState('');

  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<ITransaction | null>(null);

  const { data: categories = [] } = useCategories();
  const deleteTxMutation = useDeleteTransaction();

  const { data, isLoading } = useTransactions({
    page,
    limit,
    categoryId: selectedCategory,
    from: dateRange[0],
    to: dateRange[1],
  });

  const transactions = data?.data || [];
  const total = data?.total || 0;

  const filteredTransactions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter((tx) => {
      const note = tx.note?.toLowerCase() || '';
      const catName = tx.category?.name?.toLowerCase() || '';
      return note.includes(q) || catName.includes(q);
    });
  }, [transactions, searchText]);

  const hasActiveFilters = Boolean(selectedCategory || dateRange[0] || dateRange[1] || searchText.trim());

  const handleResetFilters = () => {
    setSelectedCategory(undefined);
    setDateRange([undefined, undefined]);
    setSearchText('');
    setPage(1);
  };

  const handleDelete = async (id: string) => {
    await deleteTxMutation.mutateAsync(id);
  };

  const handleDateChange = (dates: any) => {
    if (dates && dates[0] && dates[1]) {
      setDateRange([dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD')]);
    } else {
      setDateRange([undefined, undefined]);
    }
    setPage(1);
  };

  const groupedTransactions = filteredTransactions.reduce((acc, tx) => {
    const date = dayjs(tx.transactionDate).format('YYYY-MM-DD');
    if (!acc[date]) acc[date] = [];
    acc[date].push(tx);
    return acc;
  }, {} as Record<string, ITransaction[]>);

  const sortedDates = Object.keys(groupedTransactions).sort(
    (a, b) => dayjs(b).unix() - dayjs(a).unix()
  );

  const formatDateHeader = (dateStr: string) => {
    const date = dayjs(dateStr);
    const formattedDate = date.format('DD/MM/YYYY');
    if (date.isSame(dayjs(), 'day')) return `${isVi ? 'HÔM NAY' : 'TODAY'} • ${formattedDate}`;
    if (date.isSame(dayjs().subtract(1, 'day'), 'day')) return `${isVi ? 'HÔM QUA' : 'YESTERDAY'} • ${formattedDate}`;
    return date.format('DD MMMM, YYYY').toUpperCase();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(Math.abs(amount)).replace('₫', 'đ');
  };

  return (
    <div className="min-h-screen bg-[#f4fbf4] text-[#161d19] pb-24 lg:pb-16 overflow-x-hidden">
      <Header onOpenAddTransaction={() => setIsQuickAddOpen(true)} />

      <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 space-y-6">
        {/* Top Title Strip */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center shadow-sm flex-shrink-0">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#161d19] leading-tight">
                {t('transactions.title')}
              </h1>
              <p className="text-sm text-[#3c4a42]">{t('transactions.subtitle')}</p>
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

        {isLoading && !transactions.length ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <LoadingSpinner size="lg" tip={t('common.loading')} />
          </div>
        ) : (
          <>
            {/* Filter Bar */}
            <div className="bg-white p-4 sm:p-5 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6c7a71]">
                    <Filter className="w-4 h-4 text-[#006c49]" />
                    <span>{t('common.filter')}</span>
                    {total > 0 && (
                      <span className="ml-1 px-2 py-0.5 rounded-full bg-[#eef6ee] text-[#006c49] text-[11px] font-bold normal-case">
                        {total} {isVi ? 'giao dịch' : 'items'}
                      </span>
                    )}
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="lg:hidden inline-flex items-center gap-1 text-xs font-semibold text-[#006c49] hover:text-[#047857]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isVi ? 'Xóa lọc' : 'Reset'}</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
                  {/* Search on current page */}
                  <div className="relative flex-1 sm:w-56">
                    <Search className="w-4 h-4 text-[#6c7a71] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder={t('dashboard.searchPlaceholder')}
                      className="w-full h-10 pl-9 pr-3.5 rounded-2xl bg-[#f4fbf4] border border-transparent focus:border-[#10b981] focus:bg-white text-sm text-[#161d19] placeholder:text-[#6c7a71] outline-none transition-all"
                    />
                  </div>

                  {/* Category Filter */}
                  <Select
                    allowClear
                    placeholder={isVi ? 'Tất cả danh mục' : 'All categories'}
                    value={selectedCategory}
                    onChange={(val) => {
                      setSelectedCategory(val);
                      setPage(1);
                    }}
                    className="w-full sm:w-48"
                    size="large"
                    options={categories.map((c) => ({
                      label: `${c.type === 'income' ? '+' : '-'} ${c.name}`,
                      value: c.id,
                    }))}
                  />

                  {/* Date Range Filter */}
                  <RangePicker
                    size="large"
                    className="w-full sm:w-64 !rounded-2xl"
                    format="DD/MM/YYYY"
                    value={
                      dateRange[0] && dateRange[1]
                        ? [dayjs(dateRange[0]), dayjs(dateRange[1])]
                        : null
                    }
                    onChange={handleDateChange}
                  />

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="hidden lg:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-2xl bg-[#eef6ee] hover:bg-[#e3eae3] text-[#006c49] text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isVi ? 'Đặt lại' : 'Reset'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Transaction List Card */}
            <div className="bg-white rounded-[28px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-14 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center mx-auto">
                    <History className="w-7 h-7" />
                  </div>
                  <p className="text-sm font-medium text-[#3c4a42]">
                    {isVi
                      ? 'Không tìm thấy giao dịch nào phù hợp với bộ lọc.'
                      : 'No transactions match your current filters.'}
                  </p>
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#eef6ee] hover:bg-[#e3eae3] text-[#006c49] text-xs font-semibold transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isVi ? 'Xóa bộ lọc' : 'Clear filters'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsQuickAddOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#10b981] hover:bg-[#006c49] text-[#00422b] hover:text-white text-xs font-semibold transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('dashboard.addTransaction')}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {sortedDates.map((date) => {
                    const dayTxs = groupedTransactions[date];
                    const daySum = dayTxs.reduce((sum, tx) => {
                      const amount = tx.category?.type === CategoryTypeEnum.INCOME ? tx.amount : -tx.amount;
                      return sum + amount;
                    }, 0);
                    const isNegative = daySum < 0;

                    return (
                      <div key={date} className="space-y-3">
                        <div className="flex items-center justify-between px-1">
                          <div className="text-[11px] font-bold text-[#6c7a71] uppercase tracking-wider">
                            {formatDateHeader(date)}
                          </div>
                          <div
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              isNegative
                                ? 'bg-[#fc7c78]/15 text-[#c53030]'
                                : 'bg-[#eef6ee] text-[#006c49]'
                            }`}
                          >
                            {isNegative ? (
                              <ArrowDownRight className="w-3 h-3" />
                            ) : (
                              <ArrowUpRight className="w-3 h-3" />
                            )}
                            <span>{formatCurrency(daySum)}</span>
                          </div>
                        </div>
                        <div className="space-y-2.5">
                          {dayTxs.map((tx) => (
                            <TransactionListItem
                              key={tx.id}
                              transaction={tx}
                              onDelete={handleDelete}
                              isDeleting={deleteTxMutation.isPending && deleteTxMutation.variables === tx.id}
                              onClick={() => setSelectedTransaction(tx)}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {/* Server-side Pagination */}
                  {total > limit && (
                    <div className="flex justify-center pt-4 border-t border-[#eef6ee]">
                      <Pagination
                        current={page}
                        pageSize={limit}
                        total={total}
                        onChange={(p) => setPage(p)}
                        showSizeChanger={false}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Quick Add Transaction Drawer */}
      <QuickAddTransaction open={isQuickAddOpen} onClose={() => setIsQuickAddOpen(false)} />

      {/* Mobile Bottom Nav */}
      <MobileBottomNav onOpenAddTransaction={() => setIsQuickAddOpen(true)} />

      {/* Transaction Detail Dialog */}
      <TransactionsDialog
        open={!!selectedTransaction}
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
};

export default TransactionHistoryPage;
