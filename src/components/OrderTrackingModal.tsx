"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  X,
  Search,
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  MessageCircle,
  Loader2,
  PackageSearch,
} from "lucide-react";
import { Order } from "@/types";
import { Language } from "@/lib/translations";
import { getProductImage } from "@/lib/images";
import { useStore } from "@/context/StoreContext";

interface OrderTrackingModalProps {
  lang: Language;
}

const STATUS_META: Record<
  string,
  { fr: string; ar: string; pillClass: string; icon: React.ReactNode }
> = {
  PENDING: {
    fr: "En attente",
    ar: "قيد المراجعة",
    pillClass: "bg-amber-50 text-amber-800 border-amber-200",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  CONFIRMED: {
    fr: "Confirmée",
    ar: "تم التأكيد",
    pillClass: "bg-blue-50 text-blue-800 border-blue-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  SHIPPED: {
    fr: "Expédiée",
    ar: "مع الليفرور",
    pillClass: "bg-purple-50 text-purple-800 border-purple-200",
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  IN_TRANSIT: {
    fr: "En route",
    ar: "في الطريق إليك",
    pillClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  DELIVERED: {
    fr: "Livrée",
    ar: "تم التوصيل",
    pillClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: <PackageCheck className="w-3.5 h-3.5" />,
  },
  CANCELLED: {
    fr: "Annulée",
    ar: "ملغاة",
    pillClass: "bg-rose-50 text-rose-800 border-rose-200",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

export default function OrderTrackingModal({ lang }: OrderTrackingModalProps) {
  const { isTrackingOpen, trackingPhone, closeTrackingModal } = useStore();
  const [phoneInput, setPhoneInput] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const searchByPhone = async (phoneVal: string) => {
    const clean = phoneVal.trim();
    if (clean.length < 6) {
      setErrorMsg(
        lang === "fr"
          ? "Veuillez entrer un numéro de téléphone valide (ex: 06...)."
          : "يرجى إدخال رقم هاتف صحيح (مثال: 06...)."
      );
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSearched(true);
    try {
      const res = await fetch(`/api/orders/track?phone=${encodeURIComponent(clean)}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Erreur");
      }
      setOrders(Array.isArray(json.data) ? json.data : []);
    } catch {
      setErrorMsg(
        lang === "fr"
          ? "Impossible de vérifier votre commande pour le moment."
          : "تعذر البحث عن الطلبية حالياً، جرب مرة أخرى."
      );
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isTrackingOpen && trackingPhone) {
      setPhoneInput(trackingPhone);
      searchByPhone(trackingPhone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTrackingOpen, trackingPhone]);

  if (!isTrackingOpen) return null;

  return (
    <div
      onClick={closeTrackingModal}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="w-full max-w-2xl bg-white text-[#1a1614] rounded-t-[24px] sm:rounded-[28px] border border-[#e8e2d8] shadow-2xl overflow-hidden sm:my-auto max-h-[94dvh] flex flex-col"
      >
        {/* Modal Header */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 bg-[#faf8f5] text-[#1a1614] flex items-center justify-between border-b border-[#e8e2d8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#faf5ee] border border-[#e2dcd3] text-[#8a6833] flex items-center justify-center">
              <PackageSearch className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-luxury font-bold text-lg text-[#1a1614]">
                {lang === "fr" ? "Suivi de Commande" : "تتبع حالة طلبيتك 📦"}
              </h2>
              <p className="text-[11px] text-[#786e64]">
                {lang === "fr"
                  ? "Entrez votre numéro de téléphone utilisé lors de la commande"
                  : "أدخلي رقم الهاتف الذي طلبتِ به لمعرفة مراحل الشحن"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeTrackingModal}
            className="p-2 rounded-full bg-white hover:bg-[#f0ebe4] border border-[#e2dcd3] text-[#574e46] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 pb-8 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 flex-1">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              searchByPhone(phoneInput);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#9e7d47] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="06 XX XX XX XX / 07 XX XX XX XX"
                className="w-full ps-10 pe-4 py-3 rounded-2xl border border-[#e2dcd3] bg-[#faf8f5] text-sm text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-2xl bg-[#1a1614] hover:bg-black text-[#dfc89d] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{lang === "fr" ? "Rechercher" : "تتبع الآن"}</span>
            </button>
          </form>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}

          {searched && !loading && orders.length === 0 && !errorMsg && (
            <div className="py-10 text-center space-y-2 bg-[#faf8f5] rounded-2xl border border-[#e8e2d8] p-6">
              <p className="font-bold text-sm text-[#1a1614]">
                {lang === "fr"
                  ? "Aucune commande trouvée pour ce numéro."
                  : "لم يتم العثور على طلبية بهذا الرقم."}
              </p>
              <p className="text-xs text-[#786e64]">
                {lang === "fr"
                  ? "Vérifiez le numéro saisi ou écrivez-nous sur WhatsApp."
                  : "تأكدي من رقم الهاتف أو تواصلي معنا عبر الواتساب للمساعدة."}
              </p>
            </div>
          )}

          {/* Matched Orders */}
          <div className="space-y-4">
            {orders.map((order) => {
              const meta = STATUS_META[order.status] || STATUS_META.PENDING;
              const img = getProductImage(order.product?.images);
              const prodName =
                lang === "ar" && order.product?.nameAr
                  ? order.product.nameAr
                  : order.product?.name || "Boutique Bidan";
              const total = (order.product?.price || 0) * (order.quantity || 1);

              return (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#faf8f5] border border-[#e8e2d8] space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#e8e2d8]">
                    <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-[#1a1614] text-[#dfc89d]">
                      #CMD-{order.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${meta.pillClass}`}
                    >
                      {meta.icon}
                      <span>{lang === "ar" ? meta.ar : meta.fr}</span>
                    </span>
                  </div>

                  {/* Product Snapshot */}
                  <div className="flex items-center gap-3">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white border border-[#e2dcd3] shrink-0">
                      <Image
                        src={img}
                        alt={prodName}
                        fill
                        unoptimized={img.startsWith("data:")}
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif-luxury font-bold text-sm text-[#1a1614] truncate">
                        {prodName}
                      </p>
                      <p className="text-xs text-[#786e64]">
                        {lang === "fr"
                          ? `Qté : ${order.quantity} • Total : ${total} DH`
                          : `الكمية : ${order.quantity} • المجموع : ${total} درهم`}
                      </p>
                    </div>
                  </div>

                  {/* Timeline Steps */}
                  {order.trackingSteps && order.trackingSteps.length > 0 && (
                    <div className="space-y-2.5 ps-2 pt-1">
                      {order.trackingSteps.map((step, idx) => (
                        <div key={step.id || idx} className="flex items-start gap-3">
                          <div className="flex flex-col items-center">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#9e7d47] mt-1" />
                            {idx < order.trackingSteps!.length - 1 && (
                              <span className="w-0.5 h-6 bg-[#d6c4a8] mt-1" />
                            )}
                          </div>
                          <div className="text-xs flex-1">
                            <p className="font-bold text-[#1a1614]">
                              {step.message || step.status}
                            </p>
                            <p className="text-[10px] text-[#8a7d71]">
                              {new Date(step.createdAt).toLocaleString(
                                lang === "ar" ? "ar-MA" : "fr-MA"
                              )}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* WhatsApp Support for this order */}
                  <div className="pt-2 border-t border-[#e8e2d8] flex justify-end">
                    <a
                      href={`https://wa.me/212712128124?text=${encodeURIComponent(
                        lang === "ar"
                          ? `السلام عليكم بوتيك بيدان، بغيت نسول على الطلبية رقم #CMD-${order.id}`
                          : `Salam Boutique Bidan, je souhaite des informations sur ma commande #CMD-${order.id}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-white" />
                      <span>{lang === "fr" ? "Aide WhatsApp" : "استفسار عبر واتساب"}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
