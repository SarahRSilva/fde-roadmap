import { handle, json, rateLimited, readJson, redeemLoginLink, sameOrigin, startSession } from "@/lib/server/auth";

// Troca o token do link (uso único) por uma sessão. É POST, e não GET, para que leitores de e-mail
// que abrem links sozinhos não gastem o token.
export const POST = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  if (await rateLimited("confirm", 20, 10 * 60 * 1000)) return json({ error: "rate_limited" }, 429);
  const body = await readJson(req);
  const user = await redeemLoginLink(typeof body?.token === "string" ? body.token : "");
  if (!user) return json({ error: "invalid_link" }, 400);
  await startSession(user.id);
  return json({ user: { email: user.email } });
});
