import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  ArrowRight,
  ArrowLeft,
  Calendar,
  MapPin,
  AlertCircle,
  ShoppingBag,
  CreditCard,
  Sparkles,
} from "lucide-react";
import api from "../services/api";
import Badge from "../components/Badge";
import Footer from "../components/Footer";
import EmptyState from "../components/EmptyState";
import ImageWithFallback from "../components/ImageWithFallback";
import { formatCurrency, formatDate } from "../utils/formatters";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let ignore = false;
    const getOrders = async () => {
      try {
        const response = await api.get("/orders");
        if (!ignore) {
          setOrders(response.data.data || []);
        }
      } catch (err) {
        console.error("GET ORDERS ERROR:", err);
        if (!ignore) {
          setError(
            err.response?.data?.message || "Gagal mengambil data riwayat pesanan tiket."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    getOrders();
    return () => {
      ignore = true;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    if (statusFilter === "paid") {
      return orders.filter((o) => o.payment_status === "paid");
    }
    if (statusFilter === "pending") {
      return orders.filter((o) => o.payment_status !== "paid" && o.status !== "cancelled");
    }
    if (statusFilter === "cancelled") {
      return orders.filter((o) => o.status === "cancelled" || o.payment_status === "rejected");
    }
    return orders;
  }, [orders, statusFilter]);

  return (
    <div className="min-h-screen bg-[#0B0A10] text-[#F5F3FA] selection:bg-violet-600 selection:text-white">
      
      {/* BREADCRUMB */}
      <div className="border-b border-white/[0.08] bg-[#111018]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A8A3B3] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <span className="text-xs font-bold uppercase tracking-wider text-violet-300 bg-violet-950/50 px-3 py-0.5 rounded-full border border-violet-500/30">
            DIGITAL TICKET WALLET
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-6">
        
        {/* Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>MY CONCERTIX ACCOUNT</span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-[#F5F3FA]">
              Tiket & Riwayat Pesanan
            </h1>
            <p className="mt-0.5 text-xs text-[#A8A3B3]">
              Manage your concert tickets and bookings.
            </p>
          </div>

          <Link
            to="/#explore"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 transition-all self-start sm:self-auto"
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>Beli Tiket Konser Lain</span>
          </Link>
        </div>

        {/* STATUS FILTER PILLS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: "all", label: "Semua Pesanan", count: orders.length },
            {
              id: "paid",
              label: "E-Ticket Aktif (Lunas)",
              count: orders.filter((o) => o.payment_status === "paid").length,
            },
            {
              id: "pending",
              label: "Menunggu Pembayaran",
              count: orders.filter((o) => o.payment_status !== "paid" && o.status !== "cancelled").length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-600/30"
                  : "border border-white/[0.08] bg-[#17151F] text-[#A8A3B3] hover:border-violet-500/40 hover:text-white shadow-xs"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  statusFilter === tab.id ? "bg-white/20 text-white" : "bg-white/[0.06] text-[#706B7C]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* ERROR ALERT */}
        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300 flex items-center gap-3">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* ORDERS LIST */}
        {loading ? (
          <div className="space-y-3.5 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-36 rounded-2xl bg-[#1D1A27] skeleton-shimmer-dark border border-white/[0.08]"
              />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={
              statusFilter === "paid"
                ? "Belum ada tiket aktif"
                : statusFilter === "pending"
                ? "Tidak ada tagihan tertunda"
                : "Belum ada riwayat pesanan"
            }
            description={
              statusFilter === "all"
                ? "Anda belum pernah memesan tiket. Jelajahi katalog konser terbaik kami sekarang!"
                : "Tidak ada transaksi tiket dalam kategori ini."
            }
            actionText="Jelajahi Konser"
            onAction={() => (window.location.href = "/#explore")}
          />
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const firstItem = order.order_items?.[0];
              const concert = firstItem?.ticket_types?.concerts;
              const concertTitle = concert?.title || "Concert Event";
              const concertVenue = concert?.venues?.name || "Stadion";
              const concertDate = concert?.concert_date;
              const concertPoster = concert?.poster;

              const totalQuantity = (order.order_items || []).reduce(
                (sum, item) => sum + (Number(item.quantity) || 1),
                0
              );

              const isPaid = order.payment_status === "paid";

              return (
                <div
                  key={order.id}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#17151F] p-4 sm:p-5 shadow-lg transition-all duration-300 hover:border-violet-500/40 hover:shadow-violet-950/20"
                >
                  <div className="grid gap-4 md:grid-cols-12 md:items-center">
                    
                    {/* Poster Thumbnail */}
                    <div className="md:col-span-3 flex items-center gap-3">
                      <div className="relative aspect-[4/5] w-20 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-[#111018] border border-white/[0.08]">
                        <ImageWithFallback
                          src={concertPoster}
                          alt={concertTitle}
                          fallbackType="poster"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="md:hidden flex-1 min-w-0">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-violet-300 bg-violet-950/50 px-2 py-0.5 rounded border border-violet-500/30">
                          ORDER #{order.id}
                        </span>
                        <h2 className="mt-1 text-sm font-bold text-[#F5F3FA] truncate">
                          {concertTitle}
                        </h2>
                        <p className="text-xs text-[#A8A3B3]">
                          {totalQuantity} Tiket
                        </p>
                      </div>
                    </div>

                    {/* Event Info */}
                    <div className="md:col-span-5 space-y-2">
                      <div className="hidden md:flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-violet-300 bg-violet-950/50 px-2 py-0.5 rounded border border-violet-500/30">
                          ORDER #{order.id}
                        </span>
                        <span className="text-[#706B7C]">•</span>
                        <span className="text-xs font-semibold text-[#A8A3B3]">
                          {formatDate(order.created_at)}
                        </span>
                      </div>

                      <div className="hidden md:block">
                        <h2 className="text-base font-bold text-[#F5F3FA] tracking-tight group-hover:text-violet-300 transition-colors truncate">
                          {concertTitle}
                        </h2>
                      </div>

                      <div className="space-y-0.5 text-xs text-[#A8A3B3]">
                        {concertDate && (
                          <div className="flex items-center gap-1.5 font-semibold text-violet-400">
                            <Calendar className="h-3.5 w-3.5 text-violet-400" />
                            <span>{formatDate(concertDate, true)}</span>
                          </div>
                        )}
                        {concertVenue && (
                          <div className="flex items-center gap-1.5 text-[#A8A3B3]">
                            <MapPin className="h-3.5 w-3.5 text-[#706B7C]" />
                            <span className="truncate">{concertVenue}</span>
                          </div>
                        )}
                      </div>

                      {/* Items */}
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {order.order_items?.map((item) => (
                          <span
                            key={item.id}
                            className="rounded-md bg-[#1D1A27] border border-white/[0.08] px-2 py-0.5 text-[11px] font-semibold text-[#F5F3FA]"
                          >
                            {item.quantity}x {item.ticket_types?.name || "Tier Pass"}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Status & Action */}
                    <div className="md:col-span-4 flex flex-col md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-white/[0.06] pt-3 md:pt-0 md:pl-5">
                      
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={order.status?.toLowerCase()}>
                          {order.status || "Pending"}
                        </Badge>
                        <Badge variant={order.payment_status?.toLowerCase()}>
                          {order.payment_status || "Unpaid"}
                        </Badge>
                      </div>

                      <div className="md:text-right">
                        <span className="text-[10px] uppercase font-bold text-[#706B7C]">
                          Total
                        </span>
                        <p className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">
                          {formatCurrency(order.total_price)}
                        </p>
                      </div>

                      <Link
                        to={`/orders/${order.id}`}
                        className={`w-full md:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-98 ${
                          isPaid
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-950/40"
                            : "bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-violet-950/40 hover:brightness-110"
                        }`}
                      >
                        {isPaid ? (
                          <>
                            <Ticket className="h-3.5 w-3.5" />
                            <span>Buka E-Ticket</span>
                          </>
                        ) : (
                          <>
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Bayar & Upload Resi</span>
                          </>
                        )}
                        <ArrowRight className="h-3 w-3" />
                      </Link>

                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default Orders;