import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Личный кабинет водителя — GETTIK.KG",
  robots: "noindex,nofollow",
};

export default function DriverRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F1F2F5] text-[#1E1B2E] antialiased">
        {children}
      </body>
    </html>
  );
}
