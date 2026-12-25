import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const { Client } = pg;

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env"));

const [emailArg, passwordArg, nameArg] = process.argv.slice(2);
if (!emailArg || !passwordArg || passwordArg.length < 8) {
  console.error("Usage: node scripts/create-super-admin.mjs <email> <password-min-8-chars> [full-name]");
  process.exit(1);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is missing in .env");
  process.exit(1);
}

const email = emailArg.trim().toLowerCase();
const fullName = (nameArg || "Platform Super Admin").trim();
const salt = crypto.randomBytes(16).toString("hex");
const derived = crypto.scryptSync(passwordArg, salt, 64).toString("hex");
const passwordHash = `scrypt$${salt}$${derived}`;

const client = new Client({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false },
});

try {
  await client.connect();
  const { rows } = await client.query(
    `INSERT INTO app_users (email, password_hash, role, full_name)
     VALUES ($1, $2, 'super_admin', $3)
     ON CONFLICT (email) DO UPDATE SET
       password_hash = EXCLUDED.password_hash,
       role = 'super_admin',
       full_name = EXCLUDED.full_name,
       updated_at = NOW()
     RETURNING id, email, role`,
    [email, passwordHash, fullName]
  );

  const user = rows[0];
  await client.query(
    `INSERT INTO user_profiles (user_id, role, full_name)
     VALUES ($1, 'super_admin', $2)
     ON CONFLICT (user_id) DO UPDATE SET role = 'super_admin', full_name = EXCLUDED.full_name`,
    [user.id, fullName]
  );

  console.log(`Super Admin ready: ${user.email} (${user.role})`);
} finally {
  await client.end().catch(() => {});
}
