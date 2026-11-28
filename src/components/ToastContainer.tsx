import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSolvia } from '../context/SolviaContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSolvia();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-[60] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#064E3B] shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-[#B08434] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-[#DCE7E1] shadow-lg"
          >
            {icon}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#0E2019]">{toast.title}</p>
              {toast.message && <p className="text-xs text-[#52685F] mt-0.5">{toast.message}</p>}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#6B8279] hover:text-[#0E2019] p-0.5"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
