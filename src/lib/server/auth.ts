import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { ConfigError, emailIndex, newToken, seal, sha256, unseal } from "./crypto";
import { allowedEmail } from "./domain";
import { appUrl, sendMail } from "./mail";

export const COOKIE = "fde_session";
const DAYS = 30;
export type User = { id: string; email: string };

export const normEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase() : "");
export const validEmail = (e: string) => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

const LINK_MINUTES = 15;

/** Cria um link de entrada de uso único e o envia ao e-mail. O token só existe no e-mail; o banco guarda o hash. */
export async function sendLoginLink(email: string, locale: string): Promise<"sent" | "too_many"> {
  const q = await db();
  const idx = emailIndex(email);
  const recent = await q(`select count(*)::int as n from login_tokens where email_index = $1 and created_at > now() - interval '1 hour'`, [idx]);
  if (Number(recent.rows[0]?.n) >= 5) return "too_many";
  const token = newToken();
  const hash = sha256(token);
  await q(`delete from login_tokens where expires_at < now() - interval '1 day'`);
  await q(
    `insert into login_tokens (token_hash, email_index, email_enc, expires_at) values ($1,$2,$3, now() + make_interval(mins => $4))`,
    [hash, idx, seal(email, hash), LINK_MINUTES],
  );
  const lang = locale === "en" ? "en" : "pt";
  const link = `${appUrl()}/${lang}/login/confirm#${token}`;
  await sendMail(
    email,
    lang === "en" ? "Your Corlix Academy sign-in link" : "Seu link de acesso à Corlix Academy",
    lang === "en"
      ? `Open this link to sign in to Corlix Academy (valid for ${LINK_MINUTES} minutes, single use):\n\n${link}\n\nIf you did not ask for it, ignore this message.`
      : `Abra este link para entrar na Corlix Academy (vale ${LINK_MINUTES} minutos e só pode ser usado uma vez):\n\n${link}\n\nSe não foi você quem pediu, ignore esta mensagem.`,
  );
  return "sent";
}

/** Troca o token do link por uma sessão. Devolve o usuário, ou null se o token for inválido, usado ou vencido. */
export async function redeemLoginLink(token: string): Promise<User | null> {
  if (token.length < 32 || token.length > 128) return null;
  const q = await db();
  const hash = sha256(token);
  // Marcar como usado e ler na mesma instrução: dois cliques ao mesmo tempo não funcionam os dois.
  const t = await q(
    `update login_tokens set used_at = now() where token_hash = $1 and used_at is null and expires_at > now() returning email_enc`,
    [hash],
  );
  const row = t.rows[0] as { email_enc: string } | undefined;
  if (!row) return null;
  const email = unseal(row.email_enc, hash);
  if (!allowedEmail(email)) return null;
  const idx = emailIndex(email);
  let found = (await q(`select id, email_verified_at from users where email_index = $1`, [idx])).rows[0] as { id: string; email_verified_at: string | null } | undefined;
  if (!found) {
    const id = randomUUID();
    await q(`insert into users (id, email_index, email_enc, password_hash, email_verified_at) values ($1,$2,$3,null,now()) on conflict (email_index) do nothing`, [id, idx, seal(email, id)]);
    found = (await q(`select id, email_verified_at from users where email_index = $1`, [idx])).rows[0] as { id: string; email_verified_at: string | null };
  }
  if (!found.email_verified_at) {
    // Conta criada antes da verificação: quem a abriu pode não ser o dono do e-mail. Derruba as sessões antigas.
    await q(`delete from sessions where user_id = $1`, [found.id]);
    await q(`update users set email_verified_at = now() where id = $1`, [found.id]);
  }
  return { id: found.id, email };
}
export async function startSession(userId: string) {
  const q = await db();
  const token = newToken();
  const expires = new Date(Date.now() + DAYS * 86400000);
  await q(`delete from sessions where expires_at < now()`);
  await q(`insert into sessions (token_hash, user_id, expires_at) values ($1,$2,$3)`, [sha256(token), userId, expires.toISOString()]);
  // O navegador guarda o token; o banco guarda só o hash dele.
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await db())(`delete from sessions where token_hash = $1`, [sha256(token)]);
  jar.delete(COOKIE);
}
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const q = await db();
  // Sessão só vale para e-mail verificado e do domínio permitido (checado a cada pedido: contas de fora ficam trancadas).
  const r = await q(
    `select u.id, u.email_enc from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now() and u.email_verified_at is not null`,
    [sha256(token)],
  );
  const row = r.rows[0] as { id: string; email_enc: string } | undefined;
  if (!row) return null;
  const email = unseal(row.email_enc, row.id);
  return allowedEmail(email) ? { id: row.id, email } : null;
}

/** Recusa pedidos de escrita vindos de outro site (CSRF), além do cookie SameSite=Lax. */
export async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return h.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origin).host === (h.get("x-forwarded-host") ?? h.get("host"));
  } catch {
    return false;
  }
}

// Limite de tentativas em memória (por instância). Para tráfego real, troque por um limitador compartilhado.
const hits = new Map<string, number[]>();
export async function rateLimited(bucket: string, max: number, windowMs: number): Promise<boolean> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

export const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

/** Envolve um handler: erros de configuração viram 503 legível; o resto vira 500 sem vazar detalhes. */
export function handle<A extends unknown[]>(fn: (...a: A) => Promise<Response>) {
  return async (...a: A) => {
    try {
      return await fn(...a);
    } catch (e) {
      if (e instanceof ConfigError) {
        console.error("[config]", e.message);
        return json({ error: "config", message: e.message }, 503);
      }
      console.error(e);
      return json({ error: "server" }, 500);
    }
  };
}
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const v = await req.json();
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
