"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OnboardingUnlock() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/onboarding/redeem", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    setBusy(false);
    if (r.ok) return router.refresh();
    setErr(r.status === 429 ? "Muitas tentativas. Tente de novo mais tarde." : "Código inválido, vencido ou já usado.");
  }
  return (
    <form onSubmit={submit} className="box" style={{ maxWidth: 460 }}>
      <label htmlFor="inv" className="label">Código de convite</label>
      <input id="inv" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" spellCheck={false} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" required />
      {err ? <p role="alert" style={{ color: "var(--bad)", margin: "8px 0 0" }}>{err}</p> : null}
      <p style={{ margin: "12px 0 0" }}>
        <button className="btn" disabled={busy}>{busy ? "Conferindo…" : "Liberar acesso"}</button>
      </p>
    </form>
  );
}
