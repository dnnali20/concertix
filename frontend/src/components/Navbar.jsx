import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Compass,
  ShoppingBag,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Sparkles,
} from "lucide-react";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Authentication State
  const token =
    sessionStorage.getItem("token") || localStorage.getItem("token");
  let user = null;
  try {
    const rawUser =
      sessionStorage.getItem("user") || localStorage.getItem("user");
    if (rawUser) {
      user = JSON.parse(rawUser);
    }
  } catch {
    user = null;
  }

  const isAdmin = user?.role === "admin";

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/" && location.hash !== "#explore";
    }
    return location.pathname.startsWith(path);
  };

  const handleExplore = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const el = document.getElementById("explore");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 200);
    } else {
      const el = document.getElementById("explore");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setProfileOpen(false);
    setMobileOpen(false);
    navigate("/login");
  };

  // Do not render public floating navbar on admin pages
  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <header className="sticky top-0 z-50 w-full glass-nav-dark transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-18 items-center justify-between gap-4">
          
          {/* =========================================================
              LOGO BRANDING (LEFT)
              ========================================================= */}
          <Link
            to="/"
            className="group flex items-center gap-2.5 focus:outline-none"
            aria-label="Concertix Beranda"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 via-purple-600 to-fuchsia-600 shadow-md shadow-violet-600/20 transition-transform duration-200 group-hover:scale-105">
              <span className="font-black text-white text-base">C</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tight text-[#F5F3FA]">
                CONCERT<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">IX</span>
              </span>
              <span className="text-[8px] font-bold tracking-[0.2em] text-[#706B7C] -mt-1 uppercase">
                TICKETING PLATFORM
              </span>
            </div>
          </Link>

          {/* =========================================================
              DESKTOP NAVIGATION (CENTER)
              ========================================================= */}
          <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#17151F]/90 p-1 shadow-sm backdrop-blur-xl">
            <Link
              to="/"
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                isActive("/")
                  ? "bg-[#1D1A27] text-white border border-violet-500/40 shadow-xs shadow-violet-500/15"
                  : "text-[#A8A3B3] hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              Home
            </Link>

            <a
              href="#explore"
              onClick={handleExplore}
              className="rounded-full px-4 py-1.5 text-xs font-bold text-[#A8A3B3] hover:text-white hover:bg-white/[0.04] transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Explore</span>
            </a>

            {token && (
              <Link
                to="/orders"
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isActive("/orders")
                    ? "bg-[#1D1A27] text-white border border-violet-500/40 shadow-xs shadow-violet-500/15"
                    : "text-[#A8A3B3] hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>My Orders</span>
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isActive("/admin")
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-600/25"
                    : "text-violet-300 bg-violet-950/40 hover:bg-violet-950/60"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}
          </nav>

          {/* =========================================================
              RIGHT ACTIONS (AUTH / USER)
              ========================================================= */}
          <div className="hidden md:flex items-center gap-2.5">
            {token && user ? (
              /* LOGGED IN PROFILE */
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#17151F] p-1 pr-3.5 shadow-sm hover:border-violet-500/40 transition-all cursor-pointer"
                  aria-expanded={profileOpen}
                  aria-label="Menu akun pengguna"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-fuchsia-600 font-bold text-white text-xs shadow-xs">
                    {userInitial}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#F5F3FA] leading-tight max-w-[110px] truncate">
                      {user.name || "My Account"}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#A8A3B3] transition-transform duration-200 ${
                      profileOpen ? "rotate-180 text-violet-400" : ""
                    }`}
                  />
                </button>

                {/* Profile Dropdown */}
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/[0.08] bg-[#17151F] p-2 shadow-xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150 z-50">
                    <div className="border-b border-white/[0.06] p-3 mb-1">
                      <p className="text-xs font-bold text-[#F5F3FA] truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-[#A8A3B3] truncate">
                        {user.email || "user@concertix.id"}
                      </p>
                      <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-violet-950/50 border border-violet-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                        <Sparkles className="h-3 w-3 text-violet-400" />
                        <span>Role: {user.role || "Member"}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Link
                        to="/orders"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#A8A3B3] hover:text-white hover:bg-white/[0.04] transition-colors"
                      >
                        <ShoppingBag className="h-4 w-4 text-[#A8A3B3]" />
                        <span>My Orders</span>
                      </Link>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-violet-300 hover:bg-violet-950/40 transition-colors"
                        >
                          <ShieldAlert className="h-4 w-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-950/40 transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* GUEST ACTIONS */
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-xs font-bold text-[#F5F3FA] hover:bg-white/[0.06] transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-violet-600/25 hover:brightness-110 active:scale-98 transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* =========================================================
              MOBILE MENU TOGGLE
              ========================================================= */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#17151F] text-[#F5F3FA] shadow-xs"
              aria-label="Menu navigasi"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>

        </div>
      </div>

      {/* =========================================================
          MOBILE DRAWER
          ========================================================= */}
      {mobileOpen && (
        <div className="border-b border-white/[0.08] bg-[#111018]/95 backdrop-blur-2xl px-4 py-5 shadow-2xl md:hidden animate-in slide-in-from-top-4 duration-200">
          <div className="space-y-1.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold ${
                isActive("/")
                  ? "bg-violet-950/40 text-violet-300 border border-violet-500/30"
                  : "text-[#F5F3FA] hover:bg-white/[0.04]"
              }`}
            >
              <span>Home</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-50" />
            </Link>

            <a
              href="#explore"
              onClick={handleExplore}
              className="flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold text-[#F5F3FA] hover:bg-white/[0.04]"
            >
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#A8A3B3]" />
                <span>Explore Concerts</span>
              </div>
              <ArrowRight className="h-3.5 w-3.5 opacity-50" />
            </a>

            {token && (
              <Link
                to="/orders"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold ${
                  isActive("/orders")
                    ? "bg-violet-950/40 text-violet-300 border border-violet-500/30"
                    : "text-[#F5F3FA] hover:bg-white/[0.04]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-[#A8A3B3]" />
                  <span>My Orders</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 opacity-50" />
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl bg-violet-950/40 border border-violet-500/30 px-4 py-2.5 text-xs font-bold text-violet-300"
              >
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Admin Panel</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 opacity-60" />
              </Link>
            )}
          </div>

          <div className="mt-4 border-t border-white/[0.08] pt-4">
            {token && user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-[#17151F] border border-white/[0.08] p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 font-bold text-white text-xs">
                    {userInitial}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-[#F5F3FA] truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#A8A3B3] truncate">
                      {user.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-950/40 border border-rose-500/30 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-300 hover:bg-rose-900/40 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-white/[0.08] bg-[#17151F] py-2.5 text-xs font-bold text-[#F5F3FA] hover:bg-white/[0.04]"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-600/25"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;