import { handle, json, readJson, sameOrigin } from "@/lib/server/auth";
import { onboardingUser, setDone } from "@/lib/server/onboarding";
import { moduleByCode } from "@/onboarding/manifest";

export const PUT = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  const user = await onboardingUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const body = await readJson(req);
  const code = typeof body?.code === "string" ? body.code : "";
  if (!moduleByCode(code) || typeof body?.done !== "boolean") return json({ error: "bad_request" }, 400);
  await setDone(user.id, code, body.done);
  return json({ ok: true });
});
