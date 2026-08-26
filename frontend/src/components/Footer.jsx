import { Link } from "react-router-dom";
import { ShieldCheck, Zap, Ticket, Heart } from "lucide-react";

function Footer() {
  let user = null;
  try {
    const raw = sessionStorage.getItem("user") || localStorage.getItem("user");
    if (raw) user = JSON.parse(raw);
  } catch {
    user = null;
  }
  const isAdmin = user?.role === "admin";

  return (
    <footer className="border-t border-white/[0.08] bg-[#0B0A10]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
        
        {/* =========================================================
            TRUST PILLARS (DARK THEME)
            ========================================================= */}
        <div className="grid gap-4 sm:grid-cols-3 border-b border-white/[0.08] pb-8">
          <div className="flex items-center gap-3.5 rounded-2xl bg-[#17151F] border border-white/[0.08] p-3.5 shadow-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                100% Official Tickets
              </h4>
              <p className="text-[11px] text-[#A8A3B3]">
                Tiket konser resmi terverifikasi langsung dengan promotor.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-[#17151F] border border-white/[0.08] p-3.5 shadow-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                Instant E-Ticket
              </h4>
              <p className="text-[11px] text-[#A8A3B3]">
                Tiket digital langsung aktif setelah pembayaran dikonfirmasi.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-[#17151F] border border-white/[0.08] p-3.5 shadow-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Ticket className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                QR Code Gate Entry
              </h4>
              <p className="text-[11px] text-[#A8A3B3]">
                Akses masuk arena cepat dan bebas antrean panjang.
              </p>
            </div>
          </div>
        </div>

        {/* =========================================================
            MAIN FOOTER CONTENT
            ========================================================= */}
        <div className="grid gap-8 lg:grid-cols-12">
          
          {/* Brand Info */}
          <div className="lg:col-span-5 space-y-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 font-black text-white text-sm shadow-xs">
                C
              </div>
              <span className="text-base font-black tracking-tight text-[#F5F3FA]">
                CONCERT<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">IX</span>
              </span>
            </Link>
            <p className="text-xs text-[#A8A3B3] leading-relaxed max-w-sm">
              Your gateway to unforgettable events. Platform pemesanan tiket konser musik resmi nomor satu di Indonesia.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-950/50 border border-emerald-500/30 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-2.5">
              <h5 className="font-bold uppercase tracking-wider text-[#F5F3FA] text-[11px]">
                Navigasi
              </h5>
              <ul className="space-y-1.5 text-[#A8A3B3]">
                <li>
                  <Link to="/" className="hover:text-violet-400 transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <a href="/#explore" className="hover:text-violet-400 transition-colors">
                    Explore
                  </a>
                </li>
                <li>
                  <Link to="/orders" className="hover:text-violet-400 transition-colors">
                    My Orders
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h5 className="font-bold uppercase tracking-wider text-[#F5F3FA] text-[11px]">
                Akun & Akses
              </h5>
              <ul className="space-y-1.5 text-[#A8A3B3]">
                <li>
                  <Link to="/login" className="hover:text-violet-400 transition-colors">
                    Masuk Akun
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-violet-400 transition-colors">
                    Daftar Baru
                  </Link>
                </li>
                {isAdmin && (
                  <li>
                    <Link to="/admin" className="text-violet-400 hover:underline font-semibold transition-colors">
                      Panel Admin
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Policy */}
          <div className="lg:col-span-3 space-y-2 text-xs text-[#A8A3B3]">
            <h5 className="font-bold uppercase tracking-wider text-[#F5F3FA] text-[11px]">
              Kebijakan Resmi
            </h5>
            <p className="text-[11px] leading-relaxed">
              Seluruh transaksi diproses menggunakan enkripsi standar industri perbankan nasional. E-ticket non-refundable kecuali terjadi pembatalan oleh promotor.
            </p>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/[0.08] pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#706B7C]">
          <p>© {new Date().getFullYear()} CONCERTIX Inc. All rights reserved.</p>
          <p className="flex items-center gap-1">
            <span>Built with</span>
            <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
            <span>for music lovers in Indonesia</span>
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
