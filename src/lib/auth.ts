import jwt, { type JwtPayload } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

export const JWT_SECRET =
  process.env.JWT_SECRET || "taskflow-solari-secret-change-me-in-production";

export const JWT_EXPIRES_IN = "7d";

export interface AuthPayload extends JwtPayload {
  userId: string;
  email: string;
}

/**
 * Hash a plaintext password using bcrypt.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Compare a plaintext password against a stored bcrypt hash.
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Sign a JWT for a given user id + email.
 */
export function signToken(userId: string, email: string): string {
  return jwt.sign({ userId, email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

/**
 * Auth middleware for App Router Route Handlers.
 *
 * Reads the Bearer token from the Authorization header, verifies it with JWT,
 * and returns the authenticated user payload. Returns null when the token is
 * missing or invalid — callers should respond with 401 in that case.
 */
export async function verifyAuth(
  req: NextRequest
): Promise<AuthPayload | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET) as AuthPayload;
    if (!payload || !payload.userId) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Helper to build a 401 JSON response.
 */
export function unauthorizedResponse() {
  return Response.json(
    { error: "Unauthorized. Missing or invalid token." },
    { status: 401 }
  );
}
