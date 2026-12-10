import React from 'react';
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';

const ICON_MAP = {
  success: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />,
  error: <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />,
  warning: <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />,
  info: <Info className="h-5 w-5 text-[#3B8BFF] shrink-0" />,
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppData();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-xl transition-all"
          role="status"
        >
          {ICON_MAP[toast.type]}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#0B1F3B]">{toast.title}</p>
            {toast.message && (
              <p className="mt-0.5 text-xs text-[#5B6B7F] leading-relaxed">{toast.message}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="rounded-lg p-1 text-[#5B6B7F] hover:bg-[#F6F8FB] hover:text-[#0B1F3B]"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
