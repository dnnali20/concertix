import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import { useToast } from "../context/useToast";

function Register() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        role: "user",
      });

      toast.success("Registrasi berhasil! Silakan masuk dengan akun baru Anda.");
      navigate("/login");
    } catch (err) {
      console.error("REGISTER ERROR:", err);
      setError(
        err.response?.data?.message || "Gagal melakukan pendaftaran akun."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0B0A10] flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-violet-600 selection:text-white">
      
      {/* Soft Ambient Radial Lights */}
      <div className="absolute -top-20 -left-20 h-96 w-96 rounded-full bg-violet-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 h-96 w-96 rounded-full bg-fuchsia-600/08 blur-[140px] pointer-events-none" />

      {/* Back to Home */}
      <div className="absolute top-6 left-6 z-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#17151F] px-3.5 py-2 text-xs font-bold text-[#F5F3FA] shadow-xs hover:bg-[#1D1A27] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        
        {/* Brand Header */}
        <div className="text-center space-y-2.5">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 font-black text-white text-base shadow-md shadow-violet-600/30">
              C
            </div>
            <span className="text-2xl font-black tracking-tight text-[#F5F3FA]">
              CONCERT<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">IX</span>
            </span>
          </Link>

          <div>
            <h2 className="text-2xl font-black tracking-tight text-[#F5F3FA]">
              Buat Akun Baru
            </h2>
            <p className="mt-1 text-xs text-[#A8A3B3]">
              Bergabung untuk mendapatkan akses tiket konser resmi & notifikasi presale.
            </p>
          </div>
        </div>

        {/* Card Form */}
        <div className="mt-7 rounded-[28px] border border-white/[0.08] bg-[#17151F] p-7 sm:p-8 shadow-2xl">
          
          {/* ERROR ALERT */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3.5 text-xs text-rose-300 animate-in fade-in duration-150">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
              <div className="flex-1 font-semibold">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#706B7C]" />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Alex Pratama"
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] pl-10 pr-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none transition-all focus:bg-[#151320] focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#706B7C]" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] pl-10 pr-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none transition-all focus:bg-[#151320] focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#F5F3FA]">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#706B7C]" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimal 6 karakter"
                  required
                  className="w-full rounded-xl border border-white/[0.08] bg-[#111018] pl-10 pr-4 py-2.5 text-xs text-[#F5F3FA] placeholder:text-[#706B7C] outline-none transition-all focus:bg-[#151320] focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-violet-600/30 hover:brightness-110 active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <span>Mendaftarkan Akun...</span>
              ) : (
                <>
                  <span>Daftar Sekarang</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer Link */}
          <div className="mt-5 border-t border-white/[0.06] pt-4 text-center text-xs text-[#A8A3B3]">
            <span>Sudah memiliki akun? </span>
            <Link
              to="/login"
              className="font-bold text-violet-400 hover:text-violet-300 transition-colors"
            >
              Masuk di sini
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;