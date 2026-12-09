"use client";
import { useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { requestLink } from "@/lib/auth";

const DOMAIN = "corlix.com.br";

export default function AuthForm({ locale }: { locale: Locale }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState("");
  const messages: Record<string, string> = {
    invalid_email: tr(locale, "Digite um e-mail válido.", "Enter a valid email."),
    domain_not_allowed: tr(locale, `Só e-mails @${DOMAIN} têm acesso.`, `Only @${DOMAIN} emails have access.`),
    rate_limited: tr(locale, "Muitas tentativas. Espere alguns minutos e tente de novo.", "Too many attempts. Wait a few minutes and try again."),
    config: tr(locale, "O servidor ainda não está configurado (banco, chave ou envio de e-mail). Veja o README.", "The server is not configured yet (database, key or email sending). See the README."),
    network: tr(locale, "Sem conexão com o servidor.", "Could not reach the server."),
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    setBusy(true);
    setErr("");
    const code = await requestLink(value, locale);
    setBusy(false);
    if (code) setErr(messages[code] ?? tr(locale, "Não foi possível concluir. Tente de novo.", "Could not complete this. Try again."));
    else setSent(value);
  }
  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Área da equipe", "Team area")}</div>
        <h1>{tr(locale, "Entrar", "Sign in")}</h1>
        <p>
          {tr(
            locale,
            `A Corlix Academy é interna: só quem tem e-mail @${DOMAIN} entra. Você recebe um link de acesso no e-mail, sem senha.`,
            `Corlix Academy is internal: only people with an @${DOMAIN} email can enter. You get a sign-in link by email, no password.`,
          )}
        </p>
      </div>
      {sent ? (
        <div className="box" style={{ maxWidth: 460 }} role="status">
          <h3>{tr(locale, "Confira seu e-mail", "Check your email")}</h3>
          <p>
            {tr(locale, `Se ${sent} puder entrar, enviamos um link de acesso para lá. Ele vale 15 minutos e só funciona uma vez.`, `If ${sent} can sign in, we sent an access link there. It is valid for 15 minutes and works once.`)}
          </p>
          <button className="btn ghost" type="button" onClick={() => setSent("")}>{tr(locale, "Usar outro e-mail", "Use another email")}</button>
        </div>
      ) : (
        <form className="box" onSubmit={submit} style={{ maxWidth: 460 }}>
          <div style={{ display: "grid", gap: 12 }}>
            <label className="label" htmlFor="email" style={{ marginBottom: -8 }}>{tr(locale, "E-mail da Corlix", "Corlix email")}</label>
            <input id="email" type="email" autoComplete="email" placeholder={`nome@${DOMAIN}`} required value={email} onChange={(e) => setEmail(e.target.value)} />
            {err && <p className="err" role="alert" style={{ margin: 0 }}>{err}</p>}
            <button className="btn" type="submit" disabled={busy}>
              {busy ? tr(locale, "Enviando…", "Sending…") : tr(locale, "Enviar link de acesso", "Send sign-in link")}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
