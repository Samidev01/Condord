"use client";

import { useSession } from "next-auth/react";
import { useTenantStore } from "@/lib/stores/tenant-store";
import { useEffect } from "react";

export function useCurrentUser() {
  const { data: session, status } = useSession();
  return {
    user: session?.user ?? null,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
}

export function useTenant() {
  const { data: session } = useSession();
  const store = useTenantStore();

  useEffect(() => {
    if (session?.user?.condominioId) {
      store.setTenant({
        condominioId: session.user.condominioId,
        condominioSlug: session.user.condominioSlug ?? "",
        condominioNombre: session.user.condominioNombre ?? "",
        role: session.user.role,
      });
    }
  }, [session, store]);

  return {
    condominioId: session?.user?.condominioId ?? store.condominioId,
    condominioSlug: session?.user?.condominioSlug ?? store.condominioSlug,
    condominioNombre: session?.user?.condominioNombre ?? store.condominioNombre,
    role: session?.user?.role ?? store.role,
  };
}
