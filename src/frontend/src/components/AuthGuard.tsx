import { getCurrentUser } from "@/lib/store";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function AuthGuard({ children, requireAdmin = false }: AuthGuardProps) {
  const navigate = useNavigate();
  const user = getCurrentUser();

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (requireAdmin && user.role !== "admin") {
      navigate({ to: "/vote" });
      return;
    }
    if (!requireAdmin && user.role === "admin") {
      navigate({ to: "/admin" });
    }
  }, [user, requireAdmin, navigate]);

  if (!user) return null;
  if (requireAdmin && user.role !== "admin") return null;

  return <>{children}</>;
}
