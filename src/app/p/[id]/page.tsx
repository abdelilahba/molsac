import type { Metadata } from "next";
import prisma from "@/lib/db";
import { DEFAULT_PRODUCTS } from "@/data/defaultProducts";
import { getProductImage } from "@/lib/images";
import { Product } from "@/types";
import ProductDetailView from "@/components/ProductDetailView";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

function serializeProduct(raw: any): Product {
  return {
    id: raw.id,
    name: raw.name,
    nameAr: raw.nameAr || raw.name,
    description: raw.description || "",
    descriptionAr: raw.descriptionAr || "",
    price: Number(raw.price),
    category: raw.category,
    images:
      typeof raw.images === "string"
        ? raw.images
        : JSON.stringify(Array.isArray(raw.images) ? raw.images : []),
    inStock: Boolean(raw.inStock),
    featured: Boolean(raw.featured),
    createdAt:
      raw.createdAt instanceof Date
        ? raw.createdAt.toISOString()
        : String(raw.createdAt || ""),
    updatedAt:
      raw.updatedAt instanceof Date
        ? raw.updatedAt.toISOString()
        : String(raw.updatedAt || ""),
  };
}

async function loadProductById(idStr: string): Promise<{
  product: Product | null;
  related: Product[];
}> {
  const productId = parseInt(idStr, 10);
  if (isNaN(productId) || productId <= 0) {
    return { product: null, related: [] };
  }

  let productRow: any = null;
  let relatedRows: any[] = [];

  try {
    productRow = await prisma.product.findUnique({
      where: { id: productId },
    });
    relatedRows = await prisma.product.findMany({
      where: {
        id: { not: productId },
        inStock: true,
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
    });
  } catch (err) {
    console.warn("Product page DB lookup failed, falling back to default catalog:", err);
  }

  if (!productRow) {
    productRow = DEFAULT_PRODUCTS.find((p) => p.id === productId) || null;
    if (productRow && relatedRows.length === 0) {
      relatedRows = DEFAULT_PRODUCTS.filter((p) => p.id !== productId && p.inStock).slice(0, 4);
    }
  }

  return {
    product: productRow ? serializeProduct(productRow) : null,
    related: relatedRows.map(serializeProduct),
  };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const { product } = await loadProductById(id);

  if (!product) {
    return {
      title: "Article introuvable | Boutique Bidan",
      description: "Découvrez notre collection de sacs, chaussures et accessoires sur Boutique Bidan.",
    };
  }

  const titleName = product.nameAr
    ? `${product.nameAr} • ${product.name}`
    : product.name;
  const title = `${titleName} (${product.price} DH) | Boutique Bidan`;
  const description =
    product.descriptionAr ||
    product.description ||
    `Commandez ${titleName} à ${product.price} DH sur Boutique Bidan. Livraison express partout au Maroc avec paiement à la livraison.`;

  const primaryImage = getProductImage(product.images);
  const ogImages =
    primaryImage && !primaryImage.startsWith("data:") ? [primaryImage] : ["/images/logo-bidan.png"];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImages,
    },
  };
}

export default async function ProductDirectPage({ params }: ProductPageProps) {
  const { id } = await params;
  const { product, related } = await loadProductById(id);

  return <ProductDetailView product={product} relatedProducts={related} />;
}
