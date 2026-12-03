import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyToken, TokenPayload } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/orders/[id]/tracking (Public / Customer or Admin)
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: "ID invalide." }, { status: 400 });
    }

    const steps = await prisma.trackingStep.findMany({
      where: { orderId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: steps,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Erreur serveur." }, { status: 500 });
  }
}

// POST /api/orders/[id]/tracking (Protected - Admin adds a tracking milestone)
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const token = req.cookies.get("molsac_token")?.value;
    const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
    const activeToken = token || authHeader;

    if (!activeToken || !verifyToken<TokenPayload>(activeToken)) {
      return NextResponse.json({ success: false, error: "Non autorisé." }, { status: 401 });
    }

    const { id } = await params;
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ success: false, error: "ID invalide." }, { status: 400 });
    }

    const body = await req.json();
    const { status, message } = body;

    if (!message && !status) {
      return NextResponse.json(
        { success: false, error: "Statut ou message requis." },
        { status: 400 }
      );
    }

    const step = await prisma.trackingStep.create({
      data: {
        orderId,
        status: status ? String(status).toUpperCase() : "UPDATE",
        message: message ? String(message).trim() : null,
      },
    });

    // Optionally update order status if matching valid status
    if (status) {
      await prisma.order.update({
        where: { id: orderId },
        data: { status: String(status).toUpperCase() },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Étape de suivi ajoutée avec succès.",
      data: step,
    }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating tracking step:", error);
    return NextResponse.json({ success: false, error: "Erreur lors de l'ajout." }, { status: 500 });
  }
}
