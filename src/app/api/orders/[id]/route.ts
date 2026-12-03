import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { verifyToken, TokenPayload } from "@/lib/auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PATCH /api/orders/[id] (Protected)
export async function PATCH(req: NextRequest, { params }: RouteParams) {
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
    const updateData: any = {};

    if (body.status !== undefined) {
      updateData.status = String(body.status).toUpperCase();
    }
    if (body.notes !== undefined) {
      updateData.notes = String(body.notes);
    }
    if (body.trackingNote !== undefined) {
      updateData.trackingNote = String(body.trackingNote);
    }

    // Default Darija messages mapped to statuses
    const defaultStatusMessages: Record<string, string> = {
      PENDING: "تم تسجيل الطلبية، في انتظار المراجعة 📋",
      CONFIRMED: "تم تأكيد طلبيتك وجاري تجهيزها بعناية 🛍️",
      SHIPPED: "تم شحن الطلبية وتسليمها لمصلحة التوصيل 🚚",
      IN_TRANSIT: "الطلبية في الطريق إليك 📦",
      DELIVERED: "تم تسليم الطلبية بنجاح! بالصحة والراحة ✨",
      CANCELLED: "تم إلغاء الطلبية ❌",
    };

    const newStatus = updateData.status;
    const stepMessage = body.stepMessage || (newStatus ? defaultStatusMessages[newStatus] : null);

    // If status changed or a step message was provided, create a tracking step
    if (newStatus || body.stepMessage) {
      try {
        await prisma.trackingStep.create({
          data: {
            orderId,
            status: newStatus || "UPDATE",
            message: stepMessage || body.trackingNote || "تحديث حالة الطلبية",
          },
        });
      } catch (stepErr) {
        console.warn("Failed to create tracking step:", stepErr);
      }
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        product: true,
        trackingSteps: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Commande mise à jour.",
      data: updated,
    });
  } catch (error: any) {
    console.error("Error updating order:", error);
    return NextResponse.json({ success: false, error: "Erreur lors de la mise à jour." }, { status: 500 });
  }
}

// DELETE /api/orders/[id] (Protected)
export async function DELETE(req: NextRequest, { params }: RouteParams) {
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

    await prisma.order.delete({
      where: { id: orderId },
    });

    return NextResponse.json({
      success: true,
      message: "Commande supprimée.",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Erreur lors de la suppression." }, { status: 500 });
  }
}

