// lib/finik.ts
import { Signer } from "@mancho.devs/authorizer";

let _loggedInit = false;

type RequestBody = Record<string, unknown> | string | undefined;

interface SignerInput {
  httpMethod: string;
  path: string;
  headers: Record<string, string>;
  queryStringParameters?: Record<string, string> | null;
  body?: RequestBody | null;
}

// ── Env ──────────────────────────────────────────────────────────────────────
const FINIK_ENV = process.env.FINIK_ENV || "beta";

export const BASE_URL =
  FINIK_ENV === "prod"
    ? "https://api.acquiring.averspay.kg"
    : "https://beta.api.acquiring.averspay.kg";

const HOST =
  FINIK_ENV === "prod"
    ? "api.acquiring.averspay.kg"
    : "beta.api.acquiring.averspay.kg";

const FINIK_API_KEY    = process.env.FINIK_API_KEY;
const FINIK_ACCOUNT_ID = process.env.FINIK_ACCOUNT_ID;

const FINIK_PRIVATE_KEY = (() => {
  if (process.env.FINIK_PRIVATE_KEY) {
    const key = process.env.FINIK_PRIVATE_KEY.trim();
    if (!_loggedInit) {
      _loggedInit = true;
      if (process.env.NODE_ENV === "development") {
        console.log("[finik] ✓ Private key loaded from env");
      }
    }
    return key;
  }
  if (!_loggedInit) {
    _loggedInit = true;
    if (FINIK_ENV === "prod") console.error("[finik] ❌ FINIK_PRIVATE_KEY missing");
  }
  return undefined;
})();

// ── Public keys for webhook verification ─────────────────────────────────────
const FINIK_PUBLIC_KEYS: Record<"prod" | "beta", string> = {
  prod: `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuF/PUmhMPPidcMxhZBPb
BSGJoSphmCI+h6ru8fG8guAlcPMVlhs+ThTjw2LHABvciwtpj51ebJ4EqhlySPyT
hqSfXI6Jp5dPGJNDguxfocohaz98wvT+WAF86DEglZ8dEsfoumojFUy5sTOBdHEu
g94B4BbrJvjmBa1YIx9Azse4HFlWhzZoYPgyQpArhokeHOHIN2QFzJqeriANO+wV
aUMta2AhRVZHbfyJ36XPhGO6A5FYQWgjzkI65cxZs5LaNFmRx6pjnhjIeVKKgF99
4OoYCzhuR9QmWkPl7tL4Kd68qa/xHLz0Psnuhm0CStWOYUu3J7ZpzRK8GoEXRcr8
tQIDAQAB
-----END PUBLIC KEY-----`,
  beta: `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwlrlKz/8gLWd1ARWGA/8
o3a3Qy8G+hPifyqiPosiTY6nCHovANMIJXk6DH4qAqqZeLu8pLGxudkPbv8dSyG7
F9PZEAryMPzjoB/9P/F6g0W46K/FHDtwTM3YIVvstbEbL19m8yddv/xCT9JPPJTb
LsSTVZq5zCqvKzpupwlGS3Q3oPyLAYe+ZUn4Bx2J1WQrBu3b08fNaR3E8pAkCK27
JqFnP0eFfa817VCtyVKcFHb5ij/D0eUP519Qr/pgn+gsoG63W4pPHN/pKwQUUiAy
uLSHqL5S2yu1dffyMcMVi9E/Q2HCTcez5OvOllgOtkNYHSv9pnrMRuws3u87+hNT
ZwIDAQAB
-----END PUBLIC KEY-----`,
};

// ── Balance top-up amount (kept for BalanceTopUp component) ──────────────────
export const FINIK_TOP_UP_AMOUNT = 5;

// ── Types ─────────────────────────────────────────────────────────────────────
export interface CreatePaymentData {
  amount: number;
  /** Used as the Finik PaymentId namespace */
  workId: string;
  workTopic: string;
  userId: string;
  /** If set, used for the booking-specific webhook/redirect path */
  bookingId?: string;
  /** Locale for redirect URL (ru/kg/en) */
  lang?: string;
}

export interface FinikWebhookData {
  id: string;
  transactionId: string;
  status: "succeeded" | "failed" | "SUCCEEDED" | "FAILED";
  amount: number;
  transactionDate: number;
  clientId: string;
  fields: {
    transactionType?: string;
    amount?: number;
    webhook_url?: string;
    paymentId?: string;
    success_redirect_url?: string;
    qrComment?: string;
    name?: string;
    qrTransactionId?: string;
    url?: string;
    [key: string]: unknown;
  };
  data: {
    accountId?: string;
    description?: string;
    metadata?: string | Record<string, unknown>;
    webhookUrl?: string;
    merchantCategoryCode?: string;
    name_en?: string;
    [key: string]: unknown;
  };
}

// ── Core: create a Finik payment ─────────────────────────────────────────────
export async function createFinikPayment(data: CreatePaymentData): Promise<string> {
  if (!FINIK_API_KEY || !FINIK_ACCOUNT_ID) {
    throw new Error("Finik credentials missing (FINIK_API_KEY / FINIK_ACCOUNT_ID)");
  }
  if (FINIK_ENV === "prod" && !FINIK_PRIVATE_KEY) {
    throw new Error("FINIK_PRIVATE_KEY required for production");
  }

  const timestamp  = Date.now().toString();
  const paymentId  = crypto.randomUUID();
  const lang       = data.lang ?? "ru";

  const APP_URL = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

  // Redirect to receipt page after booking payment, balance top-up goes back to create-trip
  const redirectUrl = data.bookingId
    ? `${APP_URL}/${lang}/tickets/${data.bookingId}/receipt`
    : `${APP_URL}/${lang}/create-trip?payment=success`;

  const bodyObj = {
    Amount: data.amount,
    CardType: "FINIK_QR",
    PaymentId: paymentId,
    RedirectUrl: redirectUrl,
    Data: {
      accountId: FINIK_ACCOUNT_ID,
      merchantCategoryCode: "0742",
      name_en: "GETTIK",
      description: data.workTopic || "Оплата поездки GETTIK",
      webhookUrl: `${APP_URL}/api/finik/webhook`,
      metadata: JSON.stringify({
        userId:    data.userId,
        workId:    data.workId,
        bookingId: data.bookingId ?? null,
        paymentId,
        amount:    data.amount,
      }),
    },
  };

  const signerInput: SignerInput = {
    httpMethod: "POST",
    path:       "/v1/payment",
    headers: {
      Host:              HOST,
      "x-api-key":       FINIK_API_KEY,
      "x-api-timestamp": timestamp,
    },
    queryStringParameters: undefined,
    body: bodyObj,
  };

  let signature = "";
  if (FINIK_ENV === "prod" && FINIK_PRIVATE_KEY) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      signature = await new Signer(signerInput as any).sign(FINIK_PRIVATE_KEY);
    } catch (err) {
      console.error("[finik] ❌ Signature error:", err);
      throw new Error("Failed to generate request signature");
    }
  }

  const reqHeaders: Record<string, string> = {
    "content-type":    "application/json",
    "x-api-key":       FINIK_API_KEY,
    "x-api-timestamp": timestamp,
  };
  if (signature) reqHeaders["signature"] = signature;

  const response = await fetch(`${BASE_URL}/v1/payment`, {
    method:   "POST",
    headers:  reqHeaders,
    body:     JSON.stringify(bodyObj),
    redirect: "manual",
  });

  // Finik responds with 302 → Location = payment page URL
  if (response.status === 302) {
    const paymentUrl = response.headers.get("location");
    if (!paymentUrl) throw new Error("Finik returned 302 but no Location header");
    return paymentUrl;
  }

  const errorText = await response.text();
  console.error("[finik] Payment creation failed:", response.status, errorText);
  throw new Error(`Finik error (${response.status}): ${errorText}`);
}

// ── Verify webhook signature ──────────────────────────────────────────────────
export async function verifyFinikWebhook(
  signature: string,
  timestamp:  string,
  body:       Record<string, unknown>,
  headers:    Record<string, string>,
  webhookPath = "/api/finik/webhook",
): Promise<boolean> {
  try {
    const env: "prod" | "beta" = FINIK_ENV === "prod" ? "prod" : "beta";
    const publicKey = FINIK_PUBLIC_KEYS[env];

    const signerInput: SignerInput = {
      httpMethod: "POST",
      path:       webhookPath,
      headers: {
        Host:              headers["host"] || headers["Host"] || "",
        "x-api-timestamp": timestamp,
      },
      queryStringParameters: undefined,
      body,
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return await new Signer(signerInput as any).verify(publicKey, signature);
  } catch (err) {
    console.error("[finik] Webhook verify error:", err);
    return false;
  }
}

// ── Replay-attack guard ───────────────────────────────────────────────────────
export function isTimestampValid(timestamp: string, maxAgeMinutes = 5): boolean {
  try {
    const diff = (Date.now() - parseInt(timestamp, 10)) / 60_000;
    return Math.abs(diff) <= maxAgeMinutes;
  } catch {
    return false;
  }
}
