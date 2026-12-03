import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyToken, TokenPayload } from "@/lib/auth";

// GET /api/stock-alerts (Protected - Admin)
export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("molsac_token")?.value;
    const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
    const activeToken = token || authHeader;

    if (!activeToken || !verifyToken<TokenPayload>(activeToken)) {
      return NextResponse.json(
        { success: false, error: "Non autorisé." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const notified = searchParams.get("notified");

    const where: any = {};
    if (productId) {
      where.productId = parseInt(productId, 10);
    }
    if (notified !== null && notified !== undefined) {
      where.notified = notified === "true";
    }

    const alerts = await prisma.stockAlert.findMany({
      where,
      include: {
        product: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: alerts,
      total: alerts.length,
    });
  } catch (error: any) {
    console.error("Error fetching stock alerts:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la récupération des alertes." },
      { status: 500 }
    );
  }
}

// POST /api/stock-alerts (Public - Customer subscribes)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, customerPhone } = body;

    if (!productId || !customerPhone) {
      return NextResponse.json(
        { success: false, error: "ID produit et numéro de téléphone requis." },
        { status: 400 }
      );
    }

    const cleanPhone = String(customerPhone).trim().replace(/\s+/g, "");
    const pId = parseInt(String(productId), 10);

    if (isNaN(pId)) {
      return NextResponse.json(
        { success: false, error: "ID produit invalide." },
        { status: 400 }
      );
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: pId },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Produit introuvable." },
        { status: 404 }
      );
    }

    // Check if an alert already exists for this phone and product
    const existing = await prisma.stockAlert.findFirst({
      where: {
        productId: pId,
        customerPhone: cleanPhone,
        notified: false,
      },
    });

    if (existing) {
      return NextResponse.json({
        success: true,
        message: "أنت مسجل بالفعل! غادي نخبروك فور توفر هذا الموديل ✨",
        data: existing,
      });
    }

    const newAlert = await prisma.stockAlert.create({
      data: {
        productId: pId,
        customerPhone: cleanPhone,
        notified: false,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "تم تسجيل طلبك بنجاح! غادي نصيفطولك إشعار فور توفر المنتج 🔔",
        data: newAlert,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating stock alert:", error);
    return NextResponse.json(
      { success: false, error: "Impossible d'enregistrer l'alerte." },
      { status: 500 }
    );
  }
}
