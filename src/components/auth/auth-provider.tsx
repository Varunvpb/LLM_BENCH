"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import * as authService from "@/services/authService";
import { PageLoader } from "@/components/ui/loading";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    async function init() {
      setLoading(true);
      const { data } = await authService.getCurrentUser();
      if (data) {
        setUser(data);
      } else {
        setUser(null);
      }
    }
    init();
  }, [setUser, setLoading]);

  return <>{children}</>;
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return null;
  return <>{children}</>;
}
