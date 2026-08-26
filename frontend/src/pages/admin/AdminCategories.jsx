import { useEffect, useState } from "react";
import { Tags, Plus, Search, Edit2, Trash2, X, AlertCircle } from "lucide-react";
import api from "../../services/api";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useToast } from "../../context/useToast";

function AdminCategories() {
  const toast = useToast();

  const [categories, setCategories] = useState([]);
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
    description: "",
  });

  useEffect(() => {
    let ignore = false;
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        if (!ignore) {
          setCategories(response.data.data || []);
        }
      } catch (err) {
        console.error("FETCH CATEGORIES ERROR:", err);
        if (!ignore) {
          setError(err.response?.data?.message || "Gagal mengambil kategori genre.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchCategories();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const resetForm = () => {
    setForm({ name: "", description: "" });
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleEdit = (category) => {
    setForm({
      name: category.name || "",
      description: category.description || "",
    });
    setEditingId(category.id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) {
      toast.error("Nama kategori wajib diisi!");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        toast.success("Kategori berhasil diperbarui!");
      } else {
        await api.post("/categories", form);
        toast.success("Kategori baru berhasil ditambahkan!");
      }

      resetForm();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("SAVE CATEGORY ERROR:", err);
      const errMsg = err.response?.data?.message || "Gagal menyimpan kategori.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (category) => {
    setDeleteModal({ isOpen: true, id: category.id, name: category.name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return;
    try {
      setDeleting(true);
      await api.delete(`/categories/${deleteModal.id}`);
      toast.success(`Kategori "${deleteModal.name}" berhasil dihapus.`);
      setDeleteModal({ isOpen: false, id: null, name: "" });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("DELETE CATEGORY ERROR:", err);
      toast.error(err.response?.data?.message || "Gagal menghapus kategori.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredCategories = categories.filter((c) =>
    (c.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-400">
            <Tags className="h-3.5 w-3.5" />
            <span>GENRE TAXONOMY</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[#F5F3FA]">
            Kategori Genre Musik
          </h1>
          <p className="mt-1 text-xs text-[#A8A3B3]">
            Kelola kategori konser seperti Rock, Pop, Jazz, Electronic, dll.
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
          <span>{showForm && !editingId ? "Tutup Form" : "Tambah Kategori"}</span>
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
              {editingId ? "Edit Kategori" : "Tambah Kategori Baru"}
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
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                Nama Genre / Kategori *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Rock / Metal / Indie"
                required
                className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                Deskripsi
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Deskripsi kategori musik..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
              />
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
                {saving ? "Menyimpan..." : editingId ? "Perbarui Kategori" : "Simpan Kategori"}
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
            placeholder="Cari kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-[#17151F] pl-10 pr-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 shadow-xs"
          />
        </div>
        <div className="text-xs text-[#A8A3B3] font-medium">
          Total: <span className="font-bold text-[#F5F3FA]">{filteredCategories.length}</span> Kategori
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#1D1A27] text-[#A8A3B3] uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Nama Kategori</th>
                <th className="px-6 py-4">Deskripsi</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[#A8A3B3]">
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-[#706B7C]">
                    Memuat kategori...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-[#706B7C]">
                    Tidak ada kategori ditemukan.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-violet-950/50 border border-violet-500/30 px-3 py-1 text-xs font-bold text-violet-300">
                        {cat.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#A8A3B3]">{cat.description || "-"}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(cat)}
                          className="rounded-lg p-2 text-violet-400 hover:bg-violet-950/40"
                          title="Edit Kategori"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(cat)}
                          className="rounded-lg p-2 text-rose-400 hover:bg-rose-950/40"
                          title="Hapus Kategori"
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
        title="Hapus Kategori Genre"
        description={`Apakah Anda yakin ingin menghapus kategori "${deleteModal.name}"?`}
        confirmText="Hapus Kategori"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, name: "" })}
      />
    </div>
  );
}

export default AdminCategories;