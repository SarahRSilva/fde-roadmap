"use client";
import { useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { deleteAccount, useAuth } from "@/lib/auth";

export default function AccountBox({ locale }: { locale: Locale }) {
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState("");
  if (auth.status !== "user") return null;
  return (
    <div className="box">
      <h3>{tr(locale, "Conta", "Account")}</h3>
      <p>{auth.email}</p>
      <p className="muted">{tr(locale, "Seu progresso é salvo na conta a cada alteração, cifrado no banco de dados.", "Your progress is saved to the account on every change, encrypted in the database.")}</p>
      {!open ? (
        <button className="btn ghost" onClick={() => setOpen(true)}>{tr(locale, "Excluir minha conta", "Delete my account")}</button>
      ) : (
        <form className="form" onSubmit={async (e) => { e.preventDefault(); const c = await deleteAccount(typed); if (c) setErr(c === "confirm_mismatch" ? tr(locale, "O e-mail digitado não confere.", "The email you typed does not match.") : tr(locale, "Não foi possível excluir. Tente de novo.", "Could not delete. Try again.")); }}>
          <label>{tr(locale, "Digite seu e-mail para confirmar. A conta e todos os dados são apagados e não há como desfazer.", "Type your email to confirm. The account and all its data are erased and this cannot be undone.")}
            <input id="del-pw" type="email" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} required />
          </label>
          <button className="btn" type="submit">{tr(locale, "Excluir definitivamente", "Delete permanently")}</button>
          <button className="btn ghost" type="button" onClick={() => { setOpen(false); setErr(""); }}>{tr(locale, "Cancelar", "Cancel")}</button>
        </form>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}
