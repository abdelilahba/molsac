import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { comparePassword, getRequestAdmin, hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const adminPayload = getRequestAdmin(req);
    if (!adminPayload) {
      return NextResponse.json(
        { success: false, error: "غير مصرح به. يرجى تسجيل الدخول أولاً." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: "يرجى إدخال كلمة السر الحالية والجديدة." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "كلمة السر الجديدة خاصها تكون 6 أحرف أو أكثر." },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { success: false, error: "كلمة السر الجديدة خاصها تكون مختلفة على الحالية." },
        { status: 400 }
      );
    }

    let adminRecord = adminPayload.id
      ? await prisma.admin.findUnique({ where: { id: adminPayload.id } })
      : null;

    if (!adminRecord && adminPayload.username) {
      adminRecord = await prisma.admin.findUnique({
        where: { username: adminPayload.username },
      });
    }

    if (!adminRecord || !adminRecord.passwordHash) {
      return NextResponse.json(
        { success: false, error: "حساب الإدارة غير موجود في قاعدة البيانات." },
        { status: 404 }
      );
    }

    const validCurrent = await comparePassword(currentPassword, adminRecord.passwordHash);
    if (!validCurrent) {
      return NextResponse.json(
        { success: false, error: "كلمة السر الحالية غير صحيحة." },
        { status: 401 }
      );
    }

    const newHash = await hashPassword(newPassword);
    await prisma.admin.update({
      where: { id: adminRecord.id },
      data: { passwordHash: newHash },
    });

    return NextResponse.json({
      success: true,
      message: "تم تغيير كلمة السر بنجاح 🔒",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { success: false, error: "تعذر تحديث كلمة السر حالياً، حاول مرة أخرى." },
      { status: 500 }
    );
  }
}
