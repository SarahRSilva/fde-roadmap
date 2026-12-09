import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { currentUser } from "@/lib/server/auth";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Entrar" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (await currentUser().catch(() => null)) redirect(`/${locale}`);
  return <AuthForm locale={locale} />;
}
