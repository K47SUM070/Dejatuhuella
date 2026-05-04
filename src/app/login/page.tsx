import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { Container } from "@/components/layout/container";
import { MotionFade } from "@/components/shared/motion-fade";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  AUTH_COOKIE_NAME,
  getSafeRedirectPath,
} from "@/lib/auth-constants";
import { getUserFromToken } from "@/lib/auth-server";

type LoginPageProps = {
  searchParams: Promise<{
    redirectTo?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const requestedRedirect = Array.isArray(resolvedSearchParams.redirectTo)
    ? resolvedSearchParams.redirectTo[0]
    : resolvedSearchParams.redirectTo;
  const redirectTo = getSafeRedirectPath(requestedRedirect);
  const cookieStore = await cookies();
  const user = await getUserFromToken(
    cookieStore.get(AUTH_COOKIE_NAME)?.value,
  );

  if (user) {
    redirect(redirectTo);
  }

  return (
    <Container className="py-10 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <MotionFade>
          <Card className="overflow-hidden">
            <CardContent className="relative space-y-6 p-7 sm:p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(249,115,22,0.18),transparent_28%),linear-gradient(140deg,rgba(0,0,0,0.2),rgba(0,0,0,0))]" />
              <div className="relative space-y-6">
                <Badge variant="accent" className="w-fit">
                  Acceso interno
                </Badge>
                <div className="space-y-4">
                  <h1 className="font-display text-5xl leading-[0.92] text-white sm:text-6xl">
                    Login privado para administrar el sitio.
                  </h1>
                  <p className="max-w-xl text-sm leading-7 text-stone-300 sm:text-base">
                    El acceso usa email y contraseña con hash bcrypt, sesión en
                    cookie httpOnly y verificación de rutas privadas desde
                    middleware.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                    <ShieldCheck className="h-5 w-5 text-amber-200" />
                    <p className="mt-3 font-display text-[11px] uppercase tracking-[0.24em] text-white">
                      JWT en cookie
                    </p>
                    <p className="mt-2 text-sm leading-6 text-stone-300">
                      Sesión firmada con expiración de 7 días.
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                    <LockKeyhole className="h-5 w-5 text-amber-200" />
                    <p className="mt-3 font-display text-[11px] uppercase tracking-[0.24em] text-white">
                      Acceso restringido
                    </p>
                    <p className="mt-2 text-sm leading-6 text-stone-300">
                      No hay registro público; los usuarios se crean por script.
                    </p>
                  </div>
                </div>

                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm text-stone-200"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Volver al inicio
                </Link>
              </div>
            </CardContent>
          </Card>
        </MotionFade>

        <LoginForm redirectTo={redirectTo} />
      </div>
    </Container>
  );
}
