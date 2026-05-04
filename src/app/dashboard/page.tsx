import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight, ShieldCheck, UserRound } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { ProductAdminPanel } from "@/components/admin/product-admin-panel";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AUTH_COOKIE_NAME } from "@/lib/auth";
import { getUserFromToken } from "@/lib/auth-server";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const user = await getUserFromToken(
    cookieStore.get(AUTH_COOKIE_NAME)?.value,
  );

  if (!user) {
    redirect("/login");
  }

  const isAdmin = user.role === "admin";

  return (
    <Container className="py-10 sm:py-12">
      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <Card className="overflow-hidden">
          <CardContent className="relative space-y-6 p-7 sm:p-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(249,115,22,0.18),transparent_30%),linear-gradient(140deg,rgba(0,0,0,0.1),rgba(0,0,0,0))]" />
            <div className="relative space-y-6">
              <Badge variant="accent" className="w-fit">
                Acceso privado
              </Badge>
              <div className="space-y-4">
                <h1 className="font-display text-5xl leading-[0.92] text-white sm:text-6xl">
                  Panel interno listo para gestión segura.
                </h1>
                <p className="max-w-2xl text-sm leading-7 text-stone-300 sm:text-base">
                  La autenticación quedó integrada sobre MongoDB con cookies
                  httpOnly, JWT firmado y verificación en middleware sin tocar
                  la estructura principal del storefront.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/catalogo">
                  <Button size="lg" className="w-full sm:w-auto">
                    Ir al catálogo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <LogoutButton variant="outline" size="lg" className="w-full sm:w-auto">
                  Cerrar sesión
                </LogoutButton>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/6">
                  <UserRound className="h-5 w-5 text-amber-200" />
                </span>
                <div>
                  <p className="font-display text-[11px] uppercase tracking-[0.28em] text-stone-400">
                    Sesión actual
                  </p>
                  <h2 className="font-display text-3xl leading-none text-white">
                    {user.name}
                  </h2>
                </div>
              </div>

              <div className="space-y-3 text-sm text-stone-300">
                <p>
                  <span className="text-stone-400">Email:</span> {user.email}
                </p>
                <p>
                  <span className="text-stone-400">Rol:</span> {user.role}
                </p>
                <p>
                  <span className="text-stone-400">Creado:</span>{" "}
                  {new Date(user.createdAt).toLocaleString("es-AR")}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-amber-200" />
                <p className="font-display text-[11px] uppercase tracking-[0.28em] text-white">
                  Seguridad aplicada
                </p>
              </div>
              <p className="text-sm leading-7 text-stone-300">
                Esta zona queda protegida por middleware. Si la cookie expira o
                el token es inválido, la sesión se descarta y el acceso vuelve a
                `/login`.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8">
        {isAdmin ? (
          <ProductAdminPanel />
        ) : (
          <Card>
            <CardContent className="space-y-3">
              <h3 className="font-display text-2xl text-white">
                Panel de productos
              </h3>
              <p className="text-sm text-stone-300">
                Esta cuenta no tiene permisos de administrador para gestionar
                productos.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Container>
  );
}
