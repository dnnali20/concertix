import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Music,
  Ticket,
  TrendingUp,
  CreditCard,
  Clock,
  ArrowRight,
  Mic2,
  Tags,
  MapPin,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Calendar,
  Eye,
} from "lucide-react";
import api from "../../services/api";
import Badge from "../../components/Badge";
import ImageWithFallback from "../../components/ImageWithFallback";
import { formatCurrency, formatDate } from "../../utils/formatters";

function AdminDashboard() {
  const [concerts, setConcerts] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    const getDashboardData = async () => {
      try {
        setLoading(true);
        setError("");
        const [concertResponse, ticketResponse, paymentResponse] =
          await Promise.all([
            api.get("/concerts"),
            api.get("/ticket-types"),
            api.get("/payments/admin"),
          ]);

        if (!ignore) {
          setConcerts(concertResponse.data.data || []);
          setTickets(ticketResponse.data.data || []);
          setPayments(paymentResponse.data.data || []);
        }
      } catch (err) {
        console.error("ADMIN DASHBOARD ERROR:", err);
        if (!ignore) {
          setError(
            err.response?.data?.message || "Gagal mengambil data dashboard."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    getDashboardData();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const totalConcerts = concerts.length;
  const totalTickets = tickets.length;

  const pendingPayments = payments.filter((p) => p.status === "pending").length;
  const paidPayments = payments.filter((p) => p.status === "paid").length;

  const totalRevenue = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + (Number(p.orders?.total_price) || 0), 0);

  const recentPayments = payments.slice(0, 5);
  const upcomingConcerts = concerts.slice(0, 4);

  const handleRetry = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="space-y-8">
      
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>EXECUTIVE OVERVIEW</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-[#F5F3FA]">
            Admin Management Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-[#A8A3B3]">
            Pantau statistik tiket konser, status verifikasi transaksi, dan kelola data platform.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#17151F] px-3.5 py-2 text-xs font-bold text-[#F5F3FA] hover:bg-[#1D1A27] transition-colors cursor-pointer"
            title="Refresh data"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <Link
            to="/admin/concerts"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 transition-all cursor-pointer"
          >
            <Music className="h-3.5 w-3.5" />
            <span>Tambah Konser</span>
          </Link>
        </div>
      </div>

      {/* ERROR ALERT */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* METRICS STATS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Total Revenue */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm space-y-2.5 hover:border-violet-500/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A8A3B3]">
              Total Revenue
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div>
            <p className="text-xl font-black text-[#F5F3FA]">
              {loading ? "..." : formatCurrency(totalRevenue)}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-400 font-semibold">
              Dari {paidPayments} pembayaran sukses
            </p>
          </div>
        </div>

        {/* Total Concerts */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm space-y-2.5 hover:border-violet-500/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A8A3B3]">
              Konser Aktif
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <Music className="h-4 w-4" />
            </div>
          </div>
          <div>
            <p className="text-xl font-black text-[#F5F3FA]">
              {loading ? "..." : totalConcerts}
            </p>
            <p className="mt-0.5 text-[11px] text-[#A8A3B3]">
              Event konser terdaftar
            </p>
          </div>
        </div>

        {/* Ticket Tiers */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm space-y-2.5 hover:border-violet-500/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A8A3B3]">
              Tipe & Kuota Tiket
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
              <Ticket className="h-4 w-4" />
            </div>
          </div>
          <div>
            <p className="text-xl font-black text-[#F5F3FA]">
              {loading ? "..." : totalTickets}
            </p>
            <p className="mt-0.5 text-[11px] text-[#A8A3B3]">
              Kategori tiket dibuka
            </p>
          </div>
        </div>

        {/* Pending Payments */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 p-5 shadow-sm space-y-2.5 hover:border-amber-500/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Menunggu Verifikasi
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Clock className="h-4 w-4 animate-pulse" />
            </div>
          </div>
          <div>
            <p className="text-xl font-black text-amber-200">
              {loading ? "..." : pendingPayments}
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-amber-300">
              Bukti transfer pending
            </p>
          </div>
        </div>

      </div>

      {/* RECENT PAYMENTS & UPCOMING CONCERTS 2-COLUMNS */}
      <div className="grid gap-6 lg:grid-cols-12">
        
        {/* Recent Transactions Table */}
        <div className="lg:col-span-7 rounded-3xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-violet-400" />
              <h2 className="text-sm font-bold text-[#F5F3FA]">
                Transaksi & Verifikasi Terbaru
              </h2>
            </div>
            <Link
              to="/admin/payments"
              className="text-xs font-bold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1"
            >
              <span>Semua</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[10px] text-[#A8A3B3] uppercase font-bold tracking-wider border-b border-white/[0.06]">
                <tr>
                  <th className="pb-2">Order ID & Pembeli</th>
                  <th className="pb-2">Total</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#706B7C]">
                      Memuat data transaksi...
                    </td>
                  </tr>
                ) : recentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#706B7C]">
                      Belum ada transaksi pembayaran masuk.
                    </td>
                  </tr>
                ) : (
                  recentPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-2.5">
                        <span className="font-mono font-bold text-violet-300 block">
                          #{p.order_id}
                        </span>
                        <span className="text-[#F5F3FA] font-medium truncate block max-w-[140px]">
                          {p.orders?.users?.name || "Customer"}
                        </span>
                      </td>
                      <td className="py-2.5 font-bold text-[#F5F3FA]">
                        {formatCurrency(p.orders?.total_price || 0)}
                      </td>
                      <td className="py-2.5">
                        <Badge variant={p.status?.toLowerCase()} size="sm">
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right">
                        <Link
                          to="/admin/payments"
                          className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] hover:bg-violet-950/40 px-2 py-1 text-[11px] font-semibold text-violet-300 transition-colors"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Audit</span>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Concerts Spotlight */}
        <div className="lg:col-span-5 rounded-3xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-fuchsia-400" />
              <h2 className="text-sm font-bold text-[#F5F3FA]">
                Konser Mendatang
              </h2>
            </div>
            <Link
              to="/admin/concerts"
              className="text-xs font-bold text-fuchsia-400 hover:text-fuchsia-300 inline-flex items-center gap-1"
            >
              <span>Kelola</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <p className="py-6 text-center text-xs text-[#706B7C]">
                Memuat konser...
              </p>
            ) : upcomingConcerts.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#706B7C]">
                Belum ada konser terdaftar.
              </p>
            ) : (
              upcomingConcerts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#1D1A27] p-2.5 hover:border-violet-500/30 transition-all"
                >
                  <div className="h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-[#111018]">
                    <ImageWithFallback
                      src={c.poster}
                      alt={c.title}
                      fallbackType="poster"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-bold text-[#F5F3FA] truncate">
                      {c.title}
                    </h3>
                    <p className="text-[11px] text-[#A8A3B3] truncate">
                      {formatDate(c.concert_date)} • {c.venues?.name || "Stadion"}
                    </p>
                  </div>
                  <Badge variant={c.status?.toLowerCase()} size="sm">
                    {c.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* MODULE SHORTCUTS */}
      <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-6 shadow-sm space-y-5">
        <div className="border-b border-white/[0.06] pb-3">
          <h2 className="text-base font-bold text-[#F5F3FA] tracking-tight">
            Modul Manajemen Data Platform
          </h2>
          <p className="text-xs text-[#A8A3B3]">
            Akses instan ke halaman CRUD platform Concertix.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Manajemen Konser",
              desc: "Tambah jadwal, ganti poster, dan ubah status event.",
              href: "/admin/concerts",
              icon: Music,
              count: `${totalConcerts} Konser`,
              color: "text-violet-400 bg-violet-500/10 border border-violet-500/20",
            },
            {
              title: "Artis & Musisi",
              desc: "Kelola profil musisi, foto artis, dan deskripsi bio.",
              href: "/admin/artists",
              icon: Mic2,
              count: "Direktori Artis",
              color: "text-fuchsia-400 bg-fuchsia-500/10 border border-fuchsia-500/20",
            },
            {
              title: "Kategori Genre",
              desc: "Atur genre musik (Pop, Rock, EDM, Jazz, dll).",
              href: "/admin/categories",
              icon: Tags,
              count: "Genre Filter",
              color: "text-indigo-400 bg-indigo-500/10 border border-indigo-500/20",
            },
            {
              title: "Lokasi & Venue",
              desc: "Atur nama stadion, arena, kota, dan alamat.",
              href: "/admin/venues",
              icon: MapPin,
              count: "Venue Directory",
              color: "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20",
            },
            {
              title: "Tipe & Kuota Tiket",
              desc: "Atur harga tiket Rupiah, kuota stok, dan tier.",
              href: "/admin/ticket-types",
              icon: Ticket,
              count: `${totalTickets} Tipe Tiket`,
              color: "text-cyan-400 bg-cyan-500/10 border border-cyan-500/20",
            },
            {
              title: "Verifikasi Pembayaran",
              desc: "Cek bukti transfer bank / e-wallet dan verifikasi pesanan.",
              href: "/admin/payments",
              icon: CreditCard,
              count: `${pendingPayments} Pending`,
              color: "text-amber-400 bg-amber-500/10 border border-amber-500/20",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.href}
                className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#1D1A27] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/40 hover:bg-[#23202E] hover:shadow-md cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3]">
                      {item.count}
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-[#F5F3FA] group-hover:text-violet-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#A8A3B3] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1 text-xs font-bold text-violet-400">
                  <span>Buka Modul</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;