import {
  Sparkles,
  Flame,
  Radio,
  Disc,
  Mic,
  Music,
  Headphones,
  Zap,
} from "lucide-react";

function renderCategoryIcon(name = "") {
  const lower = name.toLowerCase();
  const cls = "h-3.5 w-3.5";
  if (lower.includes("rock") || lower.includes("metal")) return <Flame className={cls} />;
  if (lower.includes("pop")) return <Sparkles className={cls} />;
  if (lower.includes("electronic") || lower.includes("edm")) return <Zap className={cls} />;
  if (lower.includes("jazz") || lower.includes("blues")) return <Radio className={cls} />;
  if (lower.includes("hip hop") || lower.includes("rap")) return <Disc className={cls} />;
  if (lower.includes("indie") || lower.includes("folk")) return <Mic className={cls} />;
  if (lower.includes("classical") || lower.includes("acoustic")) return <Headphones className={cls} />;
  return <Music className={cls} />;
}

function CategoryCard({ category, isActive = false, onClick, count }) {
  const displayName = category?.name || "All Events";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all duration-200 whitespace-nowrap cursor-pointer select-none ${
        isActive
          ? "bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-md shadow-violet-600/30 ring-2 ring-violet-400/30"
          : "border border-white/[0.08] bg-[#17151F] text-[#A8A3B3] hover:border-violet-500/40 hover:bg-[#1D1A27] hover:text-[#F5F3FA] shadow-xs"
      }`}
    >
      <div
        className={`flex h-5 w-5 items-center justify-center rounded-md transition-colors ${
          isActive
            ? "bg-white/20 text-white"
            : "bg-white/[0.06] text-[#A8A3B3] group-hover:bg-violet-500/20 group-hover:text-violet-300"
        }`}
      >
        {renderCategoryIcon(category?.name)}
      </div>

      <span>{displayName}</span>

      {typeof count === "number" && (
        <span
          className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold ${
            isActive
              ? "bg-white/20 text-white"
              : "bg-white/[0.06] text-[#706B7C]"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default CategoryCard;
