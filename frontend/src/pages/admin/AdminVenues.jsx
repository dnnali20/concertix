import { useEffect, useState } from "react";
import { MapPin, Plus, Search, Edit2, Trash2, X, AlertCircle } from "lucide-react";
import api from "../../services/api";
import ImageWithFallback from "../../components/ImageWithFallback";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useToast } from "../../context/useToast";

function AdminVenues() {
  const toast = useToast();

  const [venues, setVenues] = useState([]);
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
    name: "",
    city: "",
    address: "",
    image: "",
  });

  useEffect(() => {
    let ignore = false;
    const fetchVenues = async () => {
      try {
        const response = await api.get("/venues");
        if (!ignore) {
          setVenues(response.data.data || []);
        }
      } catch (err) {
        console.error("FETCH VENUES ERROR:", err);
        if (!ignore) {
          setError(err.response?.data?.message || "Gagal mengambil data venue.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchVenues();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const resetForm = () => {
    setForm({ name: "", city: "", address: "", image: "" });
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleEdit = (venue) => {
    setForm({
      name: venue.name || "",
      city: venue.city || "",
      address: venue.address || "",
      image: venue.image || "",
    });
    setEditingId(venue.id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.city) {
      toast.error("Nama venue dan kota wajib diisi!");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.put(`/venues/${editingId}`, form);
        toast.success("Venue berhasil diperbarui!");
      } else {
        await api.post("/venues", form);
        toast.success("Venue baru berhasil ditambahkan!");
      }

      resetForm();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("SAVE VENUE ERROR:", err);
      const errMsg = err.response?.data?.message || "Gagal menyimpan data venue.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (venue) => {
    setDeleteModal({ isOpen: true, id: venue.id, name: venue.name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return;
    try {
      setDeleting(true);
      await api.delete(`/venues/${deleteModal.id}`);
      toast.success(`Venue "${deleteModal.name}" berhasil dihapus.`);
      setDeleteModal({ isOpen: false, id: null, name: "" });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("DELETE VENUE ERROR:", err);
      toast.error(err.response?.data?.message || "Gagal menghapus venue.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredVenues = venues.filter(
    (v) =>
      (v.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (v.city || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-400">
            <MapPin className="h-3.5 w-3.5" />
            <span>ARENA & VENUE DIRECTORY</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[#F5F3FA]">
            Kelola Lokasi Venue
          </h1>
          <p className="mt-1 text-xs text-[#A8A3B3]">
            Tambah stadion, gedung konser, kota penyelenggaraan, dan alamat lengkap.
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
          <span>{showForm && !editingId ? "Tutup Form" : "Tambah Venue Baru"}</span>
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
              {editingId ? "Edit Data Venue" : "Tambah Venue Baru"}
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
                  Nama Arena / Stadion *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Stadion Utama Gelora Bung Karno"
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Kota Penyelenggaraan *
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Jakarta Pusat"
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Alamat Lengkap
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Jl. Pintu Satu Senayan, Gelora, Kecamatan Tanah Abang..."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  URL Foto Venue
                </label>
                <input
                  type="text"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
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
                {saving ? "Menyimpan..." : editingId ? "Perbarui Venue" : "Simpan Venue"}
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
            placeholder="Cari venue atau kota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-[#17151F] pl-10 pr-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 shadow-xs"
          />
        </div>
        <div className="text-xs text-[#A8A3B3] font-medium">
          Total: <span className="font-bold text-[#F5F3FA]">{filteredVenues.length}</span> Venue
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#1D1A27] text-[#A8A3B3] uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Venue & Lokasi</th>
                <th className="px-6 py-4">Kota</th>
                <th className="px-6 py-4">Alamat</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[#A8A3B3]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-[#706B7C]">
                    Memuat data venue...
                  </td>
                </tr>
              ) : filteredVenues.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-[#706B7C]">
                    Tidak ada venue ditemukan.
                  </td>
                </tr>
              ) : (
                filteredVenues.map((v) => (
                  <tr key={v.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#111018]">
                          <ImageWithFallback
                            src={v.image}
                            alt={v.name}
                            fallbackType="venue"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-[#F5F3FA] text-sm">{v.name}</p>
                          <p className="text-[10px] text-[#706B7C]">ID: #{v.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-violet-950/50 border border-violet-500/30 px-2.5 py-0.5 text-xs font-bold text-violet-300">
                        <MapPin className="h-3 w-3" />
                        {v.city}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate text-[#A8A3B3]">
                      {v.address || "-"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(v)}
                          className="rounded-lg p-2 text-violet-400 hover:bg-violet-950/40"
                          title="Edit Venue"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(v)}
                          className="rounded-lg p-2 text-rose-400 hover:bg-rose-950/40"
                          title="Hapus Venue"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Hapus Data Venue"
        description={`Apakah Anda yakin ingin menghapus venue "${deleteModal.name}"?`}
        confirmText="Hapus Venue"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, name: "" })}
      />
    </div>
  );
}

export default AdminVenues;