// Convites do onboarding interno. Uso:
//   npm run onboarding -- invite "Maria Souza"     cria um convite (uso único, 14 dias) e mostra o código UMA vez
//   npm run onboarding -- list                      quem tem acesso e convites em aberto
//   npm run onboarding -- revoke maria@empresa.com  tira o acesso dessa conta
//
// Usa o mesmo banco do site: DATABASE_URL (produção) ou o Postgres embutido em .data/ (desenvolvimento).
// Em desenvolvimento, pare o `npm run dev` antes (o banco embutido aceita um processo por vez).
import { createHash, createHmac, hkdfSync, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const sha256 = (s) => createHash("sha256").update(s).digest("hex");

// Chave mestra: igual a src/lib/server/crypto.ts (só para achar a conta pelo e-mail no `revoke`).
function masterKey() {
  if (process.env.DATA_ENCRYPTION_KEY) return Buffer.from(process.env.DATA_ENCRYPTION_KEY, "base64");
  return Buffer.from(fs.readFileSync(path.join(process.cwd(), ".data", "dev-master-key"), "utf8").trim(), "base64");
}
const emailIndex = (email) =>
  createHmac("sha256", Buffer.from(hkdfSync("sha256", masterKey(), Buffer.alloc(0), "fde/email-index/v1", 32))).update(email).digest("hex");

// Mantenha igual a src/lib/server/db.ts.
const SCHEMA = [
  `create table if not exists onboarding_invites (
     code_hash text primary key, label text not null, expires_at timestamptz not null,
     redeemed_by text references users(id) on delete set null, redeemed_at timestamptz,
     created_at timestamptz not null default now())`,
  `create table if not exists onboarding_access (
     user_id text primary key references users(id) on delete cascade, granted_at timestamptz not null default now())`,
];

async function connect() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: url, max: 1 });
    return { q: (s, p) => pool.query(s, p), close: () => pool.end() };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(path.join(process.cwd(), ".data", "pglite"));
  return { q: (s, p) => db.query(s, p), close: () => db.close() };
}

const [cmd, arg] = process.argv.slice(2);
if (!["invite", "list", "revoke"].includes(cmd) || (cmd !== "list" && !arg)) {
  console.error('Uso: npm run onboarding -- invite "Nome" | list | revoke <email>');
  process.exit(1);
}
const { q, close } = await connect();
try {
  // As tabelas de usuários vêm do site; sem elas não há o que ligar.
  await q(`select 1 from users limit 1`).catch(() => {
    throw new Error("Tabela users não encontrada: abra o site uma vez nesse banco antes.");
  });
  for (const s of SCHEMA) await q(s);
  if (cmd === "invite") {
    // 20 bytes aleatórios em base32, em grupos de 4 para ditar por telefone.
    const raw = randomBytes(20);
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let bits = 0, val = 0, code = "";
    for (const b of raw) { val = (val << 8) | b; bits += 8; while (bits >= 5) { code += A[(val >>> (bits - 5)) & 31]; bits -= 5; } }
    await q(`insert into onboarding_invites (code_hash, label, expires_at) values ($1,$2, now() + interval '14 days')`, [sha256(code), arg]);
    console.log(`Convite para "${arg}" (vale 14 dias, uso único). Mostrado só agora:\n\n  ${code.match(/.{4}/g).join("-")}\n`);
  } else if (cmd === "list") {
    const a = await q(`select granted_at from onboarding_access order by granted_at`);
    console.log(`Contas com acesso: ${a.rows.length}`);
    const i = await q(`select label, expires_at, redeemed_at from onboarding_invites order by created_at desc limit 50`);
    for (const r of i.rows) console.log(`  ${r.redeemed_at ? "resgatado" : new Date(r.expires_at) < new Date() ? "expirado " : "em aberto"}  ${r.label}`);
  } else {
    const email = arg.trim().toLowerCase();
    const u = await q(`select id from users where email_index = $1`, [emailIndex(email)]);
    if (!u.rows.length) throw new Error("Conta não encontrada.");
    const r = await q(`delete from onboarding_access where user_id = $1`, [u.rows[0].id]);
    console.log((r.rowCount ?? 0) ? "Acesso removido." : "Essa conta não tinha acesso.");
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await close();
}
