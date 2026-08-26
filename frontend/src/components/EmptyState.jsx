import { Ticket, RotateCcw } from "lucide-react";

function EmptyState({
  icon: Icon = Ticket,
  title = "Tidak ada data ditemukan",
  description = "Coba ubah kata kunci pencarian atau sesuaikan filter Anda.",
  actionText = "Reset Filter",
  onAction,
  className = "",
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] p-8 sm:p-12 text-center shadow-md ${className}`}
    >
      <div className="relative z-10 mx-auto flex max-w-md flex-col items-center">
        {/* Icon container */}
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-400 shadow-xs">
          <Icon className="h-7 w-7" />
        </div>

        {/* Title & Description */}
        <h3 className="text-lg font-bold tracking-tight text-[#F5F3FA]">
          {title}
        </h3>
        <p className="mt-1.5 text-xs text-[#A8A3B3] leading-relaxed max-w-sm">
          {description}
        </p>

        {/* Action Button */}
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/20 hover:brightness-110 active:scale-98 transition-all cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{actionText}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default EmptyState;
