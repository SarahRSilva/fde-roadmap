import "server-only";
import { currentUser, type User } from "./auth";
import { db } from "./db";
import { sha256 } from "./crypto";

/** Quem pode ver o onboarding: conta com convite resgatado. E-mail sem verificação não prova nada, por isso o convite. */
export async function onboardingUser(): Promise<User | null> {
  const user = await currentUser();
  if (!user) return null;
  const r = await (await db())(`select 1 from onboarding_access where user_id = $1`, [user.id]);
  return r.rows.length ? user : null;
}

/** Normaliza o que a pessoa digitou (espaços, maiúsculas, hífens). */
export const normCode = (c: unknown) => (typeof c === "string" ? c.replace(/[\s-]/g, "").toUpperCase() : "");

/** Resgata um convite (uso único, com validade). Devolve false para qualquer falha, sem dizer o motivo. */
export async function redeemInvite(userId: string, code: string): Promise<boolean> {
  if (code.length < 16 || code.length > 64) return false;
  const q = await db();
  const r = await q(
    `update onboarding_invites set redeemed_by = $1, redeemed_at = now()
     where code_hash = $2 and redeemed_at is null and expires_at > now() returning code_hash`,
    [userId, sha256(code)],
  );
  if (!r.rows.length) return false;
  await q(`insert into onboarding_access (user_id) values ($1) on conflict do nothing`, [userId]);
  return true;
}

export async function doneCodes(userId: string): Promise<Set<string>> {
  const r = await (await db())(`select code from onboarding_progress where user_id = $1`, [userId]);
  return new Set(r.rows.map((x) => String(x.code)));
}
export async function setDone(userId: string, code: string, done: boolean) {
  const q = await db();
  if (done) await q(`insert into onboarding_progress (user_id, code) values ($1,$2) on conflict do nothing`, [userId, code]);
  else await q(`delete from onboarding_progress where user_id = $1 and code = $2`, [userId, code]);
}
