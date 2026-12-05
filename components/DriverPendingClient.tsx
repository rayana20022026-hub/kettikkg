"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

type Status = "pending" | "approved" | "rejected" | "none";

const copy = {
  ru: {
    brand: "GETTIK.KG",
    pendingTitle: "Ваша заявка на проверке у администратора",
    pendingDesc: "Ваши данные переданы администратору. Обычно проверка занимает несколько часов. Эта страница обновляется автоматически — просто оставьте её открытой.",
    pendingNote: "Мы проверяем вашу заявку…",
    approvedTitle: "Вас одобрили! 🎉",
    approvedDesc: "Добро пожаловать в команду GETTIK.KG! Теперь вы можете создавать поездки и принимать пассажиров.",
    approvedBtn: "Перейти в личный кабинет",
    rejectedTitle: "Заявка отклонена",
    rejectedDesc: "К сожалению, ваша заявка не была одобрена. Вы можете обратиться к администратору за уточнением.",
    rejectedReason: "Причина",
    rejectedBtn: "На главную",
    checking: "Проверяем статус…",
    localNote: "Демо-режим: одобрите себя через админ-панель (localStorage).",
  },
  kg: {
    brand: "GETTIK.KG",
    pendingTitle: "Арызыңыз администратордун текшерүүсүндө",
    pendingDesc: "Маалыматыңыз администраторго берилди. Текшерүү бир нече саатты алат. Бул барак автоматтык түрдө жаңыланат — ачык калтырыңыз.",
    pendingNote: "Арызыңызды текшерүүдөбүз…",
    approvedTitle: "Сиз бекитилдиңиз! 🎉",
    approvedDesc: "GETTIK.KG командасына кош келиңиз! Эми сиз сапарлар кошуп, жүргүнчүлөрдү кабыл алсаңыз болот.",
    approvedBtn: "Жеке кабинетке өтүү",
    rejectedTitle: "Арыз четке кагылды",
    rejectedDesc: "Тилекке каршы, арызыңыз бекитилген жок. Администратордон кошумча маалымат алсаңыз болот.",
    rejectedReason: "Себеби",
    rejectedBtn: "Башкы бетке",
    checking: "Статус текшерилүүдө…",
    localNote: "Демо-режим: өзүңүздү админ-панель аркылуу бекитиңиз.",
  },
  en: {
    brand: "GETTIK.KG",
    pendingTitle: "Your application is being reviewed by the administrator",
    pendingDesc: "Your details have been sent to the administrator. Review usually takes a few hours. This page updates automatically — just keep it open.",
    pendingNote: "Reviewing your application…",
    approvedTitle: "You have been approved! 🎉",
    approvedDesc: "Welcome to the GETTIK.KG team! You can now create trips and accept passengers.",
    approvedBtn: "Go to dashboard",
    rejectedTitle: "Application rejected",
    rejectedDesc: "Unfortunately, your application was not approved. You may contact the administrator for details.",
    rejectedReason: "Reason",
    rejectedBtn: "Go to main page",
    checking: "Checking status…",
    localNote: "Demo mode: approve yourself via the admin panel (localStorage).",
  },
} as const;

export function DriverPendingClient({
  locale,
  isLocal,
  initialStatus,
}: {
  locale: "ru" | "kg" | "en";
  isLocal: boolean;
  initialStatus: Status;
}) {
  const router = useRouter();
  const t = copy[locale];
  const [status, setStatus] = useState<Status>(initialStatus);
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [dots, setDots] = useState(".");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dotsRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animated dots
  useEffect(() => {
    dotsRef.current = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "." : d + "."));
    }, 500);
    return () => { if (dotsRef.current) clearInterval(dotsRef.current); };
  }, []);

  // Poll every 5 seconds
  useEffect(() => {
    if (status === "approved" || status === "rejected") return;

    async function checkStatus() {
      try {
        if (isLocal) {
          // For local users — check localStorage
          const session = JSON.parse(localStorage.getItem("gettik-session") || "null") as
            | { verified?: boolean; driverStatus?: string }
            | null;
          if (session?.verified || session?.driverStatus === "approved") {
            setStatus("approved");
          } else if (session?.driverStatus === "rejected") {
            setStatus("rejected");
          }
          return;
        }

        const res = await fetch("/api/driver/status", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json() as {
          status: Status;
          approved: boolean;
          rejectionReason?: string | null;
        };

        if (data.status === "approved" || data.approved) {
          setStatus("approved");
        } else if (data.status === "rejected") {
          setStatus("rejected");
          setRejectionReason(data.rejectionReason ?? null);
        }
      } catch {
        // network error — will retry in 5s
      }
    }

    checkStatus(); // immediate check on mount
    intervalRef.current = setInterval(checkStatus, 5000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [status, isLocal]);

  // Auto-redirect on approval after short delay
  useEffect(() => {
    if (status !== "approved") return;
    const timer = setTimeout(() => {
      router.push(`/${locale}/driver`);
    }, 3000);
    return () => clearTimeout(timer);
  }, [status, locale, router]);

  return (
    <div style={{ width: "100%", maxWidth: "480px" }}>
      <div
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "1.5rem",
          padding: "2.5rem 2rem",
          boxShadow: "0 8px 40px rgba(109,40,217,0.1)",
          textAlign: "center",
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
            <Logo className="h-10 w-10" />
            <span style={{ fontSize: "1.25rem", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--foreground)" }}>
              GETTIK<span style={{ color: "#7C3AED" }}>.KG</span>
            </span>
          </div>
        </div>

        {/* PENDING */}
        {status === "pending" || status === "none" ? (
          <>
            <div style={{ marginBottom: "1.5rem" }}>
              {/* Animated spinner */}
              <div style={{
                width: "5rem", height: "5rem",
                margin: "0 auto 1.25rem",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #EDE9FE, #DDD6FE)",
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
              }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9" strokeOpacity="0.25" />
                  <path d="M12 3a9 9 0 0 1 9 9" strokeWidth="2">
                    <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite" />
                  </path>
                </svg>
              </div>
              <h1 style={{ fontSize: "1.375rem", fontWeight: 800, marginBottom: "0.75rem", color: "var(--foreground)" }}>
                {t.pendingTitle}
              </h1>
              <p style={{ color: "var(--muted)", fontSize: "0.9375rem", lineHeight: 1.6 }}>
                {t.pendingDesc}
              </p>
            </div>

            {/* Status indicator */}
            <div style={{
              background: "linear-gradient(135deg, #EDE9FE, #F5F3FF)",
              border: "1px solid #DDD6FE",
              borderRadius: "1rem",
              padding: "1rem 1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
            }}>
              <span style={{ width: "0.625rem", height: "0.625rem", borderRadius: "50%", background: "#7C3AED", flexShrink: 0, boxShadow: "0 0 0 3px rgba(124,58,237,0.25)", animation: "pulse 2s ease-in-out infinite" }} />
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#6D28D9" }}>
                {t.pendingNote}{dots}
              </p>
            </div>

            {isLocal && (
              <p style={{ marginTop: "1rem", fontSize: "0.75rem", color: "var(--muted)" }}>
                {t.localNote}
              </p>
            )}
          </>
        ) : null}

        {/* APPROVED */}
        {status === "approved" && (
          <>
            <div style={{
              width: "5rem", height: "5rem",
              margin: "0 auto 1.25rem",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #D1FAE5, #A7F3D0)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.75rem", color: "var(--foreground)" }}>
              {t.approvedTitle}
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "0.9375rem", lineHeight: 1.6, marginBottom: "1.75rem" }}>
              {t.approvedDesc}
            </p>
            <button
              type="button"
              onClick={() => router.push(`/${locale}/driver`)}
              style={{
                width: "100%",
                padding: "0.875rem",
                borderRadius: "0.875rem",
                background: "linear-gradient(135deg, #5B21B6, #7C3AED)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "0.9375rem",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(109,40,217,0.3)",
              }}
            >
              {t.approvedBtn}
            </button>
            <p style={{ marginTop: "0.75rem", fontSize: "0.8125rem", color: "var(--muted)" }}>
              {locale === "ru" ? "Автоматический переход через 3 секунды…" :
               locale === "kg" ? "3 секундадан кийин автоматтык түрдө өтөт…" :
               "Redirecting in 3 seconds…"}
            </p>
          </>
        )}

        {/* REJECTED */}
        {status === "rejected" && (
          <>
            <div style={{
              width: "5rem", height: "5rem",
              margin: "0 auto 1.25rem",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #FEE2E2, #FECACA)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 800, marginBottom: "0.75rem", color: "var(--foreground)" }}>
              {t.rejectedTitle}
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "0.9375rem", lineHeight: 1.6, marginBottom: rejectionReason ? "1rem" : "1.75rem" }}>
              {t.rejectedDesc}
            </p>
            {rejectionReason && (
              <div style={{
                background: "#FEF2F2",
                border: "1px solid #FECACA",
                borderRadius: "0.875rem",
                padding: "0.875rem 1rem",
                marginBottom: "1.75rem",
                textAlign: "left",
              }}>
                <p style={{ fontSize: "0.75rem", fontWeight: 700, color: "#991B1B", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.25rem" }}>
                  {t.rejectedReason}
                </p>
                <p style={{ fontSize: "0.9rem", color: "#B91C1C" }}>{rejectionReason}</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => router.push(`/${locale}`)}
              style={{
                width: "100%",
                padding: "0.875rem",
                borderRadius: "0.875rem",
                background: "var(--card)",
                color: "var(--foreground)",
                fontWeight: 700,
                fontSize: "0.9375rem",
                border: "1px solid var(--border)",
                cursor: "pointer",
              }}
            >
              {t.rejectedBtn}
            </button>
          </>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
}
