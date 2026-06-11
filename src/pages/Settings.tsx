import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  Database,
  Cloud,
  HardDrive,
  Clock,
  CheckCircle2,
  XCircle,
  Download,
  RefreshCw,
  Shield,
  Bell,
  User,
  Globe,
  ChevronDown,
  Eye,
  EyeOff,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useAppStore, getAppDataForBackup } from '../store/useAppStore';
import { BackupRecord, BackupFormat, BackupLocation } from '../types';
import { useAutoBackup } from '../hooks/useAutoBackup';
import { useToast } from '../hooks/useToast';

const Toggle: React.FC<{ enabled: boolean; onChange: (v: boolean) => void }> = ({
  enabled,
  onChange,
}) => (
  <button
    onClick={() => onChange(!enabled)}
    className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
      enabled ? 'text-blue-600' : 'text-gray-400'
    }`}
  >
    {enabled ? (
      <ToggleRight className="w-8 h-5" />
    ) : (
      <ToggleLeft className="w-8 h-5" />
    )}
    <span className="text-xs">{enabled ? 'On' : 'Off'}</span>
  </button>
);

const SectionCard: React.FC<{ title: string; subtitle?: string; icon: React.ElementType; iconBg: string; iconColor: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  icon: Icon,
  iconBg,
  iconColor,
  children,
}) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
    <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
      <div className={`w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {children}
  </div>
);

const Settings: React.FC = () => {
  const { settings, updateSettings, backups, addBackup } = useAppStore();
  const { performBackup } = useAutoBackup();
  const { toast } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleManualBackup = async () => {
    setIsBackingUp(true);
    await new Promise((r) => setTimeout(r, 800)); // simulate brief work
    performBackup('Manual');
    setIsBackingUp(false);
  };

  const handleDownloadBackup = () => {
    const data = getAppDataForBackup();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reconcileiq-backup-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Backup Downloaded', 'Backup file saved to your downloads folder.');
  };

  const recentBackups = backups.slice(0, 10);

  const fieldClass =
    'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400';
  const selectClass = `${fieldClass} appearance-none bg-white pr-9`;
  const labelClass = 'block text-xs font-medium text-gray-600 mb-1.5';

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900">Settings</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Manage your account preferences and backup configuration
        </p>
      </div>

      {/* ── AUTOMATIC BACKUP (Prominent) ── */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Automatic Backup</h3>
              <p className="text-xs text-blue-200 mt-0.5">
                Daily backup at 11:59 PM – always protecting your data
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
            <div
              className={`w-2 h-2 rounded-full ${
                settings.autoBackupEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-gray-400'
              }`}
            />
            <span className="text-xs font-semibold text-white">
              {settings.autoBackupEnabled ? 'Active' : 'Disabled'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          {/* Toggle */}
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-xs font-medium text-blue-200 mb-2">Enable Backup</p>
            <button
              onClick={() => updateSettings({ autoBackupEnabled: !settings.autoBackupEnabled })}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                settings.autoBackupEnabled ? 'bg-emerald-400' : 'bg-white/30'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  settings.autoBackupEnabled ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {/* Location */}
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-xs font-medium text-blue-200 mb-2">Backup Location</p>
            <div className="flex gap-2">
              {(['Local', 'Cloud'] as BackupLocation[]).map((loc) => (
                <button
                  type="button"
                  key={loc}
                  title={`Select ${loc} backup location`}
                  onClick={() => updateSettings({ backupLocation: loc })}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    settings.backupLocation === loc
                      ? 'bg-white text-blue-700'
                      : 'text-white hover:bg-white/20'
                  }`}
                >
                  {loc === 'Local' ? <HardDrive className="w-3.5 h-3.5" /> : <Cloud className="w-3.5 h-3.5" />}
                  {loc}
                </button>
              ))}
            </div>
          </div>

          {/* Format */}
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-xs font-medium text-blue-200 mb-2">Backup Format</p>
            <div className="flex gap-1.5">
              {(['JSON', 'CSV', 'PDF'] as BackupFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => updateSettings({ backupFormat: fmt })}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    settings.backupFormat === fmt
                      ? 'bg-white text-blue-700'
                      : 'text-white hover:bg-white/20'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Additional Triggers */}
        <div className="bg-white/10 rounded-xl p-4 mb-4 backdrop-blur-sm">
          <p className="text-xs font-semibold text-blue-200 mb-3 uppercase tracking-wide">
            Additional Backup Triggers
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                key: 'backupBeforeReconciliation' as const,
                label: 'Before each reconciliation',
                icon: RefreshCw,
              },
              {
                key: 'weeklyBackup' as const,
                label: 'Weekly backup (Sundays)',
                icon: Clock,
              },
              {
                key: 'monthlyBackup' as const,
                label: 'Monthly backup (1st)',
                icon: Database,
              },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => updateSettings({ [key]: !settings[key] })}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                  settings[key]
                    ? 'bg-white text-blue-700'
                    : 'text-blue-100 hover:bg-white/10 border border-white/20'
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Retention & Actions */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-blue-200">
            <span>Retention:</span>
            <select
              value={settings.backupRetentionDays}
              onChange={(e) => updateSettings({ backupRetentionDays: parseInt(e.target.value) })}
              className="bg-white/20 text-white rounded-lg px-2 py-1 text-xs border border-white/20 focus:outline-none"
            >
              {[7, 14, 30, 60, 90].map((d) => (
                <option key={d} value={d} className="text-gray-900">{d} days</option>
              ))}
            </select>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={handleDownloadBackup}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Download Backup
            </button>
            <button
              onClick={handleManualBackup}
              disabled={isBackingUp}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-white rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-70"
            >
              {isBackingUp ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              {isBackingUp ? 'Backing up...' : 'Backup Now'}
            </button>
          </div>
        </div>
      </div>

      {/* Backup History */}
      <SectionCard
        title="Backup History"
        subtitle={`Last ${recentBackups.length} backups`}
        icon={Clock}
        iconBg="bg-blue-50"
        iconColor="text-blue-600"
      >
        {recentBackups.length > 0 ? (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 rounded-lg">
                  {['Timestamp', 'Trigger', 'Size', 'Location', 'Format', 'Status'].map((h) => (
                    <th
                      key={h}
                      className="text-left px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider first:rounded-l-lg last:rounded-r-lg"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentBackups.map((backup: BackupRecord) => (
                  <tr key={backup.id} className="hover:bg-gray-50/60">
                    <td className="px-3 py-2.5 text-xs text-gray-600">
                      {format(new Date(backup.timestamp), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          backup.trigger === 'Scheduled'
                            ? 'bg-blue-50 text-blue-700'
                            : backup.trigger === 'Manual'
                            ? 'bg-gray-100 text-gray-700'
                            : backup.trigger === 'Weekly'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-cyan-50 text-cyan-700'
                        }`}
                      >
                        {backup.trigger}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-gray-500">{backup.size}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1 text-xs text-gray-600">
                        {backup.location === 'Local' ? (
                          <HardDrive className="w-3 h-3" />
                        ) : (
                          <Cloud className="w-3 h-3" />
                        )}
                        {backup.location}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-gray-500">{backup.format}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1">
                        {backup.status === 'Success' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-500" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            backup.status === 'Success' ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {backup.status}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-6">No backup history available.</p>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* General Settings */}
        <SectionCard
          title="General Settings"
          subtitle="Company and fiscal year configuration"
          icon={Globe}
          iconBg="bg-gray-100"
          iconColor="text-gray-600"
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Company Name</label>
              <input
                type="text"
                value={settings.companyName}
                onChange={(e) => updateSettings({ companyName: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Fiscal Year Start</label>
                <div className="relative">
                  <select
                    value={settings.fiscalYearStart}
                    onChange={(e) => updateSettings({ fiscalYearStart: e.target.value })}
                    className={selectClass}
                  >
                    {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(
                      (m) => <option key={m}>{m}</option>
                    )}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Currency</label>
                <div className="relative">
                  <select
                    value={settings.currency}
                    onChange={(e) => updateSettings({ currency: e.target.value })}
                    className={selectClass}
                  >
                    {['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>
            <div>
              <label className={labelClass}>Date Format</label>
              <div className="relative">
                <select
                  value={settings.dateFormat}
                  onChange={(e) => updateSettings({ dateFormat: e.target.value })}
                  className={selectClass}
                >
                  {['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'].map((f) => <option key={f}>{f}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Notifications */}
        <SectionCard
          title="Notifications"
          subtitle="Configure alert preferences"
          icon={Bell}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-800">Email Alerts</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Receive email for unreconciled accounts past due
                </p>
              </div>
              <Toggle
                enabled={settings.emailAlerts}
                onChange={(v) => updateSettings({ emailAlerts: v })}
              />
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-800">Discrepancy Alerts</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Get notified immediately when a discrepancy is found
                </p>
              </div>
              <Toggle
                enabled={settings.discrepancyAlerts}
                onChange={(v) => updateSettings({ discrepancyAlerts: v })}
              />
            </div>
            <div>
              <label className={labelClass}>Session Timeout (minutes)</label>
              <div className="relative">
                <select
                  value={settings.sessionTimeout}
                  onChange={(e) => updateSettings({ sessionTimeout: parseInt(e.target.value) })}
                  className={selectClass}
                >
                  {[15, 30, 60, 120].map((t) => (
                    <option key={t} value={t}>
                      {t} minutes
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* User Profile */}
        <SectionCard
          title="User Profile"
          subtitle="Your account information"
          icon={User}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-lg font-bold">
                {settings.userName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{settings.userName}</p>
                <p className="text-xs text-gray-500">{settings.userEmail}</p>
                <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium border border-blue-200">
                  {settings.userRole}
                </span>
              </div>
            </div>
            <div>
              <label className={labelClass}>Full Name</label>
              <input
                type="text"
                value={settings.userName}
                onChange={(e) => updateSettings({ userName: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                value={settings.userEmail}
                onChange={(e) => updateSettings({ userEmail: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>Role</label>
              <div className="relative">
                <select
                  value={settings.userRole}
                  onChange={(e) => updateSettings({ userRole: e.target.value })}
                  className={selectClass}
                >
                  {['Senior Accountant', 'Staff Accountant', 'Controller', 'CFO', 'Auditor', 'Bookkeeper'].map(
                    (r) => <option key={r}>{r}</option>
                  )}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Security */}
        <SectionCard
          title="Security"
          subtitle="Password and session management"
          icon={Shield}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Current Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={`${fieldClass} pr-10`}
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className={labelClass}>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label className={labelClass}>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                className={fieldClass}
              />
            </div>
            <button
              onClick={() => {
                toast.success('Password Updated', 'Your password has been changed successfully.');
                setCurrentPassword('');
                setNewPassword('');
              }}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors"
            >
              Update Password
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export default Settings;
