import { Product } from "@/types";
import { Language } from "@/lib/translations";

/**
 * Resolves the canonical direct link for a product (`{origin}/p/{id}`).
 */
export function getProductDirectUrl(productId: number, explicitOrigin?: string): string {
  const origin =
    explicitOrigin ||
    (typeof window !== "undefined" ? window.location.origin : "") ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "";

  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}/p/${productId}`;
}

/**
 * Copies text reliably on both HTTPS (Clipboard API) and HTTP/mobile browsers (textarea fallback).
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  try {
    if (
      typeof window !== "undefined" &&
      window.isSecureContext &&
      navigator?.clipboard?.writeText
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand copy below
  }

  if (typeof document === "undefined") return false;

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Builds a ready-to-paste Instagram caption / Story snippet including the direct website link.
 */
export function buildInstagramCaption(
  product: Pick<Product, "id" | "name" | "nameAr" | "price">,
  directUrl: string
): string {
  const title = product.nameAr || product.name;
  return [
    `✨ ${title}`,
    `💎 الثمن: ${product.price} درهم`,
    `🚚 التوصيل لجميع مدن المغرب والدفع عند الاستلام`,
    ``,
    `👇 للطلب مباشرة من الموقع:`,
    directUrl,
    ``,
    `📲 واتساب: 0712-128124 | @boutiquebidan`,
  ].join("\n");
}

/**
 * Builds a pre-filled WhatsApp inquiry link for a product.
 */
export function buildProductWhatsAppUrl(
  product: Pick<Product, "id" | "name" | "nameAr" | "price">,
  lang: Language,
  productUrl?: string
): string {
  const linkLine = productUrl ? `\n• ${lang === "ar" ? "الرابط" : "Lien"} : ${productUrl}` : "";

  const waTextFr = `Salam, je souhaite commander cet article chez Boutique Bidan :\n• Modèle : ${product.name} (#${product.id})\n• Prix : ${product.price} DH${linkLine}\nEst-il disponible pour livraison ?`;
  const waTextAr = `السلام عليكم، أرغب في طلب هذا المنتج من بوتيك بيدان:\n• الموديل : ${product.nameAr || product.name} (#${product.id})\n• الثمن : ${product.price} درهم${linkLine}\nهل هو متوفر حالياً للتوصيل ؟`;

  return `https://wa.me/212712128124?text=${encodeURIComponent(
    lang === "ar" ? waTextAr : waTextFr
  )}`;
}
