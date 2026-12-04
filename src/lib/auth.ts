import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "boutique-bidan-secret-key-2026";
export const ADMIN_COOKIE_NAME = "bidan_token";

export interface TokenPayload {
  id: number;
  username: string;
  role?: string;
  [key: string]: any;
}

/**
 * Extract JWT token from request cookie or Bearer header
 */
export function getRequestToken(req: NextRequest): string | undefined {
  const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const authHeader = req.headers.get("authorization")?.replace("Bearer ", "");
  return cookieToken || authHeader || undefined;
}

/**
 * Verify admin authentication from incoming NextRequest
 */
export function getRequestAdmin(req: NextRequest): TokenPayload | null {
  const token = getRequestToken(req);
  if (!token) return null;
  return verifyToken<TokenPayload>(token);
}

/**
 * Generate a JWT token from payload
 */
export function generateToken(payload: TokenPayload, expiresIn: string | number = "7d"): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken<T = TokenPayload>(token: string): T | null {
  try {
    return jwt.verify(token, JWT_SECRET) as T;
  } catch (error) {
    return null;
  }
}

/**
 * Hash a plain text password with bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Compare plain password against hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
