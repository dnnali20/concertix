import { Link } from "react-router-dom";
import { Calendar, MapPin, ArrowRight, Mic2, Clock } from "lucide-react";
import ImageWithFallback from "./ImageWithFallback";
import Badge from "./Badge";
import { formatCurrency, formatDate, formatTime } from "../utils/formatters";

function ConcertCard({ concert }) {
  if (!concert) return null;

  // Determine starting price from ticket types
  const lowestPrice =
    Array.isArray(concert.ticket_types) && concert.ticket_types.length > 0
      ? Math.min(...concert.ticket_types.map((t) => Number(t.price) || 0))
      : null;

  const formattedDate = formatDate(concert.concert_date);
  const artistName = concert.artists?.name || concert.artist_name || null;
  const venueName = concert.venues?.name || concert.venue_name || "Indonesia";
  const venueCity = concert.venues?.city || null;
  const categoryName =
    concert.categories?.name || concert.category_name || "Concert";

  return (
    <Link
      to={`/concert/${concert.id}`}
      className="group relative flex flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#17151F] p-3 shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-950/20"
    >
      {/* Poster Image Container (4/5 Aspect Ratio) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#111018]">
        <ImageWithFallback
          src={concert.poster}
          alt={concert.title}
          fallbackType="poster"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
          <span className="rounded-full bg-black/60 border border-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5F3FA] backdrop-blur-md shadow-xs">
            {categoryName}
          </span>

          <Badge
            variant={concert.status?.toLowerCase() || "upcoming"}
            size="sm"
            className="backdrop-blur-md shadow-xs"
          >
            {concert.status || "Upcoming"}
          </Badge>
        </div>

        {/* Bottom Poster Info: Artist Overlay */}
        <div className="absolute bottom-3 left-3 right-3 z-10">
          {artistName && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/60 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#F5F3FA] backdrop-blur-md">
              <Mic2 className="h-3 w-3 text-violet-300" />
              <span className="truncate max-w-[150px]">{artistName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Content & Meta */}
      <div className="flex flex-1 flex-col justify-between p-2.5 pt-3.5">
        <div>
          {/* Date & Time Meta */}
          <div className="flex items-center gap-3 text-xs font-semibold text-[#A8A3B3] mb-1.5">
            <span className="flex items-center gap-1 text-violet-400 font-bold">
              <Calendar className="h-3.5 w-3.5 text-violet-400" />
              {formattedDate}
            </span>
            {concert.concert_time && (
              <span className="flex items-center gap-1 text-[#A8A3B3]">
                <Clock className="h-3 w-3" />
                {formatTime(concert.concert_time)}
              </span>
            )}
          </div>

          {/* Concert Title (Max 2 lines) */}
          <h2 className="line-clamp-2 text-base font-bold text-[#F5F3FA] tracking-tight transition-colors duration-200 group-hover:text-violet-300">
            {concert.title}
          </h2>

          {/* Venue & City */}
          <p className="mt-1.5 flex items-center gap-1 text-xs text-[#A8A3B3] truncate">
            <MapPin className="h-3.5 w-3.5 text-[#706B7C] shrink-0" />
            <span className="truncate">
              {venueName}
              {venueCity ? `, ${venueCity}` : ""}
            </span>
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#706B7C]">
              Mulai dari
            </span>
            <p className="text-sm font-black text-[#F5F3FA]">
              {lowestPrice ? (
                formatCurrency(lowestPrice)
              ) : (
                <span className="text-violet-400 font-bold">Lihat Tiket</span>
              )}
            </p>
          </div>

          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-[#F5F3FA] transition-all duration-200 group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-md group-hover:shadow-violet-600/30">
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}

export default ConcertCard;
