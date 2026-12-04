import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getRequestAdmin } from "@/lib/auth";
import { DEFAULT_PRODUCTS } from "@/data/defaultProducts";

// In-memory fallback list to retain runtime created/updated products if DB write fails
const inMemoryProducts: any[] = [...DEFAULT_PRODUCTS];

// GET /api/products (supports optional ?limit=24&offset=0&summary=true for scalable pagination)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const inStock = searchParams.get("inStock");
    const search = searchParams.get("search");
    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");
    const pageParam = searchParams.get("page");
    const includeSummary = searchParams.get("summary") === "true";

    const parsedLimit = limitParam ? parseInt(limitParam, 10) : NaN;
    const isPaginated = !isNaN(parsedLimit) && parsedLimit > 0;
    const limit = isPaginated ? Math.min(parsedLimit, 100) : undefined;
    const parsedPage = pageParam ? Math.max(1, parseInt(pageParam, 10) || 1) : 1;
    const parsedOffset = offsetParam ? Math.max(0, parseInt(offsetParam, 10) || 0) : (parsedPage - 1) * (limit || 0);
    const offset = isPaginated ? parsedOffset : 0;

    let products: any[] = [];
    let totalMatching = 0;
    let summary: { total: number; inStock: number; featured: number } | undefined;
    let dbSuccess = false;

    try {
      const where: any = {};

      if (category && category !== "ALL") {
        if (category.toUpperCase() === "FACADE") {
          where.featured = true;
        } else {
          where.category = category.toUpperCase();
        }
      }

      if (featured === "true") {
        where.featured = true;
      }

      if (inStock === "true") {
        where.inStock = true;
      } else if (inStock === "false") {
        where.inStock = false;
      }

      if (search && search.trim() !== "") {
        const q = search.trim();
        where.OR = [
          { name: { contains: q, mode: "insensitive" } },
          { nameAr: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { descriptionAr: { contains: q, mode: "insensitive" } },
        ];
      }

      if (isPaginated) {
        const [rows, count] = await Promise.all([
          prisma.product.findMany({
            where,
            orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
            take: limit,
            skip: offset,
          }),
          prisma.product.count({ where }),
        ]);
        products = rows;
        totalMatching = count;
      } else {
        products = await prisma.product.findMany({
          where,
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        });
        totalMatching = products.length;
      }

      if (includeSummary || isPaginated) {
        const [totalAll, totalInStock, totalFeatured] = await Promise.all([
          prisma.product.count(),
          prisma.product.count({ where: { inStock: true } }),
          prisma.product.count({ where: { featured: true } }),
        ]);
        summary = {
          total: totalAll,
          inStock: totalInStock,
          featured: totalFeatured,
        };
      }

      dbSuccess = true;
    } catch (dbError) {
      console.warn("Prisma products fetch failed, using fallback catalogue:", dbError);
    }

    // Only use static fallback if DB failed, OR if DB returned 0 products on an unfiltered full request
    const hasFilter =
      (category && category !== "ALL") ||
      featured === "true" ||
      inStock !== null ||
      Boolean(search && search.trim() !== "");

    if (!dbSuccess || (products.length === 0 && !hasFilter && (!summary || summary.total === 0))) {
      let filtered = [...inMemoryProducts];

      if (category && category !== "ALL") {
        if (category.toUpperCase() === "FACADE") {
          filtered = filtered.filter((p) => p.featured === true);
        } else {
          filtered = filtered.filter((p) => p.category === category.toUpperCase());
        }
      }
      if (featured === "true") {
        filtered = filtered.filter((p) => p.featured === true);
      }
      if (inStock === "true") {
        filtered = filtered.filter((p) => p.inStock === true);
      } else if (inStock === "false") {
        filtered = filtered.filter((p) => p.inStock === false);
      }
      if (search && search.trim() !== "") {
        const q = search.trim().toLowerCase();
        filtered = filtered.filter(
          (p) =>
            (p.name && p.name.toLowerCase().includes(q)) ||
            (p.nameAr && p.nameAr.toLowerCase().includes(q)) ||
            (p.description && p.description.toLowerCase().includes(q)) ||
            (p.descriptionAr && p.descriptionAr.toLowerCase().includes(q))
        );
      }

      totalMatching = filtered.length;
      products = isPaginated ? filtered.slice(offset, offset + (limit || 24)) : filtered;

      if (includeSummary || isPaginated) {
        summary = {
          total: inMemoryProducts.length,
          inStock: inMemoryProducts.filter((p) => p.inStock).length,
          featured: inMemoryProducts.filter((p) => p.featured).length,
        };
      }
    }

    return NextResponse.json({
      success: true,
      data: products,
      total: totalMatching,
      ...(isPaginated && {
        limit,
        offset,
        hasMore: offset + products.length < totalMatching,
      }),
      ...(summary && { summary }),
    });
  } catch (error: any) {
    console.error("Critical error fetching products, serving default products:", error);
    return NextResponse.json({
      success: true,
      data: DEFAULT_PRODUCTS,
      total: DEFAULT_PRODUCTS.length,
    });
  }
}

// POST /api/products (Protected)
export async function POST(req: NextRequest) {
  try {
    if (!getRequestAdmin(req)) {
      return NextResponse.json(
        { success: false, error: "Action non autorisée. Veuillez vous connecter." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      name,
      nameAr,
      description,
      descriptionAr,
      price,
      category,
      images,
      inStock = true,
      featured = false,
    } = body;

    if (!name || price === undefined || !category) {
      return NextResponse.json(
        { success: false, error: "Le nom, la catégorie et le prix sont obligatoires." },
        { status: 400 }
      );
    }

    // Ensure images are formatted as stringified JSON array
    let imagesString = "[]";
    if (typeof images === "string") {
      imagesString = images.startsWith("[") ? images : JSON.stringify([images]);
    } else if (Array.isArray(images)) {
      imagesString = JSON.stringify(images);
    }

    const productPayload = {
      name: String(name).trim(),
      nameAr: nameAr ? String(nameAr).trim() : String(name).trim(),
      description: description ? String(description).trim() : "",
      descriptionAr: descriptionAr ? String(descriptionAr).trim() : (description ? String(description).trim() : ""),
      price: parseFloat(String(price)),
      category: String(category).toUpperCase(),
      images: imagesString,
      inStock: Boolean(inStock),
      featured: Boolean(featured),
    };

    let newProduct: any = null;

    try {
      newProduct = await prisma.product.create({
        data: productPayload,
      });
    } catch (dbError) {
      console.warn("DB creation failed, storing in memory fallback:", dbError);
      newProduct = {
        id: Date.now(),
        ...productPayload,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    // Keep in memory fallback
    inMemoryProducts.unshift(newProduct);

    return NextResponse.json(
      {
        success: true,
        message: "Produit ajouté avec succès.",
        data: newProduct,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Erreur lors de la création du produit." },
      { status: 500 }
    );
  }
}
