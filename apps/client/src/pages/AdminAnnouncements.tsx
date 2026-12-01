import React, { useState } from 'react';
import { Plus, Megaphone, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { IAnnouncement, ICreateAnnouncementDto, IUpdateAnnouncementDto } from '@myspend/libs';
import { AppRoutes } from '../consts/routes';
import { Header } from '../components/dashboard/Header';
import { QuickAddTransaction } from '../components/transactions/QuickAddTransaction';
import { AdminAnnouncementTable } from '../components/announcements/AdminAnnouncementTable';
import { AdminAnnouncementDialog } from '../components/announcements/AdminAnnouncementDialog';
import {
  useAdminAnnouncements,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  useToggleAnnouncementActive,
  useUpdateAnnouncement,
} from '../hooks/useAdminAnnouncements';

export const AdminAnnouncementsPage: React.FC = () => {
  const navigate = useNavigate();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IAnnouncement | null>(null);

  const { data: announcements = [], isLoading } = useAdminAnnouncements();
  const createMutation = useCreateAnnouncement();
  const updateMutation = useUpdateAnnouncement();
  const deleteMutation = useDeleteAnnouncement();
  const toggleActiveMutation = useToggleAnnouncementActive();

  const handleOpenCreate = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (item: IAnnouncement) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleSubmit = async (values: ICreateAnnouncementDto | IUpdateAnnouncementDto) => {
    if (editingItem) {
      await updateMutation.mutateAsync({ id: editingItem.id, data: values });
    } else {
      await createMutation.mutateAsync(values as ICreateAnnouncementDto);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id);
  };

  const handleToggleActive = async (id: string) => {
    await toggleActiveMutation.mutateAsync(id);
  };

  return (
    <div className="min-h-screen bg-[#f4fbf4] text-[#161d19] pb-24 lg:pb-16 overflow-x-hidden">
      {/* Header */}
      <Header onOpenAddTransaction={() => setIsQuickAddOpen(true)} />

      {/* Main Container */}
      <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 space-y-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center gap-2 text-sm text-[#6c7a71]">
          <button
            type="button"
            onClick={() => navigate(AppRoutes.HOME)}
            className="hover:text-[#006c49] flex items-center gap-1.5 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Trang chủ
          </button>
          <span>/</span>
          <span className="text-[#161d19] font-semibold">Quản lý thông báo</span>
        </div>

        {/* Page Title & Action Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center shadow-sm flex-shrink-0">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#161d19]">
                Quản lý Thông báo Cập nhật
              </h1>
              <p className="text-sm text-[#3c4a42]">
                Tạo và quản lý các thông báo phiên bản mới (What&apos;s New) gửi đến người dùng
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-2xl bg-[#10b981] hover:bg-[#006c49] text-[#00422b] hover:text-white font-semibold text-sm shadow-[0_4px_16px_rgba(16,185,129,0.22)] transition-all flex-shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Tạo thông báo mới</span>
          </button>
        </div>

        {/* Announcements Table */}
        <div className="bg-white rounded-[28px] p-4 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <AdminAnnouncementTable
            data={announcements}
            loading={isLoading}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
            deletingId={deleteMutation.isPending ? deleteMutation.variables : null}
            togglingId={toggleActiveMutation.isPending ? toggleActiveMutation.variables : null}
          />
        </div>
      </main>

      {/* Create / Edit Dialog */}
      <AdminAnnouncementDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingItem}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Quick Add Transaction Modal */}
      <QuickAddTransaction
        open={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
      />
    </div>
  );
};
