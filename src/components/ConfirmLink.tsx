"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { confirmLink } from "@/lib/auth";

/**
 * O token vem depois do "#" do link: o navegador não o envia ao servidor, então leitores de e-mail
 * que abrem o link sozinhos não o gastam. Só o clique no botão troca o token por uma sessão.
 */
export default function ConfirmLink({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState(false);
  useEffect(() => {
    const t = window.location.hash.slice(1);
    if (t) {
      setToken(t);
      history.replaceState(null, "", window.location.pathname); // tira o token da barra de endereço
    } else setToken((prev) => prev ?? ""); // o StrictMode roda o efeito duas vezes: a 2ª já não vê o "#"
  }, []);
  async function go() {
    if (!token) return;
    setBusy(true);
    const code = await confirmLink(token);
    if (code) {
      setBusy(false);
      setBad(true);
    } else router.replace(`/${locale}`);
  }
  if (token === null) return null;
  const invalid = bad || !token;
  return (
    <div className="hero">
      <div className="eyebrow">{tr(locale, "Área da equipe", "Team area")}</div>
      <h1>{invalid ? tr(locale, "Link inválido", "Invalid link") : tr(locale, "Entrar na Corlix Academy", "Sign in to Corlix Academy")}</h1>
      {invalid ? (
        <>
          <p>{tr(locale, "Este link já foi usado, venceu ou está incompleto. Peça um novo.", "This link was already used, expired or is incomplete. Request a new one.")}</p>
          <Link className="btn" href={`/${locale}/login`}>{tr(locale, "Pedir novo link", "Request a new link")}</Link>
        </>
      ) : (
        <button className="btn" onClick={go} disabled={busy}>{busy ? tr(locale, "Entrando…", "Signing in…") : tr(locale, "Entrar", "Sign in")}</button>
      )}
    </div>
  );
}
