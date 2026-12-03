"use client";

import { MapPin, Clock, Phone, MessageCircle, Navigation, Sparkles, Compass, ShieldCheck } from "lucide-react";
import { Language, translations } from "@/lib/translations";

interface StoryAndLocationProps {
  lang: Language;
}

export default function StoryAndLocation({ lang }: StoryAndLocationProps) {
  const t = translations[lang];

  // Exact GPS Coordinates for Mol Sac (Kissaria Al Hamama N°6, Tétouan)
  const lat = 35.569764597671984;
  const lng = -5.385411343500036;
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&t=&z=18&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="location" className="py-16 sm:py-24 bg-[#faf8f5] text-[#1a1614] border-t border-[#e8e2d8] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.2em] bg-white text-[#8a6833] border border-[#e2dcd3] mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#9e7d47]" />
            <span>{lang === "fr" ? "Notre Adresse à Tétouan" : "عنوان المحل بتطوان"}</span>
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-[#1a1614] font-serif-luxury tracking-tight">
            {t.aboutTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#6b6259] mt-3 font-light leading-relaxed">
            {t.aboutText}
          </p>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Information & Concierge Cards */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            {/* Main Address Card */}
            <div className="bg-white rounded-[28px] p-6 sm:p-7 border border-[#e8e2d8] shadow-sm relative overflow-hidden">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#faf5ee] text-[#9e7d47] flex items-center justify-center flex-shrink-0 border border-[#e2dcd3]">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#8a6833] font-bold block mb-1">
                    {lang === "fr" ? "Boutique Physique" : "المقر الرئيسي"}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#1a1614] font-serif-luxury">
                    قيسارية الحمامة، محل رقم 6
                  </h3>
                  <p className="text-sm text-[#786e64] mt-1 font-light">
                    Kissariat Al Hamama, Magasin N° 6, Tétouan 🇲🇦
                  </p>
                  <p className="text-xs text-[#c5a880]/70 mt-1">
                    Au cœur de la médina commerçante de Tétouan
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#e8e2d8] flex flex-wrap items-center gap-3">
                    <a
                      href={mapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#8a6833] hover:bg-[#725427] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>{lang === "fr" ? "Itinéraire Google Maps" : "الاتجاهات عبر Google Maps"}</span>
                    </a>

                    <a
                      href={`https://waze.com/ul?ll=${lat},${lng}&navigate=yes`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#faf5ee] border border-[#e2dcd3] hover:border-[#8a6833] text-xs font-bold text-[#8a6833] transition-all"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Waze</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Hours & Welcoming Card */}
            <div className="bg-white rounded-[28px] p-6 sm:p-7 border border-[#e8e2d8] shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#faf5ee] text-[#9e7d47] flex items-center justify-center flex-shrink-0 border border-[#e2dcd3]">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#8a6833] font-bold block mb-1">
                    {lang === "fr" ? "Horaires d'Ouverture" : "أوقات الاستقبال"}
                  </span>
                  <h3 className="text-lg font-bold text-[#1a1614]">
                    {t.hours}
                  </h3>
                  <p className="text-xs text-[#786e64] mt-1 font-light">
                    {lang === "fr" ? "Ouvert 7 jours sur 7 • Accueil chaleureux garanti" : "نستقبلكم بكل ترحيب طيلة أيام الأسبوع"}
                  </p>
                </div>
              </div>
            </div>

            {/* TWO OFFICIAL INSTAGRAM PAGES (MOL SAC & MOL SAC EXPRESS) */}
            <div className="bg-gradient-to-br from-[#faf8f5] to-white rounded-[28px] p-6 border border-[#e8e2d8] shadow-sm space-y-3.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#9e7d47]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#1a1614]">
                  {lang === "fr" ? "Nos Deux Pages Officielles" : "صفحاتنا الرسمية على إنستغرام"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* 1. Page Mol Sac (Boutique) */}
                <a
                  href="https://instagram.com/mol_sac44"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-2xl bg-white border border-[#e2dcd3] hover:border-[#9e7d47] shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-[#1a1614] group-hover:text-[#9e7d47] transition-colors">
                        🏬 Mol Sac Tétouan
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#faf5ee] text-[#8a6833] font-semibold">
                        {lang === "fr" ? "Boutique" : "المحل"}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#9e7d47] block mb-1">
                      @mol_sac44
                    </span>
                    <p className="text-[11px] text-[#786e64] font-light leading-snug">
                      {lang === "fr"
                        ? "Page officielle du magasin physique à Kissaria Al Hamama."
                        : "صفحة المحل الرسمية لعرض جديد الموديلات وتفاصيل المحل."}
                    </p>
                  </div>
                  <span className="text-[10px] text-[#8a6833] font-semibold mt-2.5 inline-flex items-center gap-1 group-hover:underline">
                    {lang === "fr" ? "Suivre sur Instagram →" : "متابعة الحساب ←"}
                  </span>
                </a>

                {/* 2. Page Mol Sac Express (Livraison & Vente) */}
                <a
                  href="https://instagram.com/molsac.express"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-2xl bg-white border border-[#e2dcd3] hover:border-emerald-600 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-[#1a1614] group-hover:text-emerald-700 transition-colors">
                        🚚 Mol Sac Express
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                        {lang === "fr" ? "Livraison" : "توصيل"}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 block mb-1">
                      @molsac.express
                    </span>
                    <p className="text-[11px] text-[#786e64] font-light leading-snug">
                      {lang === "fr"
                        ? "Dédiée à la livraison rapide dans tout le Maroc (Paiement COD)."
                        : "خاصة بالطلبيات، حجز السلع والتوصيل السريع لكافة المدن."}
                    </p>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-2.5 inline-flex items-center gap-1 group-hover:underline">
                    {lang === "fr" ? "Commander sur Instagram →" : "طلب عبر الحساب ←"}
                  </span>
                </a>
              </div>
            </div>

            {/* Direct Instant Contact CTAs */}
            <div className="grid grid-cols-2 gap-3.5 pt-1">
              <a
                href="https://wa.me/212712128124"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl text-xs sm:text-sm font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition-all cursor-pointer active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp</span>
              </a>

              <a
                href="tel:+212712128124"
                className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl text-xs sm:text-sm font-bold uppercase tracking-wider bg-[#1a1614] hover:bg-black text-white shadow-md transition-all cursor-pointer active:scale-95"
              >
                <Phone className="w-4 h-4 text-[#dfc89d]" />
                <span>0712-128124</span>
              </a>
            </div>
          </div>

          {/* Interactive Map Embed */}
          <div className="lg:col-span-7 h-96 lg:h-auto rounded-[32px] overflow-hidden border border-[#e8e2d8] shadow-md relative bg-[#f5f2ed] group">
            <iframe
              src={mapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: "380px" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Mol Sac Boutique Kissaria Al Hamama Tetouan"
              className="w-full h-full"
              suppressHydrationWarning
            />

            {/* Floating Location Stamp */}
            <div className="absolute bottom-5 start-5 end-5 sm:end-auto bg-white/95 backdrop-blur-xl px-5 py-3 rounded-2xl border border-[#e8e2d8] shadow-lg text-xs text-[#1a1614] flex items-center justify-between sm:justify-start gap-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-[#1a1614] font-serif-luxury">
                  Mol Sac • محل رقم 6
                </span>
              </div>
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] uppercase tracking-wider text-[#9e7d47] underline font-bold"
              >
                {lang === "fr" ? "Ouvrir l'Itinéraire" : "فتح الخريطة"}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
