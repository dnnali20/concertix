import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Ticket,
  Calendar,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Zap,
  RotateCcw,
  Building2,
  X,
  Compass,
  Music,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";
import ConcertCard from "../components/ConcertCard";
import CategoryCard from "../components/CategoryCard";
import VenueCard from "../components/VenueCard";
import ImageWithFallback from "../components/ImageWithFallback";
import Footer from "../components/Footer";
import ConcertGridSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { formatCurrency, formatDate } from "../utils/formatters";

function Home() {
  const [concerts, setConcerts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Fetch home data with in-place retry support
  useEffect(() => {
    let ignore = false;
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        setError("");

        const [concertsRes, categoriesRes, venuesRes] = await Promise.all([
          api.get("/concerts"),
          api.get("/categories"),
          api.get("/venues"),
        ]);

        if (!ignore) {
          const rawConcerts = concertsRes.data.data || [];
          const rawCategories = categoriesRes.data.data || [];
          const rawVenues = venuesRes.data.data || [];

          setConcerts(rawConcerts);
          setVenues(rawVenues);

          // Build dynamic category list with event count
          const dynamicCategories = [
            { id: "all", name: "Semua Genre", count: rawConcerts.length },
            ...rawCategories.map((c) => ({
              ...c,
              count: rawConcerts.filter(
                (item) => item.category_id === c.id || item.categories?.name === c.name
              ).length,
            })),
          ];
          setCategories(dynamicCategories);
        }
      } catch (err) {
        console.error("FETCH HOME DATA ERROR:", err);
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Gagal memuat katalog konser. Pastikan koneksi internet atau server backend aktif."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchHomeData();
    return () => {
      ignore = true;
    };
  }, [refreshKey]);

  // Filter logic: Search + Category Filter
  const filteredConcerts = useMemo(() => {
    return concerts.filter((c) => {
      const keyword = search.trim().toLowerCase();
      const matchSearch =
        !keyword ||
        c.title?.toLowerCase().includes(keyword) ||
        c.artists?.name?.toLowerCase().includes(keyword) ||
        c.venues?.name?.toLowerCase().includes(keyword) ||
        c.venues?.city?.toLowerCase().includes(keyword);

      const matchCategory =
        selectedCategory === "All" ||
        selectedCategory === "Semua Genre" ||
        c.categories?.name === selectedCategory ||
        String(c.category_id) === String(selectedCategory);

      return matchSearch && matchCategory;
    });
  }, [concerts, search, selectedCategory]);

  // Featured spotlight concert
  const featuredConcert = useMemo(() => {
    if (concerts.length === 0) return null;
    const upcoming = concerts.find((c) => c.status === "upcoming" || c.status === "selling_fast");
    return upcoming || concerts[0];
  }, [concerts]);

  const featuredLowestPrice = useMemo(() => {
    if (!featuredConcert?.ticket_types || featuredConcert.ticket_types.length === 0) return null;
    return Math.min(...featuredConcert.ticket_types.map((t) => Number(t.price) || 0));
  }, [featuredConcert]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
  };

  const handleRetry = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-[#0B0A10] text-[#F5F3FA] selection:bg-violet-600 selection:text-white">
      
      {/* =========================================================
          SECTION 1: HERO SECTION (DARK MODERN PREMIUM)
          ========================================================= */}
      <section className="relative overflow-hidden pt-6 pb-12 lg:pt-14 lg:pb-20 border-b border-white/[0.08] bg-gradient-to-b from-[#111018] via-[#0B0A10] to-[#0B0A10]">
        
        {/* Soft Ambient Radial Glows */}
        <div className="absolute top-0 left-1/4 -translate-y-1/2 h-96 w-96 rounded-full bg-violet-600/10 blur-[130px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 h-96 w-96 rounded-full bg-fuchsia-600/08 blur-[140px] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            
            {/* Left Column Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              
              {/* Badge Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-950/40 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-violet-300 shadow-xs backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                <span>OFFICIAL TICKETING PLATFORM 2026</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl text-[#F5F3FA] leading-[1.15]">
                Your next{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400">
                  unforgettable
                </span>{" "}
                concert.
              </h1>

              {/* Subtitle */}
              <p className="max-w-xl text-xs sm:text-sm text-[#A8A3B3] leading-relaxed">
                Pesan tiket konser resmi musisi dunia dan tanah air dengan garansi 100% valid. Nikmati proses transaksi secepat kilat dan langsung dapatkan e-ticket ber-barcode.
              </p>

              {/* Search Bar */}
              <div className="relative max-w-lg">
                <div className="relative flex items-center rounded-2xl border border-white/[0.08] bg-[#17151F] p-1.5 shadow-xl transition-all focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/20">
                  <Search className="ml-3 h-4 w-4 text-[#706B7C] shrink-0" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari konser, artis, kota, venue..."
                    className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-[#F5F3FA] placeholder:text-[#706B7C] outline-none"
                    aria-label="Cari konser atau artis"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="mr-2 rounded-lg p-1 text-[#A8A3B3] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                      aria-label="Hapus pencarian"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <a
                    href="#explore"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/30 hover:brightness-110 active:scale-98 transition-all shrink-0 cursor-pointer"
                  >
                    <span>Cari</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/25 hover:-translate-y-0.5 active:scale-98 transition-all cursor-pointer"
                >
                  <Compass className="h-4 w-4" />
                  <span>Explore Concerts</span>
                </a>
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#17151F] hover:bg-[#1D1A27] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F5F3FA] shadow-xs hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <Ticket className="h-4 w-4 text-violet-400" />
                  <span>My Orders</span>
                </Link>
              </div>

              {/* Stats Counters */}
              <div className="pt-3 flex flex-wrap items-center gap-4 sm:gap-6 border-t border-white/[0.08]">
                <div className="flex items-center gap-3 rounded-2xl bg-[#17151F] border border-white/[0.08] p-2.5 pr-4 shadow-xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                    <Music className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-lg font-black text-[#F5F3FA] leading-none">
                      {loading ? "..." : `${concerts.length}+`}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3] mt-0.5">
                      Concerts
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-[#17151F] border border-white/[0.08] p-2.5 pr-4 shadow-xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-lg font-black text-[#F5F3FA] leading-none">
                      {loading ? "..." : `${venues.length}+`}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3] mt-0.5">
                      Venues
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-[#17151F] border border-white/[0.08] p-2.5 pr-4 shadow-xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-lg font-black text-[#F5F3FA] leading-none">100%</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#A8A3B3] mt-0.5">
                      Official
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {/* Right: Featured Concert Showcase Card */}
            <div className="lg:col-span-5 relative">
              {featuredConcert ? (
                <div className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] p-3.5 shadow-2xl transition-all duration-300 hover:shadow-violet-950/40 hover:border-violet-500/40 hover:-translate-y-1">
                  
                  {/* Poster Showcase */}
                  <div className="relative aspect-[4/5] sm:aspect-[16/11] w-full overflow-hidden rounded-2xl bg-[#111018]">
                    <ImageWithFallback
                      src={featuredConcert.poster}
                      alt={featuredConcert.title}
                      fallbackType="poster"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                    <div className="absolute top-3 left-3 z-10">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                        <Sparkles className="h-3 w-3" />
                        <span>FEATURED EVENT</span>
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 z-10 space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
                        <Calendar className="h-3.5 w-3.5 text-violet-300" />
                        <span>{formatDate(featuredConcert.concert_date)}</span>
                        <span>•</span>
                        <MapPin className="h-3.5 w-3.5 text-fuchsia-300" />
                        <span className="truncate">{featuredConcert.venues?.name || "Stadion"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Info */}
                  <div className="p-2.5 pt-3.5 space-y-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-violet-400">
                        {featuredConcert.categories?.name || "CONCERT"}
                      </span>
                      <h2 className="text-lg font-bold text-[#F5F3FA] tracking-tight group-hover:text-violet-300 transition-colors truncate">
                        {featuredConcert.title}
                      </h2>
                      {featuredConcert.artists?.name && (
                        <p className="text-xs text-[#A8A3B3]">
                          Featuring: <span className="font-semibold text-white">{featuredConcert.artists.name}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#706B7C]">
                          Mulai dari
                        </span>
                        <p className="text-sm font-black text-[#F5F3FA]">
                          {featuredLowestPrice ? formatCurrency(featuredLowestPrice) : "Tersedia"}
                        </p>
                      </div>

                      <Link
                        to={`/concert/${featuredConcert.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 transition-all active:scale-98"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        <span>Beli Tiket</span>
                      </Link>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="h-72 rounded-3xl bg-[#17151F] border border-white/[0.08] flex items-center justify-center text-[#706B7C] text-xs">
                  Memuat konser pilihan...
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================
          SECTION 2: WHY CONCERTIX
          ========================================================= */}
      <section className="py-12 md:py-16 border-b border-white/[0.08] bg-[#111018] relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="text-center space-y-1.5 max-w-xl mx-auto">
            <h2 className="text-2xl font-bold text-[#F5F3FA] tracking-tight">
              Kenapa Memilih <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">Concertix</span>?
            </h2>
            <p className="text-xs text-[#A8A3B3]">
              Platform pemesanan tiket konser musik resmi dengan standar keamanan perbankan dan keaslian 100%.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-violet-950/30 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F5F3FA]">
                  Easy Ticketing
                </h3>
                <p className="mt-1 text-xs text-[#A8A3B3] leading-relaxed">
                  Pilih tier tempat duduk, tentukan jumlah tiket, dan selesaikan pesanan dalam 3 langkah mudah.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-emerald-950/30 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F5F3FA]">
                  Secure Payment
                </h3>
                <p className="mt-1 text-xs text-[#A8A3B3] leading-relaxed">
                  Dukungan pembayaran multi-channel transfer bank resmi dan e-wallet dengan verifikasi aman.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/[0.08] bg-[#17151F] p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-amber-950/30 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F5F3FA]">
                  Fast Experience
                </h3>
                <p className="mt-1 text-xs text-[#A8A3B3] leading-relaxed">
                  E-ticket langsung tersimpan di akun Anda dan siap di-scan saat memasuki gate arena konser.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================
          SECTION 3: EXPLORE & FILTER CONCERTS
          ========================================================= */}
      <section id="explore" className="py-12 md:py-16 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-400">
                <Compass className="h-3.5 w-3.5" />
                <span>EXPLORE</span>
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-[#F5F3FA]">
                Find your next event
              </h2>
              <p className="mt-0.5 text-xs text-[#A8A3B3]">
                Jelajahi konser musik pilihan yang tersedia. ({filteredConcerts.length} konser aktif)
              </p>
            </div>

            {(search || selectedCategory !== "All") && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#17151F] px-3 py-1.5 text-xs font-bold text-[#F5F3FA] hover:bg-[#1D1A27] shadow-xs self-start sm:self-auto cursor-pointer transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#A8A3B3]" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>

          {/* Category Chips Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isSelected =
                selectedCategory === cat.name ||
                (selectedCategory === "All" && cat.name === "Semua Genre");

              return (
                <CategoryCard
                  key={cat.id || cat.name}
                  category={cat}
                  isActive={isSelected}
                  count={cat.count}
                  onClick={() => setSelectedCategory(cat.name === "Semua Genre" ? "All" : cat.name)}
                />
              );
            })}
          </div>

          {/* ERROR ALERT WITH RETRY */}
          {error && (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-xs text-rose-300 flex items-center justify-between gap-4">
              <span>{error}</span>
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

          {/* CONCERT GRID (3 Columns Desktop, 2 Tablet, 1 Mobile) */}
          {loading ? (
            <ConcertGridSkeleton count={6} />
          ) : filteredConcerts.length === 0 ? (
            <EmptyState
              title="Tidak ada konser ditemukan"
              description={`Tidak ada hasil untuk kategori "${selectedCategory}"${search ? ` atau pencarian "${search}"` : ""}. Silakan reset filter untuk melihat semua event.`}
              onAction={resetFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredConcerts.map((concert) => (
                <ConcertCard key={concert.id} concert={concert} />
              ))}
            </div>
          )}

        </div>
      </section>

      {/* =========================================================
          SECTION 4: POPULAR VENUES
          ========================================================= */}
      {venues.length > 0 && (
        <section className="py-12 md:py-16 border-t border-white/[0.08] bg-[#111018]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="border-b border-white/[0.08] pb-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-400">
                <Building2 className="h-3.5 w-3.5" />
                <span>TOP CONCERT ARENAS</span>
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#F5F3FA]">
                Arena & Stadion Populer
              </h2>
              <p className="mt-0.5 text-xs text-[#A8A3B3]">
                Tempat penyelenggaraan konser berskala nasional & internasional.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {venues.slice(0, 6).map((venue) => {
                const count = concerts.filter(
                  (c) => c.venue_id === venue.id || c.venues?.name === venue.name
                ).length;

                return (
                  <VenueCard
                    key={venue.id}
                    venue={venue}
                    count={count}
                    onSelect={() => {
                      setSearch(venue.name);
                      const el = document.getElementById("explore");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================
          SECTION 5: CTA BANNER (DARK SURFACE WITH VIOLET GLOW)
          ========================================================= */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#17151F] p-8 sm:p-12 text-center shadow-2xl text-white">
            
            {/* Subtle glow blur inside */}
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-purple-600/15 to-fuchsia-600/10 pointer-events-none" />

            <div className="relative z-10 mx-auto max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-950/50 border border-violet-500/30 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>OFFICIAL ACCESS</span>
              </span>

              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-white">
                Your next concert starts here.
              </h2>

              <p className="text-xs text-[#A8A3B3] leading-relaxed max-w-lg mx-auto">
                Daftar akun sekarang untuk mendapatkan notifikasi jadwal tour musisi dunia dan akses tiket presale resmi.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="#explore"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Explore Events</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  to="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-white/[0.08] bg-[#1D1A27] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#F5F3FA] hover:bg-[#252132] transition-colors cursor-pointer"
                >
                  Daftar Akun Baru
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default Home;
