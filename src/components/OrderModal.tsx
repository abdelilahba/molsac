"use client";

import { useState } from "react";
import Image from "next/image";
import { X, CheckCircle, MessageCircle, ShoppingBag, Loader2, Phone, Sparkles, Truck, MapPin } from "lucide-react";
import { Product } from "@/types";
import { Language, translations } from "@/lib/translations";
import { getProductImage } from "@/lib/images";

const MOROCCAN_CITIES = [
  "Tétouan (تطوان)",
  "Tanger (طنجة)",
  "Casablanca (الدار البيضاء)",
  "Rabat (الرباط)",
  "Fès (فاس)",
  "Marrakech (مراكش)",
  "Agadir (أكادير)",
  "Oujda (وجدة)",
  "Meknès (مكناس)",
  "Kénitra (القنيطرة)",
  "Salé (سلا)",
  "Nador (الناظور)",
  "Al Hoceima (الحسيمة)",
  "Larache (العرائش)",
  "Martil (مرتيل)",
  "M'diq (المضيق)",
  "Fnideq (الفنيدق)",
  "Mohammedia (المحمدية)",
  "El Jadida (الجديدة)",
  "Béni Mellal (بني ملال)",
  "Autre ville (مدينة أخرى)",
];

interface OrderModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export default function OrderModal({ product, isOpen, onClose, lang }: OrderModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [city, setCity] = useState("Tétouan (تطوان)");
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<"delivery" | "pickup">("delivery");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen || !product) return null;

  const t = translations[lang];
  const productName = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const imageUrl = getProductImage(product.images);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg(
        lang === "fr"
          ? "Veuillez renseigner votre nom et numéro de téléphone."
          : "يرجى كتابة الاسم ورقم الهاتف."
      );
      return;
    }

    const fullNotes = [
      deliveryType === "delivery"
        ? `🚚 Livraison COD - Ville: ${city}`
        : `🏬 Retrait Boutique (Kissaria Al Hamama N°6, Tétouan)`,
      address.trim() ? `Adresse: ${address.trim()}` : null,
      notes.trim() ? `Note: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          productId: product.id,
          quantity: 1,
          notes: fullNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Erreur lors de la commande");
      }

      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (lang === "fr"
            ? "Impossible d'enregistrer la commande. Contactez-nous par WhatsApp."
            : "تعذر تسجيل الطلب، تواصل معنا عبر واتساب")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setIsSuccess(false);
    setErrorMsg("");
    setCustomerName("");
    setCustomerPhone("");
    setAddress("");
    setNotes("");
    setDeliveryType("delivery");
    onClose();
  };

  const getWhatsAppConfirmationUrl = () => {
    const destination =
      deliveryType === "delivery"
        ? `Livraison à domicile à ${city} (${address || "Adresse confirmée"})`
        : `Retrait au magasin (Kissaria Al Hamama N°6, Tétouan)`;
    const destinationAr =
      deliveryType === "delivery"
        ? `توصيل لباب الدار بـ ${city} (${address || "العنوان"})`
        : `استلام من المحل (قيسارية الحمامة رقم 6، تطوان)`;

    const textFr = `Salam, je viens de passer commande pour l'article "${product.name}" (${product.price} DH) chez Mol Sac Tétouan.\n• Nom : ${customerName}\n• Tél : ${customerPhone}\n• Mode : ${destination}${
      notes ? `\n• Remarque : ${notes}` : ""
    }\nMerci de me confirmer la disponibilité et l'expédition !`;
    const textAr = `السلام عليكم، قمت للتو بطلب "${
      product.nameAr || product.name
    }" (${product.price} درهم) من مول الصاك بتطوان.\n• الاسم : ${customerName}\n• الهاتف : ${customerPhone}\n• التوصيل : ${destinationAr}${
      notes ? `\n• ملاحظة : ${notes}` : ""
    }\nيرجى تأكيد تجهيز الطلب، شكراً !`;
    const message = lang === "ar" ? textAr : textFr;
    return `https://wa.me/212712128124?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-white border border-[#e8e2d8] rounded-[32px] shadow-2xl overflow-hidden text-[#1a1614] max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="bg-[#faf8f5] text-[#1a1614] p-5 sm:p-6 flex items-center justify-between border-b border-[#e8e2d8]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#9e7d47]/10 flex items-center justify-center text-[#9e7d47]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-lg font-serif-luxury text-[#1a1614] tracking-wide">
                {isSuccess ? t.reservationSuccessTitle : t.orderModalTitle}
              </h3>
              <p className="text-[11px] text-[#9e7d47] tracking-wider uppercase font-semibold">
                Mol Sac • Kissaria Al Hamama N°6
              </p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            className="p-2 rounded-full text-[#7a7267] hover:text-[#1a1614] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-7 overflow-y-auto flex-1 space-y-5">
          {isSuccess ? (
            <div className="text-center py-4 space-y-6">
              <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div>
                <h4 className="text-2xl font-bold font-serif-luxury text-[#1a1614] mb-2">
                  {lang === "fr" ? "Réservation Enregistrée !" : "تم تسجيل حجزك بنجاح !"}
                </h4>
                <p className="text-sm text-[#5c554b] leading-relaxed max-w-md mx-auto font-light">
                  {t.reservationSuccessDesc}
                </p>
              </div>

              {/* Product summary card */}
              <div className="bg-[#faf8f5] border border-[#e8e2d8] rounded-2xl p-4 flex items-center gap-4 text-left">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#e8e2d8] flex-shrink-0 bg-white">
                  <Image src={imageUrl} alt={productName} fill unoptimized={imageUrl.startsWith("data:")} className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-sm text-[#1a1614] truncate font-serif-luxury">{productName}</h5>
                  <p className="text-xs text-[#9e7d47] font-bold mt-0.5">{product.price} {t.dh}</p>
                  <p className="text-[11px] text-[#7a7267] mt-0.5 truncate">
                    Client: {customerName} ({customerPhone})
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-2 space-y-3">
                <a
                  href={getWhatsAppConfirmationUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 px-6 py-4 rounded-full font-bold text-xs uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg transition-all cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{t.whatsappConfirmButton}</span>
                </a>

                <button
                  onClick={resetAndClose}
                  className="w-full px-4 py-2.5 rounded-full text-xs font-semibold text-[#7a7267] hover:text-[#1a1614] transition-colors cursor-pointer"
                >
                  {t.close}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product mini preview banner */}
              <div className="bg-[#faf8f5] border border-[#e8e2d8] rounded-2xl p-4 flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#e8e2d8] flex-shrink-0 bg-white">
                  <Image src={imageUrl} alt={productName} fill unoptimized={imageUrl.startsWith("data:")} className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9e7d47]">
                    {product.category}
                  </span>
                  <h5 className="font-bold text-sm text-[#1a1614] truncate font-serif-luxury">{productName}</h5>
                  <span className="text-base font-bold font-serif-luxury text-[#1a1614]">
                    {product.price} {t.dh}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMsg}
                </div>
              )}

              {/* Form inputs */}
              <div className="space-y-3.5">
                {/* 1. Mode de réception (Delivery vs In-store Pickup) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c554b] mb-2">
                    {lang === "fr" ? "Mode de réception" : "طريقة الاستلام"}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("delivery")}
                      className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                        deliveryType === "delivery"
                          ? "bg-[#1a1614] text-white font-bold border-[#1a1614] shadow-md scale-[1.02]"
                          : "bg-[#faf8f5] border-[#e8e2d8] text-[#5c554b] hover:bg-white hover:border-[#9e7d47]/40"
                      }`}
                    >
                      <Truck className={`w-4 h-4 ${deliveryType === "delivery" ? "text-[#e8e2d8]" : "text-[#9e7d47]"}`} />
                      <span className="text-xs font-bold">
                        {lang === "fr" ? "Livraison à domicile" : "توصيل لباب الدار"}
                      </span>
                      <span className="text-[10px] opacity-80">
                        {lang === "fr" ? "Paiement à la livraison" : "الدفع عند الاستلام"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeliveryType("pickup")}
                      className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                        deliveryType === "pickup"
                          ? "bg-[#1a1614] text-white font-bold border-[#1a1614] shadow-md scale-[1.02]"
                          : "bg-[#faf8f5] border-[#e8e2d8] text-[#5c554b] hover:bg-white hover:border-[#9e7d47]/40"
                      }`}
                    >
                      <MapPin className={`w-4 h-4 ${deliveryType === "pickup" ? "text-[#e8e2d8]" : "text-[#9e7d47]"}`} />
                      <span className="text-xs font-bold">
                        {lang === "fr" ? "Retrait en boutique" : "استلام من المحل"}
                      </span>
                      <span className="text-[10px] opacity-80">
                        {lang === "fr" ? "Kissaria Al Hamama N°6" : "قيسارية الحمامة"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 2. Customer Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c554b] mb-1.5">
                    {t.yourName} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={lang === "fr" ? "Ex: Fatima Zahra" : "مثال: فاطمة الزهراء"}
                    className="w-full px-4 py-3 rounded-2xl border border-[#e8e2d8] bg-white text-sm text-[#1a1614] placeholder-[#a0988c] focus:outline-none focus:border-[#9e7d47] focus:ring-1 focus:ring-[#9e7d47] transition-all"
                  />
                </div>

                {/* 3. Customer Phone */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c554b] mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#9e7d47]" />
                    <span>{t.yourPhone}</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="06 XX XX XX XX / 07 XX XX XX XX"
                    className="w-full px-4 py-3 rounded-2xl border border-[#e8e2d8] bg-white text-sm text-[#1a1614] placeholder-[#a0988c] focus:outline-none focus:border-[#9e7d47] focus:ring-1 focus:ring-[#9e7d47] transition-all"
                  />
                </div>

                {/* 4. City & Address (If Delivery is selected) */}
                {deliveryType === "delivery" && (
                  <div className="space-y-3 p-3.5 rounded-2xl bg-[#faf8f5] border border-[#e8e2d8] animate-in fade-in duration-200">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c554b] mb-1.5">
                        {lang === "fr" ? "Ville de livraison" : "مدينة التوصيل"}
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-[#e8e2d8] bg-white text-xs font-bold text-[#1a1614] focus:outline-none focus:border-[#9e7d47] cursor-pointer"
                      >
                        {MOROCCAN_CITIES.map((c) => (
                          <option key={c} value={c} className="bg-white text-[#1a1614]">
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c554b] mb-1.5">
                        {lang === "fr" ? "Adresse ou quartier" : "العنوان أو الحي"}
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={
                          lang === "fr"
                            ? "Ex: Quartier Wilaya, Rue 4, Imm 12..."
                            : "مثال: حي الولاية، قرب المسجد..."
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-[#e8e2d8] bg-white text-xs text-[#1a1614] placeholder-[#a0988c] focus:outline-none focus:border-[#9e7d47]"
                      />
                    </div>
                  </div>
                )}

                {/* 5. Notes */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5c554b] mb-1.5">
                    {t.notes}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      lang === "fr"
                        ? "Couleur souhaitée, taille ou précision..."
                        : "اللون المفضل، المقاس أو أي ملاحظة..."
                    }
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#e8e2d8] bg-white text-xs text-[#1a1614] placeholder-[#a0988c] focus:outline-none focus:border-[#9e7d47] resize-none"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2 space-y-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2.5 px-6 py-4 rounded-full font-bold text-xs uppercase tracking-wider bg-[#1a1614] hover:bg-black text-white shadow-xl transition-all cursor-pointer disabled:opacity-40"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#9e7d47]" />
                      <span>{t.submitting}</span>
                    </>
                  ) : (
                    <span>
                      {deliveryType === "delivery"
                        ? lang === "fr"
                          ? "Confirmer la commande (Paiement à la livraison)"
                          : "تأكيد الطلب (الدفع عند الاستلام)"
                        : lang === "fr"
                        ? "Réserver pour retrait au magasin"
                        : "حجز للاستلام من المحل"}
                    </span>
                  )}
                </button>

                <p className="text-[11px] text-center text-[#7a7267] flex items-center justify-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#9e7d47]" />
                  <span>
                    {deliveryType === "delivery"
                      ? lang === "fr"
                        ? "🚚 Livraison rapide et paiement en espèces à la réception de votre colis."
                        : "🚚 توصيل سريع والدفع نقداً عند معاينة واستلام طلبيتك."
                      : lang === "fr"
                      ? "📍 Votre article sera mis de côté à Kissaria Al Hamama N°6, Tétouan."
                      : "📍 سيتم تجهيز وحجز طلبك بقيسارية الحمامة رقم 6، تطوان."}
                  </span>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
