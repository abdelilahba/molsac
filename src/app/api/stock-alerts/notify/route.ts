import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getRequestAdmin } from "@/lib/auth";

// POST /api/stock-alerts/notify (Protected)
export async function POST(req: NextRequest) {
  try {
    if (!getRequestAdmin(req)) {
      return NextResponse.json({ success: false, error: "Non autorisé." }, { status: 401 });
    }

    const body = await req.json();
    const { productId, alertId } = body;

    if (!productId && !alertId) {
      return NextResponse.json(
        { success: false, error: "Fournir alertId ou productId." },
        { status: 400 }
      );
    }

    const where: any = {};
    if (alertId) {
      where.id = parseInt(String(alertId), 10);
    } else if (productId) {
      where.productId = parseInt(String(productId), 10);
      where.notified = false;
    }

    // Find alerts
    const alerts = await prisma.stockAlert.findMany({
      where,
      include: { product: true },
    });

    if (alerts.length === 0) {
      return NextResponse.json({
        success: true,
        message: "لا توجد تنبيهات معلقة لهذا المنتج.",
        data: [],
      });
    }

    // Mark as notified in DB
    await prisma.stockAlert.updateMany({
      where,
      data: { notified: true },
    });

    // Generate WhatsApp notification templates for each customer
    const notifications = alerts.map((a) => {
      const pName = a.product?.nameAr || a.product?.name || "المنتج";
      const rawPhone = a.customerPhone.replace(/^0/, "212").replace(/[^0-9]/g, "");
      const msg = encodeURIComponent(
        `السلام عليكم لالة 🌸\n\nبشرى سارة من *بوتيك بيدان* ✨\nالموديل اللي كنتي طلبتي منا إشعار عليه: *${pName}* رجع متوفر فالمخزون!\n\nيمكن ليك تطلبي مباشرة عبر الموقع أو التطبيق مع توصيل سريع لجميع مدن المغرب.\nمرحباً بك! 💕`
      );
      const whatsappUrl = `https://wa.me/${rawPhone}?text=${msg}`;

      return {
        id: a.id,
        phone: a.customerPhone,
        productName: pName,
        whatsappUrl,
      };
    });

    return NextResponse.json({
      success: true,
      message: `تم تحديث ${alerts.length} تنبيه(ات).`,
      notifiedCount: alerts.length,
      notifications,
    });
  } catch (error: any) {
    console.error("Error in stock notify:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la notification." },
      { status: 500 }
    );
  }
}
