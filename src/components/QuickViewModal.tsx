"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  X,
  MessageCircle,
  ShoppingBag,
  ShieldCheck,
  Truck,
  ChevronLeft,
  ChevronRight,
  Images,
  ZoomIn,
  ZoomOut,
  LayoutGrid,
  Maximize2,
  Heart,
  Plus,
  BellRing,
  CheckCircle2,
  Loader2,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { Product } from "@/types";
import { Language, translations } from "@/lib/translations";
import { getAllProductImages } from "@/lib/images";
import { getProductDirectUrl, copyTextToClipboard, buildProductWhatsAppUrl } from "@/lib/share";
import { useStore } from "@/context/StoreContext";

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
  onReserve: (product: Product) => void;
}

export default function QuickViewModal({
  product,
  isOpen,
  lang,
  onClose,
  onReserve,
}: QuickViewModalProps) {
  const { addToCart, isWishlisted, toggleWishlist, markViewed } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [galleryMode, setGalleryMode] = useState<"carousel" | "allGrid">("carousel");
  const [alertPhone, setAlertPhone] = useState("");
  const [alertSending, setAlertSending] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [alertError, setAlertError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const images = product ? getAllProductImages(product.images) : [];
  const totalImages = images.length;

  useEffect(() => {
    setActiveIndex(0);
    setIsZoomed(false);
    setGalleryMode("carousel");
    setAlertSent(false);
    setAlertError("");
    if (isOpen && product) {
      markViewed(product.id);
    }
  }, [product?.id, isOpen, product, markViewed]);

  const handlePrev = useCallback(() => {
    if (totalImages <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalImages) % totalImages);
    setIsZoomed(false);
  }, [totalImages]);

  const handleNext = useCallback(() => {
    if (totalImages <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalImages);
    setIsZoomed(false);
  }, [totalImages]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext]);

  if (!isOpen || !product) return null;

  const t = translations[lang];
  const safeIdx = activeIndex < totalImages ? activeIndex : 0;
  const currentImage = images[safeIdx] || images[0] || "/images/logo-bidan.png";
  const displayName = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const secondaryName = lang === "ar" ? product.name : product.nameAr;
  const description = lang === "ar" && product.descriptionAr ? product.descriptionAr : product.description;

  const directUrl = getProductDirectUrl(product.id);
  const waUrl = buildProductWhatsAppUrl(product, lang, directUrl);

  const handleCopyProductUrl = async () => {
    const ok = await copyTextToClipboard(directUrl);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto animate-in fade-in duration-200 text-[#1a1614]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl bg-white border border-[#e8e2d8] rounded-t-[24px] sm:rounded-[28px] overflow-hidden shadow-[0_25px_70px_rgba(26,22,20,0.22)] sm:my-auto max-h-[95dvh] sm:max-h-[92dvh] flex flex-col"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 end-3.5 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#1a1614] hover:text-[#9e7d47] border border-[#e2dcd3] flex items-center justify-center transition-all cursor-pointer shadow-md"
          title="Fermer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto flex-1">
          {/* Product Image & Multi-Angle Gallery Column (7 cols on desktop) */}
          <div className="md:col-span-7 bg-[#f8f6f2] flex flex-col justify-between border-b md:border-b-0 md:border-e border-[#e8e2d8]">
            {galleryMode === "allGrid" && totalImages > 1 ? (
              /* MODE B: ALL PHOTOS LARGE GRID SIMULTANEOUS VIEW */
              <div className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 pe-10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8a6833]">
                    <Images className="w-4 h-4" />
                    <span>
                      {lang === "fr"
                        ? `Toutes les photos & angles (${totalImages})`
                        : `جميع صور وزوايا المنتج (${totalImages})`}
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setGalleryMode("carousel")}
                    className="px-3 py-1.5 rounded-full bg-[#1a1614] text-[#dfc89d] text-[11px] font-bold flex items-center gap-1.5 shadow-sm cursor-pointer hover:opacity-90"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>{lang === "fr" ? "Vue Carrousel" : "عرض مكبر"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 max-h-[50dvh] sm:max-h-[62vh] overflow-y-auto pe-1">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl.slice(0, 30)}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setGalleryMode("carousel");
                      }}
                      className={`group relative aspect-square rounded-2xl overflow-hidden bg-white border-2 transition-all cursor-pointer shadow-sm ${
                        idx === safeIdx
                          ? "border-[#9e7d47] ring-2 ring-[#d4af37]/30"
                          : "border-[#e2dcd3] hover:border-[#9e7d47]"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${displayName} - vue ${idx + 1}`}
                        fill
                        unoptimized={imgUrl.startsWith("data:")}
                        className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full bg-[#1a1614]/85 text-[#dfc89d] text-[10px] font-bold">
                        {lang === "fr" ? `Vue ${idx + 1}` : `زاوية ${idx + 1}`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* MODE A: HERO CAROUSEL + WRAPPING ALL-THUMBNAILS GRID */
              <>
                <div className="relative aspect-square sm:aspect-[4/3.6] min-h-[250px] sm:min-h-[380px] w-full overflow-hidden flex items-center justify-center group">
                  <div
                    onClick={() => setIsZoomed((z) => !z)}
                    className="relative w-full h-full cursor-zoom-in"
                    title={lang === "fr" ? "Cliquer pour zoomer" : "اضغط للتكبير"}
                  >
                    <Image
                      src={currentImage}
                      alt={`${displayName} - vue ${safeIdx + 1}`}
                      fill
                      unoptimized={currentImage.startsWith("data:")}
                      className={`object-contain p-4 transition-transform duration-300 ease-out ${
                        isZoomed ? "scale-150 cursor-zoom-out" : "scale-100"
                      }`}
                      sizes="(max-width: 768px) 100vw, 58vw"
                      priority
                    />
                  </div>

                  {/* Top Badges: Category + All-Grid toggle + Counter + Zoom */}
                  <div className="absolute top-4 start-4 end-14 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/95 text-[#1a1614] border border-[#e2dcd3] backdrop-blur-md shadow-sm">
                      {product.category}
                    </span>

                    <div className="flex items-center gap-1.5 pointer-events-auto">
                      {totalImages > 1 && (
                        <button
                          type="button"
                          onClick={() => setGalleryMode("allGrid")}
                          className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#1a1614]/90 hover:bg-[#1a1614] text-[#dfc89d] backdrop-blur-md flex items-center gap-1.5 shadow-sm cursor-pointer transition-transform active:scale-95"
                          title={lang === "fr" ? "Afficher toutes les photos en grille" : "عرض جميع الصور"}
                        >
                          <LayoutGrid className="w-3 h-3" />
                          <span>
                            {lang === "fr" ? `Toutes (${totalImages})` : `الكل (${totalImages})`}
                          </span>
                        </button>
                      )}

                      {totalImages > 1 && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#1a1614] border border-[#e2dcd3] backdrop-blur-md shadow-sm">
                          {safeIdx + 1} / {totalImages}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setIsZoomed((z) => !z)}
                        className="w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#1a1614] border border-[#e2dcd3] flex items-center justify-center shadow-sm cursor-pointer"
                        title={isZoomed ? "Réduire" : "Zoomer"}
                      >
                        {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Prev / Next Carousel Buttons */}
                  {totalImages > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="absolute start-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#1a1614] text-[#1a1614] hover:text-[#dfc89d] border border-[#e2dcd3] flex items-center justify-center shadow-md transition-all cursor-pointer active:scale-90"
                        aria-label="Photo précédente"
                      >
                        {lang === "ar" ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                      </button>

                      <button
                        type="button"
                        onClick={handleNext}
                        className="absolute end-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#1a1614] text-[#1a1614] hover:text-[#dfc89d] border border-[#e2dcd3] flex items-center justify-center shadow-md transition-all cursor-pointer active:scale-90"
                        aria-label="Photo suivante"
                      >
                        {lang === "ar" ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                      </button>
                    </>
                  )}

                  {/* In stock status pill */}
                  <div className="absolute bottom-3 start-4 pointer-events-none z-10">
                    {product.inStock ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50/95 text-emerald-800 border border-emerald-200 shadow-sm backdrop-blur-md">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>{lang === "fr" ? "Disponible en stock • Livraison Maroc" : "متوفر في المخزون • توصيل سريع"}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50/95 text-rose-800 border border-rose-200 shadow-sm backdrop-blur-md">
                        <span>{lang === "fr" ? "Rupture de stock" : "نفذ من المخزون"}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Visible Multi-Row Grid of ALL Product Angles */}
                {totalImages > 1 && (
                  <div className="p-3.5 sm:p-4 bg-white/90 border-t border-[#e8e2d8] space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-[#786e64]">
                      <span className="font-bold text-[#8a6833] flex items-center gap-1.5">
                        <Images className="w-3.5 h-3.5" />
                        <span>
                          {lang === "fr"
                            ? `Toutes les vues & angles (${totalImages})`
                            : `جميع الصور والزوايا (${totalImages})`}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setGalleryMode("allGrid")}
                        className="text-[#9e7d47] hover:underline font-bold cursor-pointer"
                      >
                        {lang === "fr" ? "Agrandir tout ↗" : "تكبير الكل ↗"}
                      </button>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-40 overflow-y-auto p-0.5">
                      {images.map((imgUrl, idx) => {
                        const isActive = idx === safeIdx;
                        return (
                          <button
                            key={`${imgUrl.slice(0, 30)}-${idx}`}
                            type="button"
                            onClick={() => {
                              setActiveIndex(idx);
                              setIsZoomed(false);
                            }}
                            className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#f8f6f2] ${
                              isActive
                                ? "border-[#9e7d47] ring-2 ring-[#d4af37]/40 scale-[1.03] shadow-md"
                                : "border-[#e2dcd3] opacity-75 hover:opacity-100 hover:border-[#9e7d47]/60"
                            }`}
                          >
                            <Image
                              src={imgUrl}
                              alt={`Angle ${idx + 1}`}
                              fill
                              unoptimized={imgUrl.startsWith("data:")}
                              className="object-contain p-1"
                            />
                            <span
                              className={`absolute bottom-0.5 end-0.5 px-1 rounded text-[9px] font-bold ${
                                isActive ? "bg-[#9e7d47] text-white" : "bg-black/70 text-white"
                              }`}
                            >
                              {idx + 1}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Product Details Column (5 cols on desktop) */}
          <div className="md:col-span-5 p-4 pb-7 sm:p-7 flex flex-col justify-between space-y-4 sm:space-y-5 bg-white">
            <div className="space-y-4">
              <div className="pe-8">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] text-[#8a6833] uppercase tracking-[0.2em] font-semibold block">
                    Boutique Bidan • En Ligne
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#1a1614] text-[#dfc89d]">
                    Réf #{product.id}
                  </span>
                </div>
                <h3 className="font-serif-luxury text-2xl sm:text-3xl font-extrabold text-[#1a1614] leading-tight">
                  {displayName}
                </h3>
                {secondaryName && (
                  <p className="text-sm text-[#786e64] font-arabic-luxury mt-1">
                    {secondaryName}
                  </p>
                )}
              </div>

              {/* Price Tag & Wishlist Toggle */}
              <div className="flex items-center justify-between gap-2 pt-1 pb-3 border-b border-[#e8e2d8]">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-extrabold font-serif-luxury text-[#1a1614]">
                    {product.price}
                  </span>
                  <span className="text-base font-bold text-[#8a6833]">DH</span>
                  <span className="text-xs text-[#786e64] ms-1">
                    {lang === "fr" ? "(En ligne)" : "(متجر إلكتروني)"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyProductUrl}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                      copiedLink
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                        : "bg-[#faf8f5] border-[#e2dcd3] text-[#574e46] hover:border-[#9e7d47] hover:text-[#9e7d47]"
                    }`}
                    title={lang === "fr" ? "Copier le lien direct" : "نسخ الرابط المباشر"}
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? (lang === "fr" ? "Copié" : "تم") : (lang === "fr" ? "Lien" : "الرابط")}</span>
                  </button>

                  <a
                    href={`/p/${product.id}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#e2dcd3] bg-[#faf8f5] text-[#574e46] hover:border-[#9e7d47] hover:text-[#9e7d47] transition-all"
                    title={lang === "fr" ? "Ouvrir la page du produit" : "فتح صفحة المنتج"}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                      isWishlisted(product.id)
                        ? "bg-rose-50 border-rose-300 text-rose-600"
                        : "bg-[#faf8f5] border-[#e2dcd3] text-[#574e46] hover:border-rose-300 hover:text-rose-500"
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isWishlisted(product.id) ? "fill-rose-500" : ""}`} />
                    <span>{isWishlisted(product.id) ? (lang === "fr" ? "Favori" : "مفضلة") : (lang === "fr" ? "Sauver" : "حفظ")}</span>
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#574e46] leading-relaxed font-light">
                {description ||
                  (lang === "fr"
                    ? "Pièce d'exception sélectionnée pour son élégance intemporelle et ses finitions soignées."
                    : "قطعة راقية تم اختيارها بعناية لتضفي لمسة من الفخامة والجمال على إطلالتك.")}
              </p>

              {/* Multi-angle summary box */}
              {totalImages > 1 && (
                <button
                  type="button"
                  onClick={() => setGalleryMode(galleryMode === "carousel" ? "allGrid" : "carousel")}
                  className="w-full flex items-center justify-between gap-2 p-3 rounded-xl bg-[#faf8f5] hover:bg-[#f3ede3] border border-[#d4af37]/40 text-[11px] text-[#8a6833] font-bold transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Images className="w-4 h-4 shrink-0" />
                    <span>
                      {lang === "fr"
                        ? `${totalImages} photos & angles disponibles`
                        : `${totalImages} صور وزوايا متوفرة لهاد الموديل`}
                    </span>
                  </span>
                  <span className="underline">
                    {galleryMode === "carousel"
                      ? lang === "fr"
                        ? "Tout afficher"
                        : "عرض الكل"
                      : lang === "fr"
                      ? "Carrousel"
                      : "مكبر"}
                  </span>
                </button>
              )}

              {/* Trust highlights */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#faf8f5] border border-[#e8e2d8]">
                  <Truck className="w-4 h-4 text-[#9e7d47] flex-shrink-0" />
                  <span className="text-[11px] text-[#574e46]">
                    {lang === "fr" ? "Livraison Maroc 24/48h" : "توصيل لكافة المدن"}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#faf8f5] border border-[#e8e2d8]">
                  <ShieldCheck className="w-4 h-4 text-[#9e7d47] flex-shrink-0" />
                  <span className="text-[11px] text-[#574e46]">
                    {lang === "fr" ? "Paiement à la livraison COD" : "الدفع عند الاستلام"}
                  </span>
                </div>
              </div>

              {/* Back-in-Stock Alert Box when Out of Stock */}
              {!product.inStock && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <BellRing className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {lang === "fr"
                        ? "Rupture de stock — Soyez prévenu dès le retour !"
                        : "نفذت الكمية — بغيتي نخبروك ملي يرجع متوفر ؟"}
                    </span>
                  </div>
                  {alertSent ? (
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-white/80 p-2.5 rounded-xl border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {lang === "fr"
                          ? "Enregistré ! Nous vous contacterons dès son retour."
                          : "تم تسجيل رقمك بنجاح ! غادي نراسلوك فـ الواتساب غير يرجع."}
                      </span>
                    </div>
                  ) : (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setAlertError("");
                        if (alertPhone.trim().length < 8) {
                          setAlertError(lang === "fr" ? "Numéro invalide" : "رقم الهاتف غير صحيح");
                          return;
                        }
                        setAlertSending(true);
                        try {
                          const res = await fetch("/api/stock-alerts", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              productId: product.id,
                              customerPhone: alertPhone.trim(),
                            }),
                          });
                          const json = await res.json();
                          if (!res.ok || !json.success) {
                            throw new Error(json.error || "Erreur");
                          }
                          setAlertSent(true);
                        } catch {
                          setAlertError(lang === "fr" ? "Erreur d'enregistrement" : "تعذر التسجيل، جرب مرة أخرى");
                        } finally {
                          setAlertSending(false);
                        }
                      }}
                      className="flex flex-col sm:flex-row gap-2"
                    >
                      <input
                        type="tel"
                        value={alertPhone}
                        onChange={(e) => setAlertPhone(e.target.value)}
                        placeholder="06 XX XX XX XX"
                        className="flex-1 min-w-0 px-3 py-2.5 sm:py-2 rounded-xl border border-amber-300 bg-white text-xs text-[#1a1614] focus:outline-none focus:border-[#9e7d47]"
                      />
                      <button
                        type="submit"
                        disabled={alertSending}
                        className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        {alertSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                        <span>{lang === "fr" ? "Prévenir" : "أعلمني"}</span>
                      </button>
                    </form>
                  )}
                  {alertError && <p className="text-[11px] text-rose-600 font-semibold">{alertError}</p>}
                </div>
              )}
            </div>

            {/* CTAs */}
            <div className="space-y-2.5 pt-4 border-t border-[#e8e2d8]">
              {product.inStock && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, 1);
                      onClose();
                    }}
                    className="py-3.5 px-4 rounded-2xl bg-[#faf5ee] hover:bg-[#f0e6d6] text-[#8a6833] border border-[#d6c4a8] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === "fr" ? "Ajouter au panier" : "أضف للسلة 🛍️"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReserve(product);
                    }}
                    className="py-3.5 px-4 rounded-2xl bg-[#1a1614] hover:bg-[#2d2724] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-98"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{lang === "fr" ? "Commander (COD)" : "طلب سريع (كاش)"}</span>
                  </button>
                </div>
              )}

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>{t.orderWhatsApp}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
