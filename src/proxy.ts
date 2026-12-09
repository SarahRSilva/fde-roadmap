import { NextResponse, type NextRequest } from "next/server";

// Primeira barreira: sem cookie de sessão, nenhuma página é entregue (só o login).
// É só uma checagem barata; quem confere a sessão de verdade é o layout de (app) e cada rota da API.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const m = pathname.match(/^\/(pt|en)(\/.*)?$/);
  if (!m) return NextResponse.next(); // a raiz já redireciona para /pt (next.config.ts); o resto dá 404
  const rest = m[2] ?? "";
  if (rest === "/login" || rest.startsWith("/login/")) return NextResponse.next();
  if (!req.cookies.has("fde_session")) return NextResponse.redirect(new URL(`/${m[1]}/login`, req.url));
  return NextResponse.next();
}

export const config = {
  // Fora: API (cada rota se protege), arquivos do Next e ícones.
  matcher: ["/((?!api/|_next/|favicon.ico|icon.png|apple-icon.png).*)"],
};
