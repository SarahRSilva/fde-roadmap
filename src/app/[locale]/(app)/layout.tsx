import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { currentUser } from "@/lib/server/auth";

// Tudo que fica aqui dentro é interno: sem sessão de e-mail @corlix.com.br verificado, vai para o login.
// (O proxy só olha se existe cookie; aqui a sessão é conferida no banco.)
export const dynamic = "force-dynamic";

export default async function AppLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (!(await currentUser())) redirect(`/${locale}/login`);
  return children;
}
