"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Truck,
  Tag,
  CheckCircle2,
  MessageCircle,
  Loader2,
  PackageSearch,
  Sparkles,
} from "lucide-react";
import { Language } from "@/lib/translations";
import { getProductImage } from "@/lib/images";
import { MOROCCAN_CITIES, FREE_SHIPPING_THRESHOLD } from "@/lib/cities";
import { useStore } from "@/context/StoreContext";

interface CartDrawerProps {
  lang: Language;
}

export default function CartDrawer({ lang }: CartDrawerProps) {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    validatePromoCode,
    openTrackingModal,
  } = useStore();

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [city, setCity] = useState(MOROCCAN_CITIES[0]);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedSummary, setSubmittedSummary] = useState<{
    phone: string;
    total: number;
    waUrl: string;
  } | null>(null);

  if (!isCartOpen) return null;

  // Recompute promo discount dynamically if cart changed
  const activeValidation = appliedPromoCode
    ? validatePromoCode(appliedPromoCode, cartSubtotal)
    : null;
  const effectiveDiscount = activeValidation?.valid ? activeValidation.discountAmount : 0;
  const finalTotal = Math.max(0, cartSubtotal - effectiveDiscount);

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const shippingProgress = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyPromo = () => {
    const res = validatePromoCode(promoInput, cartSubtotal);
    if (res.valid && res.promo?.code) {
      setAppliedPromoCode(res.promo.code);
      setDiscountAmount(res.discountAmount);
      setPromoFeedback(
        lang === "fr"
          ? `Code ${res.promo.code} appliqué (-${res.discountAmount} DH)`
          : `تم تطبيق كود ${res.promo.code} (-${res.discountAmount} درهم)`
      );
    } else {
      setAppliedPromoCode(null);
      setDiscountAmount(0);
      setPromoFeedback(lang === "ar" ? res.errorAr || null : res.errorFr || null);
    }
  };

  const handleSubmitCart = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg(
        lang === "fr"
          ? "Veuillez saisir votre nom complet et votre numéro WhatsApp."
          : "يرجى كتابة الاسم الكامل ورقم الهاتف."
      );
      return;
    }

    const orderNotes = [
      `🚚 Panier COD (${cartCount} art.) - Ville: ${city}`,
      address.trim() ? `Adresse: ${address.trim()}` : null,
      appliedPromoCode && effectiveDiscount > 0
        ? `Promo: ${appliedPromoCode} (-${effectiveDiscount} DH)`
        : null,
      notes.trim() ? `Note: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    setIsSubmitting(true);
    try {
      for (const item of cart) {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            productId: item.product.id,
            quantity: item.quantity,
            notes: orderNotes,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Erreur lors de l'envoi de la commande.");
        }
      }

      const itemsList = cart
        .map((i) => `• ${i.product.name} x${i.quantity} (${i.product.price * i.quantity} DH)`)
        .join("\n");
      const waMessageFr = `Salam Boutique Bidan, je viens de passer commande :\n${itemsList}\n${
        effectiveDiscount > 0 ? `• Code Promo ${appliedPromoCode} : -${effectiveDiscount} DH\n` : ""
      }• Total COD : ${finalTotal} DH\n• Nom : ${customerName}\n• Tél : ${customerPhone}\n• Ville : ${city}${
        address ? ` (${address})` : ""
      }`;
      const waMessageAr = `السلام عليكم بوتيك بيدان، قمت بطلب المنتجات التالية:\n${itemsList}\n${
        effectiveDiscount > 0 ? `• كود الخصم ${appliedPromoCode} : -${effectiveDiscount} درهم\n` : ""
      }• المجموع عند الاستلام : ${finalTotal} درهم\n• الاسم : ${customerName}\n• الهاتف : ${customerPhone}\n• المدينة : ${city}${
        address ? ` (${address})` : ""
      }`;

      const waUrl = `https://wa.me/212712128124?text=${encodeURIComponent(
        lang === "ar" ? waMessageAr : waMessageFr
      )}`;

      setSubmittedSummary({
        phone: customerPhone.trim(),
        total: finalTotal,
        waUrl,
      });
      clearCart();
      setAppliedPromoCode(null);
      setPromoInput("");
      setPromoFeedback(null);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (lang === "fr"
            ? "Impossible d'enregistrer la commande. Réessayez ou utilisez WhatsApp."
            : "تعذر إرسال الطلب، يرجى المحاولة أو التواصل عبر واتساب.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedSummary(null);
    setErrorMsg("");
    setIsCartOpen(false);
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="w-full max-w-md bg-white text-[#1a1614] h-[100dvh] sm:h-full shadow-2xl border-s border-[#e8e2d8] flex flex-col"
      >
        {/* Drawer Header */}
        <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-[#faf8f5] border-b border-[#e8e2d8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#1a1614] text-[#d4af37] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif-luxury font-bold text-base text-[#1a1614]">
                {lang === "fr" ? "Mon Panier" : "سلة التسوق"} ({cartCount})
              </h2>
              <p className="text-[11px] text-[#8a6833] font-medium">
                {lang === "fr" ? "Boutique Bidan • Paiement à la livraison" : "بوتيك بيدان • الدفع عند الاستلام"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-black/5 text-[#786e64] hover:text-[#1a1614] cursor-pointer"
            aria-label="Fermer le panier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {cart.length > 0 && !submittedSummary && (
          <div className="px-5 py-3 bg-[#faf5ee] text-[#1a1614] border-b border-[#e8e2d8] space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold text-[#8a6833]">
                <Truck className="w-3.5 h-3.5 text-[#9e7d47]" />
                {remainingForFreeShipping > 0
                  ? lang === "fr"
                    ? `Plus que ${remainingForFreeShipping} DH pour la livraison offerte`
                    : `زيدي ${remainingForFreeShipping} درهم للحصول على توصيل مجاني`
                  : lang === "fr"
                  ? "Livraison Express Offerte débloquée ✨"
                  : "تهانينا! توصيل مجاني مفتوح لطلبيتك ✨"}
              </span>
              <span className="font-mono text-[#8a6833] font-bold">{shippingProgress}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#e8e2d8] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#bfa168] via-[#9e7d47] to-[#785a28] transition-all duration-500"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-4 pb-8 sm:p-5 space-y-4 sm:space-y-5">
          {submittedSummary ? (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1a1614]">
                  {lang === "fr" ? "Commande Confirmée !" : "تم تسجيل طلبيتك بنجاح !"}
                </h3>
                <p className="text-xs text-[#6b6259] max-w-xs mx-auto leading-relaxed">
                  {lang === "fr"
                    ? `Votre commande de ${submittedSummary.total} DH (COD) a été enregistrée. Notre équipe vous contactera rapidement.`
                    : `تم تسجيل طلبيتك بقيمة ${submittedSummary.total} درهم (الدفع عند الاستلام). سنتواصل معك لتأكيد الشحن.`}
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <a
                  href={submittedSummary.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{lang === "fr" ? "Confirmer sur WhatsApp" : "تأكيد الطلب عبر واتساب"}</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    const phone = submittedSummary.phone;
                    handleClose();
                    openTrackingModal(phone);
                  }}
                  className="w-full py-3 px-5 rounded-full bg-[#1a1614] hover:bg-black text-[#dfc89d] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PackageSearch className="w-4 h-4" />
                  <span>{lang === "fr" ? "Suivre ma commande" : "تتبع طلبيتي الآن 📦"}</span>
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#faf5ee] border border-[#e8e2d8] flex items-center justify-center mx-auto text-[#9e7d47]">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-luxury font-bold text-lg text-[#1a1614]">
                  {lang === "fr" ? "Votre panier est vide" : "سلة التسوق فارغة حالياً"}
                </h3>
                <p className="text-xs text-[#786e64] max-w-xs mx-auto">
                  {lang === "fr"
                    ? "Ajoutez plusieurs sacs, souliers ou châles pour commander en une seule fois."
                    : "أضيفي الحقائب أو الأحذية أو الإكسسوارات المفضلة لديك لطلبها دفعة واحدة."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 rounded-full bg-[#1a1614] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                {lang === "fr" ? "Découvrir la collection" : "تصفح المعروضات ✨"}
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-3">
                {cart.map(({ product, quantity }) => {
                  const img = getProductImage(product.images);
                  const title = lang === "ar" && product.nameAr ? product.nameAr : product.name;
                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-[#faf8f5] border border-[#e8e2d8]"
                    >
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-[#e2dcd3] shrink-0">
                        <Image
                          src={img}
                          alt={title}
                          fill
                          unoptimized={img.startsWith("data:")}
                          className="object-contain p-1"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif-luxury font-bold text-xs text-[#1a1614] truncate">
                          {title}
                        </h4>
                        <p className="text-xs font-bold text-[#9e7d47] mt-0.5">
                          {product.price} DH
                        </p>

                        <div className="flex items-center gap-2 mt-2">
                          <div className="inline-flex items-center rounded-lg bg-white border border-[#e2dcd3]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(product.id, quantity - 1)}
                              className="p-1.5 text-[#5c554b] hover:text-[#1a1614] cursor-pointer"
                              aria-label="Diminuer quantité"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold">{quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(product.id, quantity + 1)}
                              className="p-1.5 text-[#5c554b] hover:text-[#1a1614] cursor-pointer"
                              aria-label="Augmenter quantité"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            aria-label="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-end font-serif-luxury font-bold text-sm text-[#1a1614]">
                        {product.price * quantity} DH
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code Box */}
              <div className="p-3.5 rounded-2xl bg-[#faf8f5] border border-[#e8e2d8] space-y-2">
                <label className="text-[11px] font-bold text-[#8a6833] flex items-center gap-1.5 uppercase tracking-wider">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{lang === "fr" ? "Code Promo (optionnel)" : "كود التخفيض (اختياري)"}</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="BIDAN30"
                    dir="ltr"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#e2dcd3] bg-white text-xs font-mono uppercase text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 py-2 rounded-xl bg-[#1a1614] hover:bg-black text-[#dfc89d] text-xs font-bold cursor-pointer"
                  >
                    {lang === "fr" ? "Appliquer" : "تطبيق"}
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`text-[11px] font-semibold ${
                      appliedPromoCode ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {promoFeedback}
                  </p>
                )}
              </div>

              {/* Totals Summary */}
              <div className="p-4 rounded-2xl bg-[#faf5ee] border border-[#e2dcd3] text-[#1a1614] space-y-2 text-xs">
                <div className="flex justify-between text-[#6b6259]">
                  <span>{lang === "fr" ? "Sous-total" : "المجموع الأولي"}</span>
                  <span className="font-semibold text-[#1a1614]">{cartSubtotal} DH</span>
                </div>
                {effectiveDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>{lang === "fr" ? `Remise (${appliedPromoCode})` : `الخصم (${appliedPromoCode})`}</span>
                    <span>-{effectiveDiscount} DH</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2 border-t border-[#e2dcd3]">
                  <span className="font-bold text-sm text-[#1a1614]">
                    {lang === "fr" ? "Total à payer (COD)" : "المجموع عند الاستلام"}
                  </span>
                  <span className="font-sans tabular-nums text-xl font-extrabold text-[#8a6833]">
                    {finalTotal} DH
                  </span>
                </div>
              </div>

              {/* COD Checkout Form */}
              <form onSubmit={handleSubmitCart} className="space-y-3 pt-1">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {errorMsg}
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={lang === "fr" ? "Votre nom complet *" : "الاسم الكامل *"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e2dcd3] text-xs text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="06 XX XX XX XX *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e2dcd3] text-xs text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
                />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e2dcd3] bg-white text-xs font-semibold text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
                >
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={lang === "fr" ? "Quartier / Adresse de livraison" : "الحي وعنوان التوصيل"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e2dcd3] text-xs text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={lang === "fr" ? "Couleur, taille ou remarque..." : "اللون أو المقاس أو ملاحظة..."}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#e2dcd3] text-xs text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-5 rounded-full bg-gold-metallic text-[#120d0a] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{lang === "fr" ? "Validation..." : "جاري التأكيد..."}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {lang === "fr"
                          ? `Valider la commande (${finalTotal} DH)`
                          : `تأكيد الطلب الآن (${finalTotal} درهم)`}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
