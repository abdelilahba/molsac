import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield, Lock, Eye, Phone, MapPin } from "lucide-react";

export const metadata = {
  title: "Politique de Confidentialité | Boutique Bidan",
  description: "Politique de confidentialité et protection des données personnelles de la boutique en ligne Boutique Bidan au Maroc.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1a1614] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#8a6833] hover:text-[#1a1614] font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>Retour à l&apos;accueil / العودة للرئيسية</span>
          </Link>
        </div>

        {/* Header */}
        <div className="border-b border-[#e8e2d8] pb-8 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-8 h-8 text-[#9e7d47]" />
            <h1 className="text-3xl font-serif-luxury font-bold text-[#1a1614]">
              Politique de Confidentialité
            </h1>
          </div>
          <p className="text-sm text-[#786e64]">
            سياسة الخصوصية وحماية المعطيات ذات الطابع الشخصي — Dernière mise à jour : Novembre 2026
          </p>
        </div>

        {/* Content Section */}
        <div className="space-y-6 text-sm leading-relaxed text-[#4a423b]">
          {/* Section 1: Introduction */}
          <section className="bg-white p-6 rounded-2xl border border-[#e8e2d8] shadow-xs">
            <h2 className="text-lg font-serif-luxury font-semibold text-[#1a1614] mb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#9e7d47]" />
              1. Engagement de confidentialité / التزام الخصوصية
            </h2>
            <p className="mb-3">
              La boutique en ligne <strong>Boutique Bidan (بوتيك بيدان)</strong>, opérant au Maroc avec livraison nationale, s&apos;engage à protéger la vie privée de ses clients et des utilisateurs de son site web et de son application mobile.
            </p>
            <p dir="rtl" className="text-right text-[#6b6259] font-arabic">
              تلتزم <strong>بوتيك بيدان</strong> بحماية خصوصية زبائنها ومستخدمي موقعها وتطبيقها الهاتفي، واحترام المعطيات الشخصية وفقاً لأعلى معايير الأمان والشفافية.
            </p>
          </section>

          {/* Section 2: Données collectées */}
          <section className="bg-white p-6 rounded-2xl border border-[#e8e2d8] shadow-xs">
            <h2 className="text-lg font-serif-luxury font-semibold text-[#1a1614] mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-[#9e7d47]" />
              2. Données collectées / المعطيات المجمعة
            </h2>
            <p className="mb-3">
              Nous collectons uniquement les informations strictement nécessaires pour honorer vos réservations et vous offrir une expérience d&apos;achat sur-mesure :
            </p>
            <ul className="list-disc list-inside space-y-1 mb-4 text-[#6b6259]">
              <li><strong>Nom et prénom</strong> (pour identifier votre réservation)</li>
              <li><strong>Numéro de téléphone / WhatsApp</strong> (pour confirmer la disponibilité et convenir du retrait ou de la livraison)</li>
              <li><strong>Adresse de livraison approximative ou ville</strong> (si livraison demandée)</li>
            </ul>
            <p className="text-xs text-[#8a6833] bg-[#faf5ee] p-3 rounded-lg border border-[#e2dcd3]">
              💳 <strong>Aucune donnée bancaire :</strong> Notre application ne collecte et ne stocke aucun numéro de carte bancaire. Les règlements s&apos;effectuent en espèces (Cash on Delivery) lors de la livraison de votre colis.
            </p>
          </section>

          {/* Section 3: Autorisations de l'application mobile */}
          <section className="bg-white p-6 rounded-2xl border border-[#e8e2d8] shadow-xs">
            <h2 className="text-lg font-serif-luxury font-semibold text-[#1a1614] mb-3">
              3. Autorisations de l&apos;application mobile (App Store &amp; Google Play)
            </h2>
            <p className="mb-3">
              L&apos;application mobile Boutique Bidan peut demander les accès suivants :
            </p>
            <ul className="list-disc list-inside space-y-1 text-[#6b6259]">
              <li><strong>Appareil photo / Galerie photos :</strong> Utilisée exclusivement par l&apos;équipe de la boutique pour photographier et publier les nouveautés sacs et chaussures en vitrine.</li>
            </ul>
          </section>

          {/* Section 4: Partage des données */}
          <section className="bg-white p-6 rounded-2xl border border-[#e8e2d8] shadow-xs">
            <h2 className="text-lg font-serif-luxury font-semibold text-[#1a1614] mb-3">
              4. Partage et protection des données / عدم مشاركة البيانات
            </h2>
            <p className="mb-3">
              Vos informations personnelles <strong>ne sont jamais vendues, louées ou cédées</strong> à des tiers à des fins commerciales ou publicitaires. Elles sont stockées de façon sécurisée (Supabase PostgreSQL chiffré) et accessibles uniquement par la direction de Boutique Bidan.
            </p>
            <p dir="rtl" className="text-right text-[#6b6259] font-arabic">
              لا نقوم أبداً ببيع أو مشاركة أو تأجير بياناتكم الشخصية مع أي طرف ثالث لأغراض تسويقية أو تجارية.
            </p>
          </section>

          {/* Section 5: Vos droits et Contact */}
          <section className="bg-white p-6 rounded-2xl border border-[#e8e2d8] shadow-xs">
            <h2 className="text-lg font-serif-luxury font-semibold text-[#1a1614] mb-3 flex items-center gap-2">
              <Phone className="w-5 h-5 text-[#9e7d47]" />
              5. Vos droits et contact / اتصل بنا
            </h2>
            <p className="mb-3">
              Conformément à la législation relative à la protection des données (loi marocaine 09-08), vous disposez à tout moment d&apos;un droit d&apos;accès, de rectification et de suppression de vos données personnelles.
            </p>
            <div className="space-y-2 mt-4 pt-4 border-t border-[#e8e2d8] text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#9e7d47]" />
                <span>Boutique 100% En Ligne — Livraison Partout au Maroc 🇲🇦</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#9e7d47]" />
                <span>WhatsApp : +212 7 12 12 81 24</span>
              </div>
              <div>
                <span>Instagram : </span>
                <a
                  href="https://www.instagram.com/boutiquebidan/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#8a6833] font-semibold hover:underline"
                >
                  @boutiquebidan
                </a>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-[#786e64] border-t border-[#e8e2d8] pt-6">
          <p>© {new Date().getFullYear()} Boutique Bidan (بوتيك بيدان) — Tous droits réservés.</p>
        </div>
      </div>
    </div>
  );
}
