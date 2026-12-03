import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

// GET /api/orders/track?phone=0612345678
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const phone = searchParams.get("phone");

    if (!phone || phone.trim() === "") {
      return NextResponse.json(
        { success: false, error: "Veuillez fournir un numéro de téléphone valide." },
        { status: 400 }
      );
    }

    const cleanPhone = phone.trim().replace(/\s+/g, "");

    // Search for orders matching this phone (or with variations e.g. with/without 0 or country code)
    const orders = await prisma.order.findMany({
      where: {
        customerPhone: {
          contains: cleanPhone,
        },
      },
      include: {
        product: true,
        trackingSteps: {
          orderBy: {
            createdAt: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: orders,
      total: orders.length,
    });
  } catch (error: any) {
    console.error("Error tracking orders:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la récupération des commandes." },
      { status: 500 }
    );
  }
}
