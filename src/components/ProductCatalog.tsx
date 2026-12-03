"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Search, Sparkles, RefreshCw, ShoppingBag, MessageCircle, X, LayoutGrid, Columns, ArrowUpDown, Filter } from "lucide-react";
import { Product } from "@/types";
import { Language, translations } from "@/lib/translations";
import { getProductImage } from "@/lib/images";
import ProductCard from "./ProductCard";
import OrderModal from "./OrderModal";
import QuickViewModal from "./QuickViewModal";

interface ProductCatalogProps {
  lang: Language;
}

export default function ProductCatalog({ lang }: ProductCatalogProps) {
  const t = translations[lang];

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"priceAsc" | "priceDesc" | "newest">("newest");
  const [layoutMode, setLayoutMode] = useState<"grid" | "editorial">("grid");
  const [visibleCount, setVisibleCount] = useState(16);

  // Reservation modal state
  const [selectedProductForOrder, setSelectedProductForOrder] = useState<Product | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  // Quick view modal state
  const [selectedProductForQuickView, setSelectedProductForQuickView] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Instagram Deep Linking State (?ref=4 or ?p=4 or ?id=4)
  const [instagramMatchedProduct, setInstagramMatchedProduct] = useState<Product | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error("Erreur de chargement");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setProducts(json.data);
      } else {
        setProducts([]);
      }
    } catch (err: any) {
      setError(err.message || "Impossible de charger les produits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Instagram Deep Link Detection: ?ref=4 or ?p=4 or ?id=4
  useEffect(() => {
    if (typeof window === "undefined" || products.length === 0) return;

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const refParam =
        urlParams.get("ref") ||
        urlParams.get("p") ||
        urlParams.get("id") ||
        urlParams.get("produit");

      if (refParam) {
        const cleanRef = refParam.trim().replace("#", "");
        const matched = products.find(
          (p) => String(p.id) === cleanRef || (cleanRef.length > 2 && p.name.toLowerCase().includes(cleanRef.toLowerCase()))
        );

        if (matched) {
          setInstagramMatchedProduct(matched);
          setSelectedProductForQuickView(matched);
          setIsQuickViewOpen(true);

          // Smooth scroll to catalog view
          setTimeout(() => {
            const el = document.getElementById("catalog");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }, 300);
        }
      }
    } catch (e) {
      console.error("Error reading URL search params:", e);
    }
  }, [products]);

  const categories = [
    { key: "ALL", labelFr: "Tous les Articles", labelAr: "جميع المعروضات", icon: "✨" },
    { key: "SAC", labelFr: "Sacs à Main", labelAr: "حقائب (الصاك)", icon: "👜" },
    { key: "CHAUSSURE", labelFr: "Souliers & Sbat", labelAr: "أحذية (الصبابط)", icon: "👠" },
    { key: "CHALE", labelFr: "Châles & Pashminas", labelAr: "شيلان (Xilan)", icon: "🧣" },
    { key: "FOULARD", labelFr: "Foulards & Sebniya", labelAr: "سباني وأوشحة", icon: "🧕" },
    { key: "ACCESSOIRE", labelFr: "Accessoires & Bijoux", labelAr: "إكسسوارات ومجوهرات", icon: "💍" },
  ];

  // Filter & Sort
  const filteredProducts = products
    .filter((p) => {
      const matchesCategory =
        selectedCategory === "ALL"
          ? true
          : p.category === selectedCategory;
      const cleanQuery = searchQuery.trim().toLowerCase();
      const numQuery = cleanQuery.replace(/[^0-9]/g, "");
      const matchesSearch =
        !cleanQuery ||
        p.name.toLowerCase().includes(cleanQuery) ||
        (p.nameAr && p.nameAr.toLowerCase().includes(cleanQuery)) ||
        (p.description && p.description.toLowerCase().includes(cleanQuery)) ||
        p.category.toLowerCase().includes(cleanQuery) ||
        (numQuery !== "" && String(p.id) === numQuery) ||
        String(p.id).includes(cleanQuery.replace("#", ""));

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "priceAsc") {
        return a.price - b.price;
      }
      if (sortBy === "priceDesc") {
        return b.price - a.price;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const handleOpenReserve = (product: Product) => {
    setSelectedProductForOrder(product);
    setIsOrderModalOpen(true);
  };

  const handleOpenQuickView = (product: Product) => {
    setSelectedProductForQuickView(product);
    setIsQuickViewOpen(true);
  };

  return (
    <section id="catalog" className="pt-4 sm:pt-6 pb-16 bg-[#faf8f5] text-[#1a1614] px-4 relative border-b border-[#e8e2d8]">
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Quick Top Bar right under Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pb-3 mb-4 border-b border-[#e8e2d8]">
          <div className="text-center sm:text-start">
            <h1 className="text-xl sm:text-2xl font-bold font-serif-luxury text-[#1a1614]">
              {lang === "fr" ? "Catalogue des Articles" : "كتالوج المعروضات والسلع"}
            </h1>
            <p className="text-xs text-[#786e64]">
              {lang === "fr"
                ? "Kissaria Al Hamama N°6, Tétouan • Livraison Partout au Maroc (COD)"
                : "قيسارية الحمامة رقم 6، تطوان • توصيل سريع والدفع عند الاستلام 🇲🇦"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[#e2dcd3] text-[#8a6833] shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#9e7d47]" />
              <span>{lang === "fr" ? "Arrivage 2026" : "جديد 2026"}</span>
            </span>
          </div>
        </div>

        {/* Instagram Matched Banner (if came from direct link) */}
        {instagramMatchedProduct && (
          <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-[#1a1614] via-[#241d19] to-[#1a1614] border border-[#d4af37]/40 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in duration-300">
            <div className="flex items-center gap-3 text-start w-full sm:w-auto">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-200 flex items-center justify-center text-black font-extrabold text-lg shrink-0 shadow-sm">
                📸
              </span>
              <div>
                <div className="text-[11px] text-[#dfc89d] font-bold uppercase tracking-wider flex items-center gap-2">
                  <span>{lang === "fr" ? "Article ouvert depuis Instagram" : "المنتج المحدد من إنستغرام"}</span>
                  <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] text-white font-mono">
                    #{instagramMatchedProduct.id}
                  </span>
                </div>
                <p className="text-sm font-serif-luxury font-bold text-white mt-0.5">
                  {lang === "ar" && instagramMatchedProduct.nameAr
                    ? instagramMatchedProduct.nameAr
                    : instagramMatchedProduct.name}{" "}
                  • <span className="text-[#dfc89d] font-sans font-bold">{instagramMatchedProduct.price} DH</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => {
                  setSelectedProductForQuickView(instagramMatchedProduct);
                  setIsQuickViewOpen(true);
                }}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-gold-metallic text-black font-bold text-xs uppercase shadow-sm cursor-pointer hover:brightness-110 active:scale-95 transition-all"
              >
                {lang === "fr" ? "Commander maintenant" : "طلب هذا المنتج"}
              </button>
              <button
                onClick={() => setInstagramMatchedProduct(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                title={lang === "fr" ? "Fermer" : "إغلاق"}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Animated Live Product Ribbon (Défilement Continu / Marquee) */}
        {products.length > 0 && (
          <div className="mb-6 overflow-hidden relative rounded-2xl bg-white border border-[#e8e2d8] p-3 shadow-sm">
            <div className="flex items-center justify-between px-1 pb-2.5 text-[11px] font-bold text-[#8a6833] uppercase tracking-wider">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>{lang === "fr" ? "Arrivage en Direct • Défilement Continu" : "جديد المحل المباشر • قيسارية الحمامة N°6"}</span>
              </div>
              <span className="text-[10px] text-[#998f85] font-normal hidden sm:inline">
                {lang === "fr" ? "Cliquez sur un article pour voir les détails" : "اضغط على أي صاك لمعاينته والطلب"}
              </span>
            </div>
            <div className="relative overflow-hidden w-full">
              <div className="flex gap-3 animate-marquee hover:[animation-play-state:paused] w-max">
                {[...products, ...products].slice(0, 20).map((p, i) => {
                  const thumbImg = getProductImage(p.images);
                  return (
                  <button
                    key={`${p.id}-${i}`}
                    onClick={() => handleOpenQuickView(p)}
                    className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#faf8f5] hover:bg-[#1a1614] text-[#1a1614] hover:text-white border border-[#ebe5dc] hover:border-[#1a1614] transition-all cursor-pointer shrink-0 group/mini active:scale-95 shadow-sm"
                  >
                    <div className="w-9 h-9 rounded-lg overflow-hidden relative bg-white shrink-0 border border-[#e2dcd3]">
                      <Image
                        src={thumbImg}
                        alt={p.name}
                        fill
                        unoptimized={thumbImg.startsWith("data:")}
                        className="object-contain p-0.5 group-hover/mini:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <span className="text-xs font-semibold truncate max-w-[120px]">
                      {lang === "ar" && p.nameAr ? p.nameAr : p.name}
                    </span>
                    <span className="text-xs font-bold text-[#9e7d47] font-serif-luxury group-hover/mini:text-[#dfc89d]">
                      {p.price} DH
                    </span>
                  </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Filters & Search Toolbar */}
        <div className="space-y-4 mb-8 sm:mb-10">
          {/* Category Tabs */}
          <div className="flex items-center justify-start sm:justify-center gap-2 sm:gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.key;
              const label = lang === "ar" ? cat.labelAr : cat.labelFr;
              const count =
                cat.key === "ALL"
                  ? products.length
                  : products.filter((p) => p.category === cat.key).length;

              return (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer whitespace-nowrap active:scale-95 ${
                    isActive
                      ? "bg-[#1a1614] text-white shadow-md font-bold border border-[#1a1614]"
                      : "bg-white text-[#332b25] border border-[#e2dcd3] hover:border-[#1a1614] hover:text-[#1a1614] shadow-sm"
                  }`}
                >
                  <span className="text-sm">{cat.icon}</span>
                  <span>{label}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isActive ? "bg-white/20 text-white font-extrabold" : "bg-[#f5f2ec] text-[#8a6833] font-bold"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar & Quick Toggles */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 max-w-5xl mx-auto">
            {/* Search Input */}
            <div className="relative w-full md:flex-1">
              <Search className="w-4 h-4 text-[#9e7d47] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full ps-11 pe-10 py-3 bg-white rounded-2xl border border-[#e2dcd3] text-xs sm:text-sm text-[#1a1614] placeholder-[#998f85] shadow-sm focus:outline-none focus:border-[#1a1614] focus:ring-1 focus:ring-[#1a1614] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#786e64] hover:text-[#1a1614]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
              <div className="relative flex-1 md:flex-none">
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="w-full md:w-auto appearance-none bg-white border border-[#e2dcd3] rounded-2xl ps-4 pe-9 py-3 text-xs font-semibold text-[#1a1614] shadow-sm focus:outline-none focus:border-[#1a1614] cursor-pointer"
                >
                  <option value="newest">🕒 {t.sortNewest || "Nouveautés"}</option>
                  <option value="priceAsc">📈 {t.sortPriceAsc || "Prix : Moins cher"}</option>
                  <option value="priceDesc">📉 {t.sortPriceDesc || "Prix : Plus cher"}</option>
                </select>
                <ArrowUpDown className="w-3.5 h-3.5 text-[#9e7d47] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Layout Switcher (Grid vs Editorial) */}
              <div className="hidden sm:flex items-center gap-1 p-1 rounded-2xl bg-white border border-[#e2dcd3] shadow-sm">
                <button
                  onClick={() => setLayoutMode("grid")}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    layoutMode === "grid" ? "bg-[#1a1614] text-white" : "text-[#786e64] hover:text-[#1a1614]"
                  }`}
                  title={t.viewGrid || "Grille"}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLayoutMode("editorial")}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    layoutMode === "editorial" ? "bg-[#1a1614] text-white" : "text-[#786e64] hover:text-[#1a1614]"
                  }`}
                  title={t.viewMagazine || "Éditorial"}
                >
                  <Columns className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-[#786e64] mb-6 px-2">
          <span>
            {filteredProducts.length} {lang === "fr" ? "modèles disponibles à la boutique" : "قطعة متوفرة بالمحل"}
          </span>
          <button
            onClick={fetchProducts}
            className="flex items-center gap-1.5 hover:text-[#d4af37] transition-colors cursor-pointer"
            title="Actualiser la liste"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{lang === "fr" ? "Actualiser" : "تحديث"}</span>
          </button>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <RefreshCw className="w-9 h-9 animate-spin text-[#9e7d47] mx-auto" />
            <p className="text-sm font-semibold tracking-wider text-[#786e64] uppercase">
              {lang === "fr" ? "Chargement de la collection..." : "جاري تحميل التشكيلة..."}
            </p>
          </div>
        ) : error ? (
          <div className="py-14 text-center space-y-3 bg-white rounded-3xl p-8 border border-rose-200 max-w-md mx-auto shadow-sm">
            <p className="text-sm text-rose-600">{error}</p>
            <button
              onClick={fetchProducts}
              className="px-6 py-2.5 rounded-full bg-[#1a1614] text-white font-bold text-xs uppercase"
            >
              Réessayer
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center space-y-4 bg-white rounded-3xl p-10 border border-[#e8e2d8] max-w-lg mx-auto shadow-sm">
            <ShoppingBag className="w-12 h-12 text-[#9e7d47] mx-auto" />
            <h3 className="font-serif-luxury text-lg text-[#1a1614]">
              {t.noProductsFound}
            </h3>
            <p className="text-xs text-[#786e64]">
              {lang === "fr"
                ? "Essayez d'ajuster vos filtres ou contactez-nous directement sur WhatsApp pour vérifier un modèle."
                : "يرجى تغيير خيارات البحث أو التواصل معنا مباشرة عبر واتساب لمعرفة توفر الموديل المطلوب."}
            </p>
            <a
              href="https://wa.me/212712128124"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Demander sur WhatsApp</span>
            </a>
          </div>
        ) : (
          <>
            <div
              key={`${selectedCategory}-${sortBy}`}
              className={
                layoutMode === "editorial"
                  ? "grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 animate-fade-in-up"
                  : "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6 animate-fade-in-up"
              }
            >
              {filteredProducts.slice(0, visibleCount).map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  index={idx}
                  onReserve={handleOpenReserve}
                  onQuickView={handleOpenQuickView}
                  layoutMode={layoutMode}
                />
              ))}
            </div>

            {/* Load More Button for High Volume Catalogs */}
            {filteredProducts.length > visibleCount && (
              <div className="mt-12 text-center">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 16)}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#1a1614] hover:bg-[#2b2521] text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md active:scale-95"
                >
                  <span>
                    {lang === "fr"
                      ? `Afficher plus d'articles (${visibleCount} sur ${filteredProducts.length})`
                      : `عرض المزيد من الموديلات (${visibleCount} من أصل ${filteredProducts.length})`}
                  </span>
                  <Sparkles className="w-4 h-4 text-[#dfc89d]" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={selectedProductForQuickView}
        isOpen={isQuickViewOpen}
        lang={lang}
        onClose={() => setIsQuickViewOpen(false)}
        onReserve={handleOpenReserve}
      />

      {/* Reservation Drawer / Modal */}
      <OrderModal
        isOpen={isOrderModalOpen}
        product={selectedProductForOrder}
        onClose={() => setIsOrderModalOpen(false)}
        lang={lang}
      />
    </section>
  );
}
