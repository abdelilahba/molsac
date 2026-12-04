"use client";

import Image from "next/image";
import { Sparkles, MessageCircle, Truck, MapPin, ChevronRight, ShoppingBag, ShieldCheck, Heart, ArrowUpRight } from "lucide-react";
import { Language, translations } from "@/lib/translations";

interface BentoGridProps {
  lang: Language;
}

export default function BentoGrid({ lang }: BentoGridProps) {
  const t = translations[lang];

  return (
    <section className="py-14 sm:py-20 bg-[#faf8f5] text-[#1a1614] relative overflow-hidden border-b border-[#e8e2d8]">
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-[#e2dcd3] text-[#8a6833] text-xs font-semibold mb-3 tracking-[0.2em] uppercase shadow-sm">
              <Sparkles className="w-3 h-3 text-[#9e7d47]" />
              <span>{lang === "fr" ? "Curations & Savoir-Faire" : "مختارات حصرية"}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold font-serif-luxury text-[#1a1614] tracking-tight">
              {lang === "fr" ? "L'Expérience Boutique Bidan" : "عالم بوتيك بيدان الفاخر"}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#6b6259] max-w-md font-light leading-relaxed">
            {lang === "fr"
              ? "Plus qu'une boutique en ligne, une signature de style alliant matières nobles, service attentionné et élégance moderne partout au Maroc."
              : "أكثر من مجرد متجر إلكتروني، عنوان للأناقة والذوق الرفيع بالمغرب يجمع بين جودة المواد والخدمة الشخصية المميزة."}
          </p>
        </div>

        {/* Bento Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Bento Item 1: Large Featured Masterpiece (7 cols) */}
          <div className="lg:col-span-7 group relative min-h-[420px] sm:min-h-[500px] rounded-[32px] overflow-hidden border border-[#d4af37]/25 shadow-2xl flex flex-col justify-end p-6 sm:p-10 card-modern-luxury">
            {/* Background Image */}
            <Image
              src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85"
              alt="Pièce Maîtresse Boutique Bidan"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0a08] via-[#0d0a08]/40 to-black/20" />

            {/* Top Floating Badge */}
            <div className="absolute top-6 start-6 end-6 flex items-center justify-between z-10 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-gold-metallic text-[#0d0a08] shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                <Sparkles className="w-3.5 h-3.5 fill-[#0d0a08]" />
                <span>{lang === "fr" ? "Pièce Maîtresse 2026" : "تحفة الموسم 2026"}</span>
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-black/60 text-white/90 border border-white/20 backdrop-blur-md">
                {lang === "fr" ? "Boutique 100% En Ligne" : "متجر إلكتروني 100%"}
              </span>
            </div>

            {/* Bottom Content */}
            <div className="relative z-10 space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs uppercase tracking-[0.25em] text-[#d4af37] font-semibold">
                  {lang === "fr" ? "Haute Maroquinerie" : "حقائب فاخرة"}
                </span>
                <h3 className="font-serif-luxury text-2xl sm:text-4xl font-extrabold text-[#fbf8f3] leading-tight">
                  {lang === "fr" ? "Sac Bandoulière Matelassé Noir & Or" : "حقيبة سوداء ملكية بسلسلة ذهبية"}
                </h3>
                <p className="text-xs sm:text-sm text-[#e8e0d5]/85 font-light line-clamp-2 max-w-xl">
                  {lang === "fr"
                    ? "Cuir grainé ultra résistant, fermoir bijou doré à l'or fin, bandoulière réglable. La pièce iconique qui sublime chaque tenue de jour comme de soirée."
                    : "جلد فائق الجودة، قفل مجوهر مطلي بلون الذهب اللامع، وسلسلة كتف قابلة للتعديل تناسب إطلالتك اليومية والرسمية."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-baseline gap-1.5 px-4 py-2 rounded-2xl bg-black/70 border border-[#d4af37]/40 backdrop-blur-md">
                  <span className="font-serif-luxury font-extrabold text-2xl sm:text-3xl text-gold-gradient">
                    420
                  </span>
                  <span className="text-xs font-bold text-[#d4af37]">DH</span>
                </div>

                <a
                  href={`https://wa.me/212712128124?text=${encodeURIComponent(
                    lang === "ar"
                      ? "السلام عليكم، أرغب في حجز الحقيبة السوداء الملكية (420 درهم) المعروضة في الصفحة الرئيسية."
                      : "Salam, je souhaite réserver le Sac Bandoulière Matelassé Noir & Or (420 DH) vu en une du site."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs uppercase tracking-wider shadow-[0_10px_25px_rgba(16,185,129,0.3)] transition-all hover:scale-105 active:scale-95"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{lang === "fr" ? "Commander sur WhatsApp" : "طلب فوري واتساب"}</span>
                </a>

                <a
                  href="#catalog"
                  className="flex items-center gap-1.5 text-xs text-[#e8e0d5] hover:text-[#d4af37] transition-colors py-2"
                >
                  <span>{lang === "fr" ? "Explorer le catalogue" : "تصفح باقي الموديلات"}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#d4af37]" />
                </a>
              </div>
            </div>
          </div>

          {/* Bento Item 2: VIP WhatsApp Concierge (5 cols) */}
          <div className="lg:col-span-5 rounded-[32px] overflow-hidden border border-[#e8e2d8] p-7 sm:p-8 flex flex-col justify-between card-modern-luxury relative">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[#faf8f5] border border-[#e8e2d8] text-[11px] text-[#9e7d47] font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{lang === "fr" ? "En ligne • Réponse en 5 min" : "متصل الآن • رد خلال 5 دقائق"}</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-[#9e7d47] uppercase tracking-[0.2em] font-semibold block mb-1">
                  {lang === "fr" ? "Service Privilège" : "خدمة خاصة"}
                </span>
                <h3 className="font-serif-luxury text-xl sm:text-2xl font-bold text-[#1a1614]">
                  {lang === "fr" ? "Concierge WhatsApp en Direct" : "استشارة مباشرة عبر واتساب"}
                </h3>
                <p className="text-xs sm:text-sm text-[#5c554b] font-light mt-2 leading-relaxed">
                  {lang === "fr"
                    ? "Besoin d'une photo sous un autre angle, d'une courte vidéo du produit ou d'un conseil ? Notre équipe vous répond immédiatement."
                    : "هل تريدين رؤية تفاصيل إضافية أو فيديو للموديلات المتوفرة؟ فريقنا في خدمتكم طيلة اليوم."}
                </p>
              </div>

              {/* Quick Prompt Pills */}
              <div className="space-y-2 pt-2">
                <a
                  href={`https://wa.me/212712128124?text=${encodeURIComponent(
                    lang === "ar"
                      ? "السلام عليكم، هل يمكنكم إرسال فيديو للحقائب المتوفرة حالياً للتوصيل ؟"
                      : "Salam, pouvez-vous m'envoyer une courte vidéo des sacs disponibles en stock ?"
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#faf8f5] hover:bg-[#f3ede3] border border-[#e8e2d8] text-xs text-[#2c2623] hover:text-[#9e7d47] transition-all cursor-pointer font-medium"
                >
                  <span>{lang === "fr" ? "📹 Demander une vidéo des articles" : "📹 طلب فيديو للسلعة"}</span>
                  <ChevronRight className="w-4 h-4 text-[#9e7d47]" />
                </a>

                <a
                  href={`https://wa.me/212712128124?text=${encodeURIComponent(
                    lang === "ar"
                      ? "السلام عليكم، هل تقدمون التوصيل لمدينتي ؟"
                      : "Salam, livrez-vous dans ma ville et quels sont les délais ?"
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-xl bg-[#faf8f5] hover:bg-[#f3ede3] border border-[#e8e2d8] text-xs text-[#2c2623] hover:text-[#9e7d47] transition-all cursor-pointer font-medium"
                >
                  <span>{lang === "fr" ? "📦 Vérifier la livraison dans ma ville" : "📦 الاستفسار عن التوصيل لمدينتي"}</span>
                  <ChevronRight className="w-4 h-4 text-[#9e7d47]" />
                </a>
              </div>
            </div>

            <div className="pt-6">
              <a
                href="https://wa.me/212712128124"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:scale-[1.02] active:scale-98 transition-all"
              >
                <span>WhatsApp : 0712-128124</span>
              </a>
            </div>
          </div>

          {/* Bento Item 3: Fast Delivery Morocco (4 cols) */}
          <div className="lg:col-span-4 rounded-[32px] overflow-hidden border border-[#e8e2d8] p-7 sm:p-8 flex flex-col justify-between card-modern-luxury">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#9e7d47]/10 border border-[#9e7d47]/20 flex items-center justify-center text-[#9e7d47]">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-serif-luxury text-xl font-bold text-[#1a1614]">
                {lang === "fr" ? "Livraison Express 58 Villes" : "توصيل سريع لـ 58 مدينة"}
              </h3>
              <p className="text-xs text-[#5c554b] font-light leading-relaxed">
                {lang === "fr"
                  ? "Tanger, Tétouan, Rabat, Casablanca, Fès, Marrakech... Expédition soignée dans un emballage de prestige."
                  : "طنجة، تطوان، الرباط، الدار البيضاء، فاس، مراكش... تغليف فاخر وتوصيل سريع وموثوق."}
              </p>
            </div>

            <div className="pt-6 border-t border-[#e8e2d8] flex items-center justify-between text-xs text-[#9e7d47]">
              <span className="font-semibold">{lang === "fr" ? "Paiement à la livraison 🇲🇦" : "الدفع عند الاستلام 🇲🇦"}</span>
              <span className="text-[10px] text-[#7a7267]">24h - 48h</span>
            </div>
          </div>

          {/* Bento Item 4: Shoes & Heels Spotlight (4 cols) */}
          <div className="lg:col-span-4 group relative min-h-[260px] rounded-[32px] overflow-hidden border border-[#e8e2d8] p-7 flex flex-col justify-end card-modern-luxury">
            <Image
              src="https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80"
              alt="Chaussures de Fêtes"
              fill
              className="object-cover group-hover:scale-108 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

            <div className="relative z-10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37]">
                {lang === "fr" ? "Souliers & Escarpins" : "أحذية وسهرات"}
              </span>
              <h3 className="font-serif-luxury text-xl font-bold text-white">
                {lang === "fr" ? "Élégance & Confort" : "الأناقة والراحة المطلقة"}
              </h3>
              <a
                href="#catalog"
                className="inline-flex items-center gap-1.5 text-xs text-white/90 hover:text-[#d4af37] font-semibold pt-1"
              >
                <span>{lang === "fr" ? "Voir les chaussures" : "عرض الأحذية"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Bento Item 5: In-Store Experience (4 cols) */}
          <div className="lg:col-span-4 rounded-[32px] overflow-hidden border border-[#e8e2d8] p-7 sm:p-8 flex flex-col justify-between card-modern-luxury">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#9e7d47]/10 border border-[#9e7d47]/20 flex items-center justify-center text-[#9e7d47]">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-serif-luxury text-xl font-bold text-[#1a1614]">
                {lang === "fr" ? "Stock Virtuel & Service Express" : "مخزون متجدد وتجهيز فوري"}
              </h3>
              <p className="text-xs text-[#5c554b] font-light leading-relaxed">
                {lang === "fr"
                  ? "Commandez facilement en ligne depuis n'importe quelle ville du Maroc. Chaque pièce est préparée avec soin pour votre livraison."
                  : "اطلبي مباشرة عبر الموقع أو التطبيق من أي مدينة مغربية، يتم تجهيز طلبيتك بعناية وإرسالها لباب الدار."}
              </p>
            </div>

            <div className="pt-6 border-t border-[#e8e2d8] flex items-center justify-between text-xs text-[#9e7d47]">
              <span className="font-semibold">{lang === "fr" ? "Ouvert 7j/7" : "مفتوح 7 أيام / 7"}</span>
              <span className="text-[10px] text-[#7a7267]">10h00 - 21h30</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

