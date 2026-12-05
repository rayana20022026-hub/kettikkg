import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const instant = false;

export default function DashboardPage() {
  // Data is fetched client-side from /api/admin/dashboard with
  // proper loading / error / retry handling — no more infinite skeletons.
  return <AdminDashboardClient />;
}
