import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { ADMIN_COOKIE_NAME, comparePassword, generateToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: "Identifiant et mot de passe requis." },
        { status: 400 }
      );
    }

    const cleanUsername = username.trim().toLowerCase();
    let admin: { id: number; username: string; passwordHash?: string } | null = null;
    let isMatch = false;
    let dbUnavailable = false;

    try {
      admin = await prisma.admin.findUnique({
        where: { username: cleanUsername },
      });
      if (admin && admin.passwordHash) {
        isMatch = await comparePassword(password, admin.passwordHash);
      }
    } catch (dbError) {
      dbUnavailable = true;
      console.warn("Database lookup failed during admin login:", dbError);
    }

    // Optional env fallback ONLY when the database itself is unreachable
    const envAdminUser = process.env.ADMIN_USERNAME?.trim().toLowerCase();
    const envAdminPass = process.env.ADMIN_PASSWORD;
    if (
      dbUnavailable &&
      !isMatch &&
      envAdminUser &&
      envAdminPass &&
      cleanUsername === envAdminUser &&
      password === envAdminPass
    ) {
      isMatch = true;
      admin = {
        id: 1,
        username: envAdminUser,
      };
    }

    if (!isMatch || !admin) {
      return NextResponse.json(
        { success: false, error: "Identifiants invalides." },
        { status: 401 }
      );
    }

    const token = generateToken({
      id: admin.id,
      username: admin.username,
    });

    const response = NextResponse.json({
      success: true,
      message: "Connexion réussie.",
      admin: {
        id: admin.id,
        username: admin.username,
      },
    });

    // Set secure HTTP-only cookie
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login critical error:", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la connexion." },
      { status: 500 }
    );
  }
}
