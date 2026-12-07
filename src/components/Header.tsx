"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MessageCircle,
  Globe,
  Shield,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Truck,
  ShoppingBag,
  Heart,
  PackageSearch,
} from "lucide-react";
import { Language, translations } from "@/lib/translations";
import { useStore } from "@/context/StoreContext";

interface HeaderProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function Header({ lang, onLanguageChange }: HeaderProps) {
  const t = translations[lang];
  const {
    cartCount,
    setIsCartOpen,
    wishlistCount,
    onlyFavorites,
    setOnlyFavorites,
    openTrackingModal,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: "/#catalog", labelFr: "Collection", labelAr: "المجموعات" },
    { href: "/#catalog", labelFr: "Pièces Phares", labelAr: "المميز" },
    { href: "https://wa.me/212712128124", labelFr: "Livraison & Contact", labelAr: "التوصيل والتواصل" },
    { href: "https://www.instagram.com/boutiquebidan/", labelFr: "Instagram", labelAr: "إنستغرام" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full shadow-sm">
      {/* 1. Top E-Commerce Announcement Bar (Warm Champagne Light) */}
      <div className="bg-[#faf5ee] border-b border-[#e8e2d8] text-[#1a1614] text-[10px] sm:text-xs py-1.5 px-3">
        <div className="max-w-7xl mx-auto flex items-center justify-center sm:justify-between gap-2 text-center">
          <div className="flex items-center justify-center sm:justify-start gap-2 font-medium tracking-wide min-w-0">
            <span className="flex items-center gap-1.5 text-[#8a6833] font-bold truncate">
              <Truck className="w-3.5 h-3.5 text-[#9e7d47] shrink-0" />
              <span className="truncate">
                {lang === "fr"
                  ? "Livraison Express Maroc (COD)"
                  : "توصيل سريع لجميع مدن المغرب • الدفع عند الاستلام"}
              </span>
            </span>
            <span className="hidden md:inline text-[#d8cfc2]">•</span>
            <span className="hidden md:inline text-[#574e46]">
              {lang === "fr" ? "💵 Paiement à la réception" : "💵 الدفع نقداً عند المعاينة"}
            </span>
            <span className="hidden lg:inline text-[#d8cfc2]">•</span>
            <span className="hidden lg:inline text-[#786e64]">
              {lang === "fr" ? "✨ Boutique 100% En Ligne • Paiement COD" : "✨ متجر إلكتروني 100% • مخزون متجدد"}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[11px] text-[#8a6833] font-bold bg-white px-2.5 py-0.5 rounded-full border border-[#e2dcd3] shadow-xs">
            <Sparkles className="w-3 h-3 text-[#9e7d47]" />
            <span>{lang === "fr" ? "Arrivages Quotidiens ⚡" : "جديد يومي مستمر ⚡"}</span>
          </div>
        </div>
      </div>

      {/* 2. Main Luxury Clean Navbar */}
      <nav
        className={`w-full transition-all duration-300 border-b ${
          scrolled
            ? "bg-white/95 backdrop-blur-2xl border-[#e8e2d8] shadow-[0_4px_25px_rgba(0,0,0,0.06)]"
            : "bg-white/90 backdrop-blur-xl border-[#e8e2d8] shadow-sm"
        }`}
      >
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-1.5 sm:gap-4">
          {/* 1. Left / Start: Brand Identity (Original Logo + Typography) */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3.5 group min-w-0 flex-1 sm:flex-initial">
            {/* Original Store Logo */}
            <div className="relative w-9 h-9 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-[#9e7d47]/70 shadow-sm bg-[#faf8f5] flex-shrink-0 group-hover:border-[#9e7d47] group-hover:scale-105 transition-all duration-300">
              <Image
                src="/images/logo-bidan.png"
                alt="Boutique Bidan Logo"
                fill
                sizes="(max-width: 640px) 36px, 56px"
                className="object-cover"
                priority
              />
            </div>

            {/* Typography */}
            <div className="flex flex-col min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2 min-w-0">
                <span className="text-[13px] sm:text-2xl font-extrabold tracking-[0.06em] sm:tracking-[0.16em] font-serif-luxury text-[#1a1614] group-hover:text-[#9e7d47] transition-colors leading-tight truncate">
                  BOUTIQUE BIDAN
                </span>
                <span className="text-[11px] sm:text-base font-bold text-[#9e7d47] font-arabic-luxury leading-tight">
                  بوتيك بيدان
                </span>
              </div>
              <span className="text-[10px] text-[#786e64] tracking-[0.2em] uppercase font-light mt-1 hidden sm:block">
                {lang === "fr" ? "Haute Maroquinerie • Maroc" : "حقائب فاخرة • المغرب"}
              </span>
            </div>
          </Link>

          {/* 2. Center: Editorial Navigation Links (Desktop) */}
          <div className="hidden lg:flex items-center gap-8 text-xs font-semibold tracking-[0.2em] uppercase text-[#332b25]">
            {navLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.href}
                className="hover:text-[#9e7d47] transition-colors py-1 relative group"
              >
                <span>{lang === "ar" ? link.labelAr : link.labelFr}</span>
                <span className="absolute bottom-0 inset-x-0 w-0 h-[2px] bg-gradient-to-r from-[#9e7d47] to-[#785a28] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* 3. Right: Luxury Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Order Tracking Button */}
            <button
              type="button"
              onClick={() => openTrackingModal()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#faf7f2] hover:bg-[#f0ebe4] text-[#1a1614] border border-[#e8e2d8] transition-all shadow-sm cursor-pointer active:scale-95"
              title={lang === "fr" ? "Suivre ma commande" : "تتبع طلبيتي"}
            >
              <PackageSearch className="w-3.5 h-3.5 text-[#9e7d47]" />
              <span className="hidden md:inline">
                {lang === "fr" ? "Suivi" : "تتبع طلبي"}
              </span>
            </button>

            {/* Wishlist Filter Button (on mobile, lives cleanly in drawer & catalog bar to keep top bar uncrowded) */}
            <button
              type="button"
              onClick={() => {
                setOnlyFavorites(!onlyFavorites);
                const el = document.getElementById("catalog");
                if (el) {
                  el.scrollIntoView({ behavior: "smooth" });
                } else {
                  window.location.href = "/#catalog";
                }
              }}
              className={`hidden sm:inline-flex relative items-center gap-1 p-2 sm:px-2.5 sm:py-1.5 rounded-full text-xs font-semibold border transition-all shadow-sm cursor-pointer active:scale-95 ${
                onlyFavorites
                  ? "bg-rose-50 text-rose-700 border-rose-300"
                  : "bg-[#faf7f2] hover:bg-[#f0ebe4] text-[#1a1614] border-[#e8e2d8]"
              }`}
              title={lang === "fr" ? "Mes Favoris" : "المفضلة"}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  onlyFavorites || wishlistCount > 0 ? "text-rose-500 fill-rose-500" : "text-[#9e7d47]"
                }`}
              />
              {wishlistCount > 0 && (
                <span className="text-[10px] font-bold">{wishlistCount}</span>
              )}
            </button>

            {/* Cart Drawer Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full text-xs font-bold bg-[#1a1614] hover:bg-black text-[#dfc89d] shadow-sm transition-all cursor-pointer active:scale-95"
              title={lang === "fr" ? "Mon Panier" : "سلة التسوق"}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{lang === "fr" ? "Panier" : "السلة"}</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#d4af37] text-[#120d0a] text-[10px] font-black leading-none">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Language Switcher Button */}
            <button
              onClick={() => onLanguageChange(lang === "fr" ? "ar" : "fr")}
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-[#faf7f2] hover:bg-[#f0ebe4] text-[#1a1614] border border-[#e8e2d8] transition-all shadow-sm cursor-pointer active:scale-95"
              title="Changer de langue / تغيير اللغة"
            >
              <Globe className="w-3.5 h-3.5 text-[#9e7d47] shrink-0" />
              <span className="tracking-wider">{lang === "fr" ? "العربية" : "FR"}</span>
            </button>

            {/* Direct WhatsApp Concierge Button */}
            <a
              href="https://wa.me/212712128124?text=Salam%2C%20je%20vous%20contacte%20depuis%20le%20site%20officiel%20Boutique%20Bidan"
              target="_blank"
              rel="noopener noreferrer"
              className="relative hidden md:inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
              <MessageCircle className="w-4 h-4 fill-white flex-shrink-0" />
              <span className="tracking-wider font-semibold">
                {lang === "fr" ? "0712-128124" : "واتساب"}
              </span>
            </a>

            {/* Discreet Admin Portal Link (Desktop) */}
            <Link
              href="/admin"
              className="hidden sm:flex p-2.5 rounded-full text-[#786e64] hover:text-[#1a1614] hover:bg-[#f5f2ec] border border-[#e8e2d8] transition-all"
              title={t.adminAccess}
            >
              <Shield className="w-4 h-4" />
            </Link>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl text-[#1a1614] hover:text-[#9e7d47] bg-[#f5f2ec] border border-[#e8e2d8] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu (full-screen safe container with own header bar) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#fdfcfb] overflow-y-auto animate-in fade-in duration-200 flex flex-col justify-between p-4 pb-8 sm:p-6 text-[#1a1614]">
          <div className="space-y-5">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#e8e2d8]">
              <div className="flex items-center gap-2.5">
                <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[#9e7d47]">
                  <Image src="/images/logo-bidan.png" alt="Boutique Bidan" fill className="object-cover" />
                </div>
                <span className="font-serif-luxury font-bold text-sm tracking-wider text-[#1a1614]">
                  BOUTIQUE BIDAN
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl bg-[#f5f2ec] border border-[#e8e2d8] text-[#1a1614] cursor-pointer"
                aria-label="Fermer le menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Online Store Info Card inside menu */}
            <div className="p-4 rounded-2xl bg-white border border-[#e8e2d8] shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#faf5ee] border border-[#9e7d47]/20 flex items-center justify-center text-[#9e7d47] shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1a1614] font-serif-luxury">
                  Boutique 100% En Ligne • Maroc 🇲🇦
                </p>
                <p className="text-[11px] text-[#786e64]">
                  Livraison 24h-48h • Service client 7j/7 (10h - 21h30)
                </p>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openTrackingModal();
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl text-sm font-bold text-[#1a1614] bg-[#faf5ee] hover:text-[#9e7d47] transition-all cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <span className="text-base">📦</span>
                  <span>{lang === "ar" ? "تتبع طلبيتي الآن" : "Suivre ma commande"}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#9e7d47]/50 rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setOnlyFavorites(!onlyFavorites);
                  setMobileMenuOpen(false);
                  const el = document.getElementById("catalog");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth" });
                  } else {
                    window.location.href = "/#catalog";
                  }
                }}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl text-sm font-bold text-[#1a1614] hover:bg-[#faf5ee] transition-all cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <span className="text-base">❤️</span>
                  <span>
                    {lang === "ar" ? `المفضلة (${wishlistCount})` : `Mes Favoris (${wishlistCount})`}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#9e7d47]/50 rtl:rotate-180" />
              </button>

              {[
                { href: "/#catalog", labelFr: "Collection Complète", labelAr: "كامل المعروضات", icon: "✨" },
                { href: "/#catalog", labelFr: "Sacs à Main", labelAr: "حقائب راقية", icon: "👜" },
                { href: "/#catalog", labelFr: "Souliers & Escarpins", labelAr: "أحذية وسهرات", icon: "👠" },
                { href: "/#catalog", labelFr: "Châles & Pashminas", labelAr: "شيلان وحرير", icon: "🧣" },
                { href: "/#catalog", labelFr: "Foulards & Sebniya", labelAr: "سباني وأوشحة", icon: "🧕" },
                { href: "https://www.instagram.com/boutiquebidan/", external: true, labelFr: "📸 Instagram @boutiquebidan", labelAr: "📸 إنستغرام بوتيك بيدان @boutiquebidan", icon: "✨" },
                { href: "https://wa.me/212712128124", external: true, labelFr: "🚚 Livraison Rapide Maroc", labelAr: "🚚 التوصيل السريع لجميع المدن", icon: "⚡" },
              ].map((link, idx) => (
                <a
                  key={idx}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3.5 rounded-2xl text-sm font-semibold text-[#1a1614] hover:text-[#9e7d47] hover:bg-[#faf5ee] transition-all"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-base">{link.icon}</span>
                    <span>{lang === "ar" ? link.labelAr : link.labelFr}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#9e7d47]/50 rtl:rotate-180" />
                </a>
              ))}
            </div>
          </div>

          {/* Bottom Actions inside Mobile Drawer */}
          <div className="pt-6 border-t border-[#e8e2d8] space-y-3">
            {/* Big WhatsApp CTA */}
            <a
              href="https://wa.me/212712128124?text=Salam%2C%20je%20souhaite%20commander%20chez%20Boutique%20Bidan"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow-md"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>{lang === "fr" ? "Contacter sur WhatsApp" : "تواصل عبر واتساب"}</span>
            </a>

            <div className="flex items-center justify-between px-2 pt-2 text-[11px] text-[#786e64]">
              <span>Boutique Bidan</span>
              <Link href="/admin" className="text-[#9e7d47] font-semibold hover:underline">
                {t.adminAccess}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
