import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { AUTH_COOKIE_NAME, getAuthCookieOptions } from "@/lib/auth";
import { getUserFromToken } from "@/lib/auth-server";

export const runtime = "nodejs";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const user = await getUserFromToken(token);

  if (!user) {
    const response = NextResponse.json(
      { error: "No autenticado" },
      { status: 401 },
    );

    if (token) {
      response.cookies.set(AUTH_COOKIE_NAME, "", {
        ...getAuthCookieOptions(),
        maxAge: 0,
      });
    }

    return response;
  }

  return NextResponse.json({ user });
}
