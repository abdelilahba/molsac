"use client";

import { Clock, Phone, MessageCircle, Sparkles, Truck, ShieldCheck } from "lucide-react";
import { Language, translations } from "@/lib/translations";

interface StoryAndLocationProps {
  lang: Language;
}

export default function StoryAndLocation({ lang }: StoryAndLocationProps) {
  const t = translations[lang];

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#faf8f5] text-[#1a1614] border-t border-[#e8e2d8] relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 relative z-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.2em] bg-white text-[#8a6833] border border-[#e2dcd3] mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#9e7d47]" />
            <span>{lang === "fr" ? "Boutique 100% En Ligne" : "متجر إلكتروني 100%"}</span>
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#1a1614] font-serif-luxury tracking-tight">
            {t.aboutTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#6b6259] mt-3 font-light leading-relaxed">
            {t.aboutText}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-[28px] p-6 sm:p-7 border border-[#e8e2d8] shadow-sm space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#faf5ee] text-[#9e7d47] flex items-center justify-center flex-shrink-0 border border-[#e2dcd3]">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#8a6833] font-bold block mb-1">
                  {lang === "fr" ? "Livraison Nationale COD" : "توصيل لجميع المدن"}
                </span>
                <h3 className="text-lg font-bold text-[#1a1614]">
                  {lang === "fr" ? "Expédition Rapide 24h - 48h" : "توصيل سريع خلال 24 إلى 48 ساعة"}
                </h3>
                <p className="text-xs text-[#786e64] mt-1 font-light">
                  {lang === "fr"
                    ? "Paiement en espèces à la réception de votre commande partout au Maroc."
                    : "الدفع نقداً عند الاستلام ومعاينة الطلبية بجميع مدن المغرب."}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#e8e2d8] flex items-center gap-3 text-xs text-[#5c554b]">
              <Clock className="w-4 h-4 text-[#9e7d47]" />
              <span>{t.hours}</span>
            </div>
          </div>

          <div className="bg-white rounded-[28px] p-6 sm:p-7 border border-[#e8e2d8] shadow-sm flex flex-col justify-between space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#faf5ee] text-[#9e7d47] flex items-center justify-center flex-shrink-0 border border-[#e2dcd3]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#8a6833] font-bold block mb-1">
                  {lang === "fr" ? "Commande & Conseil" : "خدمة الزبناء"}
                </span>
                <h3 className="text-lg font-bold text-[#1a1614]">
                  Boutique Bidan • @boutiquebidan
                </h3>
                <p className="text-xs text-[#786e64] mt-1 font-light">
                  {lang === "fr"
                    ? "Commandez directement en ligne ou contactez notre service client sur WhatsApp."
                    : "اطلبي مباشرة عبر الموقع أو تواصلي معنا عبر الواتساب لأي استفسار."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <a
                href="https://wa.me/212712128124"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp</span>
              </a>
              <a
                href="tel:+212712128124"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider bg-[#1a1614] hover:bg-black text-white shadow-sm transition-all"
              >
                <Phone className="w-4 h-4 text-[#dfc89d]" />
                <span>0712-128124</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
