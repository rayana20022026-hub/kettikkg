import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { notFound } from "next/navigation";
import { LocaleProvider } from "@/components/LocaleProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PageMotion } from "@/components/PageMotion";
import { ScrollToTop } from "@/components/ScrollToTop";
import "leaflet/dist/leaflet.css";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const instant = false;
import {
  dictionaries,
  hasLocale,
  type Locale,
} from "./dictionaries";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return [{ lang: "ru" }, { lang: "kg" }, { lang: "en" }];
}

/** Maps locale codes to BCP-47 language tags used in <html lang>. */
const htmlLang: Record<Locale, string> = {
  ru: "ru",
  kg: "ky",
  en: "en",
};

/** Maps locale codes to OpenGraph locale strings. */
const ogLocale: Record<Locale, string> = {
  ru: "ru_KG",
  kg: "ky_KG",
  en: "en_US",
};

export async function generateMetadata({
  params,
}: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await dictionaries[lang]();

  return {
    title: dict.metadata.title,
    description: dict.metadata.description,
    keywords: dict.metadata.keywords,
    openGraph: {
      title: dict.metadata.ogTitle,
      description: dict.metadata.ogDescription,
      locale: ogLocale[lang as Locale],
      type: "website",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0F2922",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await dictionaries[lang]();
  const session = await getSession();
  let currentUser: { id: string; phone: string; role: string; fullName: string; balance: number; verified: boolean } | null = null;
  if (session && !session.userId.startsWith("local-")) {
    try {
      currentUser = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, phone: true, role: true, fullName: true, balance: true, verified: true },
      });
    } catch {
      currentUser = null;
    }
  }

  return (
    <html
      lang={htmlLang[lang as Locale]}
      className={`${jakarta.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <Script
          id="gettik-theme-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("gettik-theme");if(t==="dark"||t==="light"){document.documentElement.dataset.theme=t}else{document.documentElement.dataset.theme=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"};var l=localStorage.getItem("gettik-locale");if(l==="kg"||l==="ru"||l==="en"){document.documentElement.dataset.locale=l}}catch(e){}})();`,
          }}
        />
        <LocaleProvider dict={dict} locale={lang as Locale}>
          <Header
            user={
              currentUser
                ? {
                    role: currentUser.role as "PASSENGER" | "DRIVER",
                    id: currentUser.id,
                    phone: currentUser.phone,
                    fullName: currentUser.fullName,
                    balance: currentUser.balance,
                    verified: currentUser.verified,
                  }
                : null
            }
          />
          <PageMotion>{children}</PageMotion>
          <Footer locale={lang as Locale} />
          <ScrollToTop />
        </LocaleProvider>
      </body>
    </html>
  );
}
