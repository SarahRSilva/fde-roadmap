import "server-only";

/** Único domínio de e-mail com acesso. Troque com ALLOWED_EMAIL_DOMAIN (sem o @). */
export const ALLOWED_DOMAIN = (process.env.ALLOWED_EMAIL_DOMAIN || "corlix.com.br").trim().toLowerCase().replace(/^@/, "");

/** Confere o domínio exato (com o "@"): "x@evilcorlix.com.br" e "x@corlix.com.br.evil.com" não passam. */
export const allowedEmail = (email: string) => email.endsWith(`@${ALLOWED_DOMAIN}`) && email.indexOf("@") === email.lastIndexOf("@");
