import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, tr } from "@/lib/i18n";
import TrackCards from "@/components/TrackCards";

export const metadata: Metadata = { title: "Cursos" };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Catálogo", "Catalog")}</div>
        <h1>{tr(locale, "Cursos", "Courses")}</h1>
        <p>
          {tr(
            locale,
            "O foco do site é a formação em Forward Deployed Engineering. Os outros cursos são recortes menores do mesmo catálogo de disciplinas, para quem quer estudar um assunto só.",
            "The site's focus is the Forward Deployed Engineering program. The other courses are smaller cuts of the same catalog of disciplines, for anyone who wants to study a single subject.",
          )}
        </p>
      </div>
      <TrackCards locale={locale} />
    </>
  );
}
