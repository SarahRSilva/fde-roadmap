import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { bySlug, slug } from "@/lib/curriculum";
import { currentUser } from "@/lib/server/auth";
import { doneCodes, onboardingUser } from "@/lib/server/onboarding";
import { moduleByCode, modules, readContent, trackOf } from "@/onboarding/manifest";
import Markdown from "@/components/Markdown";
import OnboardingDone from "@/components/OnboardingDone";
import OnboardingGate from "@/components/OnboardingGate";

export const dynamic = "force-dynamic";
// O título é genérico de propósito: a aba do navegador e o histórico não revelam o conteúdo.
export const metadata: Metadata = { title: "Onboarding Corlix", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ locale: string; code: string }> }) {
  const { locale, code } = await params;
  if (!isLocale(locale)) notFound();
  const user = await onboardingUser();
  if (!user) return <OnboardingGate locale={locale} loggedIn={!!(await currentUser())} />;
  const m = moduleByCode(code.toUpperCase());
  if (!m) notFound();
  const done = await doneCodes(user.id);
  const i = modules.indexOf(m);
  const prev = modules[i - 1];
  const next = modules[i + 1];
  const study = m.study.map((c) => bySlug(slug(c))).filter((c) => !!c);
  return (
    <>
      <div className="hero">
        <div className="eyebrow">
          <Link href={`/${locale}/onboarding#${m.track}`}>Onboarding · {trackOf(m).title}</Link>
        </div>
        <h1 style={{ marginTop: 8 }}>{m.title}</h1>
        <p>{m.why}</p>
        <div className="facts">
          <span><b>{m.code}</b></span>
          <span><b>{m.hours} h</b> estimadas</span>
        </div>
      </div>

      <Markdown>{readContent(m)}</Markdown>

      {study.length ? (
        <div className="box">
          <h3>Para estudar junto</h3>
          <p className="muted" style={{ margin: "0 0 6px" }}>Material universitário do catálogo público, na ordem em que ajuda neste módulo.</p>
          <ul>
            {study.map((c) => (
              <li key={c!.code}>
                <Link href={`/${locale}/course/${slug(c!.code)}`}>{c!.code} · {c!.title[locale]}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="ent">
        <b>Entrega</b>
        {m.deliverable}
      </p>
      <OnboardingDone code={m.code} initial={done.has(m.code)} />

      <div className="facts" style={{ justifyContent: "space-between" }}>
        {prev ? <Link href={`/${locale}/onboarding/${prev.code.toLowerCase()}`}>← {prev.code} {prev.title}</Link> : <span />}
        {next ? <Link href={`/${locale}/onboarding/${next.code.toLowerCase()}`}>{next.code} {next.title} →</Link> : <span />}
      </div>
    </>
  );
}
