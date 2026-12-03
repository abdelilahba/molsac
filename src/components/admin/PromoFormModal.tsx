"use client";

import { useState, useEffect } from "react";
import { X, Flame, Sparkles, Percent, Tag, Calendar, Loader2, CheckCircle2 } from "lucide-react";
import { FlashPromo } from "@/types";

interface PromoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  promoToEdit?: FlashPromo | null;
  onSaved: () => void;
}

const PRESET_PROMOS = [
  {
    titleAr: "تخفيض 20% على جميع السلع بمناسبة العيد ✨",
    titleFr: "Offre Spéciale Aïd -20% sur tout le catalogue",
    discount: 20,
    discountType: "PERCENT",
    code: "EID20",
    durationDays: 3,
  },
  {
    titleAr: "برومو فلاش 30% على كل الحقائب الفاخرة 👜",
    titleFr: "Flash Promo -30% sur tous les sacs à main",
    discount: 30,
    discountType: "PERCENT",
    code: "SAC30",
    durationDays: 2,
  },
  {
    titleAr: "خصم 50 درهم فوري للطلبيات فوق 300 درهم 🎁",
    titleFr: "Remise immédiate de 50 DH dès 300 DH d'achat",
    discount: 50,
    discountType: "FIXED",
    code: "MOL50",
    durationDays: 7,
  },
  {
    titleAr: "تخفيض الويكاند المميز 25% 🔥",
    titleFr: "Super Weekend Flash -25%",
    discount: 25,
    discountType: "PERCENT",
    code: "WEEKEND25",
    durationDays: 2,
  },
];

export default function PromoFormModal({
  isOpen,
  onClose,
  promoToEdit,
  onSaved,
}: PromoFormModalProps) {
  const [titleAr, setTitleAr] = useState("");
  const [titleFr, setTitleFr] = useState("");
  const [discount, setDiscount] = useState("20");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [code, setCode] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [minOrder, setMinOrder] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (promoToEdit) {
      setTitleAr(promoToEdit.titleAr || "");
      setTitleFr(promoToEdit.title || "");
      setDiscount(String(promoToEdit.discount));
      setDiscountType((promoToEdit.discountType as any) || "PERCENT");
      setCode(promoToEdit.code || "");
      setMinOrder(promoToEdit.minOrder ? String(promoToEdit.minOrder) : "");
      setIsActive(promoToEdit.isActive ?? true);

      try {
        const d = new Date(promoToEdit.endsAt);
        // Format for datetime-local: YYYY-MM-DDTHH:mm
        const formatted = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        setEndsAt(formatted);
      } catch {
        setEndsAt("");
      }
    } else {
      // Default: ends in 48 hours
      const in48h = new Date(Date.now() + 48 * 3600 * 1000);
      const formatted = new Date(in48h.getTime() - in48h.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setTitleAr("");
      setTitleFr("");
      setDiscount("20");
      setDiscountType("PERCENT");
      setCode("");
      setMinOrder("");
      setEndsAt(formatted);
      setIsActive(true);
    }
    setErrorMsg(null);
  }, [promoToEdit, isOpen]);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: typeof PRESET_PROMOS[0]) => {
    setTitleAr(preset.titleAr);
    setTitleFr(preset.titleFr);
    setDiscount(String(preset.discount));
    setDiscountType(preset.discountType as any);
    setCode(preset.code);
    const end = new Date(Date.now() + preset.durationDays * 24 * 3600 * 1000);
    const formatted = new Date(end.getTime() - end.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setEndsAt(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim() && !titleFr.trim()) {
      setErrorMsg("يرجى كتابة عنوان التخفيض.");
      return;
    }
    if (!discount || parseFloat(discount) <= 0) {
      setErrorMsg("يرجى تحديد نسبة أو قيمة التخفيض.");
      return;
    }
    if (!endsAt) {
      setErrorMsg("يرجى تحديد تاريخ وساعة نهاية العرض.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const payload = {
        title: titleFr.trim() || titleAr.trim(),
        titleAr: titleAr.trim() || titleFr.trim(),
        discount: parseFloat(discount),
        discountType,
        code: code.trim() ? code.trim().toUpperCase() : null,
        endsAt: new Date(endsAt).toISOString(),
        minOrder: minOrder ? parseFloat(minOrder) : null,
        isActive,
      };

      const url = promoToEdit ? `/api/promos/${promoToEdit.id}` : "/api/promos";
      const method = promoToEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "فشل حفظ العرض.");
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "حدث خطأ أثناء الحفظ.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      dir="rtl"
    >
      <div className="bg-[#17120e] border border-[#d4af37]/40 w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] shadow-[0_0_50px_rgba(0,0,0,0.9)] p-5 sm:p-6 space-y-5 text-[#f6f3ee]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#d4af37]/20">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 text-black shadow-lg">
              <Flame className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-bold text-lg font-serif-luxury text-[#fbf8f3]">
                {promoToEdit ? "تعديل عرض البرومو 🔥" : "إضافة عرض برومو فلاش جديد 🔥"}
              </h3>
              <p className="text-[11px] text-[#c5a880]">
                غادي يبان فالتطبيق الفوق مع كونتور تنازلي وكود البرومو
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Presets */}
        {!promoToEdit && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-[#c5a880] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>اقتراحات سريعة بنقرة واحدة :</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRESET_PROMOS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-[#d4af37]/15 border border-[#d4af37]/20 hover:border-[#d4af37]/50 text-right text-xs transition-all flex flex-col gap-1 cursor-pointer"
                >
                  <span className="font-bold text-[#fbf8f3] text-[11px]">{preset.titleAr}</span>
                  <div className="flex items-center justify-between text-[10px] text-[#c5a880]">
                    <span className="bg-[#d4af37]/20 px-2 py-0.5 rounded font-mono font-bold text-[#d4af37]">
                      {preset.code}
                    </span>
                    <span>
                      {preset.discount} {preset.discountType === "PERCENT" ? "%" : "درهم"} • {preset.durationDays} أيام
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          {/* Title Arabic */}
          <div>
            <label className="block text-[#e8e0d5]/80 font-bold mb-1.5">
              عنوان العرض بالدارجة / العربية 🇲🇦 <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: برومو فلاش 30% على جميع الحقائب اليدوية"
              className="w-full bg-[#100c0a] border border-[#d4af37]/30 rounded-xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
              required
            />
          </div>

          {/* Title French */}
          <div>
            <label className="block text-[#e8e0d5]/80 font-bold mb-1.5">
              العنوان بالفرنسية (Titre en Français)
            </label>
            <input
              type="text"
              value={titleFr}
              onChange={(e) => setTitleFr(e.target.value)}
              placeholder="Ex: Flash Promo -30% sur tous les sacs"
              dir="ltr"
              className="w-full bg-[#100c0a] border border-[#d4af37]/30 rounded-xl px-3.5 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          {/* Discount & Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#e8e0d5]/80 font-bold mb-1.5">
                قيمة التخفيض <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full bg-[#100c0a] border border-[#d4af37]/30 rounded-xl px-3.5 py-2.5 text-white font-bold text-sm focus:outline-none focus:border-[#d4af37]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[#e8e0d5]/80 font-bold mb-1.5">
                نوع التخفيض
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setDiscountType("PERCENT")}
                  className={`py-2.5 rounded-xl font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    discountType === "PERCENT"
                      ? "bg-[#d4af37] text-black font-black"
                      : "bg-white/5 border border-white/10 text-[#e8e0d5]"
                  }`}
                >
                  <Percent className="w-3.5 h-3.5" />
                  <span>نسبة %</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDiscountType("FIXED")}
                  className={`py-2.5 rounded-xl font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    discountType === "FIXED"
                      ? "bg-[#d4af37] text-black font-black"
                      : "bg-white/5 border border-white/10 text-[#e8e0d5]"
                  }`}
                >
                  <span>درهم DH</span>
                </button>
              </div>
            </div>
          </div>

          {/* Promo Code & Min Order */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#e8e0d5]/80 font-bold mb-1.5">
                كود البرومو (Code Promo)
              </label>
              <div className="relative">
                <Tag className="w-3.5 h-3.5 text-[#d4af37] absolute left-3 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="MOLSAC30"
                  dir="ltr"
                  className="w-full bg-[#100c0a] border border-[#d4af37]/30 rounded-xl px-3.5 py-2.5 pl-9 text-white font-mono uppercase tracking-wider focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#e8e0d5]/80 font-bold mb-1.5">
                الحد الأدنى للطلب (اختياري)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  min="0"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  placeholder="0 (بلا شرط)"
                  className="w-full bg-[#100c0a] border border-[#d4af37]/30 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>
          </div>

          {/* End Date & Time */}
          <div>
            <label className="block text-[#e8e0d5]/80 font-bold mb-1.5">
              تاريخ وساعة نهاية العرض <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#d4af37] absolute left-3 top-3 pointer-events-none" />
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                dir="ltr"
                className="w-full bg-[#100c0a] border border-[#d4af37]/30 rounded-xl px-3.5 py-2.5 pl-10 text-white font-mono focus:outline-none focus:border-[#d4af37]"
                required
              />
            </div>
            <p className="text-[10px] text-[#c5a880]/70 mt-1">
              بعد هذا الوقت، كيتوقف العرض أوتوماتيكياً فالتطبيق والموقع
            </p>
          </div>

          {/* Active Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
            <div>
              <span className="font-bold text-white block">تفعيل العرض فوراً</span>
              <span className="text-[10px] text-[#c5a880]">يبان دابا فالأبليكاسيون وسيت ويب</span>
            </div>
            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                isActive ? "bg-emerald-500" : "bg-zinc-700"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                  isActive ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 via-[#d4af37] to-amber-600 text-black font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                  <span>{promoToEdit ? "تعديل العرض" : "حفظ ونشر العرض دابا"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="py-3 px-5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[#e8e0d5] font-bold cursor-pointer transition-all"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
