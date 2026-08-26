import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

function ConfirmationModal({
  isOpen,
  title = "Konfirmasi Tindakan",
  description = "Apakah Anda yakin ingin melanjutkan tindakan ini? Tindakan ini tidak dapat dibatalkan.",
  confirmText = "Hapus",
  cancelText = "Batal",
  confirmVariant = "danger", // 'danger' | 'primary'
  onConfirm,
  onCancel,
  loading = false,
}) {
  // ESC key support and body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalStyle;
    };
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={!loading ? onCancel : undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmation-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-5"
      >
        {/* Header Icon & Close */}
        <div className="flex items-start justify-between gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
              confirmVariant === "danger"
                ? "bg-rose-950/40 text-rose-400 border border-rose-500/30"
                : "bg-violet-950/40 text-violet-400 border border-violet-500/30"
            }`}
          >
            <AlertTriangle className="h-6 w-6" />
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl p-1.5 text-[#A8A3B3] hover:bg-white/[0.06] hover:text-white transition-colors disabled:opacity-30 cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-1.5">
          <h3
            id="confirmation-modal-title"
            className="text-lg font-bold text-[#F5F3FA] tracking-tight"
          >
            {title}
          </h3>
          <p className="text-xs text-[#A8A3B3] leading-relaxed">
            {description}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-white/[0.08] bg-[#1D1A27] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F3FA] hover:bg-[#252132] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all active:scale-98 disabled:opacity-50 cursor-pointer ${
              confirmVariant === "danger"
                ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/20"
                : "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 shadow-violet-600/20"
            }`}
          >
            {loading ? "Memproses..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationModal;
