"use client";

import { useState } from "react";
import Image from "next/image";
import {
  MessageCircle,
  ShoppingBag,
  AlertCircle,
  Eye,
  Images,
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  BellRing,
} from "lucide-react";
import { Product } from "@/types";
import { Language, translations } from "@/lib/translations";
import { getProductImage, getAllProductImages } from "@/lib/images";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
  lang: Language;
  index?: number;
  onReserve: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  layoutMode?: "grid" | "editorial";
}

export default function ProductCard({
  product,
  lang,
  index = 0,
  onReserve,
  onQuickView,
  layoutMode = "grid",
}: ProductCardProps) {
  const t = translations[lang];
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const liked = isWishlisted(product.id);
  const allImages = getAllProductImages(product.images);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const safeIdx = activeImageIdx < allImages.length ? activeImageIdx : 0;
  const activeImage = allImages[safeIdx] || getProductImage(product.images);
  const secondaryHoverImage = allImages.length > 1 && safeIdx === 0 ? allImages[1] : null;

  const displayName = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const secondaryName = lang === "ar" ? product.name : product.nameAr;
  const description = lang === "ar" && product.descriptionAr ? product.descriptionAr : product.description;

  const categoryLabels: Record<string, { fr: string; ar: string; icon: string }> = {
    SAC: { fr: "Sac de Luxe", ar: "حقيبة راقية (صاك)", icon: "👜" },
    CHAUSSURE: { fr: "Soulier & Sandale", ar: "حذاء أنيق (صباط)", icon: "👠" },
    CHALE: { fr: "Châle & Pashmina", ar: "شال كشمير / حرير", icon: "🧣" },
    FOULARD: { fr: "Foulard & Sebniya", ar: "سبنية فاسية / وشاح", icon: "🧕" },
    ACCESSOIRE: { fr: "Accessoire & Bijou", ar: "إكسسوار راقي", icon: "💍" },
  };

  const catMeta = categoryLabels[product.category] || {
    fr: product.category,
    ar: product.category,
    icon: "✨",
  };

  // Pre-filled WhatsApp Concierge Message
  const waTextFr = `Salam, je souhaite commander cet article chez Boutique Bidan :\n• Modèle : ${product.name}\n• Prix : ${product.price} DH\nEst-il disponible pour livraison ?`;
  const waTextAr = `السلام عليكم، أرغب في طلب هذا المنتج من بوتيك بيدان:\n• الموديل : ${product.nameAr || product.name}\n• الثمن : ${product.price} درهم\nهل هو متوفر حالياً للتوصيل ؟`;
  const waUrl = `https://wa.me/212712128124?text=${encodeURIComponent(lang === "ar" ? waTextAr : waTextFr)}`;

  const isEditorial = layoutMode === "editorial";

  const handleCycleImage = (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    if (allImages.length <= 1) return;
    setActiveImageIdx((prev) => (prev + delta + allImages.length) % allImages.length);
  };

  return (
    <div
      style={{ animationDelay: `${(index % 12) * 55}ms` }}
      className={`group relative bg-white rounded-2xl sm:rounded-[24px] overflow-hidden border border-[#ebe5dc] hover:border-[#9e7d47]/70 shadow-[0_2px_14px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_45px_rgba(26,22,20,0.12)] transition-all duration-500 ease-out flex flex-col justify-between transform hover:-translate-y-2 animate-fade-in-up ${
        isEditorial ? "sm:grid sm:grid-cols-12 sm:gap-6 sm:items-center" : ""
      }`}
    >
      {/* Top Image Showcase Area with Multi-Angle Controls */}
      <div
        onClick={() => onQuickView?.(product)}
        className={`relative w-full overflow-hidden bg-gradient-to-b from-[#f9f7f3] to-[#f2eee7] ${
          onQuickView ? "cursor-pointer" : ""
        } ${
          isEditorial ? "sm:col-span-6 aspect-square sm:aspect-auto sm:h-full min-h-[300px]" : "aspect-[4/5]"
        }`}
      >
        {/* Active Product Image with Soft Floating Motion */}
        <div
          style={{ animationDelay: `${(index % 4) * 0.9}s` }}
          className="relative w-full h-full animate-soft-float"
        >
          <Image
            src={activeImage}
            alt={`${displayName} - vue ${safeIdx + 1}`}
            fill
            unoptimized={activeImage.startsWith("data:")}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-contain p-2.5 transition-all duration-700 ease-out ${
              secondaryHoverImage
                ? "group-hover:opacity-0 group-hover:scale-108"
                : "group-hover:scale-105"
            }`}
          />
        </div>

        {/* Secondary Angle Image (Cross-fade on Hover when on first angle) */}
        {secondaryHoverImage && (
          <Image
            src={secondaryHoverImage}
            alt={`${displayName} - vue secondaire`}
            fill
            unoptimized={secondaryHoverImage.startsWith("data:")}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain p-2.5 transition-all duration-700 ease-out opacity-0 group-hover:opacity-100 group-hover:scale-108 pointer-events-none"
          />
        )}

        {/* Luxury Sheen Light Sweep */}
        <div
          style={{ animationDelay: `${(index % 4) * 1.6}s` }}
          className="luxury-sheen-effect product-auto-sheen pointer-events-none"
        />

        {/* Floating Top Badges */}
        <div className="absolute top-2 start-2 end-2 sm:top-2.5 sm:start-2.5 sm:end-2.5 flex items-start justify-between gap-1 pointer-events-none z-10">
          {/* Department / Category Tag with Reference Code (compact on narrow mobile cards) */}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-xl text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-white/95 text-[#1a1614] border border-[#e2dcd3] backdrop-blur-md shadow-sm group-hover:border-[#9e7d47]/40 transition-colors duration-300 max-w-[60%] truncate">
            <span className="shrink-0">{catMeta.icon}</span>
            <span className="hidden sm:inline truncate">{lang === "ar" ? catMeta.ar : catMeta.fr}</span>
            <span className="text-[#9e7d47] font-mono font-semibold shrink-0">#{product.id}</span>
          </span>

          {/* Multi-angle counter + Wishlist Heart */}
          <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto shrink-0">
            {allImages.length > 1 && (
              <span className="inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-xl text-[9px] sm:text-[10px] font-bold bg-[#1a1614]/85 text-[#dfc89d] border border-[#dfc89d]/30 backdrop-blur-md shadow-sm pointer-events-none">
                <Images className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                <span>
                  {safeIdx + 1}/{allImages.length}
                </span>
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-label={liked ? "Retirer des favoris" : "Ajouter aux favoris"}
              className={`w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md border shadow-sm transition-all cursor-pointer active:scale-90 ${
                liked
                  ? "bg-rose-50 border-rose-300 text-rose-500"
                  : "bg-white/90 hover:bg-white border-[#e2dcd3] text-[#786e64] hover:text-rose-500"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? "fill-rose-500" : ""}`} />
            </button>
          </div>
        </div>

        {/* Angle prev/next hover arrows */}
        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => handleCycleImage(e, -1)}
              className="absolute start-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/90 hover:bg-[#1a1614] text-[#1a1614] hover:text-[#dfc89d] border border-[#e2dcd3] flex items-center justify-center shadow-md opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
              aria-label="Angle précédent"
            >
              {lang === "ar" ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={(e) => handleCycleImage(e, 1)}
              className="absolute end-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-white/90 hover:bg-[#1a1614] text-[#1a1614] hover:text-[#dfc89d] border border-[#e2dcd3] flex items-center justify-center shadow-md opacity-90 sm:opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
              aria-label="Angle suivant"
            >
              {lang === "ar" ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </>
        )}

        {/* Quick View Floating Button (desktop hover; mobile taps image directly) */}
        {onQuickView && (
          <div className="hidden md:flex absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-black/15 backdrop-blur-[1px]">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="pointer-events-auto px-4 py-2 rounded-full bg-[#1a1614] hover:bg-black text-white font-bold text-xs uppercase tracking-wider shadow-2xl flex items-center gap-2 transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 ease-out cursor-pointer hover:scale-105 active:scale-95"
            >
              <Eye className="w-3.5 h-3.5 text-[#dfc89d]" />
              <span>
                {allImages.length > 1
                  ? lang === "ar"
                    ? `شوف ${allImages.length} زوايا`
                    : `Voir ${allImages.length} angles`
                  : t.quickView || "Aperçu Rapide"}
              </span>
            </button>
          </div>
        )}

        {/* Bottom row: Stock pill + interactive angle dots */}
        <div className="absolute bottom-2 start-2 end-2 sm:bottom-2.5 sm:start-2.5 sm:end-2.5 z-10 flex items-center justify-between gap-1.5 pointer-events-none">
          <div>
            {product.inStock ? (
              <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold tracking-wide bg-white/95 text-emerald-800 border border-emerald-200/80 shadow-sm backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{t.inStock}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold tracking-wide bg-white/95 text-rose-800 border border-rose-200/80 shadow-sm backdrop-blur-md">
                <AlertCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-rose-600" />
                <span>{t.outOfStock}</span>
              </span>
            )}
          </div>

          {/* Clickable angle dots (hidden on tiny 2-col mobile cards to prevent overlap) */}
          {allImages.length > 1 && (
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 border border-[#e2dcd3] backdrop-blur-md shadow-sm pointer-events-auto">
              {allImages.slice(0, 6).map((_, dotIdx) => (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIdx(dotIdx);
                  }}
                  aria-label={`Angle ${dotIdx + 1}`}
                  className={`rounded-full transition-all cursor-pointer ${
                    safeIdx === dotIdx
                      ? "w-3.5 h-1.5 bg-[#9e7d47]"
                      : "w-1.5 h-1.5 bg-[#d5cdc1] hover:bg-[#9e7d47]/60"
                  }`}
                />
              ))}
              {allImages.length > 6 && (
                <span className="text-[9px] font-bold text-[#8a6833] ms-0.5">
                  +{allImages.length - 6}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div
        className={`p-2.5 sm:p-4 flex-1 flex flex-col justify-between ${
          isEditorial ? "sm:col-span-6 sm:p-7" : ""
        }`}
      >
        <div
          onClick={() => onQuickView?.(product)}
          className={onQuickView ? "cursor-pointer" : ""}
        >
          {/* Main Title */}
          <h3 className="font-serif-luxury font-bold text-xs sm:text-base text-[#1a1614] group-hover:text-[#9e7d47] transition-colors duration-300 line-clamp-1">
            {displayName}
          </h3>

          {/* Bilingual Subtitle */}
          {secondaryName && (
            <p className="text-[11px] sm:text-xs text-[#786e64] line-clamp-1 mt-0.5 font-light">
              {secondaryName}
            </p>
          )}

          {/* Short Description */}
          {description && (
            <p className="hidden sm:line-clamp-2 text-xs text-[#6b6259] mt-1.5 leading-relaxed font-light">
              {description}
            </p>
          )}

          {/* Visible Multi-photo Pill on Card */}
          {allImages.length > 1 && onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="mt-1.5 sm:mt-2 inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg bg-[#faf5ee] hover:bg-[#1a1614] text-[#8a6833] hover:text-[#dfc89d] border border-[#d6c4a8] text-[9px] sm:text-[10px] font-bold transition-colors cursor-pointer max-w-full"
            >
              <Images className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {lang === "fr"
                  ? `${allImages.length} photos`
                  : `جميع الصور (${allImages.length})`}
              </span>
            </button>
          )}
        </div>

        {/* Pricing & CTA Section */}
        <div className="mt-2.5 sm:mt-3.5 pt-2 sm:pt-3 border-t border-[#ebe5dc] space-y-2 sm:space-y-2.5">
          {/* Price Bar */}
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-[10px] uppercase tracking-wider text-[#786e64] font-medium">
              {lang === "fr" ? "Prix" : "السعر"}
            </span>
            <div className="flex items-baseline transform group-hover:scale-105 origin-left rtl:origin-right transition-transform duration-300">
              <span className="text-base sm:text-2xl font-bold font-serif-luxury text-[#1a1614] group-hover:text-[#9e7d47] transition-colors duration-300">
                {product.price}
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#9e7d47] ms-1">
                {t.dh}
              </span>
            </div>
          </div>

          {/* Action Buttons (mobile-first full-width primary CTA + 2 compact secondary buttons) */}
          {product.inStock ? (
            <div className="space-y-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => onReserve(product)}
                className="w-full group/cmd flex items-center justify-center gap-1.5 px-2.5 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold sm:uppercase sm:tracking-wider bg-[#1a1614] hover:bg-[#9e7d47] text-white shadow-sm transition-all duration-200 cursor-pointer active:scale-95"
                title={lang === "fr" ? "Commander maintenant (COD)" : "اطلبي الآن"}
              >
                <ShoppingBag className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{lang === "fr" ? "Commander" : "اطلبي الآن 🚚"}</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => addToCart(product, 1)}
                  className="flex items-center justify-center gap-1 px-1.5 sm:px-2 py-2 rounded-xl text-[10px] sm:text-[11px] font-bold bg-[#faf5ee] hover:bg-[#f0e6d6] text-[#8a6833] border border-[#d6c4a8] transition-all cursor-pointer active:scale-95"
                  title={lang === "fr" ? "Ajouter au panier" : "أضف للسلة"}
                >
                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="truncate">{lang === "fr" ? "Panier" : "للسلة"}</span>
                </button>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/wa flex items-center justify-center gap-1 px-1.5 sm:px-2 py-2 rounded-xl text-[10px] sm:text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all duration-200 cursor-pointer active:scale-95"
                  title="Commander sur WhatsApp"
                >
                  <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white flex-shrink-0" />
                  <span className="truncate">WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => onQuickView?.(product)}
                className="w-full flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-all cursor-pointer active:scale-95 text-center leading-tight"
              >
                <BellRing className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === "fr" ? "Prévenez-moi" : "خبّرني منين يرجع 🔔"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
