/**
 * Run: node scripts/hash-password.mjs <your_password>
 * Copy the output into ADMIN_PASSWORD_HASH in .env
 */
import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error("Usage: node scripts/hash-password.mjs <password>");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log("\nAdd this to your .env:\n");
console.log(`ADMIN_PASSWORD_HASH="${hash}"`);
