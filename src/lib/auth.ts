import { jwtVerify, SignJWT } from "jose";
import { z } from "zod";

import { AUTH_TOKEN_MAX_AGE } from "@/lib/auth-constants";

export {
  AUTH_COOKIE_NAME,
  AUTH_TOKEN_MAX_AGE,
  DEFAULT_AUTH_REDIRECT,
  getSafeRedirectPath,
} from "@/lib/auth-constants";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "El email es obligatorio")
    .email("Ingresá un email válido"),
  password: z
    .string()
    .min(1, "La contraseña es obligatoria")
    .max(100, "La contraseña es demasiado larga"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export type SessionPayload = {
  userId: string;
  email: string;
  role: string;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET no está definida");
  }

  return new TextEncoder().encode(secret);
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: AUTH_TOKEN_MAX_AGE,
  };
}

async function getBcrypt() {
  const { default: bcrypt } = await import("bcryptjs");
  return bcrypt;
}

export async function hashPassword(password: string) {
  const bcrypt = await getBcrypt();
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, passwordHash: string) {
  const bcrypt = await getBcrypt();
  return bcrypt.compare(password, passwordHash);
}

export async function signSessionToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());

    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}
