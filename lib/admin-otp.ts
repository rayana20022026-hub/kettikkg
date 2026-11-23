/**
 * In-memory store for admin OTP codes.
 * Each code is valid for 5 minutes and can be used only once.
 */

interface OtpEntry {
  code: string;
  expiresAt: number; // Unix timestamp ms
}

// Use globalThis to survive Next.js hot-reload in dev
const globalStore = globalThis as typeof globalThis & {
  __adminOtpStore?: Map<string, OtpEntry>;
};

function getStore(): Map<string, OtpEntry> {
  if (!globalStore.__adminOtpStore) {
    globalStore.__adminOtpStore = new Map();
  }
  return globalStore.__adminOtpStore;
}

/** Generates a 6-digit OTP, stores it, and returns the code string. */
export function generateAdminOtp(email: string): string {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
  getStore().set(email, { code, expiresAt });
  return code;
}

/** Returns true and deletes the entry if the code matches and hasn't expired. */
export function verifyAdminOtp(email: string, inputCode: string): boolean {
  const store = getStore();
  const entry = store.get(email);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    store.delete(email);
    return false;
  }
  if (entry.code !== inputCode.trim()) return false;
  store.delete(email); // one-time use
  return true;
}
