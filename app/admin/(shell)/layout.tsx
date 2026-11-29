import { AdminShellWrapper } from "@/components/AdminShellWrapper";

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return <AdminShellWrapper>{children}</AdminShellWrapper>;
}
