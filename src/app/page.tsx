"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Language } from "@/lib/translations";
import { StoreProvider } from "@/context/StoreContext";
import Header from "@/components/Header";
import ProductCatalog from "@/components/ProductCatalog";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import OrderTrackingModal from "@/components/OrderTrackingModal";

export default function HomePage() {
  const [lang, setLang] = useState<Language>("ar");

  return (
    <StoreProvider>
      <div
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="min-h-screen bg-[#faf8f5] text-[#1a1614] selection:bg-[#9e7d47] selection:text-white relative font-sans overflow-x-clip"
        suppressHydrationWarning
      >
        {/* 1. Sticky Luxury Header (with Cart, Wishlist & Order Tracking) */}
        <Header lang={lang} onLanguageChange={setLang} />

        {/* 2. Direct Live Product Catalog (Promos, Multi-Angle Gallery, Filters, Wishlist) */}
        <ProductCatalog lang={lang} />

        {/* 3. Verified Customer Social Proof across Morocco */}
        <Testimonials lang={lang} />

        {/* 4. Prestige Online Footer */}
        <Footer lang={lang} />

        {/* Slide-Over Multi-Item Cart & Express COD Checkout */}
        <CartDrawer lang={lang} />

        {/* Customer Order Tracking Portal */}
        <OrderTrackingModal lang={lang} />

        {/* Floating Luxury WhatsApp Concierge Pill */}
        <aside aria-label="WhatsApp Concierge" className="fixed bottom-4 end-4 sm:bottom-6 sm:end-6 z-40 flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#17120e]/95 border border-[#d4af37]/40 shadow-2xl backdrop-blur-md text-xs text-[#fbf8f3] pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-serif-luxury font-bold text-[#d4af37]">Boutique Bidan Concierge</span>
            <span className="text-[#e8e0d5]/60">• 0712-128124</span>
          </div>

          <a
            href="https://wa.me/212712128124?text=Salam%2C%20je%20vous%20contacte%20depuis%20le%20site%20officiel%20Boutique%20Bidan"
            target="_blank"
            rel="noopener noreferrer"
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-[0_0_30px_rgba(16,185,129,0.4)] flex items-center justify-center border-2 border-white/20 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer"
            title="Contacter sur WhatsApp"
          >
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-emerald-400 animate-ping" />
            <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 fill-white" />
          </a>
        </aside>
      </div>
    </StoreProvider>
  );
}
