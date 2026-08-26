import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Copy,
  Check,
  ShieldCheck,
  Ticket,
  Compass,
} from "lucide-react";
import api from "../services/api";
import ImageWithFallback from "../components/ImageWithFallback";
import Badge from "../components/Badge";
import Footer from "../components/Footer";
import CheckoutSteps from "../components/CheckoutSteps";
import DigitalTicket from "../components/DigitalTicket";
import { formatCurrency, formatDate } from "../utils/formatters";
import { useToast } from "../context/useToast";

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("transfer_bank");
  const [paymentProof, setPaymentProof] = useState("");
  const [paying, setPaying] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  useEffect(() => {
    let ignore = false;
    const getOrder = async () => {
      try {
        const response = await api.get(`/orders/${id}`);
        if (!ignore) {
          setOrder(response.data.data);
        }
      } catch (err) {
        console.error("GET ORDER DETAIL ERROR:", err);
        if (!ignore) {
          if (err.response?.status === 401) {
            toast.error("Sesi telah berakhir. Silakan masuk kembali.");
            navigate("/login");
          } else {
            setError(
              err.response?.data?.message || "Gagal mengambil detail order."
            );
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    getOrder();
    return () => {
      ignore = true;
    };
  }, [id, navigate, toast]);

  const handleCopyBank = () => {
    try {
      navigator.clipboard.writeText("872099881234");
      setCopiedBank(true);
      toast.info("Nomor rekening BCA berhasil disalin!");
      setTimeout(() => setCopiedBank(false), 2500);
    } catch {
      toast.info("Rekening: 872099881234 (BCA)");
    }
  };

  const handleCopyOrderId = () => {
    try {
      navigator.clipboard.writeText(String(order?.id || id));
      setCopiedOrderId(true);
      toast.info(`Order ID #${order?.id || id} berhasil disalin!`);
      setTimeout(() => setCopiedOrderId(false), 2500);
    } catch {
      toast.info(`Order ID: #${order?.id || id}`);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!paymentProof) {
      toast.error("Harap masukkan URL bukti pembayaran / transfer!");
      return;
    }

    try {
      setPaying(true);
      setError("");

      await api.post("/payments", {
        order_id: Number(id),
        payment_method: paymentMethod,
        payment_proof: paymentProof,
      });

      toast.success("Bukti pembayaran berhasil dikirim! Menunggu verifikasi admin.");

      // Refresh order from server (source of truth)
      const refreshResponse = await api.get(`/orders/${id}`);
      setOrder(refreshResponse.data.data);
    } catch (err) {
      console.error("PAYMENT ERROR:", err);
      if (err.response?.status === 401) {
        toast.error("Sesi login telah berakhir. Silakan masuk kembali.");
        navigate("/login");
      } else {
        const errMsg =
          err.response?.data?.message || "Gagal mengirim bukti pembayaran.";
        setError(errMsg);
        toast.error(errMsg);
      }
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0A10] py-12">
        <div className="mx-auto max-w-4xl px-4 space-y-6 animate-pulse">
          <div className="h-5 w-32 rounded bg-[#1D1A27] skeleton-shimmer-dark" />
          <div className="h-56 rounded-3xl bg-[#17151F] border border-white/[0.08]" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#0B0A10] py-20">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-8 shadow-md space-y-4">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
            <h2 className="text-lg font-bold text-[#F5F3FA]">
              {error || "Order Tidak Ditemukan"}
            </h2>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Riwayat Pesanan</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPaid = order.payment_status === "paid";
  const hasProof = Boolean(order.payments && order.payments.length > 0 && order.payments[0]?.payment_proof);
  const firstItem = order.order_items?.[0];
  const concert = firstItem?.ticket_types?.concerts;

  return (
    <div className="min-h-screen bg-[#0B0A10] text-[#F5F3FA] selection:bg-violet-600 selection:text-white">
      
      {/* BREADCRUMB */}
      <div className="border-b border-white/[0.08] bg-[#111018]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A8A3B3] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke My Orders</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyOrderId}
            className="inline-flex items-center gap-1.5 text-xs font-black text-violet-300 bg-violet-950/50 hover:bg-violet-950/80 px-3 py-0.5 rounded-full border border-violet-500/30 uppercase cursor-pointer transition-colors"
            title="Salin Order ID"
          >
            <span>INVOICE #{order.id}</span>
            {copiedOrderId ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 text-[#A8A3B3]" />}
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
        
        {/* STEPS INDICATOR */}
        <CheckoutSteps currentStep={isPaid ? 3 : 2} />

        {/* STATUS HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-violet-400">
                TRANSACTION DETAILS
              </span>
              <span className="text-[#706B7C]">•</span>
              <span className="text-xs text-[#A8A3B3]">
                {formatDate(order.created_at, true)}
              </span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-[#F5F3FA]">
              {isPaid ? "E-Ticket Resmi Anda Telah Siap! 🎉" : `Pesanan Tiket #${order.id}`}
            </h1>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Badge variant={order.status?.toLowerCase()}>
              Order: {order.status}
            </Badge>
            <Badge variant={order.payment_status?.toLowerCase()}>
              Payment: {order.payment_status}
            </Badge>
          </div>
        </div>

        {/* ORDER PROGRESSION TIMELINE */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-4 sm:p-5 shadow-sm">
          <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
            {/* Step 1 */}
            <div className="flex flex-col items-center space-y-1.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white font-bold text-xs shadow-xs">
                <Check className="h-4 w-4 stroke-[3]" />
              </div>
              <span className="text-xs font-bold text-[#F5F3FA]">Pesanan Dibuat</span>
              <span className="text-[10px] text-[#A8A3B3] hidden sm:block">Tiket berhasil di-reserve</span>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center space-y-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full font-bold text-xs shadow-xs ${
                  isPaid || hasProof
                    ? "bg-emerald-600 text-white"
                    : "bg-violet-950/60 text-violet-300 border border-violet-500/40 animate-pulse"
                }`}
              >
                {isPaid || hasProof ? <Check className="h-4 w-4 stroke-[3]" /> : "2"}
              </div>
              <span className="text-xs font-bold text-[#F5F3FA]">
                {hasProof || isPaid ? "Bukti Terkirim" : "Menunggu Bayar"}
              </span>
              <span className="text-[10px] text-[#A8A3B3] hidden sm:block">
                {hasProof || isPaid ? "Sedang diverifikasi" : "Transfer & upload resi"}
              </span>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center space-y-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full font-bold text-xs shadow-xs ${
                  isPaid
                    ? "bg-emerald-600 text-white"
                    : "bg-white/[0.06] text-[#706B7C] border border-white/[0.08]"
                }`}
              >
                {isPaid ? <Check className="h-4 w-4 stroke-[3]" /> : "3"}
              </div>
              <span className="text-xs font-bold text-[#F5F3FA]">E-Ticket Aktif</span>
              <span className="text-[10px] text-[#A8A3B3] hidden sm:block">Barcode gate scan</span>
            </div>
          </div>
        </div>

        {/* ERROR ALERT */}
        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* IF PAID: DIGITAL PASSES */}
        {isPaid ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Success Banner */}
            <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-[#17151F] to-[#111018] p-6 sm:p-8 text-center shadow-xl space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-xs mb-2">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-[#F5F3FA]">
                Pembayaran Telah Terverifikasi Resmi
              </h2>
              <p className="text-xs text-[#A8A3B3] max-w-md mx-auto leading-relaxed">
                Terima kasih! Tiket konser Anda sudah aktif. Simpan barcode tiket digital di bawah ini untuk ditunjukkan kepada petugas di arena konser.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D1A27] border border-white/[0.08] px-4 py-2 text-xs font-bold text-[#F5F3FA] hover:bg-[#252132] transition-colors shadow-xs"
                >
                  <Ticket className="h-4 w-4 text-violet-400" />
                  <span>Lihat Semua Tiket Saya</span>
                </Link>
                <Link
                  to="/#explore"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all"
                >
                  <Compass className="h-4 w-4" />
                  <span>Jelajahi Konser Lain</span>
                </Link>
              </div>
            </div>

            {/* List of Digital Pass Cards */}
            <div className="space-y-4">
              <h3 className="text-center text-xs font-bold uppercase tracking-widest text-violet-400">
                DIGITAL CONCERT PASS ({order.order_items?.length || 1} Kategori)
              </h3>

              <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2">
                {order.order_items?.map((item) => (
                  <DigitalTicket key={item.id} order={order} item={item} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* IF UNPAID: REVIEW & PAYMENT SUBMISSION */
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            
            {/* LEFT: ORDER BREAKDOWN */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* Event Card */}
              {concert && (
                <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#17151F] p-3.5 shadow-sm">
                  <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#111018]">
                    <ImageWithFallback
                      src={concert.poster}
                      alt={concert.title}
                      fallbackType="poster"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-violet-400">
                      KONSER PILIHAN
                    </span>
                    <h3 className="text-sm font-bold text-[#F5F3FA] truncate">
                      {concert.title}
                    </h3>
                    <p className="text-xs text-[#A8A3B3]">
                      {formatDate(concert.concert_date)} • {concert.venues?.name || "Stadion"}
                    </p>
                  </div>
                </div>
              )}

              {/* Order Items Table */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Rincian Tiket Dipesan
                </h3>

                <div className="divide-y divide-white/[0.06]">
                  {order.order_items?.map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-[#F5F3FA] text-sm">
                          {item.ticket_types?.name || "Tier Ticket"}
                        </p>
                        <p className="text-[#A8A3B3]">
                          {item.quantity} Tiket × {formatCurrency(item.price)}
                        </p>
                      </div>
                      <span className="font-black text-[#F5F3FA] text-sm">
                        {formatCurrency(Number(item.price || 0) * Number(item.quantity || 1))}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Total Billing */}
                <div className="border-t border-white/[0.06] pt-3 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#A8A3B3] uppercase">
                      Total Pembayaran
                    </span>
                    <p className="text-xs text-emerald-400 font-semibold">
                      Bebas Biaya Layanan Platform
                    </p>
                  </div>
                  <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">
                    {formatCurrency(order.total_price)}
                  </span>
                </div>
              </div>

              {/* Trust Box */}
              <div className="rounded-xl border border-white/[0.08] bg-[#17151F] p-3.5 flex items-center gap-3 text-xs text-[#A8A3B3] shadow-xs">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Transaksi Anda terlindungi enkripsi 256-bit dan diverifikasi langsung oleh promotor.</span>
              </div>

            </div>

            {/* RIGHT: PAYMENT SUBMISSION */}
            <div className="lg:col-span-5 space-y-5">
              
              <div className="rounded-2xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-white/[0.06] pb-2.5">
                  <Sparkles className="h-4 w-4 text-violet-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                    Instruksi Pembayaran
                  </h3>
                </div>

                {/* Bank Account Card */}
                <div className="rounded-xl border border-violet-500/30 bg-violet-950/30 p-3.5 space-y-2.5">
                  <span className="text-xs font-bold text-[#F5F3FA] block">
                    Rekening Resmi Pembayaran:
                  </span>
                  
                  <div className="rounded-lg bg-[#111018] p-3 border border-white/[0.08] shadow-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#F5F3FA]">Bank BCA</span>
                      <button
                        type="button"
                        onClick={handleCopyBank}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-300 hover:bg-violet-500/20 px-2 py-0.5 rounded cursor-pointer transition-colors"
                      >
                        {copiedBank ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedBank ? "Tersalin" : "Salin Rekening"}</span>
                      </button>
                    </div>

                    <p className="font-mono text-base font-black text-[#F5F3FA] tracking-wider">
                      8720-9988-1234
                    </p>
                    <p className="text-[11px] text-[#A8A3B3]">
                      a.n. <strong className="text-[#F5F3FA]">PT CONCERTIX INDONESIA</strong>
                    </p>
                  </div>
                </div>

                {/* Proof Form */}
                <form onSubmit={handlePayment} className="space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#F5F3FA]">
                      Metode Pembayaran
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-3 py-2 text-xs text-[#F5F3FA] outline-none focus:border-violet-500 focus:ring-3 focus:ring-violet-500/20"
                    >
                      <option value="transfer_bank">Transfer Bank (BCA / Mandiri / BNI)</option>
                      <option value="e_wallet">E-Wallet (GoPay / OVO / Dana)</option>
                      <option value="qris">QRIS Standar</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#F5F3FA]">
                      URL Bukti Transfer / Resi Pembayaran *
                    </label>
                    <input
                      type="text"
                      value={paymentProof}
                      onChange={(e) => setPaymentProof(e.target.value)}
                      placeholder="https://images.unsplash.com/... atau URL foto resi"
                      required
                      className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-3 py-2 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-3 focus:ring-violet-500/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={paying}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {paying ? (
                      <span>Mengirim Bukti...</span>
                    ) : (
                      <>
                        <span>Kirim & Konfirmasi Pembayaran</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

              </div>

              {/* SLA */}
              <div className="rounded-xl border border-white/[0.08] bg-[#17151F] p-3.5 text-xs text-[#A8A3B3] shadow-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#F5F3FA]">
                  <Clock className="h-3.5 w-3.5 text-violet-400" />
                  <span>Estimasi Verifikasi Cepat</span>
                </div>
                <p className="leading-relaxed text-[11px]">
                  Bukti transfer diverifikasi admin dalam 15–30 menit. Setelah disetujui, barcode e-ticket akan otomatis aktif di halaman ini.
                </p>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default OrderDetail;