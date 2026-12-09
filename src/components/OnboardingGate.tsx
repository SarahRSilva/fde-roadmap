import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import OnboardingUnlock from "./OnboardingUnlock";

/** O que quem não tem acesso vê. Não mostra título de módulo nem nada do conteúdo. */
export default function OnboardingGate({ locale, loggedIn }: { locale: Locale; loggedIn: boolean }) {
  return (
    <div className="hero">
      <div className="eyebrow">Área da equipe</div>
      <h1 style={{ marginTop: 8 }}>Onboarding Corlix</h1>
      {loggedIn ? (
        <>
          <p>Esta área é só para quem entra na equipe. Digite o código de convite que você recebeu.</p>
          <OnboardingUnlock />
        </>
      ) : (
        <p>
          Esta área é só para quem entra na equipe. <Link href={`/${locale}/login`}>Entre</Link> ou <Link href={`/${locale}/signup`}>crie uma conta</Link> e depois informe o código de convite.
        </p>
      )}
    </div>
  );
}
