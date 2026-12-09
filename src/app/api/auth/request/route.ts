import { handle, json, normEmail, rateLimited, readJson, sameOrigin, sendLoginLink, validEmail } from "@/lib/server/auth";
import { allowedEmail } from "@/lib/server/domain";

// Pede o link de entrada. A resposta é a mesma exista a conta ou não, para não revelar quem já usa o site.
export const POST = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  if (await rateLimited("link", 10, 60 * 60 * 1000)) return json({ error: "rate_limited" }, 429);
  const body = await readJson(req);
  const email = normEmail(body?.email);
  if (!validEmail(email)) return json({ error: "invalid_email" }, 400);
  if (!allowedEmail(email)) return json({ error: "domain_not_allowed" }, 403);
  const r = await sendLoginLink(email, body?.locale === "en" ? "en" : "pt");
  if (r === "too_many") return json({ error: "rate_limited" }, 429);
  return json({ ok: true });
});
