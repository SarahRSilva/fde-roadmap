import "server-only";
import { db } from "./db";

export async function doneCodes(userId: string): Promise<Set<string>> {
  const r = await (await db())(`select code from onboarding_progress where user_id = $1`, [userId]);
  return new Set(r.rows.map((x) => String(x.code)));
}
export async function setDone(userId: string, code: string, done: boolean) {
  const q = await db();
  if (done) await q(`insert into onboarding_progress (user_id, code) values ($1,$2) on conflict do nothing`, [userId, code]);
  else await q(`delete from onboarding_progress where user_id = $1 and code = $2`, [userId, code]);
}
