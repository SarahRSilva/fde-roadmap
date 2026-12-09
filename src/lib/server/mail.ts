import "server-only";
import { ConfigError } from "./crypto";

/** URL pública do site, usada nos links dos e-mails. Nunca vem do cabeçalho Host (um atacante poderia forjá-lo). */
export function appUrl(): string {
  const u = process.env.APP_URL?.trim().replace(/\/+$/, "");
  if (u) return u;
  if (process.env.NODE_ENV === "production") throw new ConfigError("APP_URL is not set (public site address, e.g. https://www.corlix.academy).");
  return "http://localhost:3000";
}

/** Envia pelo Resend. Em desenvolvimento, sem chave, só escreve o link no terminal. */
export async function sendMail(to: string, subject: string, text: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new ConfigError("RESEND_API_KEY is not set. Sign-in links cannot be emailed.");
    console.log(`\n[mail:dev] para ${to}\n${subject}\n${text}\n`);
    return;
  }
  const from = process.env.MAIL_FROM?.trim();
  if (!from) throw new ConfigError("MAIL_FROM is not set (e.g. 'Corlix Academy <academy@corlix.com.br>').");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  if (!res.ok) {
    console.error("[mail] resend error", res.status, (await res.text().catch(() => "")).slice(0, 300));
    throw new Error("mail delivery failed");
  }
}
