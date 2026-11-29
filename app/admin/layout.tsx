import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "../globals.css";
import { AdminThemeProvider } from "@/components/AdminThemeProvider";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "Kettik.kg — Администратор",
  robots: "noindex,nofollow",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={geist.variable}>
      <body className="antialiased">
        <AdminThemeProvider>{children}</AdminThemeProvider>
      </body>
    </html>
  );
}
