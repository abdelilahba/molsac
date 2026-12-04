"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCircle2,
  Heart,
  Images,
  Loader2,
  Maximize2,
  MessageCircle,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  BellRing,
  ZoomIn,
  ZoomOut,
  Copy,
} from "lucide-react";
import { Product } from "@/types";
import { Language, translations } from "@/lib/translations";
import { getAllProductImages, getProductImage } from "@/lib/images";
import {
  getProductDirectUrl,
  copyTextToClipboard,
  buildProductWhatsAppUrl,
} from "@/lib/share";
import { StoreProvider, useStore } from "@/context/StoreContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import OrderTrackingModal from "@/components/OrderTrackingModal";
import OrderModal from "@/components/OrderModal";

interface ProductDetailViewProps {
  product: Product | null;
  relatedProducts: Product[];
}

const CATEGORY_LABELS: Record<string, { fr: string; ar: string; icon: string }> = {
  SAC: { fr: "Sac de Luxe", ar: "حقيبة راقية (صاك)", icon: "👜" },
  CHAUSSURE: { fr: "Soulier & Sandale", ar: "حذاء أنيق (صباط)", icon: "👠" },
  CHALE: { fr: "Châle & Pashmina", ar: "شال كشمير / حرير", icon: "🧣" },
  FOULARD: { fr: "Foulard & Sebniya", ar: "سبنية فاسية / وشاح", icon: "🧕" },
  ACCESSOIRE: { fr: "Accessoire & Bijou", ar: "إكسسوار راقي", icon: "💍" },
};

function ProductDetailContent({
  product,
  relatedProducts,
  lang,
  onLanguageChange,
}: ProductDetailViewProps & {
  lang: Language;
  onLanguageChange: (l: Language) => void;
}) {
  const t = translations[lang];
  const { addToCart, isWishlisted, toggleWishlist, markViewed } = useStore();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [galleryMode, setGalleryMode] = useState<"carousel" | "allGrid">("carousel");
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const [alertPhone, setAlertPhone] = useState("");
  const [alertSending, setAlertSending] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [alertError, setAlertError] = useState("");

  const images = product ? getAllProductImages(product.images) : [];
  const totalImages = images.length;

  useEffect(() => {
    setActiveIndex(0);
    setIsZoomed(false);
    setGalleryMode("carousel");
    if (product) {
      markViewed(product.id);
    }
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setCanNativeShare(true);
    }
  }, [product, markViewed]);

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

  const handleCopyProductLink = async () => {
    if (!product) return;
    const url = getProductDirectUrl(product.id);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (!product || typeof navigator === "undefined" || !navigator.share) return;
    const url = getProductDirectUrl(product.id);
    const title = lang === "ar" && product.nameAr ? product.nameAr : product.name;
    try {
      await navigator.share({
        title: `${title} • Boutique Bidan`,
        text: `${title} (${product.price} DH)`,
        url,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  if (!product) {
    return (
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="min-h-screen bg-[#faf8f5] text-[#1a1614] flex flex-col font-sans overflow-x-clip"
      >
        <Header lang={lang} onLanguageChange={onLanguageChange} />

        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#e8e2d8] p-6 sm:p-8 text-center shadow-sm space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#faf5ee] border border-[#d4af37]/40 flex items-center justify-center text-2xl">
              👜
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif-luxury text-[#1a1614]">
              {lang === "fr" ? "Article introuvable" : "هذا المنتج غير متوفر حالياً"}
            </h1>
            <p className="text-xs sm:text-sm text-[#786e64] leading-relaxed">
              {lang === "fr"
                ? "Cet article a peut-être été vendu ou retiré du catalogue. Découvrez nos nouveautés disponibles dès maintenant."
                : "ربما تم بيع هذه القطعة أو إزالتها. تصفحوا أحدث الموديلات المتوفرة حالياً في متجرنا."}
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#1a1614] hover:bg-black text-[#dfc89d] font-bold text-xs uppercase tracking-wider transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>{lang === "fr" ? "Voir tout le catalogue" : "تصفح جميع المعروضات"}</span>
            </Link>
          </div>
        </main>

        <Footer lang={lang} />
        <CartDrawer lang={lang} />
        <OrderTrackingModal lang={lang} />
      </div>
    );
  }

  const safeIdx = activeIndex < totalImages ? activeIndex : 0;
  const currentImage = images[safeIdx] || images[0] || "/images/logo-bidan.png";
  const displayName = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const secondaryName = lang === "ar" ? product.name : product.nameAr;
  const description =
    lang === "ar" && product.descriptionAr ? product.descriptionAr : product.description;

  const catMeta = CATEGORY_LABELS[product.category] || {
    fr: product.category,
    ar: product.category,
    icon: "✨",
  };

  const directUrl = getProductDirectUrl(product.id);
  const waUrl = buildProductWhatsAppUrl(product, lang, directUrl);

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-[#faf8f5] text-[#1a1614] selection:bg-[#9e7d47] selection:text-white flex flex-col font-sans overflow-x-clip"
    >
      <Header lang={lang} onLanguageChange={onLanguageChange} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-8">
        {/* Top Breadcrumb + Quick Share Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#faf5ee] border border-[#e8e2d8] text-xs font-bold text-[#1a1614] transition-colors shadow-sm"
          >
            {lang === "ar" ? (
              <ArrowRight className="w-3.5 h-3.5 text-[#9e7d47]" />
            ) : (
              <ArrowLeft className="w-3.5 h-3.5 text-[#9e7d47]" />
            )}
            <span>{lang === "fr" ? "Retour au catalogue" : "الرجوع لجميع المعروضات"}</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-white border border-[#e8e2d8] text-[11px] font-mono font-bold text-[#786e64]">
              #{product.id}
            </span>

            <button
              type="button"
              onClick={handleCopyProductLink}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer shadow-sm ${
                copied
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white hover:bg-[#faf5ee] text-[#1a1614] border-[#e8e2d8]"
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5 text-[#9e7d47]" />}
              <span>
                {copied
                  ? lang === "fr"
                    ? "Lien copié !"
                    : "تم نسخ الرابط !"
                  : lang === "fr"
                  ? "Copier le lien"
                  : "نسخ الرابط"}
              </span>
            </button>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white hover:bg-[#faf5ee] text-[#1a1614] border border-[#e8e2d8] transition-all cursor-pointer shadow-sm"
                title={lang === "fr" ? "Partager" : "مشاركة"}
              >
                <Share2 className="w-3.5 h-3.5 text-[#9e7d47]" />
                <span className="hidden sm:inline">{lang === "fr" ? "Partager" : "مشاركة"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Luxury Product Card */}
        <div className="bg-white border border-[#e8e2d8] rounded-3xl sm:rounded-[32px] overflow-hidden shadow-[0_18px_50px_rgba(26,22,20,0.08)] grid grid-cols-1 lg:grid-cols-12">
          {/* Gallery Showcase Column (7 cols) */}
          <div className="lg:col-span-7 bg-[#f8f6f2] flex flex-col justify-between border-b lg:border-b-0 lg:border-e border-[#e8e2d8]">
            {galleryMode === "allGrid" && totalImages > 1 ? (
              <div className="p-4 sm:p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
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
                    className="px-3 py-1.5 rounded-full bg-[#1a1614] text-[#dfc89d] text-[11px] font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>{lang === "fr" ? "Vue Carrousel" : "عرض مكبر"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl.slice(0, 30)}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setGalleryMode("carousel");
                      }}
                      className={`relative aspect-square rounded-2xl overflow-hidden bg-white border-2 transition-all cursor-pointer shadow-sm ${
                        idx === safeIdx
                          ? "border-[#9e7d47] ring-2 ring-[#d4af37]/30"
                          : "border-[#e2dcd3] hover:border-[#9e7d47]"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${displayName} ${idx + 1}`}
                        fill
                        unoptimized={imgUrl.startsWith("data:")}
                        className="object-contain p-2"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="relative aspect-square sm:aspect-[4/3] w-full flex items-center justify-center p-4 sm:p-8 overflow-hidden group">
                  <Image
                    src={currentImage}
                    alt={`${displayName} - vue ${safeIdx + 1}`}
                    fill
                    priority
                    unoptimized={currentImage.startsWith("data:")}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className={`object-contain p-3 sm:p-6 transition-transform duration-500 ${
                      isZoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in"
                    }`}
                    onClick={() => setIsZoomed(!isZoomed)}
                  />

                  {/* Top Start Badges */}
                  <div className="absolute top-3.5 start-3.5 z-20 flex flex-col gap-1.5">
                    {product.featured && (
                      <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#8a6833] border border-[#9e7d47]/40 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                        ★ {lang === "fr" ? "Coup de Cœur" : "قطعة مميزة"}
                      </span>
                    )}
                    {totalImages > 1 && (
                      <button
                        type="button"
                        onClick={() => setGalleryMode("allGrid")}
                        className="px-2.5 py-1 rounded-full bg-[#1a1614]/85 text-[#dfc89d] text-[10px] font-bold flex items-center gap-1 shadow-sm cursor-pointer hover:bg-black"
                      >
                        <Images className="w-3 h-3" />
                        <span>
                          {safeIdx + 1} / {totalImages}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Zoom Toggle */}
                  <button
                    type="button"
                    onClick={() => setIsZoomed(!isZoomed)}
                    className="absolute bottom-3.5 end-3.5 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1a1614] border border-[#e2dcd3] flex items-center justify-center shadow-sm cursor-pointer"
                    title={lang === "fr" ? "Zoom" : "تكبير"}
                  >
                    {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                  </button>

                  {/* Carousel Arrows */}
                  {totalImages > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Photo précédente"
                        className="absolute start-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1a1614] border border-[#e2dcd3] flex items-center justify-center shadow-md cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5 ltr:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Photo suivante"
                        className="absolute end-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#1a1614] border border-[#e2dcd3] flex items-center justify-center shadow-md cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5 ltr:rotate-180" />
                      </button>
                    </>
                  )}
                </div>

                {/* Multi-Angle Thumbnail Strip */}
                {totalImages > 1 && (
                  <div className="px-4 pb-4 flex items-center gap-2 overflow-x-auto scrollbar-none">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl.slice(0, 25)}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setIsZoomed(false);
                        }}
                        className={`relative w-16 h-16 rounded-xl overflow-hidden bg-white border-2 shrink-0 cursor-pointer transition-all ${
                          idx === safeIdx
                            ? "border-[#9e7d47] ring-2 ring-[#d4af37]/30 scale-105"
                            : "border-[#e2dcd3] opacity-75 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`Miniature ${idx + 1}`}
                          fill
                          unoptimized={imgUrl.startsWith("data:")}
                          className="object-contain p-1"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Product Details & Direct Order Column (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {/* Category + Availability */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8a6833] bg-[#faf5ee] border border-[#e8e2d8] px-3 py-1 rounded-full">
                  <span>{catMeta.icon}</span>
                  <span>{lang === "ar" ? catMeta.ar : catMeta.fr}</span>
                </span>

                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    product.inStock
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  {product.inStock
                    ? lang === "fr"
                      ? "En Stock • Livraison 24/48h"
                      : "● متوفر للتوصيل الفوري"
                    : lang === "fr"
                    ? "Rupture de stock"
                    : "○ نفذت الكمية"}
                </span>
              </div>

              {/* Titles */}
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold font-serif-luxury text-[#1a1614] leading-snug">
                  {displayName}
                </h1>
                {secondaryName && secondaryName !== displayName && (
                  <p className="text-sm text-[#786e64] font-arabic-luxury mt-1">
                    {secondaryName}
                  </p>
                )}
              </div>

              {/* Price + Wishlist */}
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[#e8e2d8]">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-extrabold font-sans tabular-nums text-[#1a1614]">
                    {product.price}
                  </span>
                  <span className="text-base font-bold text-[#8a6833]">
                    {lang === "ar" ? "درهم" : "DH"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                    isWishlisted(product.id)
                      ? "bg-rose-50 border-rose-300 text-rose-600"
                      : "bg-[#faf8f5] border-[#e2dcd3] text-[#574e46] hover:border-rose-300 hover:text-rose-500"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted(product.id) ? "fill-rose-500" : ""}`} />
                  <span>
                    {isWishlisted(product.id)
                      ? lang === "fr"
                        ? "Favori"
                        : "في المفضلة"
                      : lang === "fr"
                      ? "Sauver"
                      : "حفظ"}
                  </span>
                </button>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#574e46] leading-relaxed">
                {description ||
                  (lang === "fr"
                    ? "Pièce d'exception sélectionnée par Boutique Bidan pour son élégance et ses finitions soignées. Paiement à la réception partout au Maroc."
                    : "قطعة راقية مختارة بعناية من بوتيك بيدان بجودة ممتازة وتصميم أنيق. الدفع نقداً عند الاستلام في جميع مدن المغرب.")}
              </p>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#faf8f5] border border-[#e8e2d8]">
                  <Truck className="w-4 h-4 text-[#9e7d47] shrink-0" />
                  <span className="text-[11px] font-medium text-[#574e46]">
                    {lang === "fr" ? "Livraison Maroc 24/48h" : "توصيل سريع للمدن"}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#faf8f5] border border-[#e8e2d8]">
                  <ShieldCheck className="w-4 h-4 text-[#9e7d47] shrink-0" />
                  <span className="text-[11px] font-medium text-[#574e46]">
                    {lang === "fr" ? "Paiement à la livraison" : "الدفع عند الاستلام"}
                  </span>
                </div>
              </div>

              {/* Back-in-Stock Alert if Out of Stock */}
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
                          ? "Enregistré ! Nous vous préviendrons sur WhatsApp."
                          : "تم تسجيل رقمك بنجاح ! غادي نراسلوك غير يرجع."}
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
                          if (!res.ok || !json.success) throw new Error(json.error || "Erreur");
                          setAlertSent(true);
                        } catch {
                          setAlertError(
                            lang === "fr" ? "Erreur d'enregistrement" : "تعذر التسجيل، جرب مرة أخرى"
                          );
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
                        className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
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

            {/* Purchase CTAs */}
            <div className="space-y-2.5 pt-4 border-t border-[#e8e2d8]">
              {product.inStock && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="py-3.5 px-4 rounded-2xl bg-[#faf5ee] hover:bg-[#f0e6d6] text-[#8a6833] border border-[#d6c4a8] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === "fr" ? "Ajouter au panier" : "أضف للسلة 🛍️"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsOrderModalOpen(true)}
                    className="py-3.5 px-4 rounded-2xl bg-[#1a1614] hover:bg-black text-[#dfc89d] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-98"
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
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>{t.orderWhatsApp}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-bold font-serif-luxury text-[#1a1614]">
                {lang === "fr" ? "Vous aimerez aussi" : "موديلات أخرى قد تعجبك ✨"}
              </h2>
              <Link
                href="/"
                className="text-xs font-bold text-[#9e7d47] hover:underline whitespace-nowrap"
              >
                {lang === "fr" ? "Tout voir →" : "عرض الكل ←"}
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.map((item) => {
                const thumb = getProductImage(item.images);
                const itemTitle = lang === "ar" && item.nameAr ? item.nameAr : item.name;
                return (
                  <Link
                    key={item.id}
                    href={`/p/${item.id}`}
                    className="group bg-white rounded-2xl border border-[#e8e2d8] hover:border-[#9e7d47] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative aspect-[4/5] bg-[#f8f6f2]">
                      <Image
                        src={thumb}
                        alt={itemTitle}
                        fill
                        unoptimized={thumb.startsWith("data:")}
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-2.5 sm:p-3 space-y-1">
                      <h3 className="text-xs sm:text-sm font-bold text-[#1a1614] truncate">
                        {itemTitle}
                      </h3>
                      <p className="text-xs font-extrabold text-[#9e7d47] tabular-nums">
                        {item.price} {lang === "ar" ? "درهم" : "DH"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer lang={lang} />
      <CartDrawer lang={lang} />
      <OrderTrackingModal lang={lang} />
      <OrderModal
        product={product}
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        lang={lang}
      />
    </div>
  );
}

export default function ProductDetailView({
  product,
  relatedProducts,
}: ProductDetailViewProps) {
  const [lang, setLang] = useState<Language>("ar");

  return (
    <StoreProvider>
      <ProductDetailContent
        product={product}
        relatedProducts={relatedProducts}
        lang={lang}
        onLanguageChange={setLang}
      />
    </StoreProvider>
  );
}
