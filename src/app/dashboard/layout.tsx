import { DashboardLayout } from "@/components/layout/sidebar";
import { ProtectedRoute } from "@/components/auth/auth-provider";

export default function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}
