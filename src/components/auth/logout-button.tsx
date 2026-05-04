"use client";

import { LogOut, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button, type ButtonProps } from "@/components/ui/button";

type LogoutButtonProps = Omit<ButtonProps, "onClick"> & {
  redirectTo?: string;
};

export function LogoutButton({
  redirectTo = "/login",
  children,
  disabled,
  ...props
}: LogoutButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      disabled={disabled || isPending}
      onClick={() => {
        startTransition(async () => {
          try {
            await fetch("/api/auth/logout", {
              method: "POST",
            });
          } finally {
            router.replace(redirectTo);
            router.refresh();
          }
        });
      }}
      {...props}
    >
      {isPending ? (
        <>
          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          Saliendo...
        </>
      ) : (
        <>
          <LogOut className="mr-2 h-4 w-4" />
          {children ?? "Cerrar sesión"}
        </>
      )}
    </Button>
  );
}
