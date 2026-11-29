"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

export function AdminLogoutButton({ label = "Выйти", icon }: { label?: string; icon?: ReactNode }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="admin-logout"
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.5rem 0.875rem",
        borderRadius: "0.75rem",
        border: "1px solid var(--adm-border)",
        background: "var(--adm-subcard)",
        color: "var(--adm-muted)",
        fontSize: "0.875rem",
        fontWeight: 600,
        cursor: "pointer",
        transition: "border-color 0.2s ease, color 0.2s ease",
      }}
    >
      {icon}
      {label}
    </button>
  );
}
