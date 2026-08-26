import { useEffect, useState } from "react";
import {
  Music,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";
import api from "../../services/api";
import ImageWithFallback from "../../components/ImageWithFallback";
import Badge from "../../components/Badge";
import ConfirmationModal from "../../components/ConfirmationModal";
import { useToast } from "../../context/useToast";
import { formatDate } from "../../utils/formatters";

function AdminConcerts() {
  const toast = useToast();

  const [concerts, setConcerts] = useState([]);
  const [artists, setArtists] = useState([]);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, title: "" });

  const [form, setForm] = useState({
    category_id: "",
    artist_id: "",
    venue_id: "",
    title: "",
    poster: "",
    description: "",
    concert_date: "",
    concert_time: "",
    status: "upcoming",
  });

  useEffect(() => {
    let ignore = false;
    const fetchConcerts = async () => {
      try {
        const [
          concertResponse,
          artistResponse,
          categoryResponse,
          venueResponse,
        ] = await Promise.all([
          api.get("/concerts"),
          api.get("/artists"),
          api.get("/categories"),
          api.get("/venues"),
        ]);

        if (!ignore) {
          setConcerts(concertResponse.data.data || []);
          setArtists(artistResponse.data.data || []);
          setCategories(categoryResponse.data.data || []);
          setVenues(venueResponse.data.data || []);
        }
      } catch (err) {
        console.error("FETCH ADMIN CONCERTS ERROR:", err);
        if (!ignore) {
          setError(
            err.response?.data?.message || "Gagal mengambil data konser."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchConcerts();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  const resetForm = () => {
    setForm({
      category_id: "",
      artist_id: "",
      venue_id: "",
      title: "",
      poster: "",
      description: "",
      concert_date: "",
      concert_time: "",
      status: "upcoming",
    });
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleEdit = (concert) => {
    setForm({
      category_id: concert.category_id || "",
      artist_id: concert.artist_id || "",
      venue_id: concert.venue_id || "",
      title: concert.title || "",
      poster: concert.poster || "",
      description: concert.description || "",
      concert_date: concert.concert_date ? concert.concert_date.split("T")[0] : "",
      concert_time: concert.concert_time || "",
      status: concert.status || "upcoming",
    });
    setEditingId(concert.id);
    setShowForm(true);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.artist_id || !form.category_id || !form.venue_id || !form.concert_date) {
      toast.error("Mohon lengkapi semua kolom bertanda bintang (*).");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        category_id: Number(form.category_id),
        artist_id: Number(form.artist_id),
        venue_id: Number(form.venue_id),
        title: form.title,
        poster: form.poster,
        description: form.description,
        concert_date: form.concert_date,
        concert_time: form.concert_time,
        status: form.status,
      };

      if (editingId) {
        await api.put(`/concerts/${editingId}`, payload);
        toast.success("Data konser berhasil diperbarui!");
      } else {
        await api.post("/concerts", payload);
        toast.success("Konser baru berhasil ditambahkan!");
      }

      resetForm();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("SAVE CONCERT ERROR:", err);
      const errMsg = err.response?.data?.message || "Gagal menyimpan data konser.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (concert) => {
    setDeleteModal({
      isOpen: true,
      id: concert.id,
      title: concert.title,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return;

    try {
      setDeleting(true);
      await api.delete(`/concerts/${deleteModal.id}`);
      toast.success(`Konser "${deleteModal.title}" berhasil dihapus.`);
      setDeleteModal({ isOpen: false, id: null, title: "" });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("DELETE CONCERT ERROR:", err);
      toast.error(err.response?.data?.message || "Gagal menghapus konser.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredConcerts = concerts.filter((concert) => {
    const keyword = search.toLowerCase();
    const title = concert.title?.toLowerCase() || "";
    const artist = concert.artists?.name?.toLowerCase() || "";
    const venue = concert.venues?.name?.toLowerCase() || "";
    return (
      title.includes(keyword) ||
      artist.includes(keyword) ||
      venue.includes(keyword)
    );
  });

  return (
    <div className="space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-400">
            <Music className="h-3.5 w-3.5" />
            <span>CONCERT DIRECTORY</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-[#F5F3FA]">
            Kelola Event Konser
          </h1>
          <p className="mt-1 text-xs text-[#A8A3B3]">
            Tambah, perbarui jadwal, ubah poster, dan atur status konser.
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
          <span>{showForm && !editingId ? "Tutup Form" : "Tambah Konser Baru"}</span>
        </button>
      </div>

      {/* ERROR ALERT */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* FORM SECTION */}
      {showForm && (
        <div className="rounded-[32px] border border-white/[0.08] bg-[#17151F] p-6 sm:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4 mb-6">
            <h2 className="text-lg font-black text-[#F5F3FA]">
              {editingId ? "Edit Data Konser" : "Tambah Konser Baru"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1.5 text-[#A8A3B3] hover:bg-white/[0.06] hover:text-white transition-colors"
              aria-label="Tutup formulir"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              
              {/* Title */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Judul Konser *
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Coldplay: Music of the Spheres World Tour"
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              {/* Artist Select */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Pilih Artis / Musisi *
                </label>
                <select
                  name="artist_id"
                  value={form.artist_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                >
                  <option value="">Pilih Artis</option>
                  {artists.map((artist) => (
                    <option key={artist.id} value={artist.id}>
                      {artist.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Select */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Kategori Genre *
                </label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Venue Select */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Lokasi Venue / Stadion *
                </label>
                <select
                  name="venue_id"
                  value={form.venue_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                >
                  <option value="">Pilih Lokasi</option>
                  {venues.map((venue) => (
                    <option key={venue.id} value={venue.id}>
                      {venue.name} ({venue.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Select */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Status Event
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="selling_fast">Selling Fast</option>
                  <option value="sold_out">Sold Out</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Tanggal Konser *
                </label>
                <input
                  type="date"
                  name="concert_date"
                  value={form.concert_date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              {/* Time */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Waktu / Jam Dimulai
                </label>
                <input
                  type="text"
                  name="concert_time"
                  value={form.concert_time}
                  onChange={handleChange}
                  placeholder="e.g. 19:30 WIB"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              {/* Poster URL */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  URL Poster Gambar Konser
                </label>
                <input
                  type="text"
                  name="poster"
                  value={form.poster}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/... atau URL file poster"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

              {/* Description */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                  Deskripsi & Informasi Konser
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Tuliskan deskripsi informasi konser, guest star, ketentuan seat, dll..."
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] px-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>

            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-white/[0.06] pt-4">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-xl border border-white/[0.08] bg-[#1D1A27] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F3FA] hover:bg-[#252132] cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 transition-all disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Menyimpan..." : editingId ? "Perbarui Konser" : "Simpan Konser"}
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
            placeholder="Cari judul, artis, venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-[#17151F] pl-10 pr-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 shadow-xs"
          />
        </div>

        <div className="text-xs text-[#A8A3B3] font-medium">
          Total: <span className="font-bold text-[#F5F3FA]">{filteredConcerts.length}</span> Konser
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#1D1A27] text-[#A8A3B3] uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Event Konser</th>
                <th className="px-6 py-4">Artis / Musisi</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Jadwal & Venue</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[#A8A3B3]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#706B7C]">
                    Memuat data konser...
                  </td>
                </tr>
              ) : filteredConcerts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[#706B7C]">
                    Tidak ada data konser yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredConcerts.map((concert) => (
                  <tr
                    key={concert.id}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    {/* Thumbnail & Title */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-[#111018]">
                          <ImageWithFallback
                            src={concert.poster}
                            alt={concert.title}
                            fallbackType="poster"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#F5F3FA] text-sm truncate max-w-xs">
                            {concert.title}
                          </p>
                          <p className="text-[10px] text-[#706B7C]">
                            ID: #{concert.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Artist */}
                    <td className="px-6 py-4 font-semibold text-[#F5F3FA]">
                      {concert.artists?.name || "-"}
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-white/[0.06] border border-white/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase text-[#A8A3B3]">
                        {concert.categories?.name || "-"}
                      </span>
                    </td>

                    {/* Date & Venue */}
                    <td className="px-6 py-4 space-y-0.5">
                      <p className="font-bold text-[#F5F3FA]">
                        {formatDate(concert.concert_date)}
                      </p>
                      <p className="text-[11px] text-[#A8A3B3] truncate max-w-[180px]">
                        {concert.venues?.name || "-"} ({concert.venues?.city || "-"})
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <Badge variant={concert.status?.toLowerCase()}>
                        {concert.status}
                      </Badge>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(concert)}
                          className="rounded-lg p-2 text-violet-400 hover:bg-violet-950/40 transition-colors cursor-pointer"
                          title="Edit Konser"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(concert)}
                          className="rounded-lg p-2 text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Hapus Konser"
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

      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        title="Hapus Event Konser"
        description={`Apakah Anda yakin ingin menghapus konser "${deleteModal.title}"? Seluruh tier tiket terkait akan dinonaktifkan.`}
        confirmText="Hapus Konser"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, title: "" })}
      />

    </div>
  );
}

export default AdminConcerts;