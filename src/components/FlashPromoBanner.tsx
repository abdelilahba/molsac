"use client";

import { useState, useEffect } from "react";
import { Flame, Copy, Check, Clock, Tag } from "lucide-react";
import { Language } from "@/lib/translations";
import { useStore } from "@/context/StoreContext";

interface FlashPromoBannerProps {
  lang: Language;
}

function formatRemaining(endsAt: Date | string): string {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return "00:00:00";

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  return days > 0
    ? `${days}j ${pad(hours)}:${pad(mins)}:${pad(secs)}`
    : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

export default function FlashPromoBanner({ lang }: FlashPromoBannerProps) {
  const { activePromos } = useStore();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (activePromos.length === 0) return;
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [activePromos.length]);

  const promo = activePromos[0];
  if (!promo) return null;

  const title = lang === "ar" && promo.titleAr ? promo.titleAr : promo.title;
  const badgeText =
    promo.discountType === "PERCENT" ? `-${promo.discount}%` : `-${promo.discount} DH`;
  const countdown = formatRemaining(promo.endsAt);

  const handleCopy = () => {
    if (!promo.code) return;
    navigator?.clipboard?.writeText(promo.code);
    setCopiedCode(promo.code);
    setTimeout(() => setCopiedCode(null), 2200);
  };

  return (
    <div className="mb-5 rounded-2xl bg-gradient-to-r from-[#faf5ee] via-white to-[#f4ead7] border border-[#d6c29f] p-3.5 sm:p-4 text-[#1a1614] shadow-sm relative overflow-hidden">
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Left: Offer Title & Discount Badge */}
        <div className="flex items-center gap-2.5 sm:gap-3 text-start w-full sm:w-auto min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gold-metallic text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
            {badgeText}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8a6833] font-bold">
              <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="truncate">{lang === "fr" ? "Offre Flash Exclusive" : "عرض فلاش حصري"}</span>
            </div>
            <p className="text-xs sm:text-sm font-serif-luxury font-bold text-[#1a1614] mt-0.5 break-words">
              {title}
              {promo.minOrder ? (
                <span className="text-[11px] font-sans font-semibold text-[#8a6833] ms-2">
                  ({lang === "fr" ? `dès ${promo.minOrder} DH` : `ابتداءً من ${promo.minOrder} درهم`})
                </span>
              ) : null}
            </p>
          </div>
        </div>

        {/* Right: Countdown + 1-Tap Copy Code */}
        <div className="flex items-center gap-2.5 flex-wrap justify-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#e2dcd3] text-[11px] font-mono font-bold text-[#8a6833] shadow-xs">
            <Clock className="w-3.5 h-3.5 text-[#9e7d47]" />
            <span dir="ltr">{countdown}</span>
          </div>

          {promo.code && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1a1614] hover:bg-black text-[#dfc89d] font-mono font-black text-xs shadow-sm transition-all cursor-pointer active:scale-95"
              title={lang === "fr" ? "Copier le code promo" : "نسخ كود الخصم"}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>{promo.code}</span>
              {copiedCode === promo.code ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
