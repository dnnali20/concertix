import { useEffect, useState } from "react";
import {
  CreditCard,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  X,
  AlertCircle,
  Check,
} from "lucide-react";
import api from "../../services/api";
import Badge from "../../components/Badge";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useToast } from "../../context/useToast";
import { formatCurrency, formatDate } from "../../utils/formatters";

function AdminPayments() {
  const toast = useToast();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);

  const [previewProof, setPreviewProof] = useState(null);
  const [actionModal, setActionModal] = useState({
    isOpen: false,
    id: null,
    targetStatus: "",
    orderId: null,
  });

  useEffect(() => {
    let ignore = false;
    const fetchPayments = async () => {
      try {
        const response = await api.get("/payments/admin");
        if (!ignore) {
          setPayments(response.data.data || []);
        }
      } catch (err) {
        console.error("FETCH PAYMENTS ERROR:", err);
        if (!ignore) {
          setError(
            err.response?.data?.message || "Gagal mengambil data verifikasi pembayaran."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchPayments();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const handleActionClick = (payment, status) => {
    setActionModal({
      isOpen: true,
      id: payment.id,
      targetStatus: status,
      orderId: payment.order_id,
    });
  };

  const handleConfirmAction = async () => {
    if (!actionModal.id || !actionModal.targetStatus) return;

    try {
      setUpdating(true);
      await api.put(`/payments/admin/${actionModal.id}/status`, {
        status: actionModal.targetStatus,
      });

      toast.success(
        actionModal.targetStatus === "paid"
          ? "Pembayaran berhasil disetujui! E-ticket pembeli telah aktif."
          : "Pembayaran telah ditolak."
      );

      setActionModal({ isOpen: false, id: null, targetStatus: "", orderId: null });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("UPDATE PAYMENT STATUS ERROR:", err);
      toast.error(
        err.response?.data?.message || "Gagal memperbarui status pembayaran."
      );
    } finally {
      setUpdating(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    const keyword = search.toLowerCase();
    const orderId = String(p.order_id || "");
    const method = (p.payment_method || "").toLowerCase();
    const customer = (p.orders?.users?.name || "").toLowerCase();

    const matchSearch =
      orderId.includes(keyword) ||
      method.includes(keyword) ||
      customer.includes(keyword);

    const matchStatus =
      statusFilter === "all" || p.status === statusFilter;

    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-400">
            <CreditCard className="h-3.5 w-3.5" />
            <span>PAYMENT AUDIT & VERIFICATION</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[#F5F3FA]">
            Verifikasi Pembayaran Tiket
          </h1>
          <p className="mt-1 text-xs text-[#A8A3B3]">
            Periksa bukti transfer bank / e-wallet dan verifikasi pesanan untuk menerbitkan barcode e-ticket.
          </p>
        </div>
      </div>

      {/* ERROR ALERT */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* FILTER PILLS & CONTROLS */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {[
            { id: "all", label: "Semua", count: payments.length },
            {
              id: "pending",
              label: "Menunggu Verifikasi",
              count: payments.filter((p) => p.status === "pending").length,
            },
            {
              id: "paid",
              label: "Lunas (Approved)",
              count: payments.filter((p) => p.status === "paid").length,
            },
            {
              id: "rejected",
              label: "Ditolak",
              count: payments.filter((p) => p.status === "rejected").length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-600/30"
                  : "border border-white/[0.08] bg-[#17151F] text-[#A8A3B3] hover:border-violet-500/40 hover:text-white"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  statusFilter === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-white/[0.06] text-[#706B7C]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#706B7C]" />
          <input
            type="text"
            placeholder="Cari order #, metode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-[#17151F] pl-10 pr-4 py-2 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#1D1A27] text-[#A8A3B3] uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Order ID & Pembeli</th>
                <th className="px-6 py-4">Total Tagihan</th>
                <th className="px-6 py-4">Metode</th>
                <th className="px-6 py-4">Bukti Resi Transfer</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Tindakan Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[#A8A3B3]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#706B7C]">
                    Memuat data pembayaran...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#706B7C]">
                    Tidak ada data pembayaran sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => {
                  const isPending = p.status === "pending";
                  const isPaid = p.status === "paid";

                  return (
                    <tr key={p.id} className="hover:bg-white/[0.03] transition-colors">
                      {/* Order & User */}
                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <span className="font-mono font-bold text-violet-300">
                            ORDER #{p.order_id}
                          </span>
                          <p className="font-bold text-[#F5F3FA]">
                            {p.orders?.users?.name || "Customer"}
                          </p>
                          <p className="text-[10px] text-[#706B7C]">
                            {formatDate(p.created_at, true)}
                          </p>
                        </div>
                      </td>

                      {/* Total */}
                      <td className="px-6 py-4 font-black text-[#F5F3FA] text-sm">
                        {formatCurrency(p.orders?.total_price || 0)}
                      </td>

                      {/* Method */}
                      <td className="px-6 py-4 uppercase font-semibold text-[#A8A3B3]">
                        {p.payment_method || "Transfer Bank"}
                      </td>

                      {/* Proof */}
                      <td className="px-6 py-4">
                        {p.payment_proof ? (
                          <button
                            type="button"
                            onClick={() => setPreviewProof(p.payment_proof)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] border border-white/[0.08] px-2.5 py-1.5 text-xs font-semibold text-violet-300 hover:bg-violet-950/40 transition-colors cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Lihat Bukti Foto</span>
                          </button>
                        ) : (
                          <span className="text-[#706B7C] italic">Tidak ada foto</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <Badge variant={p.status?.toLowerCase()}>{p.status}</Badge>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-right">
                        {isPending ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleActionClick(p, "paid")}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm shadow-emerald-950/40 cursor-pointer"
                              title="Setujui Pembayaran"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Setujui</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleActionClick(p, "rejected")}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600/20 border border-rose-500/30 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                              title="Tolak Pembayaran"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Tolak</span>
                            </button>
                          </div>
                        ) : isPaid ? (
                          <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Terverifikasi</span>
                          </span>
                        ) : (
                          <span className="text-rose-400 font-bold inline-flex items-center gap-1">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Ditolak</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PROOF IMAGE MODAL */}
      {previewProof && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setPreviewProof(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                Bukti Transfer / Resi Pembayaran
              </span>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="rounded-lg p-1 text-[#A8A3B3] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto rounded-2xl bg-[#111018] p-2 flex items-center justify-center">
              <img
                src={previewProof}
                alt="Bukti Transfer"
                className="max-h-[60vh] w-auto rounded-xl object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop";
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION ACTION MODAL */}
      <ConfirmationModal
        isOpen={actionModal.isOpen}
        title={
          actionModal.targetStatus === "paid"
            ? "Setujui Pembayaran Ini?"
            : "Tolak Pembayaran Ini?"
        }
        description={
          actionModal.targetStatus === "paid"
            ? `Konfirmasi pembayaran untuk Order #${actionModal.orderId}. E-ticket dan barcode konser akan langsung aktif untuk pembeli.`
            : `Apakah Anda yakin ingin menolak pembayaran untuk Order #${actionModal.orderId}?`
        }
        confirmText={
          actionModal.targetStatus === "paid" ? "Setujui Pembayaran" : "Tolak Pembayaran"
        }
        confirmVariant={actionModal.targetStatus === "paid" ? "primary" : "danger"}
        loading={updating}
        onConfirm={handleConfirmAction}
        onCancel={() =>
          setActionModal({ isOpen: false, id: null, targetStatus: "", orderId: null })
        }
      />
    </div>
  );
}

export default AdminPayments;