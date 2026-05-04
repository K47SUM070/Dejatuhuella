import "server-only";

import { Types } from "mongoose";

import { normalizeEmail, verifySessionToken } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User, { type UserRecord } from "@/models/user";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
};

export type LoginUserRecord = UserRecord & {
  passwordHash: string;
};

function serializeUser(
  user: Pick<
    UserRecord,
    "_id" | "name" | "email" | "role" | "createdAt" | "updatedAt"
  >,
): AuthUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function findUserByEmailWithPassword(
  email: string,
): Promise<LoginUserRecord | null> {
  await connectDB();

  const user = await User.findOne({ email: normalizeEmail(email) })
    .select("+passwordHash")
    .lean();

  return user ? (user as LoginUserRecord) : null;
}

export async function getUserById(userId: string): Promise<AuthUser | null> {
  if (!Types.ObjectId.isValid(userId)) {
    return null;
  }

  await connectDB();

  const user = await User.findById(userId).lean();

  return user ? serializeUser(user as UserRecord) : null;
}

export async function getUserFromToken(
  token?: string | null,
): Promise<AuthUser | null> {
  if (!token) {
    return null;
  }

  const payload = await verifySessionToken(token);

  if (!payload) {
    return null;
  }

  return getUserById(payload.userId);
}
