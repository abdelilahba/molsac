"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, User, Shield, ArrowLeft, Loader2, CheckCircle2, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "معلومات الدخول غير صحيحة");
      }

      // Successful login, navigate to admin dashboard
      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "وقع خطأ أثناء الدخول، عاود جرب مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#faf8f5] via-white to-[#f5efe6] text-[#1a1614] flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden" dir="rtl">
      {/* Background subtle warm glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-[#bfa168]/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Bar with back to site link */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between pt-2 relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#8a6833] hover:text-[#1a1614] font-semibold py-2 px-4 rounded-full bg-white border border-[#e2dcd3] shadow-xs transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
          <span>الرجوع للمتجر</span>
        </Link>
        <span className="text-[11px] text-[#786e64] uppercase tracking-widest font-serif-luxury">المغرب 🇲🇦</span>
      </div>

      {/* Main Login Card */}
      <div className="max-w-md w-full mx-auto my-auto py-8 relative z-10">
        <div className="bg-white/95 backdrop-blur-xl rounded-[32px] p-6 sm:p-9 border border-[#e8e2d8] shadow-[0_20px_50px_rgba(26,22,20,0.08)] relative overflow-hidden">
          {/* Subtle gold glow inside card */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#bfa168]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Logo & Header */}
          <div className="text-center mb-8 relative z-10">
            <div className="relative w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-[#9e7d47] shadow-md bg-[#faf8f5] mb-4">
              <Image
                src="/images/logo-bidan.png"
                alt="Boutique Bidan Logo"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#faf5ee] border border-[#e2dcd3] text-[#8a6833] text-xs font-semibold mb-2">
              <Shield className="w-3.5 h-3.5 text-[#9e7d47]" />
              <span className="tracking-wider">فضاء الإدارة • متجر أونلاين</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif-luxury text-[#1a1614] tracking-wider">
              BOUTIQUE BIDAN
            </h1>
            <p className="text-xs text-[#6b6259] font-arabic-luxury mt-1">
              لوحة التحكم الخاصة بالمخزون الإلكتروني والطلبيات
            </p>
          </div>

          {/* Error alert */}
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8a6833] mb-1.5">
                اسم المستخدم
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#9e7d47] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="أدخلي اسم المستخدم"
                  className="w-full ps-10 pe-4 py-3.5 bg-[#faf8f5] rounded-2xl border border-[#dfd8cc] text-sm text-[#1a1614] placeholder-[#8c8277] focus:outline-none focus:border-[#9e7d47] focus:ring-1 focus:ring-[#9e7d47] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8a6833] mb-1.5">
                كلمة السر
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9e7d47] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-10 pe-11 py-3.5 bg-[#faf8f5] rounded-2xl border border-[#dfd8cc] text-sm text-[#1a1614] placeholder-[#8c8277] focus:outline-none focus:border-[#9e7d47] focus:ring-1 focus:ring-[#9e7d47] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#786e64] hover:text-[#9e7d47] cursor-pointer"
                  aria-label={showPassword ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 rounded-full font-bold text-xs uppercase tracking-wider bg-gold-metallic text-white shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري الدخول...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>الدخول لفضاء الإدارة 🔒</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Footer info */}
      <div className="text-center text-xs text-[#786e64] pb-2 relative z-10">
        <p>بوتيك بيدان • متجر إلكتروني 100% • توصيل لجميع المدن 🇲🇦</p>
      </div>
    </div>
  );
}
