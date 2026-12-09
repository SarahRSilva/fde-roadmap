import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { currentUser } from "@/lib/server/auth";
import { doneCodes, onboardingUser } from "@/lib/server/onboarding";
import { modulesOf, tracks } from "@/onboarding/manifest";
import OnboardingGate from "@/components/OnboardingGate";

// Nada aqui pode ser servido a quem não tem acesso, nem guardado em cache.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Onboarding Corlix", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const user = await onboardingUser();
  if (!user) return <OnboardingGate locale={locale} loggedIn={!!(await currentUser())} />;
  const done = await doneCodes(user.id);
  return (
    <>
      <div className="hero">
        <div className="eyebrow">Área da equipe · conteúdo interno, não compartilhe</div>
        <h1 style={{ marginTop: 8 }}>Onboarding <mark>Corlix</mark></h1>
        <p>
          Para você entender o produto e começar a trabalhar rápido. Comece pelo Núcleo; depois siga a trilha da sua função.
          O material de estudo de base (universidades) está nas disciplinas do catálogo, indicadas em cada módulo.
        </p>
      </div>
      {tracks.map((t) => {
        const ms = modulesOf(t.id);
        const n = ms.filter((m) => done.has(m.code)).length;
        const hours = ms.reduce((a, m) => a + m.hours, 0);
        return (
          <section key={t.id} className="per" id={t.id}>
            <header>
              <h2>{t.title}</h2>
              <p>{t.desc}</p>
              <p className="muted mono" style={{ fontSize: ".85rem" }}>{n}/{ms.length} módulos · {hours} h</p>
            </header>
            {ms.map((m) => (
              <div key={m.code} className={`row${done.has(m.code) ? " is-done" : ""}`}>
                <span aria-hidden>{done.has(m.code) ? "✓" : ""}</span>
                <span className="code">{m.code}</span>
                <Link className="t" href={`/${locale}/onboarding/${m.code.toLowerCase()}`}>{m.title}</Link>
                <span className="meta"><span className="chip">{m.hours} h</span></span>
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
