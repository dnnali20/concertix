import {
  Calendar,
  MapPin,
  Clock,
  ShieldCheck,
  QrCode,
  Sparkles,
} from "lucide-react";
import { formatCurrency, formatDate, formatTime } from "../utils/formatters";

function DigitalTicket({ order, item }) {
  if (!order || !item) return null;

  const concert = item.ticket_types?.concerts;
  const ticketType = item.ticket_types;
  const quantity = item.quantity || 1;

  const ticketCode = `CTX-${order.id}-${item.id}-${Math.abs(
    (order.id * 997 + item.id * 31) % 100000
  ).toString().padStart(5, "0")}`;

  return (
    <div className="relative mx-auto max-w-md w-full overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#17151F] shadow-2xl">
      
      {/* Top Gradient Header */}
      <div className="relative bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 p-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-black/25 backdrop-blur-md font-black text-xs">
              C
            </div>
            <span className="font-black tracking-tight text-sm">
              CONCERT<span className="text-violet-200">IX</span> PASS
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-black/25 border border-white/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-white backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-amber-300" />
            <span>OFFICIAL PASS</span>
          </span>
        </div>

        <div className="mt-4 space-y-0.5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-violet-200">
            {concert?.categories?.name || "MUSIC CONCERT"}
          </span>
          <h3 className="text-lg font-black tracking-tight leading-tight text-white line-clamp-2">
            {concert?.title || "Live Concert Event"}
          </h3>
        </div>
      </div>

      {/* Main Ticket Info Section */}
      <div className="p-5 space-y-4 bg-[#17151F]">
        
        {/* Tier & Quantity Highlights */}
        <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#1D1A27] p-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3]">
              KATEGORI TIER
            </span>
            <p className="text-sm font-black text-violet-300">
              {ticketType?.name || "Standard Pass"}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3]">
              JUMLAH TIKET
            </span>
            <p className="text-sm font-black text-[#F5F3FA]">
              {quantity} Tiket
            </p>
          </div>
        </div>

        {/* Schedule & Location */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="space-y-0.5 rounded-xl bg-[#111018] border border-white/[0.08] p-2.5">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3]">
              <Calendar className="h-3 w-3 text-violet-400" />
              <span>Tanggal</span>
            </span>
            <p className="font-bold text-[#F5F3FA] truncate">
              {formatDate(concert?.concert_date, true)}
            </p>
            {concert?.concert_time && (
              <p className="text-[11px] text-[#A8A3B3] flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTime(concert.concert_time)}
              </p>
            )}
          </div>

          <div className="space-y-0.5 rounded-xl bg-[#111018] border border-white/[0.08] p-2.5">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3]">
              <MapPin className="h-3 w-3 text-fuchsia-400" />
              <span>Venue</span>
            </span>
            <p className="font-bold text-[#F5F3FA] truncate">
              {concert?.venues?.name || "Main Arena"}
            </p>
            <p className="text-[11px] text-[#A8A3B3] truncate">
              {concert?.venues?.city || "Indonesia"}
            </p>
          </div>
        </div>

      </div>

      {/* Perforated Divider */}
      <div className="relative flex items-center justify-between bg-[#17151F] px-2 py-1">
        <div className="h-5 w-5 -ml-4 rounded-full bg-[#0B0A10] border-r border-white/[0.08]" />
        <div className="h-[2px] flex-1 border-b border-dashed border-white/20 mx-2" />
        <div className="h-5 w-5 -mr-4 rounded-full bg-[#0B0A10] border-l border-white/[0.08]" />
      </div>

      {/* QR Code Section */}
      <div className="p-5 bg-[#1D1A27] text-center space-y-3">
        <div className="flex flex-col items-center justify-center">
          <div className="relative flex h-32 w-32 items-center justify-center rounded-2xl bg-white p-2.5 shadow-xl">
            <QrCode className="h-24 w-24 text-slate-900" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="h-6 w-6 rounded-md bg-[#7C3AED] flex items-center justify-center text-white font-black text-xs shadow-xs">
                C
              </div>
            </div>
          </div>

          <div className="mt-2.5 space-y-0.5">
            <span className="font-mono text-xs font-bold tracking-widest text-violet-400">
              {ticketCode}
            </span>
            <p className="text-[10px] text-[#A8A3B3]">
              Tunjukkan barcode ini kepada petugas gate arena untuk di-scan.
            </p>
          </div>
        </div>

        <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-[#A8A3B3]">
          <div className="flex items-center gap-1 text-emerald-400 font-bold">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Verified Pass</span>
          </div>
          <span>Total: {formatCurrency(Number(item.price || 0) * quantity)}</span>
        </div>
      </div>

    </div>
  );
}

export default DigitalTicket;
