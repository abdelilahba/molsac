"use client";

import { Star, Sparkles, Quote, CheckCircle2 } from "lucide-react";
import { Language } from "@/lib/translations";

interface TestimonialsProps {
  lang: Language;
}

export default function Testimonials({ lang }: TestimonialsProps) {
  const reviews = [
    {
      name: "Salma B.",
      city: lang === "fr" ? "Tanger" : "طنجة",
      stars: 5,
      date: "Il y a 3 jours",
      dateAr: "منذ 3 أيام",
      textFr:
        "Sac reçu en 24h à Tanger ! Le cuir est sublime, identique aux photos et vidéos envoyées par le frère sur WhatsApp. Service au top !",
      textAr:
        "توصلت بالحقيبة في 24 ساعة فقط في طنجة ! الجلد رائع وبنفس الجودة اللي شفتها في الفيديو على الواتساب. تعامل راقي جداً !",
      itemFr: "Sac Matelassé Noir",
      itemAr: "حقيبة سوداء ملكية",
    },
    {
      name: "Nadia T.",
      city: lang === "fr" ? "Tétouan" : "تطوان",
      stars: 5,
      date: "Il y a 1 semaine",
      dateAr: "منذ أسبوع",
      textFr:
        "Cliente fidèle de la boutique à Kissaria Al Hamama. Toujours les plus beaux modèles de Tétouan et un accueil irréprochable.",
      textAr:
        "زبونة دائمة لمحل مول الصاك بقيسارية الحمامة. دائماً أفضل تشكيلات الحقائب في تطوان واستقبال في غاية اللطف.",
      itemFr: "Cabas Cuir Caramel",
      itemAr: "حقيبة كاباس كاراميل",
    },
    {
      name: "Houda M.",
      city: lang === "fr" ? "Casablanca" : "الدار البيضاء",
      stars: 5,
      date: "Il y a 2 semaines",
      dateAr: "منذ أسبوعين",
      textFr:
        "Livraison rapide sur Casa, emballage très soigné et paiement à la livraison en toute sécurité. Les finitions dorées sont magnifiques.",
      textAr:
        "توصيل سريع للدار البيضاء، تغليف فاخر وأنيق والدفع عند الاستلام بكل ثقة. اللمسات الذهبية في الحقيبة ممتازة.",
      itemFr: "Sac Bandoulière Crème",
      itemAr: "حقيبة كتف عاجية",
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-b border-[#e8e2d8] relative overflow-hidden text-[#1a1614]">
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#faf5ee] border border-[#e2dcd3] text-[#8a6833] text-xs font-semibold mb-3 tracking-[0.2em] uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#9e7d47]" />
            <span>{lang === "fr" ? "Témoignages & Avis Vérifiés" : "شهادات زبوناتنا"}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold font-serif-luxury text-[#1a1614] tracking-tight">
            {lang === "fr" ? "La Confiance de Nos Clientes" : "ثقة تتجدد مع كل إطلالة"}
          </h2>
          <p className="text-xs sm:text-sm text-[#6b6259] mt-2 font-light">
            {lang === "fr"
              ? "Rejoignez des centaines de clientes satisfaites à Tétouan et dans tout le Royaume."
              : "انضموا إلى مئات الزبونات الوفيات بتطوان وكافة المدن المغربية."}
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, i) => (
            <div
              key={i}
              className="p-6 sm:p-7 rounded-[24px] bg-[#faf8f5] border border-[#ebe5dc] shadow-sm flex flex-col justify-between relative hover:shadow-md transition-all"
            >
              <div className="space-y-3.5">
                {/* Top Quote & Stars */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.stars)].map((_, s) => (
                      <Star
                        key={s}
                        className="w-4 h-4 text-[#9e7d47] fill-[#9e7d47]"
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#9e7d47]/30" />
                </div>

                {/* Review Text */}
                <p className="text-xs sm:text-sm text-[#4a423b] font-light leading-relaxed italic">
                  &ldquo;{lang === "ar" ? rev.textAr : rev.textFr}&rdquo;
                </p>

                {/* Purchased Item Tag */}
                <div className="pt-1">
                  <span className="inline-block text-[10px] font-semibold tracking-wider text-[#8a6833] bg-[#faf5ee] border border-[#e2dcd3] px-2.5 py-0.5 rounded-full">
                    {lang === "ar" ? rev.itemAr : rev.itemFr}
                  </span>
                </div>
              </div>

              {/* Author & Location */}
              <div className="pt-4 mt-5 border-t border-[#ebe5dc] flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#1a1614]">
                      {rev.name}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-[11px] text-[#786e64]">
                    {rev.city} • {lang === "fr" ? "Achat vérifié" : "طلب مؤكد"}
                  </span>
                </div>

                <span className="text-[10px] text-[#998f85]">
                  {lang === "ar" ? rev.dateAr : rev.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

