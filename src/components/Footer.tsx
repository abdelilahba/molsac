"use client";

import Image from "next/image";
import Link from "next/link";
import { Phone, MessageCircle, Shield, Sparkles } from "lucide-react";
import { Language, translations } from "@/lib/translations";

interface FooterProps {
  lang: Language;
}

export default function Footer({ lang }: FooterProps) {
  const t = translations[lang];

  return (
    <footer className="bg-white text-[#1a1614] border-t border-[#e8e2d8] pt-12 sm:pt-14 pb-24 sm:pb-14 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
        {/* Brand Identity */}
        <div className="md:col-span-5 space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-[#9e7d47] bg-[#faf8f5] shadow-sm">
              <Image src="/images/logo-bidan.png" alt="Boutique Bidan Logo" fill className="object-cover" />
            </div>
            <div>
              <span className="text-2xl font-bold font-serif-luxury tracking-[0.16em] text-[#1a1614] block">
                BOUTIQUE BIDAN
              </span>
              <span className="text-sm text-[#8a6833] font-arabic-luxury font-bold">
                بوتيك بيدان • المغرب
              </span>
            </div>
          </div>

          <p className="text-xs text-[#6b6259] max-w-sm leading-relaxed font-light">
            {lang === "fr"
              ? "Boutique en ligne de maroquinerie d'exception, souliers de prestige et accessoires de haute fantaisie. Livraison rapide partout au Maroc."
              : "متجر إلكتروني متخصص في بيع أجود الحقائب النسائية الفاخرة، الأحذية الراقية والإكسسوارات الملكية مع التوصيل لكافة مدن المغرب."}
          </p>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#faf5ee] border border-[#e2dcd3] text-[11px] font-semibold text-[#8a6833]">
            <Sparkles className="w-3.5 h-3.5 text-[#9e7d47]" />
            <span>متجر إلكتروني 100% • توصيل لجميع مدن المغرب 🇲🇦</span>
          </div>
        </div>

        {/* Contact & Hours */}
        <div className="md:col-span-4 space-y-3.5">
          <h4 className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6833]">
            {lang === "fr" ? "Livraison & Contact" : "التوصيل والتواصل"}
          </h4>
          <ul className="space-y-2.5 text-xs text-[#574e46] font-light">
            <li className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#9e7d47] flex-shrink-0" />
              <span>
                {lang === "fr"
                  ? "Boutique 100% En Ligne • Stock Virtuel mis à jour en direct"
                  : "متجر إلكتروني 100% • مخزون متجدد يومياً"}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#9e7d47] flex-shrink-0" />
              <a href="tel:+212712128124" className="hover:text-[#9e7d47] transition-colors font-medium text-[#1a1614]">
                0712-128124 (+212 712 128124)
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <a
                href="https://wa.me/212712128124"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-700 font-semibold text-emerald-700 transition-colors"
              >
                WhatsApp Direct : 0712-128124
              </a>
            </li>
            <li className="pt-1 text-[#8a6833] font-semibold">
              {t.hours}
            </li>
          </ul>
        </div>

        {/* Quick Links & Admin */}
        <div className="md:col-span-3 space-y-3.5">
          <h4 className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6833]">
            {lang === "fr" ? "Navigation" : "روابط سريعة"}
          </h4>
          <ul className="space-y-2 text-xs text-[#574e46] font-light">
            <li>
              <Link href="/#catalog" className="hover:text-[#9e7d47] transition-colors font-medium text-[#1a1614]">
                {t.viewCollection}
              </Link>
            </li>
            <li>
              <a href="https://wa.me/212712128124" target="_blank" rel="noopener noreferrer" className="hover:text-[#9e7d47] transition-colors">
                {t.findStore}
              </a>
            </li>
            <li className="pt-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8a6833] font-semibold block">
                {lang === "fr" ? "Instagram Officiel :" : "إنستغرام الرسمي :"}
              </span>
              <a
                href="https://www.instagram.com/boutiquebidan/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#9e7d47] transition-colors flex items-center gap-1.5 font-semibold text-[#1a1614]"
              >
                <span>📸 @boutiquebidan</span>
              </a>
            </li>
            <li className="pt-1">
              <span className="text-[10px] uppercase tracking-wider text-[#8a6833] font-semibold block">
                {lang === "fr" ? "Livraison Express Maroc :" : "الطلبيات والتوصيل بالمغرب :"}
              </span>
              <a
                href="https://wa.me/212712128124"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-700 transition-colors flex items-center gap-1.5 font-semibold text-emerald-700"
              >
                <span>🚚 WhatsApp Express</span>
              </a>
            </li>
            <li className="pt-3 border-t border-[#e8e2d8]">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 text-xs text-[#8a6833] hover:text-[#1a1614] font-semibold transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{t.adminAccess} (Gérance)</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="max-w-7xl mx-auto pt-8 border-t border-[#e8e2d8] flex flex-col sm:flex-row items-center justify-between text-xs text-[#786e64] gap-4">
        <p className="tracking-wider">© 2026 BOUTIQUE BIDAN • TOUS DROITS RÉSERVÉS</p>
        <p className="flex items-center gap-1.5 text-[#8a6833] font-medium">
          <span>Boutique 100% En Ligne • Livraison Partout au Maroc 🇲🇦</span>
        </p>
      </div>
    </footer>
  );
}
