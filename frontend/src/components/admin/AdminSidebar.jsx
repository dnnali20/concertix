import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Music,
  Mic2,
  Tags,
  MapPin,
  Ticket,
  CreditCard,
  LogOut,
  ArrowLeft,
} from "lucide-react";

function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Konser", href: "/admin/concerts", icon: Music },
    { name: "Artis & Musisi", href: "/admin/artists", icon: Mic2 },
    { name: "Kategori Genre", href: "/admin/categories", icon: Tags },
    { name: "Lokasi Venue", href: "/admin/venues", icon: MapPin },
    { name: "Tipe & Kuota Tiket", href: "/admin/ticket-types", icon: Ticket },
    { name: "Verifikasi Pembayaran", href: "/admin/payments", icon: CreditCard },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside className="flex h-screen w-64 flex-col justify-between border-r border-white/[0.08] bg-[#111018] p-5 shadow-2xl">
      
      {/* Header */}
      <div className="space-y-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 font-black text-white text-sm shadow-md shadow-violet-600/30">
            C
          </div>
          <div>
            <span className="text-base font-black tracking-tight text-[#F5F3FA]">
              CONCERT<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">IX</span>
            </span>
            <span className="block text-[8px] font-extrabold uppercase tracking-widest text-violet-400">
              ADMIN CONTROL
            </span>
          </div>
        </Link>

        {/* Nav */}
        <nav className="space-y-1">
          {navigation.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-violet-950/50 text-violet-300 border border-violet-500/30 shadow-sm shadow-violet-950/40"
                    : "text-[#A8A3B3] hover:bg-white/[0.04] hover:text-[#F5F3FA]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    active ? "text-violet-400" : "text-[#706B7C] group-hover:text-violet-300"
                  }`}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Actions */}
      <div className="space-y-1.5 border-t border-white/[0.06] pt-4">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#A8A3B3] hover:bg-white/[0.04] hover:text-[#F5F3FA] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Website</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-950/40 transition-colors text-left cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar (Logout)</span>
        </button>
      </div>

    </aside>
  );
}

export default AdminSidebar;