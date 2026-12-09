import { cookies } from "next/headers";
import { COOKIE, currentUser, handle, json, rateLimited, readJson, sameOrigin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";

// Exclui a conta e tudo o que pertence a ela (sessões e progresso saem em cascata).
// Sem senha: a confirmação é digitar o próprio e-mail, e a sessão já prova quem é.
export const DELETE = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  if (await rateLimited("delete", 10, 10 * 60 * 1000)) return json({ error: "rate_limited" }, 429);
  const user = await currentUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const body = await readJson(req);
  if (typeof body?.confirm !== "string" || body.confirm.trim().toLowerCase() !== user.email) return json({ error: "confirm_mismatch" }, 400);
  await (await db())(`delete from users where id = $1`, [user.id]);
  (await cookies()).delete(COOKIE);
  return json({ ok: true });
});
