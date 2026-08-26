import { useEffect, useState } from "react";
import { Ticket, Plus, Search, Edit2, Trash2, X, AlertCircle } from "lucide-react";
import api from "../../services/api";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useToast } from "../../context/useToast";
import { formatCurrency } from "../../utils/formatters";

function AdminTicketTypes() {
  const toast = useToast();

  const [ticketTypes, setTicketTypes] = useState([]);
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" });

  const [form, setForm] = useState({
    concert_id: "",
    name: "",
    price: "",
    stock: "",
  });

  useEffect(() => {
    let ignore = false;
    const fetchData = async () => {
      try {
        const [ticketResponse, concertResponse] = await Promise.all([
          api.get("/ticket-types"),
          api.get("/concerts"),
        ]);
        if (!ignore) {
          setTicketTypes(ticketResponse.data.data || []);
          setConcerts(concertResponse.data.data || []);
        }
      } catch (err) {
        console.error("FETCH TICKET TYPES ERROR:", err);
        if (!ignore) {
          setError(err.response?.data?.message || "Gagal mengambil data tiket.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const resetForm = () => {
    setForm({ concert_id: "", name: "", price: "", stock: "" });
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleEdit = (ticket) => {
    setForm({
      concert_id: ticket.concert_id || "",
      name: ticket.name || "",
      price: ticket.price || "",
      stock: ticket.stock || "",
    });
    setEditingId(ticket.id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.concert_id || !form.name || !form.price || !form.stock) {
      toast.error("Mohon lengkapi semua kolom bertanda bintang (*).");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        concert_id: Number(form.concert_id),
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (editingId) {
        await api.put(`/ticket-types/${editingId}`, payload);
        toast.success("Tier tiket berhasil diperbarui!");
      } else {
        await api.post("/ticket-types", payload);
        toast.success("Tier tiket baru berhasil ditambahkan!");
      }

      resetForm();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("SAVE TICKET ERROR:", err);
      const errMsg = err.response?.data?.message || "Gagal menyimpan tier tiket.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (ticket) => {
    setDeleteModal({ isOpen: true, id: ticket.id, name: ticket.name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return;
    try {
      setDeleting(true);
      await api.delete(`/ticket-types/${deleteModal.id}`);
      toast.success(`Tier tiket "${deleteModal.name}" berhasil dihapus.`);
      setDeleteModal({ isOpen: false, id: null, name: "" });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("DELETE TICKET ERROR:", err);
      toast.error(err.response?.data?.message || "Gagal menghapus tier tiket.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredTickets = ticketTypes.filter((t) => {
    const keyword = search.toLowerCase();
    const name = (t.name || "").toLowerCase();
    const concertTitle = (t.concerts?.title || "").toLowerCase();
    return name.includes(keyword) || concertTitle.includes(keyword);
  });

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-400">
            <Ticket className="h-3.5 w-3.5" />
            <span>TICKET INVENTORY & QUOTA</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[#F5F3FA]">
            Kelola Tipe & Kuota Tiket
          </h1>
          <p className="mt-1 text-xs text-[#A8A3B3]">
            Buka tier festival/VIP, tentukan harga tiket dalam Rupiah, dan pantau sisa kuota.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm && !editingId) {
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 transition-all self-start sm:self-auto cursor-pointer"
        >
          {showForm && !editingId ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showForm && !editingId ? "Tutup Form" : "Tambah Tier Tiket"}</span>
        </button>
      </div>

      {/* ERROR ALERT */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* FORM */}
      {showForm && (
        <div className="rounded-[32px] border border-white/[0.08] bg-[#17151F] p-6 sm:p-8 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-6">
            <h2 className="text-lg font-black text-[#F5F3FA]">
              {editingId ? "Edit Tier Tiket" : "Tambah Tier Tiket Baru"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1.5 text-[#A8A3B3] hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Pilih Konser Terkait *
                </label>
                <select
                  value={form.concert_id}
                  onChange={(e) => setForm({ ...form, concert_id: e.target.value })}
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                >
                  <option value="">Pilih Konser</option>
                  {concerts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Nama Tier / Kategori Seat *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. VIP Center / Festival A / Tribune"
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Harga Tiket (Rp) *
                </label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 750000"
                  required
                  min="0"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Kuota Total Stok Tiket *
                </label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="e.g. 500"
                  required
                  min="1"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-xl border border-white/[0.08] bg-[#1D1A27] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F3FA] hover:bg-[#252132]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110"
              >
                {saving ? "Menyimpan..." : editingId ? "Perbarui Tier" : "Simpan Tier"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONTROLS */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#706B7C]" />
          <input
            type="text"
            placeholder="Cari tier atau nama konser..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-[#17151F] pl-10 pr-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 shadow-xs"
          />
        </div>
        <div className="text-xs text-[#A8A3B3] font-medium">
          Total: <span className="font-bold text-[#F5F3FA]">{filteredTickets.length}</span> Tier Tiket
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#1D1A27] text-[#A8A3B3] uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Konser</th>
                <th className="px-6 py-4">Nama Tier</th>
                <th className="px-6 py-4">Harga Satuan</th>
                <th className="px-6 py-4">Status Kuota</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[#A8A3B3]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#706B7C]">
                    Memuat data tier tiket...
                  </td>
                </tr>
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#706B7C]">
                    Tidak ada tier tiket ditemukan.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => {
                  const stock = Number(t.stock) || 0;
                  const sold = Number(t.sold) || 0;
                  const available = Math.max(stock - sold, 0);

                  return (
                    <tr key={t.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-4 font-bold text-[#F5F3FA] max-w-xs truncate">
                        {t.concerts?.title || `Konser #${t.concert_id}`}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-violet-300">{t.name}</span>
                      </td>
                      <td className="px-6 py-4 font-bold text-[#F5F3FA]">
                        {formatCurrency(t.price)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold text-[#F5F3FA]">
                            {available} / {stock} sisa ({sold} terjual)
                          </span>
                          <div className="h-1.5 w-28 rounded-full bg-white/[0.06] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600"
                              style={{ width: `${stock > 0 ? (available / stock) * 100 : 0}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(t)}
                            className="rounded-lg p-2 text-violet-400 hover:bg-violet-950/40"
                            title="Edit Tier"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClick(t)}
                            className="rounded-lg p-2 text-rose-400 hover:bg-rose-950/40"
                            title="Hapus Tier"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Hapus Tier Tiket"
        description={`Apakah Anda yakin ingin menghapus tier tiket "${deleteModal.name}"?`}
        confirmText="Hapus Tier"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, name: "" })}
      />
    </div>
  );
}

export default AdminTicketTypes;