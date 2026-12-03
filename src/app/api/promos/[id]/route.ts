import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyToken, TokenPayload } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PUT /api/promos/[id] (Protected)
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const token = req.cookies.get("molsac_token")?.value;
    const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
    const activeToken = token || authHeader;

    if (!activeToken || !verifyToken<TokenPayload>(activeToken)) {
      return NextResponse.json({ success: false, error: "Non autorisé." }, { status: 401 });
    }

    const { id } = await params;
    const promoId = parseInt(id, 10);
    if (isNaN(promoId)) {
      return NextResponse.json({ success: false, error: "ID invalide." }, { status: 400 });
    }

    const body = await req.json();
    const updateData: any = {};

    if (body.title !== undefined) updateData.title = String(body.title).trim();
    if (body.titleAr !== undefined) updateData.titleAr = String(body.titleAr).trim();
    if (body.discount !== undefined) updateData.discount = parseFloat(String(body.discount));
    if (body.discountType !== undefined) updateData.discountType = String(body.discountType).toUpperCase();
    if (body.isActive !== undefined) updateData.isActive = Boolean(body.isActive);
    if (body.code !== undefined) updateData.code = body.code ? String(body.code).trim().toUpperCase() : null;
    if (body.endsAt !== undefined) updateData.endsAt = new Date(body.endsAt);
    if (body.startsAt !== undefined) updateData.startsAt = new Date(body.startsAt);
    if (body.minOrder !== undefined) updateData.minOrder = body.minOrder ? parseFloat(String(body.minOrder)) : null;
    if (body.productIds !== undefined) {
      updateData.productIds = body.productIds
        ? (typeof body.productIds === "string" ? body.productIds : JSON.stringify(body.productIds))
        : null;
    }

    const updated = await prisma.flashPromo.update({
      where: { id: promoId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Promotion mise à jour.",
      data: updated,
    });
  } catch (error: any) {
    console.error("Error updating promo:", error);
    return NextResponse.json({ success: false, error: "Erreur lors de la modification." }, { status: 500 });
  }
}

// DELETE /api/promos/[id] (Protected)
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const token = req.cookies.get("molsac_token")?.value;
    const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
    const activeToken = token || authHeader;

    if (!activeToken || !verifyToken<TokenPayload>(activeToken)) {
      return NextResponse.json({ success: false, error: "Non autorisé." }, { status: 401 });
    }

    const { id } = await params;
    const promoId = parseInt(id, 10);
    if (isNaN(promoId)) {
      return NextResponse.json({ success: false, error: "ID invalide." }, { status: 400 });
    }

    await prisma.flashPromo.delete({
      where: { id: promoId },
    });

    return NextResponse.json({
      success: true,
      message: "Promotion supprimée.",
    });
  } catch (error: any) {
    console.error("Error deleting promo:", error);
    return NextResponse.json({ success: false, error: "Erreur lors de la suppression." }, { status: 500 });
  }
}
