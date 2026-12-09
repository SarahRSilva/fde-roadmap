"use client";
import { useState } from "react";

export default function OnboardingDone({ code, initial }: { code: string; initial: boolean }) {
  const [done, setDone] = useState(initial);
  const [err, setErr] = useState(false);
  async function toggle() {
    const next = !done;
    setDone(next);
    setErr(false);
    const r = await fetch("/api/onboarding/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, done: next }) });
    if (!r.ok) {
      setDone(!next);
      setErr(true);
    }
  }
  return (
    <div className="box">
      <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600 }}>
        <input type="checkbox" checked={done} onChange={() => void toggle()} />
        Módulo concluído (entrega feita)
      </label>
      {err ? <p role="alert" style={{ color: "var(--bad)", margin: "8px 0 0" }}>Não foi possível salvar. Tente de novo.</p> : null}
    </div>
  );
}
