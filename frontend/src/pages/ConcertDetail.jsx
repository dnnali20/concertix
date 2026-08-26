import { useEffect, useState, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Calendar,
  Clock,
  MapPin,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Plus,
  Minus,
  ArrowRight,
  Check,
  Sparkles,
  Info,
  Ticket,
  RefreshCw,
  Flame,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import api from "../services/api";
import ImageWithFallback from "../components/ImageWithFallback";
import Badge from "../components/Badge";
import Footer from "../components/Footer";
import { formatCurrency, formatDate, formatTime } from "../utils/formatters";
import { useToast } from "../context/useToast";

function calculateTimeLeft(concertData) {
  if (!concertData?.concert_date) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true, isValid: false };
  }
  try {
    const timeStr = concertData.concert_time || "19:00:00";
    const datePart = concertData.concert_date.includes("T")
      ? concertData.concert_date.split("T")[0]
      : concertData.concert_date;
    const targetDate = new Date(`${datePart}T${timeStr}`);

    if (isNaN(targetDate.getTime())) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true, isValid: false };
    }

    const now = new Date();
    const difference = targetDate.getTime() - now.getTime();

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true, isValid: true };
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / 1000 / 60) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    return { days, hours, minutes, seconds, isPassed: false, isValid: true };
  } catch {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPassed: true, isValid: false };
  }
}

function ConcertDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [concert, setConcert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [buying, setBuying] = useState(false);
  const [limitWarning, setLimitWarning] = useState("");

  const [tick, setTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    const getDetail = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/concerts/${id}`);
        if (!ignore) {
          const concertData = response.data.data;
          setConcert(concertData);

          if (concertData?.ticket_types && concertData.ticket_types.length > 0) {
            const initialQty = {};
            let firstAvailable = null;

            concertData.ticket_types.forEach((t) => {
              initialQty[t.id] = 1;
              const stock = Number(t.stock) || 0;
              const sold = Number(t.sold) || 0;
              if (stock - sold > 0 && !firstAvailable) {
                firstAvailable = t.id;
              }
            });

            setQuantities(initialQty);
            setSelectedTicketId(firstAvailable || concertData.ticket_types[0].id);
          }
        }
      } catch (err) {
        console.error("GET CONCERT DETAIL ERROR:", err);
        if (!ignore) {
          setError(
            err.response?.data?.message || "Gagal mengambil data detail konser."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    getDetail();
    return () => {
      ignore = true;
    };
  }, [id, refreshKey]);

  // Real-time Event Countdown Timer tick
  useEffect(() => {
    if (!concert?.concert_date) return;

    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [concert]);

  const timeLeft = useMemo(() => {
    return calculateTimeLeft(concert);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [concert, tick]);

  // Selected ticket details
  const selectedTicket = useMemo(() => {
    if (!concert?.ticket_types) return null;
    return concert.ticket_types.find((t) => t.id === selectedTicketId) || null;
  }, [concert, selectedTicketId]);

  const selectedQty = selectedTicket ? quantities[selectedTicket.id] || 1 : 1;
  const subtotal = selectedTicket ? Number(selectedTicket.price || 0) * selectedQty : 0;

  // Check event status conditions
  const isEventCancelled = concert?.status?.toLowerCase() === "cancelled";
  const isEventCompleted = concert?.status?.toLowerCase() === "completed";

  const allTicketsSoldOut = useMemo(() => {
    if (!concert?.ticket_types || concert.ticket_types.length === 0) return false;
    return concert.ticket_types.every((t) => {
      const stock = Number(t.stock) || 0;
      const sold = Number(t.sold) || 0;
      return stock - sold <= 0;
    });
  }, [concert]);

  const handleQtyChange = (ticketId, delta, maxStock) => {
    setLimitWarning("");
    setQuantities((prev) => {
      const current = prev[ticketId] || 1;
      const next = current + delta;
      if (next < 1) return prev;
      if (maxStock && next > maxStock) {
        setLimitWarning(`Sisa kuota hanya ${maxStock} tiket.`);
        return prev;
      }
      if (next > 5) {
        setLimitWarning("Maksimal pembelian 5 tiket per transaksi.");
        return prev;
      }
      return {
        ...prev,
        [ticketId]: next,
      };
    });
  };

  const handleRetry = () => {
    setRefreshKey((k) => k + 1);
  };

  // SECURE BUY TICKET HANDLER
  const handleBuy = async () => {
    if (isEventCancelled) {
      toast.error("Konser ini telah dibatalkan.");
      return;
    }

    if (isEventCompleted) {
      toast.error("Konser ini telah selesai.");
      return;
    }

    if (!selectedTicket) {
      toast.error("Silakan pilih tier tiket terlebih dahulu.");
      return;
    }

    const stock = Number(selectedTicket.stock) || 0;
    const sold = Number(selectedTicket.sold) || 0;
    const available = Math.max(stock - sold, 0);

    if (available <= 0) {
      toast.error("Tiket yang dipilih sudah habis terjual (Sold Out).");
      return;
    }

    const token =
      sessionStorage.getItem("token") || localStorage.getItem("token");

    // Jika belum login, simpan tiket dan arahkan ke login
    if (!token) {
      localStorage.setItem(
        "selectedTicket",
        JSON.stringify({
          concert_id: id,
          ticket_type_id: selectedTicket.id,
          quantity: selectedQty,
        })
      );
      toast.info("Silakan masuk ke akun Anda untuk menyelesaikan pembelian.");
      navigate("/login");
      return;
    }

    try {
      setBuying(true);
      setError("");

      // Frontend only sends ticket ID and quantity — backend is source of truth for pricing
      const payload = {
        items: [
          {
            ticket_type_id: selectedTicket.id,
            quantity: selectedQty,
          },
        ],
      };

      const response = await api.post("/orders", payload);
      const createdOrder = response.data.data;

      toast.success("Pesanan berhasil dibuat! Silakan selesaikan pembayaran.");

      if (createdOrder && createdOrder.id) {
        navigate(`/orders/${createdOrder.id}`);
      } else {
        navigate("/orders");
      }
    } catch (err) {
      console.error("BUY TICKET ERROR:", err);
      if (err.response?.status === 409) {
        const conflictMsg =
          "Ketersediaan kuota tiket telah berubah. Silakan periksa kembali pilihan tiket Anda.";
        setError(conflictMsg);
        toast.error(conflictMsg);
        setRefreshKey((k) => k + 1);
      } else if (err.response?.status === 401) {
        toast.error("Sesi login Anda telah berakhir. Silakan masuk kembali.");
        navigate("/login");
      } else {
        const errMsg =
          err.response?.data?.message ||
          "Gagal membuat pesanan tiket konser. Silakan coba lagi.";
        setError(errMsg);
        toast.error(errMsg);
      }
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0A10] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse">
          <div className="h-5 w-32 rounded bg-[#1D1A27] skeleton-shimmer-dark" />
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 aspect-[4/5] rounded-3xl bg-[#1D1A27] skeleton-shimmer-dark" />
            <div className="lg:col-span-7 space-y-4">
              <div className="h-8 w-3/4 rounded-xl bg-[#1D1A27] skeleton-shimmer-dark" />
              <div className="h-5 w-1/2 rounded-lg bg-[#1D1A27] skeleton-shimmer-dark" />
              <div className="h-36 w-full rounded-2xl bg-[#1D1A27] skeleton-shimmer-dark" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !concert) {
    return (
      <div className="min-h-screen bg-[#0B0A10] py-20">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-8 shadow-md space-y-4">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
            <h2 className="text-lg font-bold text-[#F5F3FA]">
              {error || "Konser Tidak Ditemukan"}
            </h2>
            <p className="text-xs text-[#A8A3B3]">
              Konser yang Anda cari mungkin sudah berakhir atau tautan tidak valid.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#1D1A27] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F3FA] hover:bg-[#252132] transition-colors cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Coba Lagi</span>
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Kembali ke Beranda</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const venueName = concert?.venues?.name || concert?.venue_name || "Stadion Utama";
  const venueCity = concert?.venues?.city || "Indonesia";
  const categoryName = concert?.categories?.name || concert?.category_name || "Music Event";
  const hasTickets = concert?.ticket_types && concert.ticket_types.length > 0;

  return (
    <div className="min-h-screen bg-[#0B0A10] text-[#F5F3FA] selection:bg-violet-600 selection:text-white pb-24 lg:pb-0">

      {/* BREADCRUMB NAV */}
      <div className="border-b border-white/[0.08] bg-[#111018]/85 backdrop-blur-xl sticky top-16 sm:top-18 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A8A3B3] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Katalog Konser</span>
          </Link>

          <span className="text-xs font-bold uppercase tracking-wider text-violet-300 bg-violet-950/50 px-3 py-0.5 rounded-full border border-violet-500/30">
            {categoryName}
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">

        {/* EVENT CANCELLED / COMPLETED WARNING BANNER */}
        {isEventCancelled && (
          <div className="rounded-3xl border border-rose-500/40 bg-rose-950/40 p-5 text-rose-200 flex items-center gap-3.5 shadow-lg">
            <XCircle className="h-6 w-6 text-rose-400 shrink-0" />
            <div>
              <h3 className="font-bold text-sm text-rose-300 uppercase tracking-wider">
                Event Dibatalkan
              </h3>
              <p className="text-xs text-rose-300/80">
                Penyelenggaraan konser ini telah dibatalkan oleh pihak promotor. Pembelian tiket dinonaktifkan.
              </p>
            </div>
          </div>
        )}

        {isEventCompleted && (
          <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-5 text-[#A8A3B3] flex items-center gap-3.5 shadow-sm">
            <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
            <div>
              <h3 className="font-bold text-sm text-[#F5F3FA] uppercase tracking-wider">
                Event Telah Selesai
              </h3>
              <p className="text-xs text-[#A8A3B3]">
                Konser ini telah berhasil diselenggarakan. Terima kasih atas antusiasme penonton!
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition-colors shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Coba Lagi</span>
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12 items-start">

          {/* =========================================================
              LEFT COLUMN: POSTER, COUNTDOWN & ARTIST PROFILE
              ========================================================= */}
          <div className="lg:col-span-5 space-y-5">

            {/* Poster Card */}
            <div className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] p-3 shadow-xl">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#111018]">
                <ImageWithFallback
                  src={concert?.poster}
                  alt={concert?.title}
                  fallbackType="poster"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                <div className="absolute top-3 right-3 z-10">
                  <Badge variant={concert?.status?.toLowerCase() || "upcoming"}>
                    {concert?.status || "Upcoming"}
                  </Badge>
                </div>
              </div>
            </div>

            {/* REAL-TIME EVENT COUNTDOWN TIMER */}
            {timeLeft.isValid && !timeLeft.isPassed && !isEventCancelled && !isEventCompleted && (
              <div className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-950/40 via-[#17151F] to-[#111018] p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-violet-400 animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                      EVENT STARTS IN
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-[#A8A3B3]">
                    Live Countdown
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-2xl border border-white/[0.08] bg-[#111018]/80 p-2.5">
                    <span className="block text-xl sm:text-2xl font-black text-[#F5F3FA] leading-tight">
                      {String(timeLeft.days).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-[#706B7C] tracking-wider">
                      Hari
                    </span>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-[#111018]/80 p-2.5">
                    <span className="block text-xl sm:text-2xl font-black text-[#F5F3FA] leading-tight">
                      {String(timeLeft.hours).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-[#706B7C] tracking-wider">
                      Jam
                    </span>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-[#111018]/80 p-2.5">
                    <span className="block text-xl sm:text-2xl font-black text-[#F5F3FA] leading-tight">
                      {String(timeLeft.minutes).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-[#706B7C] tracking-wider">
                      Menit
                    </span>
                  </div>
                  <div className="rounded-2xl border border-violet-500/30 bg-violet-950/30 p-2.5">
                    <span className="block text-xl sm:text-2xl font-black text-violet-300 leading-tight">
                      {String(timeLeft.seconds).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-violet-400 tracking-wider">
                      Detik
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Artist Card */}
            {concert?.artists && (
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#17151F] p-3.5 shadow-sm">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#111018]">
                  <ImageWithFallback
                    src={concert.artists.image}
                    alt={concert.artists.name}
                    fallbackType="artist"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-violet-400">
                    FEATURING ARTIST
                  </span>
                  <h3 className="text-sm font-bold text-[#F5F3FA] truncate">
                    {concert.artists.name}
                  </h3>
                  {concert.artists.description && (
                    <p className="text-xs text-[#A8A3B3] truncate">
                      {concert.artists.description}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Trust Box */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#17151F] p-4 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Garansi Resmi Concertix 100%</span>
              </div>
              <p className="text-xs text-[#A8A3B3] leading-relaxed">
                Tiket diterbitkan resmi melalui promotor. QR Code aktif langsung tersimpan di akun Anda dan bergaransi valid di pintu masuk arena.
              </p>
            </div>

          </div>

          {/* =========================================================
              RIGHT COLUMN: EVENT INFO & TICKET SELECTION
              ========================================================= */}
          <div className="lg:col-span-7 space-y-6">

            {/* Title & Schedule */}
            <div className="space-y-3 border-b border-white/[0.08] pb-5">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-violet-950/50 border border-violet-500/30 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-violet-300">
                  {categoryName}
                </span>
                <Badge variant={concert?.status?.toLowerCase() || "upcoming"}>
                  {concert?.status}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#F5F3FA] leading-tight">
                {concert?.title}
              </h1>

              {/* Schedule & Location */}
              <div className="grid gap-3 sm:grid-cols-2 pt-1">
                <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#17151F] p-3 shadow-xs">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#706B7C]">
                      TANGGAL & WAKTU
                    </span>
                    <p className="text-xs font-bold text-[#F5F3FA] truncate">
                      {formatDate(concert?.concert_date, true)}
                    </p>
                    {concert?.concert_time && (
                      <p className="text-[11px] text-[#A8A3B3] flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#A8A3B3]" />
                        {formatTime(concert.concert_time)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#17151F] p-3 shadow-xs">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#706B7C]">
                      LOKASI ARENA
                    </span>
                    <p className="text-xs font-bold text-[#F5F3FA] truncate">
                      {venueName}
                    </p>
                    <p className="text-[11px] text-[#A8A3B3] truncate">
                      {venueCity}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {concert?.description && (
              <div className="space-y-1.5 border-b border-white/[0.08] pb-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  About This Event
                </h3>
                <p className="text-xs sm:text-sm text-[#A8A3B3] leading-relaxed whitespace-pre-line">
                  {concert.description}
                </p>
              </div>
            )}

            {/* Ticket Tier Selection */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-violet-400" />
                  <h3 className="text-base font-bold text-[#F5F3FA] tracking-tight">
                    Pilih Kategori & Tier Tiket
                  </h3>
                </div>

                {allTicketsSoldOut && (
                  <span className="text-xs font-bold text-rose-400 bg-rose-950/40 border border-rose-500/30 px-2.5 py-0.5 rounded-full">
                    Semua Tiket Terjual Habis
                  </span>
                )}
              </div>

              {limitWarning && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-950/40 p-2.5 text-xs text-amber-300 animate-in fade-in duration-150">
                  <Info className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>{limitWarning}</span>
                </div>
              )}

              {/* Tier Cards */}
              <div className="space-y-3">
                {hasTickets ? (
                  concert.ticket_types.map((ticket) => {
                    const stock = Number(ticket.stock) || 0;
                    const sold = Number(ticket.sold) || 0;
                    const available = Math.max(stock - sold, 0);
                    const isSoldOut = available <= 0;
                    const isLowStock = available > 0 && available <= 5;
                    const isSelected = selectedTicketId === ticket.id && !isSoldOut && !isEventCancelled && !isEventCompleted;
                    const qty = quantities[ticket.id] || 1;

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          if (!isSoldOut && !isEventCancelled && !isEventCompleted) {
                            setSelectedTicketId(ticket.id);
                            setLimitWarning("");
                          }
                        }}
                        className={`group relative overflow-hidden rounded-2xl border transition-all duration-200 p-4 ${isSoldOut || isEventCancelled || isEventCompleted
                          ? "border-white/[0.05] bg-[#111018] opacity-50 cursor-not-allowed"
                          : isSelected
                            ? "border-violet-500 bg-violet-950/30 ring-2 ring-violet-500/30 shadow-md shadow-violet-950/30 cursor-pointer"
                            : "border-white/[0.08] bg-[#17151F] hover:border-violet-500/40 hover:shadow-xs cursor-pointer"
                          }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                          {/* Info */}
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <div
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${isSelected
                                  ? "bg-violet-600 border-violet-600 text-white"
                                  : "border-white/20 bg-white/[0.06]"
                                  }`}
                              >
                                {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                              </div>

                              <h4 className="text-sm font-bold text-[#F5F3FA] truncate">
                                {ticket.name}
                              </h4>

                              {isSoldOut ? (
                                <span className="rounded-md bg-rose-950/60 text-rose-300 border border-rose-500/30 px-2 py-0.5 text-[10px] font-bold uppercase">
                                  SOLD OUT
                                </span>
                              ) : isLowStock ? (
                                <span className="rounded-md bg-amber-950/60 text-amber-300 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold uppercase animate-pulse">
                                  Sisa {available} Tiket! (Almost Sold Out)
                                </span>
                              ) : (
                                <span className="rounded-md bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold uppercase">
                                  {available} Tiket Tersedia
                                </span>
                              )}
                            </div>

                            <p className="text-base font-black text-[#F5F3FA]">
                              {formatCurrency(ticket.price)}
                            </p>

                            {/* Stock progress */}
                            <div className="pt-1 max-w-xs">
                              <div className="flex items-center justify-between text-[10px] text-[#A8A3B3] mb-0.5">
                                <span>Tersedia: {available}</span>
                                <span>Total Kuota: {stock}</span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${isLowStock
                                    ? "bg-amber-500"
                                    : "bg-gradient-to-r from-violet-600 to-fuchsia-600"
                                    }`}
                                  style={{
                                    width: `${stock > 0 ? (available / stock) * 100 : 0}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Quantity Selector */}
                          {!isSoldOut && isSelected && !isEventCancelled && !isEventCompleted && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-2.5 shrink-0 rounded-xl bg-[#111018] border border-white/[0.08] p-1.5 shadow-xs"
                            >
                              <span className="text-xs font-semibold text-[#A8A3B3] pl-1">
                                Qty:
                              </span>
                              <div className="flex items-center rounded-lg bg-[#17151F] p-0.5 border border-white/[0.08]">
                                <button
                                  type="button"
                                  onClick={() => handleQtyChange(ticket.id, -1, available)}
                                  disabled={qty <= 1}
                                  className="rounded p-1 text-[#F5F3FA] hover:bg-white/[0.08] disabled:opacity-30 cursor-pointer shadow-xs transition-colors"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="w-7 text-center text-xs font-bold text-[#F5F3FA]">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQtyChange(ticket.id, 1, available)}
                                  disabled={qty >= available || qty >= 5}
                                  className="rounded p-1 text-[#F5F3FA] hover:bg-white/[0.08] disabled:opacity-30 cursor-pointer shadow-xs transition-colors"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          )}

                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-2xl border border-white/[0.08] bg-[#17151F] p-6 text-center text-[#A8A3B3] text-xs shadow-xs">
                    Informasi tier tiket konser ini belum dibuka oleh promotor.
                  </div>
                )}
              </div>
            </div>

            {/* ORDER SUMMARY (DESKTOP STICKY) */}
            {selectedTicket && !isEventCancelled && !isEventCompleted && (
              <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-5 shadow-2xl space-y-3.5">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-violet-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                      Ringkasan Pemesanan
                    </h4>
                  </div>
                  <span className="text-xs font-bold text-violet-300 bg-violet-950/50 border border-violet-500/30 px-2 py-0.5 rounded">
                    {selectedTicket.name} ({selectedQty}x)
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-[#A8A3B3]">
                  <div className="flex justify-between">
                    <span>Harga Satuan:</span>
                    <span className="font-semibold text-[#F5F3FA]">{formatCurrency(selectedTicket.price)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jumlah Tiket:</span>
                    <span className="font-semibold text-[#F5F3FA]">{selectedQty} Tiket</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Biaya Layanan Platform:</span>
                    <span className="text-emerald-400 font-bold">Gratis (Rp 0)</span>
                  </div>
                  <div className="border-t border-white/[0.06] pt-2.5 flex justify-between items-center text-sm">
                    <span className="font-bold text-[#F5F3FA]">Grand Total:</span>
                    <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                </div>

                {/* Buy Button */}
                <button
                  type="button"
                  onClick={handleBuy}
                  disabled={buying || allTicketsSoldOut}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {buying ? (
                    <span>Memproses Transaksi...</span>
                  ) : allTicketsSoldOut ? (
                    <span>Tiket Habis Terjual</span>
                  ) : (
                    <>
                      <span>Lanjutkan ke Pembayaran</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}

          </div>

        </div>

      </main>

      {/* MOBILE STICKY BOTTOM DRAWER */}
      {selectedTicket && !isEventCancelled && !isEventCompleted && (
        <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-white/[0.08] bg-[#111018]/95 backdrop-blur-2xl p-3.5 shadow-2xl">
          <div className="flex items-center justify-between gap-4 max-w-lg mx-auto">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#A8A3B3] block">
                Total ({selectedQty}x {selectedTicket.name})
              </span>
              <p className="text-base font-black text-[#F5F3FA]">
                {formatCurrency(subtotal)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleBuy}
              disabled={buying || allTicketsSoldOut}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 active:scale-98 transition-all disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {buying ? <span>Memproses...</span> : <span>Beli Tiket</span>}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default ConcertDetail;