import React, { useMemo, useState } from 'react';
import { Button, Popconfirm, Segmented, Tooltip } from 'antd';
import { Plus, Trash2, Edit2, Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CategoryTypeEnum, ICategory } from '@myspend/libs';
import { Header } from '../components/dashboard/Header';
import { CategoryIcon } from '../components/categories/CategoryIconPicker';
import { CategoryFormModal } from '../components/categories/CategoryForm';
import { QuickAddTransaction } from '../components/transactions/QuickAddTransaction';
import { MobileBottomNav } from '../components/dashboard/MobileBottomNav';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../hooks/useCategories';

export const CategoriesPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isVi = i18n.language.startsWith('vi');
  const { data: categories = [], isLoading } = useCategories();
  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  const [activeTab, setActiveTab] = useState<CategoryTypeEnum>(CategoryTypeEnum.EXPENSE);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ICategory | null>(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const expenseCount = useMemo(
    () => categories.filter((c) => c.type === CategoryTypeEnum.EXPENSE).length,
    [categories]
  );
  const incomeCount = useMemo(
    () => categories.filter((c) => c.type === CategoryTypeEnum.INCOME).length,
    [categories]
  );

  const filteredCategories = categories.filter((c) => c.type === activeTab);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (category: ICategory) => {
    setEditingCategory(category);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: { name: string; type?: CategoryTypeEnum; icon: string }) => {
    if (editingCategory) {
      await updateCategoryMutation.mutateAsync({
        id: editingCategory.id,
        data: { name: values.name, icon: values.icon },
      });
    } else {
      await createCategoryMutation.mutateAsync({
        name: values.name,
        type: values.type || activeTab,
        icon: values.icon,
      });
    }
  };

  const handleDelete = async (id: string) => {
    await deleteCategoryMutation.mutateAsync(id);
  };

  return (
    <div className="min-h-screen bg-[#f4fbf4] text-[#161d19] pb-24 lg:pb-16 overflow-x-hidden">
      <Header onOpenAddTransaction={() => setIsQuickAddOpen(true)} />

      <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 space-y-6">
        {/* Top Title Strip */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center shadow-sm flex-shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#161d19] leading-tight">
                {t('categories.title')}
              </h1>
              <p className="text-sm text-[#3c4a42]">{t('categories.subtitle')}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-2xl bg-[#10b981] hover:bg-[#006c49] text-[#00422b] hover:text-white font-semibold text-sm shadow-[0_4px_16px_rgba(16,185,129,0.22)] transition-all flex-shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t('categories.createCategory')}</span>
          </button>
        </section>

        {isLoading && !categories.length ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <LoadingSpinner size="lg" tip={t('common.loading')} />
          </div>
        ) : (
          <>
            {/* Filter Segmented (Chi tiêu / Thu nhập) */}
            <div className="bg-white p-2 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <Segmented
                block
                size="large"
                value={activeTab}
                onChange={(val) => setActiveTab(val as CategoryTypeEnum)}
                options={[
                  {
                    label: `${t('common.expense')} (${expenseCount})`,
                    value: CategoryTypeEnum.EXPENSE,
                  },
                  {
                    label: `${t('common.income')} (${incomeCount})`,
                    value: CategoryTypeEnum.INCOME,
                  },
                ]}
                className="!bg-[#eef6ee] !p-1 !rounded-2xl font-semibold"
              />
            </div>

            {/* Category List Grid */}
            <div className="bg-white rounded-[28px] p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              {filteredCategories.length === 0 ? (
                <div className="text-center py-14 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center mx-auto">
                    <Layers className="w-7 h-7" />
                  </div>
                  <p className="text-sm font-medium text-[#3c4a42]">
                    {isVi
                      ? 'Chưa có danh mục nào trong mục này. Vui lòng bấm "Thêm Danh mục" để tạo!'
                      : 'No categories yet. Click "Add Category" to create one!'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCategories.map((cat) => {
                    const isIncome = cat.type === CategoryTypeEnum.INCOME;
                    return (
                      <div
                        key={cat.id}
                        className="group flex items-center justify-between p-4 rounded-2xl bg-[#f4fbf4]/80 hover:bg-[#eef6ee] transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`p-3 rounded-2xl bg-white shadow-sm flex-shrink-0 ${
                              isIncome ? 'text-[#006c49]' : 'text-[#4b41e1]'
                            }`}
                          >
                            <CategoryIcon slug={cat.icon} className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-[#161d19] text-sm truncate">
                              {cat.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span
                                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                  isIncome
                                    ? 'bg-[#eef6ee] text-[#006c49]'
                                    : 'bg-[#fc7c78]/15 text-[#c53030]'
                                }`}
                              >
                                {isIncome ? t('common.income') : t('common.expense')}
                              </span>
                              {cat.transactionCount ? (
                                <span className="text-[11px] font-medium text-[#6c7a71]">
                                  {cat.transactionCount} {isVi ? 'giao dịch' : 'txs'}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 flex-shrink-0 ml-2">
                          <Button
                            type="text"
                            icon={<Edit2 className="w-4 h-4 text-[#6c7a71] hover:text-[#006c49]" />}
                            onClick={() => handleOpenEdit(cat)}
                            className="!p-2 !rounded-xl hover:!bg-white"
                          />

                          {cat.hasTransactions ? (
                            <Tooltip
                              title={
                                isVi
                                  ? 'Không thể xóa danh mục đã phát sinh giao dịch'
                                  : 'Cannot delete a category with existing transactions'
                              }
                            >
                              <span>
                                <Button
                                  type="text"
                                  disabled
                                  icon={<Trash2 className="w-4 h-4 text-[#6c7a71]/40" />}
                                  className="!p-2 !rounded-xl"
                                />
                              </span>
                            </Tooltip>
                          ) : (
                            <Popconfirm
                              title={isVi ? 'Xóa danh mục này?' : 'Delete this category?'}
                              description={
                                isVi
                                  ? 'Danh mục chưa có giao dịch sẽ được xóa khỏi hệ thống.'
                                  : 'This unused category will be removed.'
                              }
                              onConfirm={() => handleDelete(cat.id)}
                              okText={t('common.delete')}
                              cancelText={t('common.cancel')}
                              okButtonProps={{
                                danger: true,
                                loading:
                                  deleteCategoryMutation.isPending &&
                                  deleteCategoryMutation.variables === cat.id,
                              }}
                            >
                              <Button
                                type="text"
                                danger
                                loading={
                                  deleteCategoryMutation.isPending &&
                                  deleteCategoryMutation.variables === cat.id
                                }
                                icon={<Trash2 className="w-4 h-4 text-[#6c7a71] hover:text-red-500" />}
                                className="!p-2 !rounded-xl hover:!bg-white"
                              />
                            </Popconfirm>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Category Modal */}
      <CategoryFormModal
        visible={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        editingCategory={editingCategory}
        loading={createCategoryMutation.isPending || updateCategoryMutation.isPending}
      />

      {/* Quick Add Transaction Drawer */}
      <QuickAddTransaction open={isQuickAddOpen} onClose={() => setIsQuickAddOpen(false)} />

      {/* Mobile Bottom Nav */}
      <MobileBottomNav onOpenAddTransaction={() => setIsQuickAddOpen(true)} />
    </div>
  );
};

export default CategoriesPage;
