import { AgingBucket } from '../types';

export function computeBucket(dueDate: string, today: string = new Date().toISOString().slice(0, 10)): { bucket: AgingBucket; daysOverdue: number } {
  const due = new Date(dueDate);
  const now = new Date(today);
  const diffMs = now.getTime() - due.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (days <= 0) return { bucket: 'Current', daysOverdue: 0 };
  if (days <= 30) return { bucket: '1-30 Days', daysOverdue: days };
  if (days <= 60) return { bucket: '31-60 Days', daysOverdue: days };
  if (days <= 90) return { bucket: '61-90 Days', daysOverdue: days };
  return { bucket: '90+ Days', daysOverdue: days };
}

export const AGING_BUCKET_ORDER: AgingBucket[] = ['Current', '1-30 Days', '31-60 Days', '61-90 Days', '90+ Days'];

export const BUCKET_COLORS: Record<AgingBucket, string> = {
  'Current': 'text-emerald-600 bg-emerald-50',
  '1-30 Days': 'text-amber-600 bg-amber-50',
  '31-60 Days': 'text-orange-600 bg-orange-50',
  '61-90 Days': 'text-red-600 bg-red-50',
  '90+ Days': 'text-red-800 bg-red-100',
};
