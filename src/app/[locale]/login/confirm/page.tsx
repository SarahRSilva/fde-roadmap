import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import ConfirmLink from "@/components/ConfirmLink";

export const metadata: Metadata = { title: "Confirmar acesso" };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ConfirmLink locale={locale} />;
}
