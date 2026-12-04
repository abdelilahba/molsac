"use client";

import { useState, useEffect } from "react";
import { X, KeyRound, Lock, Eye, EyeOff, Loader2, ShieldCheck, AlertCircle } from "lucide-react";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ChangePasswordModal({
  isOpen,
  onClose,
  onSuccess,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setErrorMsg("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMsg("يرجى ملء جميع الخانات.");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("كلمة السر الجديدة خاصها تكون 6 أحرف أو أكثر.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("كلمة السر الجديدة وتأكيدها ما متطابقينش.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "تعذر تغيير كلمة السر.");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "حدث خطأ غير متوقع.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      dir="rtl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#17120e] border-t sm:border border-[#d4af37]/40 w-full sm:max-w-md max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[32px] shadow-[0_0_50px_rgba(0,0,0,0.9)] text-[#f6f3ee] flex flex-col"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-[#120e0b] border-b border-[#d4af37]/25 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#d4af37] shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base font-serif-luxury text-[#fbf8f3] truncate">
                تغيير كلمة سر الإدارة 🔒
              </h3>
              <p className="text-[11px] text-[#c5a880] truncate">
                حماية حساب بوتيك بيدان بكلمة سر خاصة بك
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 pb-8 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Current Password */}
          <div>
            <label className="block text-xs font-bold text-[#d4af37] mb-1.5">
              كلمة السر الحالية
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#d4af37] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showCurrent ? "text" : "password"}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full ps-10 pe-11 py-3 bg-[#0d0a08] rounded-2xl border border-[#d4af37]/35 text-sm text-[#f6f3ee] placeholder-[#e8e0d5]/30 focus:outline-none focus:border-[#d4af37]"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#c5a880] hover:text-[#d4af37] cursor-pointer"
                aria-label={showCurrent ? "إخفاء" : "إظهار"}
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="block text-xs font-bold text-[#d4af37] mb-1.5">
              كلمة السر الجديدة (6 أحرف على الأقل)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#d4af37] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showNew ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full ps-10 pe-11 py-3 bg-[#0d0a08] rounded-2xl border border-[#d4af37]/35 text-sm text-[#f6f3ee] placeholder-[#e8e0d5]/30 focus:outline-none focus:border-[#d4af37]"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#c5a880] hover:text-[#d4af37] cursor-pointer"
                aria-label={showNew ? "إخفاء" : "إظهار"}
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-bold text-[#d4af37] mb-1.5">
              تأكيد كلمة السر الجديدة
            </label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 text-[#d4af37] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showNew ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full ps-10 pe-4 py-3 bg-[#0d0a08] rounded-2xl border border-[#d4af37]/35 text-sm text-[#f6f3ee] placeholder-[#e8e0d5]/30 focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-full bg-gold-metallic text-[#0d0a08] font-bold text-xs uppercase tracking-wider shadow-lg hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري التحديث...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>حفظ كلمة السر الجديدة ✓</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
