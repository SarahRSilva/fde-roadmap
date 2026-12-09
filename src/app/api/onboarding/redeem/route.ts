import { currentUser, handle, json, rateLimited, readJson, sameOrigin } from "@/lib/server/auth";
import { normCode, redeemInvite } from "@/lib/server/onboarding";

export const POST = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  const user = await currentUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  if (await rateLimited("onboarding-redeem", 10, 60 * 60 * 1000)) return json({ error: "rate_limited" }, 429);
  const body = await readJson(req);
  if (!(await redeemInvite(user.id, normCode(body?.code)))) return json({ error: "invalid_code" }, 400);
  return json({ ok: true });
});
