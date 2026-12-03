import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyToken, TokenPayload } from "@/lib/auth";

// GET /api/promos (Public - returns active flash promos, or all promos if admin requested)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get("all");

    // If "all" is requested, check if admin is logged in
    if (all === "true") {
      const token = req.cookies.get("molsac_token")?.value;
      const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
      const activeToken = token || authHeader;

      if (activeToken && verifyToken<TokenPayload>(activeToken)) {
        const allPromos = await prisma.flashPromo.findMany({
          orderBy: { createdAt: "desc" },
        });
        return NextResponse.json({
          success: true,
          data: allPromos,
          total: allPromos.length,
        });
      }
    }

    // Public request: only return active and non-expired promos
    const now = new Date();
    const activePromos = await prisma.flashPromo.findMany({
      where: {
        isActive: true,
        endsAt: {
          gt: now,
        },
      },
      orderBy: {
        endsAt: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: activePromos,
      total: activePromos.length,
    });
  } catch (error: any) {
    console.error("Error fetching promos:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la récupération des promotions." },
      { status: 500 }
    );
  }
}

// POST /api/promos (Protected - Admin creates flash promo)
export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("molsac_token")?.value;
    const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
    const activeToken = token || authHeader;

    if (!activeToken || !verifyToken<TokenPayload>(activeToken)) {
      return NextResponse.json({ success: false, error: "Non autorisé." }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      titleAr,
      discount,
      discountType = "PERCENT",
      productIds,
      minOrder,
      code,
      isActive = true,
      startsAt,
      endsAt,
    } = body;

    if (!title || discount === undefined || !endsAt) {
      return NextResponse.json(
        { success: false, error: "Titre, réduction et date de fin obligatoires." },
        { status: 400 }
      );
    }

    const promo = await prisma.flashPromo.create({
      data: {
        title: String(title).trim(),
        titleAr: titleAr ? String(titleAr).trim() : String(title).trim(),
        discount: parseFloat(String(discount)),
        discountType: String(discountType).toUpperCase(),
        productIds: productIds ? (typeof productIds === "string" ? productIds : JSON.stringify(productIds)) : null,
        minOrder: minOrder ? parseFloat(String(minOrder)) : null,
        code: code ? String(code).trim().toUpperCase() : null,
        isActive: Boolean(isActive),
        startsAt: startsAt ? new Date(startsAt) : new Date(),
        endsAt: new Date(endsAt),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Promotion créée avec succès !",
        data: promo,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating promo:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Erreur lors de la création de la promo." },
      { status: 500 }
    );
  }
}
