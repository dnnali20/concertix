import { useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { ToastContext } from "./toastContextInstance";

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success", duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg, dur) => addToast(msg, "success", dur),
    error: (msg, dur) => addToast(msg, "error", dur),
    info: (msg, dur) => addToast(msg, "info", dur),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((item) => {
          const isSuccess = item.type === "success";
          const isError = item.type === "error";

          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl p-4 shadow-2xl border backdrop-blur-2xl transition-all duration-300 animate-in slide-in-from-bottom-5 fade-in ${
                isSuccess
                  ? "bg-[#17151F]/95 text-[#F5F3FA] border-emerald-500/30 shadow-emerald-950/40"
                  : isError
                  ? "bg-[#17151F]/95 text-[#F5F3FA] border-rose-500/30 shadow-rose-950/40"
                  : "bg-[#17151F]/95 text-[#F5F3FA] border-violet-500/30 shadow-violet-950/40"
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {isSuccess && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                )}
                {isError && (
                  <AlertCircle className="h-5 w-5 text-rose-400" />
                )}
                {!isSuccess && !isError && (
                  <Info className="h-5 w-5 text-violet-400" />
                )}
              </div>

              <div className="flex-1 text-xs font-semibold leading-relaxed text-[#F5F3FA]">
                {item.message}
              </div>

              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="shrink-0 rounded-lg p-1 text-[#A8A3B3] hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label="Tutup notifikasi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
