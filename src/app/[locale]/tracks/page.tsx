import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, tr } from "@/lib/i18n";
import TrackCards from "@/components/TrackCards";
import ProgramCards from "@/components/ProgramCards";

export const metadata: Metadata = { title: "Graduações e cursos" };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Catálogo", "Catalog")}</div>
        <h1>{tr(locale, "Graduações e cursos", "Programs and courses")}</h1>
        <p>
          {tr(
            locale,
            "A formação principal é Forward Deployed Engineering. Quem entra na Corlix começa pelo Onboarding e segue a graduação da sua função: FDE, Engenharia Sênior, Tech Lead, Sales Engineering ou Vendas. Todas usam o mesmo catálogo de disciplinas, então o que você concluir numa conta em todas.",
            "The main program is Forward Deployed Engineering. Everyone joining Corlix starts with Onboarding and then follows the program for their role: FDE, Senior Engineering, Tech Lead, Sales Engineering or Sales. They all share one catalog of disciplines, so whatever you complete in one counts in all.",
          )}
        </p>
      </div>
      <section className="per" style={{ paddingTop: 24 }}>
        <header>
          <h2>{tr(locale, "Graduações", "Programs")}</h2>
        </header>
        <ProgramCards locale={locale} />
      </section>
      <section className="per">
        <header>
          <h2>{tr(locale, "Cursos livres", "Short courses")}</h2>
          <p>{tr(locale, "Recortes menores, para estudar um assunto só.", "Smaller cuts, for studying a single subject.")}</p>
        </header>
        <TrackCards locale={locale} />
      </section>
    </>
  );
}
