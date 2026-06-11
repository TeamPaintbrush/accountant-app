import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ToastMessage } from '../../types';

const toastConfig = {
  success: {
    icon: CheckCircle2,
    bg: 'bg-white border-emerald-400',
    iconColor: 'text-emerald-500',
    bar: 'bg-emerald-400',
  },
  error: {
    icon: XCircle,
    bg: 'bg-white border-red-400',
    iconColor: 'text-red-500',
    bar: 'bg-red-400',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-white border-amber-400',
    iconColor: 'text-amber-500',
    bar: 'bg-amber-400',
  },
  info: {
    icon: Info,
    bg: 'bg-white border-blue-400',
    iconColor: 'text-blue-500',
    bar: 'bg-blue-400',
  },
};

const ToastItem: React.FC<{ toast: ToastMessage }> = ({ toast }) => {
  const removeToast = useAppStore((state) => state.removeToast);
  const config = toastConfig[toast.type];
  const Icon = config.icon;

  return (
    <div
      className={`relative flex items-start gap-3 w-80 rounded-xl border-l-4 ${config.bg} shadow-lg p-4 pr-10 overflow-hidden`}
    >
      <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${config.iconColor}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
        {toast.message && (
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{toast.message}</p>
        )}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

const ToastContainer: React.FC = () => {
  const toasts = useAppStore((state) => state.toasts);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};

export default ToastContainer;
