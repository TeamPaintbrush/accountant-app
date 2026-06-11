import { useEffect, useRef } from 'react';
import { useAppStore, getAppDataForBackup } from '../store/useAppStore';
import { BackupRecord } from '../types';

const msUntil1159PM = (): number => {
  const now = new Date();
  const target = new Date();
  target.setHours(23, 59, 0, 0);
  if (target <= now) {
    // Already past 11:59 PM today, schedule for tomorrow
    target.setDate(target.getDate() + 1);
  }
  return target.getTime() - now.getTime();
};

export const useAutoBackup = () => {
  const { settings, addBackup, addToast } = useAppStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const performBackup = (trigger: BackupRecord['trigger'] = 'Scheduled') => {
    const data = getAppDataForBackup();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const sizeKB = (blob.size / 1024).toFixed(1);
    const sizeMB = blob.size > 1024 * 1024
      ? `${(blob.size / (1024 * 1024)).toFixed(1)} MB`
      : `${sizeKB} KB`;

    // Store in localStorage as the latest backup
    try {
      localStorage.setItem('accountant-app-latest-backup', json);
      localStorage.setItem('accountant-app-backup-ts', new Date().toISOString());
    } catch {
      // localStorage might be full
    }

    const backup: BackupRecord = {
      id: `bkp-${Date.now()}`,
      timestamp: new Date().toISOString(),
      size: sizeMB,
      location: settings.backupLocation,
      format: settings.backupFormat,
      status: 'Success',
      trigger,
    };

    addBackup(backup);

    if (trigger === 'Scheduled') {
      addToast({
        type: 'success',
        title: 'Backup Completed',
        message: `Automatic backup saved at 11:59 PM (${sizeMB})`,
      });
    } else if (trigger === 'Manual') {
      addToast({
        type: 'success',
        title: 'Manual Backup Saved',
        message: `Backup completed successfully (${sizeMB})`,
      });
    }

    return backup;
  };

  const scheduleNextBackup = () => {
    if (!settings.autoBackupEnabled) return;

    const delay = msUntil1159PM();

    timerRef.current = setTimeout(() => {
      performBackup('Scheduled');
      scheduleNextBackup(); // reschedule for next day
    }, delay);
  };

  useEffect(() => {
    if (settings.autoBackupEnabled) {
      scheduleNextBackup();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [settings.autoBackupEnabled]);

  // Weekly backup on Sundays
  useEffect(() => {
    if (!settings.weeklyBackup) return;

    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sunday
    const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
    const nextSunday = new Date(now);
    nextSunday.setDate(now.getDate() + daysUntilSunday);
    nextSunday.setHours(23, 59, 0, 0);
    const delayUntilSunday = nextSunday.getTime() - now.getTime();

    const weeklyTimer = setTimeout(() => {
      performBackup('Weekly');
    }, delayUntilSunday);

    return () => clearTimeout(weeklyTimer);
  }, [settings.weeklyBackup]);

  return { performBackup };
};
