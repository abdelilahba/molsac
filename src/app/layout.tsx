import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteBaseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteBaseUrl),
  title: "BOUTIQUE BIDAN • Haute Maroquinerie & Mode en Ligne | بوتيك بيدان",
  description:
    "Boutique Bidan : boutique 100% en ligne de maroquinerie, souliers d'exception et accessoires de luxe au Maroc. Livraison rapide partout au Royaume avec paiement à la livraison.",
  keywords: [
    "Boutique Bidan",
    "بوتيك بيدان",
    "Maroquinerie Maroc",
    "Sacs luxe Maroc",
    "Chaussures Maroc",
    "Livraison COD Maroc",
    "Haute maroquinerie",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/images/logo-bidan.png",
    apple: "/images/logo-bidan.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Boutique Bidan",
  },
  openGraph: {
    title: "BOUTIQUE BIDAN • Haute Maroquinerie & Élégance",
    description:
      "Boutique Bidan : Sacs, Souliers & Accessoires d'exception en ligne. Livraison express dans tout le Maroc.",
    images: ["/images/logo-bidan.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#faf8f5",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth" suppressHydrationWarning>
      <body
        className="min-h-screen bg-[#faf8f5] text-[#1a1614] antialiased selection:bg-[#9e7d47] selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
