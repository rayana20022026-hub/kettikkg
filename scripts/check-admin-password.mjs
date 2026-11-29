import bcrypt from "bcryptjs";
import { config } from "dotenv";
config();

const pass = process.argv[2] || "!";
const hash = process.env.ADMIN_PASSWORD_HASH || "";
console.log("ADMIN_EMAIL =", process.env.ADMIN_EMAIL);
console.log("ADMIN_PASSWORD_HASH =", hash);
try {
  const ok = await bcrypt.compare(pass, hash);
  console.log(`Password "${pass}" matches:`, ok);
} catch (e) {
  console.error("compare error:", e.message);
}
