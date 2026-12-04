"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Sparkles, MapPin, ShoppingBag, Truck, ChevronRight, MessageCircle, Award, Star } from "lucide-react";
import { Language, translations } from "@/lib/translations";
import { getAllProductImages } from "@/lib/images";

interface HeroProps {
  lang: Language;
}

interface SpotlightProduct {
  id: string | number;
  name: string;
  nameAr?: string;
  category: string;
  price: number;
  images: string[] | string;
  featured?: boolean;
}

const FALLBACK_SPOTLIGHTS: SpotlightProduct[] = [
  {
    id: "sp1",
    name: "Sac Bandoulière Matelassé Noir",
    nameAr: "حقيبة سوداء ملكية مطرزة",
    category: "SAC",
    price: 420,
    images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85"],
    featured: true,
  },
  {
    id: "sp2",
    name: "Escarpins Vernis Soirée 9cm",
    nameAr: "حذاء سهرة أسود كعب عالي",
    category: "CHAUSSURE",
    price: 360,
    images: ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=85"],
    featured: true,
  },
  {
    id: "sp3",
    name: "Châle Soie de Médine Prestige",
    nameAr: "شال حرير المدينة الراقي",
    category: "CHALE",
    price: 180,
    images: ["https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=1000&q=85"],
    featured: true,
  },
  {
    id: "sp4",
    name: "Grand Cabas Cuir Caramel",
    nameAr: "حقيبة يد كاباس كاراميل فاخرة",
    category: "SAC",
    price: 490,
    images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=85"],
    featured: true,
  },
];

export default function Hero({ lang }: HeroProps) {
  const t = translations[lang];
  const [spotlights, setSpotlights] = useState<SpotlightProduct[]>(FALLBACK_SPOTLIGHTS);
  const [activeSpotlight, setActiveSpotlight] = useState(0);

  // Dynamically fetch live products chosen by admin for the Façade (featured === true)
  useEffect(() => {
    async function loadFacadeProducts() {
      try {
        const res = await fetch("/api/products");
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          const facadeItems = json.data.filter((p: any) => p.featured);
          if (facadeItems.length > 0) {
            setSpotlights(facadeItems);
          } else {
            setSpotlights(json.data.slice(0, 4));
          }
        }
      } catch (err) {
        console.error("Error loading facade products:", err);
      }
    }
    loadFacadeProducts();
  }, []);

  // Auto rotate spotlight
  useEffect(() => {
    if (spotlights.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSpotlight((prev) => (prev + 1) % spotlights.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [spotlights.length]);

  const current = spotlights[activeSpotlight] || spotlights[0] || FALLBACK_SPOTLIGHTS[0];
  const currentImages = getAllProductImages(current.images);
  const currentImg = currentImages[0] || "/images/logo-bidan.png";
  const currentTitle = lang === "ar" && current.nameAr ? current.nameAr : current.name;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f7f4ee] via-[#faf7f2] to-[#faf8f5] text-[#1a1614] py-6 sm:py-10 px-4 border-b border-[#e8e2d8]">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Editorial Text Column */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-start">
            {/* Live Boutique Status Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#e2dcd3] text-[#1a1614] text-xs font-medium mb-3 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
              <span className="tracking-wider uppercase font-semibold text-[#1a1614]">
                {lang === "fr" ? "Boutique 100% En Ligne • Maroc 🇲🇦" : "متجر إلكتروني 100% • توصيل سريع 🇲🇦"}
              </span>
              <span className="text-[#9e7d47] font-semibold hidden sm:inline">• {lang === "fr" ? "Ouvert 7j/7" : "مفتوح 7/7"}</span>
            </div>

            {/* Giant Editorial Title */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-3">
              <span className="block font-serif-luxury text-[#1a1614] tracking-wide">
                BOUTIQUE BIDAN
              </span>
              <span className="text-xl sm:text-3xl font-light text-[#9e7d47] tracking-wide mt-1 block">
                {lang === "fr" ? "Haute Maroquinerie & Mode en Ligne" : "أرقى الحقائب، الأحذية، الشيلان والسباني"}
              </span>
            </h1>

            {/* Subtitle / Description */}
            <p className="text-xs sm:text-sm text-[#574e46] max-w-xl mb-5 leading-relaxed font-light">
              {lang === "fr"
                ? "Nouveautés quotidiennes en boutique. Livraison rapide partout au Maroc avec paiement en espèces à la livraison (COD)."
                : "جديد يومي متواصل في المحل. توصيل سريع ومضمون لكافة المدن المغربية والدفع عند الاستلام."}
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 w-full sm:w-auto">
              <a
                href="#catalog"
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-[#1a1614] hover:bg-[#2d2724] text-white shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{lang === "fr" ? "Voir les Produits 👇" : "تصفح السلع الآن 👇"}</span>
              </a>

              <a
                href="https://wa.me/212712128124?text=Salam%2C%20je%20souhaite%20d%C3%A9couvrir%20vos%20nouveaut%C3%A9s%20chez%20Boutique%20Bidan"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-bold tracking-wider uppercase bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>0712-128124</span>
              </a>
            </div>
          </div>

          {/* DYNAMIC ADMIN FAÇADE SPOTLIGHT CARD */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md">
              <div className="relative rounded-[24px] bg-white p-4 sm:p-5 border border-[#e8e2d8] shadow-[0_10px_30px_rgba(26,22,20,0.06)] overflow-hidden">
                {/* Header label for Façade */}
                <div className="flex items-center justify-between mb-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#faf5ee] text-[#8a6833] border border-[#d6c4a8]">
                    <Star className="w-3 h-3 fill-[#8a6833]" />
                    <span>{lang === "fr" ? "En Façade (Vitrine)" : "معروض في الواجهة"}</span>
                  </span>
                  <span className="text-[11px] font-bold text-[#786e64]">
                    {activeSpotlight + 1} / {spotlights.length}
                  </span>
                </div>

                {/* Product Showcase Image */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#f5f2ed] mb-3 border border-[#e8e2d8]">
                  <Image
                    src={currentImg}
                    alt={currentTitle}
                    fill
                    unoptimized={currentImg.startsWith("data:")}
                    className="object-contain p-3 transition-all duration-500 hover:scale-105"
                    priority
                  />

                  {/* Category Pill */}
                  <div className="absolute top-2.5 start-2.5">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-white/95 text-[#1a1614] border border-[#e8e2d8] shadow-sm backdrop-blur-md">
                      {current.category}
                    </span>
                  </div>

                  {/* Price Badge */}
                  <div className="absolute bottom-2.5 end-2.5 flex items-baseline gap-1 px-3 py-1.5 rounded-xl bg-[#1a1614] text-white shadow-md">
                    <span className="font-serif-luxury font-extrabold text-lg sm:text-xl text-white">
                      {current.price}
                    </span>
                    <span className="text-xs font-bold text-[#dfc89d]">DH</span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="space-y-0.5 mb-3">
                  <h3 className="text-sm sm:text-base font-serif-luxury font-bold text-[#1a1614] truncate">
                    {currentTitle}
                  </h3>
                  <p className="text-[11px] text-[#786e64] font-light">
                    {lang === "fr"
                      ? "Disponible au magasin & en livraison rapide."
                      : "متوفر بالمحل وللتوصيل السريع لكافة المدن."}
                  </p>
                </div>

                {/* Spotlight Switcher Dots & Actions */}
                <div className="flex items-center justify-between pt-2.5 border-t border-[#e8e2d8]">
                  {/* Switcher Dots */}
                  <div className="flex items-center gap-1.5">
                    {spotlights.map((sp, idx) => (
                      <button
                        key={sp.id || idx}
                        onClick={() => setActiveSpotlight(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === activeSpotlight ? "w-5 bg-[#1a1614]" : "w-2 bg-[#d4ccc2] hover:bg-[#9e7d47]"
                        }`}
                        title={sp.name}
                      />
                    ))}
                  </div>

                  <a
                    href={`https://wa.me/212712128124?text=${encodeURIComponent(
                      lang === "ar"
                        ? `السلام عليكم، أرغب في طلب "${currentTitle}" (${current.price} درهم) المعروض في واجهة الموقع.`
                        : `Salam, je souhaite commander l'article "${current.name}" (${current.price} DH) vu en façade du site.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all active:scale-95 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-white" />
                    <span>{lang === "fr" ? "Commander" : "طلب سريع"}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
