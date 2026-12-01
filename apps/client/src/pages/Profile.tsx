import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Popconfirm,
  Tag,
} from 'antd';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Fingerprint,
  Lock,
  Phone,
  ShieldCheck,
  Smartphone,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import dayjs from 'dayjs';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AppRoutes } from '../consts/routes';
import { useAuth } from '../context/AuthContext';
import { IChangePasswordData, IUpdateProfileData, profileService } from '../services/profile.service';
import { passkeyService, IUserPasskeyItem } from '../services/passkey.service';
import { LanguageSwitcher } from '../components/common/LanguageSwitcher';

export const Profile: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUserProfile } = useAuth();

  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [passkeys, setPasskeys] = useState<IUserPasskeyItem[]>([]);
  const [loadingPasskeys, setLoadingPasskeys] = useState(false);
  const [isRegisteringPasskey, setIsRegisteringPasskey] = useState(false);
  const [isPasskeySupported, setIsPasskeySupported] = useState(false);

  useEffect(() => {
    passkeyService.isSupported().then(setIsPasskeySupported);
  }, []);

  const loadPasskeys = useCallback(async () => {
    try {
      setLoadingPasskeys(true);
      const data = await passkeyService.listPasskeys();
      setPasskeys(data);
      if (user?.email) {
        passkeyService.setLastLoggedUser({
          ...user,
          hasPasskey: data.length > 0,
        });
      }
    } catch {
      // silent
    } finally {
      setLoadingPasskeys(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadPasskeys();
    }
  }, [user, loadPasskeys]);

  const handleRegisterPasskey = async () => {
    try {
      setIsRegisteringPasskey(true);
      await passkeyService.registerPasskey();
      message.success(t('profile.passkey.registerSuccess'));
      await loadPasskeys();
    } catch (err: unknown) {
      const error = err as Error;
      if (error?.name === 'NotAllowedError') {
        message.info(t('profile.passkey.registerCancelled'));
      } else {
        message.error(error?.message || t('profile.passkey.registerError'));
      }
    } finally {
      setIsRegisteringPasskey(false);
    }
  };

  const handleDeletePasskey = async (id: string) => {
    try {
      await passkeyService.deletePasskey(id);
      message.success(t('profile.passkey.deleteSuccess'));
      await loadPasskeys();
    } catch {
      message.error(t('profile.passkey.deleteError'));
    }
  };

  const isNewUser = (location.state as { isNewUser?: boolean })?.isNewUser;

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        email: user.email,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        displayName: user.displayName || '',
        mobileNumber: user.mobileNumber || '',
        dateOfBirth: user.dateOfBirth ? dayjs(user.dateOfBirth) : null,
        avatarUrl: user.avatarUrl || '',
        initialBalance: user.initialBalance ?? 0,
        monthlyBudget: user.monthlyBudget ?? null,
      });
    }
  }, [user, profileForm]);

  const handleUpdateProfile = async (values: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    mobileNumber?: string;
    dateOfBirth?: dayjs.Dayjs | null;
    avatarUrl?: string;
    initialBalance?: number;
    monthlyBudget?: number;
  }) => {
    setIsUpdatingProfile(true);

    try {
      const payload: IUpdateProfileData = {
        firstName: values.firstName?.trim() || undefined,
        lastName: values.lastName?.trim() || undefined,
        displayName: values.displayName?.trim() || undefined,
        mobileNumber: values.mobileNumber?.trim() || undefined,
        dateOfBirth: values.dateOfBirth ? values.dateOfBirth.format('YYYY-MM-DD') : undefined,
        avatarUrl: values.avatarUrl?.trim() || undefined,
        initialBalance: values.initialBalance !== undefined ? Number(values.initialBalance) : undefined,
        monthlyBudget: values.monthlyBudget !== undefined && values.monthlyBudget !== null ? Number(values.monthlyBudget) : undefined,
      };

      const updated = await profileService.updateProfile(payload);
      updateUserProfile(updated);

      if (isNewUser) {
        message.success(t('profile.updateSuccess'));
        navigate(AppRoutes.HOME, { replace: true });
      } else {
        message.success(t('profile.updateSuccess'));
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } }; message?: string };
      const errorMessage = error?.response?.data?.message
        ? Array.isArray(error.response.data.message)
          ? error.response.data.message.join(', ')
          : error.response.data.message
        : error?.message || 'Failed to update profile';

      message.error(errorMessage);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (values: IChangePasswordData) => {
    setIsChangingPassword(true);

    try {
      await profileService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      message.success(t('profile.passwordChangeSuccess'));
      passwordForm.resetFields();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } }; message?: string };
      const errorMessage = error?.response?.data?.message
        ? Array.isArray(error.response.data.message)
          ? error.response.data.message.join(', ')
          : error.response.data.message
        : error?.message || 'Failed to change password';

      message.error(errorMessage);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const fullName =
    user?.displayName ||
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() ||
    user?.email;

  return (
    <div className="min-h-screen bg-[#f4fbf4] text-[#161d19] pb-16 overflow-x-hidden">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-30 bg-[#f4fbf4]/85 backdrop-blur-md border-b border-[#e3eae3] transition-all">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(AppRoutes.HOME)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white hover:bg-[#eef6ee] text-[#161d19] text-sm font-semibold shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-colors focus:outline-none"
          >
            <ArrowLeft className="w-4 h-4 text-[#006c49]" />
            <span>{isNewUser ? t('common.cancel') : t('nav.dashboard')}</span>
          </button>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <span className="text-xs sm:text-sm font-bold text-[#006c49] bg-[#eef6ee] px-3.5 py-1.5 rounded-full">
              {isNewUser ? t('profile.welcomeNewUser') : t('profile.title')}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* First Time Registration Welcome Alert Banner */}
        {isNewUser && (
          <Alert
            message={t('profile.welcomeNewUser')}
            description={t('profile.welcomeNewUserDesc')}
            type="success"
            showIcon
            icon={<CheckCircle2 className="w-5 h-5 text-[#006c49]" />}
            className="!rounded-[24px] !border-[#10b981]/30 !bg-[#eef6ee] shadow-sm"
          />
        )}

        {/* Profile Hero Card */}
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#161d19] via-[#1c2620] to-[#0f1713] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(22,29,25,0.14)]">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#10b981]/15 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
            <Avatar
              size={84}
              src={user?.avatarUrl}
              icon={<User className="w-10 h-10 text-[#10b981]" />}
              className="bg-[#00422b] border-2 border-[#10b981]/40 shadow-lg flex-shrink-0"
            />
            <div className="text-center sm:text-left space-y-1.5 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight truncate">
                {fullName}
              </h2>
              <p className="text-sm text-white/70 truncate">{user?.email}</p>
              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6ee7b7] bg-[#10b981]/15 px-3 py-1 rounded-full border border-[#10b981]/25">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Account
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Form 1: Personal Details */}
        <section className="bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-[#eef6ee]">
            <div className="w-10 h-10 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#161d19]">{t('profile.personalInfo')}</h3>
              <p className="text-xs text-[#6c7a71]">{t('profile.subtitle')}</p>
            </div>
          </div>

          <Form
            form={profileForm}
            layout="vertical"
            onFinish={handleUpdateProfile}
            requiredMark={false}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Form.Item
                name="firstName"
                label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.firstName')}</span>}
              >
                <Input placeholder="e.g. John" size="large" className="!rounded-2xl" />
              </Form.Item>

              <Form.Item
                name="lastName"
                label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.lastName')}</span>}
              >
                <Input placeholder="e.g. Doe" size="large" className="!rounded-2xl" />
              </Form.Item>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Form.Item
                name="displayName"
                label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.displayName')}</span>}
              >
                <Input placeholder="e.g. Johnny" size="large" className="!rounded-2xl" />
              </Form.Item>

              <Form.Item
                name="mobileNumber"
                label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.mobileNumber')}</span>}
                rules={[{ pattern: /^\+?[0-9\s-]{8,20}$/, message: 'Please enter a valid phone number' }]}
              >
                <Input
                  prefix={<Phone className="w-4 h-4 text-[#6c7a71] mr-1" />}
                  placeholder="+84 912 345 678"
                  size="large"
                  className="!rounded-2xl"
                />
              </Form.Item>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Form.Item
                name="dateOfBirth"
                label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.dateOfBirth')}</span>}
              >
                <DatePicker
                  className="w-full !rounded-2xl"
                  size="large"
                  suffixIcon={<Calendar className="w-4 h-4 text-[#6c7a71]" />}
                  placeholder="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                />
              </Form.Item>

              <Form.Item
                name="avatarUrl"
                label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.avatarUrl')}</span>}
                rules={[{ type: 'url', message: 'Please enter a valid image URL' }]}
              >
                <Input placeholder="https://example.com/avatar.jpg" size="large" className="!rounded-2xl" />
              </Form.Item>
            </div>

            <Form.Item
              name="email"
              label={
                <span className="text-sm font-semibold text-[#3c4a42]">
                  {t('profile.email')} <span className="text-[#6c7a71] font-normal">{t('profile.emailReadonly')}</span>
                </span>
              }
            >
              <Input size="large" disabled className="!rounded-2xl !bg-[#f4fbf4] !text-[#6c7a71]" />
            </Form.Item>

            <div className="pt-4 pb-1 border-t border-[#eef6ee]">
              <div className="flex items-center gap-2 mb-3">
                <Wallet className="w-4 h-4 text-[#006c49]" />
                <span className="text-sm font-bold text-[#161d19]">{t('profile.financialSettings')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Form.Item
                  name="initialBalance"
                  label={
                    <div>
                      <span className="text-sm font-semibold text-[#3c4a42]">{t('profile.startingBalance')}</span>
                      <p className="text-xs text-[#6c7a71] font-normal">{t('profile.startingBalanceDesc')}</p>
                    </div>
                  }
                >
                  <InputNumber
                    className="w-full !rounded-2xl"
                    size="large"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => (value ? Number(value.replace(/\$\s?|(,*)/g, '')) : 0)}
                    placeholder="e.g. 5,000,000"
                    addonAfter="₫"
                  />
                </Form.Item>

                <Form.Item
                  name="monthlyBudget"
                  label={
                    <div>
                      <span className="text-sm font-semibold text-[#3c4a42]">{t('profile.monthlyBudget')}</span>
                      <p className="text-xs text-[#6c7a71] font-normal">{t('profile.monthlyBudgetDesc')}</p>
                    </div>
                  }
                >
                  <InputNumber<number>
                    className="w-full !rounded-2xl"
                    size="large"
                    min={0}
                    formatter={(value) => (value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '')}
                    parser={(value) => (value ? Number(value.replace(/\$\s?|(,*)/g, '')) : 0)}
                    placeholder="e.g. 10,000,000"
                    addonAfter="₫"
                  />
                </Form.Item>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="primary"
                htmlType="submit"
                loading={isUpdatingProfile}
                className="!bg-[#10b981] hover:!bg-[#006c49] !text-[#00422b] hover:!text-white !h-11 !px-7 !font-semibold !rounded-2xl border-none shadow-[0_4px_16px_rgba(16,185,129,0.22)]"
              >
                {isNewUser ? t('profile.saveAndContinue') : t('profile.saveChanges')}
              </Button>
            </div>
          </Form>
        </section>

        {/* Biometric / FaceID Security Card */}
        {!isNewUser && (
          <section className="bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-[#eef6ee]">
              <div className="w-10 h-10 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center flex-shrink-0">
                <Fingerprint className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#161d19]">{t('profile.passkey.title')}</h3>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#eef6ee]/70">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#161d19] text-sm">
                      {t('profile.passkey.subtitleTitle')}
                    </span>
                    {passkeys.length > 0 ? (
                      <Tag color="success" className="!rounded-full !px-2.5 !border-none">
                        {t('profile.passkey.activeCount', { count: passkeys.length })}
                      </Tag>
                    ) : (
                      <Tag color="default" className="!rounded-full !px-2.5 !border-none">
                        {t('profile.passkey.inactive')}
                      </Tag>
                    )}
                  </div>
                  <p className="text-xs text-[#3c4a42] !mb-0">
                    {t('profile.passkey.description')}
                  </p>
                </div>

                {isPasskeySupported ? (
                  <Button
                    type="primary"
                    icon={<Fingerprint className="w-4 h-4" />}
                    loading={isRegisteringPasskey}
                    onClick={handleRegisterPasskey}
                    className="!bg-[#10b981] hover:!bg-[#006c49] !text-[#00422b] hover:!text-white !h-10 !px-5 !font-semibold !rounded-2xl border-none shadow-[0_4px_16px_rgba(16,185,129,0.22)] flex-shrink-0"
                  >
                    {t('profile.passkey.enableButton')}
                  </Button>
                ) : (
                  <span className="text-xs text-amber-700 font-medium bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                    {t('profile.passkey.unsupported')}
                  </span>
                )}
              </div>

              {/* List of enrolled passkey devices */}
              {!loadingPasskeys && passkeys.length > 0 && (
                <div className="pt-1">
                  <p className="text-xs font-bold text-[#6c7a71] uppercase tracking-wider mb-2.5">
                    {t('profile.passkey.connectedDevices', { count: passkeys.length })}
                  </p>
                  <div className="space-y-2">
                    {passkeys.map((pk) => (
                      <div
                        key={pk.id}
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f4fbf4]/80 hover:bg-[#eef6ee] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white text-[#006c49] shadow-sm flex items-center justify-center">
                            <Smartphone className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#161d19] !mb-0">
                              {pk.deviceName}
                            </p>
                            <span className="text-xs text-[#6c7a71]">
                              {t('profile.passkey.enrolledAt', {
                                date: dayjs(pk.createdAt).format('DD/MM/YYYY HH:mm'),
                              })}
                            </span>
                          </div>
                        </div>

                        <Popconfirm
                          title={t('profile.passkey.deleteTitle')}
                          description={t('profile.passkey.deleteDesc')}
                          okText={t('common.delete')}
                          cancelText={t('common.cancel')}
                          okButtonProps={{ danger: true }}
                          onConfirm={() => handleDeletePasskey(pk.id)}
                        >
                          <Button
                            type="text"
                            danger
                            icon={<Trash2 className="w-4 h-4" />}
                            className="!w-8 !h-8 !p-0 !rounded-xl hover:!bg-white"
                          />
                        </Popconfirm>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Form 2: Security & Change Password (Only shown for existing users) */}
        {!isNewUser && (
          <section className="bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-[#eef6ee]">
              <div className="w-10 h-10 rounded-2xl bg-[#eef6ee] text-[#006c49] flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#161d19]">{t('profile.security')}</h3>
            </div>

            <Form
              form={passwordForm}
              layout="vertical"
              onFinish={handleChangePassword}
              requiredMark={false}
            >
              <Form.Item
                name="currentPassword"
                label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.currentPassword')}</span>}
                rules={[{ required: true, message: 'Please enter your current password' }]}
              >
                <Input.Password
                  placeholder="••••••••"
                  size="large"
                  className="!rounded-2xl"
                />
              </Form.Item>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Form.Item
                  name="newPassword"
                  label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.newPassword')}</span>}
                  rules={[
                    { required: true, message: 'Please enter a new password' },
                    { min: 6, message: 'Password must be at least 6 characters' },
                  ]}
                >
                  <Input.Password
                    placeholder="At least 6 characters"
                    size="large"
                    className="!rounded-2xl"
                  />
                </Form.Item>

                <Form.Item
                  name="confirmNewPassword"
                  label={<span className="text-sm font-semibold text-[#3c4a42]">{t('profile.confirmNewPassword')}</span>}
                  dependencies={['newPassword']}
                  rules={[
                    { required: true, message: 'Please confirm your new password' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('newPassword') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error(t('profile.passwordMismatch')));
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    placeholder="Re-enter new password"
                    size="large"
                    className="!rounded-2xl"
                  />
                </Form.Item>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isChangingPassword}
                  className="!bg-[#10b981] hover:!bg-[#006c49] !text-[#00422b] hover:!text-white !h-11 !px-7 !font-semibold !rounded-2xl border-none shadow-[0_4px_16px_rgba(16,185,129,0.22)]"
                >
                  {t('profile.saveChanges')}
                </Button>
              </div>
            </Form>
          </section>
        )}
      </main>
    </div>
  );
};

export default Profile;
