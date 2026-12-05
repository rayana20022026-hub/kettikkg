/**
 * Minimal email sender for GETTIK.KG
 *
 * Uses Nodemailer with SMTP credentials from .env.
 * Falls back to console.log in development when SMTP is not configured.
 *
 * Required .env variables (all optional in dev — falls back to console):
 *   SMTP_HOST        e.g. smtp.gmail.com
 *   SMTP_PORT        e.g. 587
 *   SMTP_USER        e.g. noreply@gettik.kg
 *   SMTP_PASS        e.g. app-specific-password
 *   SMTP_FROM        e.g. "GETTIK.KG <noreply@gettik.kg>"
 */

import nodemailer from "nodemailer";

function createTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    // Ethereal / console fallback for local dev
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendPasswordResetEmail(opts: {
  to: string;
  resetUrl: string;
  locale: string;
}) {
  const { to, resetUrl, locale } = opts;

  const subjects: Record<string, string> = {
    ru: "Сброс пароля — GETTIK.KG",
    kg: "Сырсөздү калыбына келтирүү — GETTIK.KG",
    en: "Password reset — GETTIK.KG",
  };
  const bodies: Record<string, string> = {
    ru: `Вы запросили сброс пароля на GETTIK.KG.\n\nСсылка действует 1 час:\n${resetUrl}\n\nЕсли вы не запрашивали сброс — просто проигнорируйте это письмо.`,
    kg: `Сиз GETTIK.KG сайтында сырсөздү калыбына келтирүүнү суранттыңыз.\n\nШилтеме 1 сааттын ичинде жараксыз болот:\n${resetUrl}\n\nЭгер сиз суранбасаңыз — бул каттан этибар бербеңиз.`,
    en: `You requested a password reset on GETTIK.KG.\n\nThe link expires in 1 hour:\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
  };

  const subject = subjects[locale] ?? subjects.ru;
  const text = bodies[locale] ?? bodies.ru;
  const html = `
    <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:2rem">
      <h2 style="color:#7C3AED">GETTIK<span style="color:#1E1B2E">.KG</span></h2>
      <p style="font-size:1rem;color:#374151">${text.replace(/\n/g, "<br>").replace(resetUrl, `<a href="${resetUrl}" style="color:#7C3AED;font-weight:bold">${resetUrl}</a>`)}</p>
    </div>`;

  const transport = createTransport();
  if (!transport) {
    // Dev fallback — print to console
    console.log(
      `\n[mailer] Would send password reset email\n  To: ${to}\n  Subject: ${subject}\n  Reset URL: ${resetUrl}\n`,
    );
    return;
  }

  await transport.sendMail({
    from: process.env.SMTP_FROM ?? `"GETTIK.KG" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });
}
