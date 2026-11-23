import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "../globals.css";

export const instant = false;

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "Kettik.kg — Администратор",
  robots: "noindex,nofollow",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={geist.variable}>
      <body className="bg-slate-100 antialiased">{children}</body>
    </html>
  );
}
