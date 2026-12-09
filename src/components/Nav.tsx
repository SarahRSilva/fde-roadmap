"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Briefcase, ChevronDown, GraduationCap, House, LayoutDashboard, LogIn, LogOut, Menu, MessagesSquare, BookOpen, UserRound, X } from "lucide-react";
import { type Locale, tr } from "@/lib/i18n";
import { boot, logout, useAuth } from "@/lib/auth";
import { bySlug, homeOf } from "@/lib/curriculum";

export default function Nav({ locale }: { locale: Locale }) {
  const path = usePathname() || `/${locale}`;
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void boot();
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
  }, [locale]);
  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [path]);
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const other: Locale = locale === "pt" ? "en" : "pt";
  const rest = path.replace(/^\/(pt|en)/, "");
  const items = [
    { href: "", label: tr(locale, "Formação FDE", "FDE program"), Icon: House },
    { href: "/tracks", label: tr(locale, "Graduações e cursos", "Programs and courses"), Icon: GraduationCap },
    { href: "/dashboard", label: tr(locale, "Painel", "Dashboard"), Icon: LayoutDashboard },
    { href: "/interviews", label: tr(locale, "Entrevistas", "Interviews"), Icon: MessagesSquare },
    { href: "/jobs", label: tr(locale, "Vagas", "Jobs"), Icon: Briefcase },
    { href: "/portfolio", label: tr(locale, "Portfólio", "Portfolio"), Icon: UserRound },
  ];
  // A course page belongs to the FDE home or to "Programs", depending on where the course lives.
  const course = rest.startsWith("/course/") ? bySlug(rest.split("/")[2] ?? "") : undefined;
  const courseInFde = course ? homeOf(course.code).program.featured : false;
  const isActive = (href: string) =>
    href === ""
      ? rest === "" || courseInFde
      : href === "/tracks"
        ? rest.startsWith("/tracks") || rest.startsWith("/programs") || (!!course && !courseInFde)
        : rest.startsWith(href);

  const user = (auth.email ?? "").split("@")[0];
  const initials = (user.match(/[a-z0-9]/gi) ?? ["?"]).slice(0, 2).join("").toUpperCase();

  return (
    <>
      <header className="topbar">
        <button
          className="iconbtn menu-toggle"
          aria-label={open ? tr(locale, "Fechar menu", "Close menu") : tr(locale, "Abrir menu", "Open menu")}
          aria-expanded={open}
          aria-controls="sidenav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
        <Link className="brand" href={`/${locale}`}>
          Corlix <span>Academy</span>
        </Link>
        <div className="topbar-end">
          <Link className="langsw" href={`/${other}${rest}`} aria-label={tr(locale, "Switch to English", "Mudar para português")}>
            {other.toUpperCase()}
          </Link>
          {auth.status === "user" ? (
            <div className="usermenu" ref={menuRef}>
              <button className="userbtn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
                <span className="avatar" aria-hidden>
                  {initials}
                </span>
                <span className="username">{user}</span>
                <ChevronDown size={16} aria-hidden />
              </button>
              {menu && (
                <div className="menu" role="menu">
                  <div className="menu-head">
                    <b>{user}</b>
                    <span>
                      {auth.sync === "saving"
                        ? tr(locale, "Salvando…", "Saving…")
                        : auth.sync === "error"
                          ? tr(locale, "Erro ao salvar o progresso", "Could not save progress")
                          : auth.email}
                    </span>
                  </div>
                  <Link role="menuitem" href={`/${locale}/dashboard`}>
                    <LayoutDashboard size={18} aria-hidden /> {tr(locale, "Meu painel", "My dashboard")}
                  </Link>
                  <Link role="menuitem" href={`/${locale}/onboarding`}>
                    <BookOpen size={18} aria-hidden /> Onboarding
                  </Link>
                  <hr />
                  <button role="menuitem" onClick={() => void logout()}>
                    <LogOut size={18} aria-hidden /> {tr(locale, "Sair", "Log out")}
                  </button>
                </div>
              )}
            </div>
          ) : auth.status === "anon" ? (
            <Link className="btn ghost small login" href={`/${locale}/login`}>
              <LogIn size={16} aria-hidden /> {tr(locale, "Entrar", "Log in")}
            </Link>
          ) : null}
        </div>
      </header>
      <aside id="sidenav" className={open ? "side open" : "side"}>
        <nav aria-label={tr(locale, "Principal", "Main")}>
          {items.map(({ href, label, Icon }) => (
            <Link key={href} className="navitem" href={`/${locale}${href}`} aria-current={isActive(href) ? "page" : undefined}>
              <Icon size={18} aria-hidden /> {label}
            </Link>
          ))}
        </nav>
      </aside>
      {open && <div className="scrim" aria-hidden onClick={() => setOpen(false)} />}
    </>
  );
}
