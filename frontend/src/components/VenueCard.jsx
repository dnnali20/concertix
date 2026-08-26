import { MapPin, ChevronRight } from "lucide-react";
import ImageWithFallback from "./ImageWithFallback";

function VenueCard({ venue, count = 0, onSelect }) {
  if (!venue) return null;

  return (
    <button
      type="button"
      onClick={() => onSelect && onSelect(venue)}
      className="group relative flex w-full items-center gap-3.5 overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#17151F] p-3 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-950/20 cursor-pointer"
    >
      {/* Thumbnail */}
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#111018]">
        <ImageWithFallback
          src={venue.image}
          alt={venue.name}
          fallbackType="venue"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-950/50 border border-violet-500/30 px-2 py-0.2 text-[10px] font-bold uppercase tracking-wider text-violet-300">
            <MapPin className="h-2.5 w-2.5" />
            {venue.city || "Indonesia"}
          </span>
          {count > 0 && (
            <span className="text-[10px] font-semibold text-[#A8A3B3]">
              {count} Event
            </span>
          )}
        </div>

        <h3 className="mt-1 text-sm font-bold text-[#F5F3FA] group-hover:text-violet-300 transition-colors truncate">
          {venue.name}
        </h3>

        {venue.address && (
          <p className="mt-0.5 text-xs text-[#A8A3B3] truncate">
            {venue.address}
          </p>
        )}
      </div>

      {/* Arrow */}
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] border border-white/[0.08] text-[#A8A3B3] transition-all group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600 group-hover:text-white group-hover:border-transparent">
        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  );
}

export default VenueCard;
