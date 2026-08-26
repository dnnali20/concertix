import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  LayoutDashboard,
  Music,
  Mic2,
  Tags,
  MapPin,
  Ticket,
  CreditCard,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import AdminSidebar from "./AdminSidebar";

function AdminLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Retrieve admin user details from session
  let user = null;
  try {
    const raw = sessionStorage.getItem("user") || localStorage.getItem("user");
    if (raw) user = JSON.parse(raw);
  } catch {
    user = null;
  }

  const adminName = user?.name || "Administrator";
  const adminEmail = user?.email || "admin@concertix.id";
  const userInitial = adminName.charAt(0).toUpperCase();

  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Konser", href: "/admin/concerts", icon: Music },
    { name: "Artis", href: "/admin/artists", icon: Mic2 },
    { name: "Kategori", href: "/admin/categories", icon: Tags },
    { name: "Venue", href: "/admin/venues", icon: MapPin },
    { name: "Tiket", href: "/admin/ticket-types", icon: Ticket },
    { name: "Verifikasi Pembayaran", href: "/admin/payments", icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-[#0B0A10] text-[#F5F3FA] flex selection:bg-violet-600 selection:text-white">
      
      {/* DESKTOP SIDEBAR */}
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen">
        <AdminSidebar />
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 bg-[#111018] border-r border-white/[0.08] h-full p-5 shadow-2xl flex flex-col justify-between animate-in slide-in-from-left duration-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-base font-black text-[#F5F3FA]">
                  CONCERT<span className="text-violet-400">IX</span> ADMIN
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-[#A8A3B3] hover:text-white cursor-pointer"
                  aria-label="Tutup menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {navigation.map((item) => {
                  const active = location.pathname === item.href;
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-colors ${
                        active
                          ? "bg-violet-950/50 text-violet-300 border border-violet-500/30 shadow-xs"
                          : "text-[#A8A3B3] hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/[0.06]">
              <div className="flex items-center gap-2.5 rounded-xl bg-[#17151F] border border-white/[0.08] p-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-violet-600 to-fuchsia-600 text-xs font-bold text-white">
                  {userInitial}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-[#F5F3FA] truncate">{adminName}</p>
                  <p className="text-[10px] text-[#A8A3B3] truncate">{adminEmail}</p>
                </div>
              </div>

              <Link
                to="/"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#17151F] border border-white/[0.08] p-2.5 text-xs font-bold text-[#F5F3FA] hover:bg-[#1D1A27]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Kembali ke Website</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* DESKTOP TOP BAR */}
        <header className="sticky top-0 z-30 hidden lg:flex items-center justify-between border-b border-white/[0.08] bg-[#111018]/85 px-8 py-3.5 backdrop-blur-xl">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-violet-950/40 border border-violet-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
              <ShieldCheck className="h-3 w-3 text-violet-400" />
              <span>SUPERADMIN ACCESS</span>
            </span>
          </div>

          {/* Admin Profile Chip */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-bold text-[#F5F3FA] leading-tight">{adminName}</p>
              <p className="text-[10px] text-[#A8A3B3] leading-tight">{adminEmail}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-fuchsia-600 font-bold text-white text-xs shadow-xs">
              {userInitial}
            </div>
          </div>
        </header>

        {/* MOBILE HEADER */}
        <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-white/[0.08] bg-[#111018]/90 px-4 py-2.5 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-xl border border-white/[0.08] bg-[#17151F] p-1.5 text-[#F5F3FA] shadow-xs cursor-pointer"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>

          <span className="text-sm font-black text-[#F5F3FA]">
            CONCERT<span className="text-violet-400">IX</span> ADMIN
          </span>

          <Link
            to="/"
            className="rounded-lg p-1.5 text-xs font-bold text-[#A8A3B3] hover:text-white"
          >
            Web
          </Link>
        </header>

        {/* BODY */}
        <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

    </div>
  );
}

export default AdminLayout;