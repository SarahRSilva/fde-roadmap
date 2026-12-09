# Corlix Academy

Plataforma **interna** de estudos da Corlix, como uma Udemy só nossa (Next.js, App Router + TypeScript). Só entra quem tem e-mail `@corlix.com.br` **confirmado**: o site manda um link de acesso para o e-mail, sem senha. A graduação principal é **Forward Deployed Engineering**. Ao lado dela há outras graduações completas (**Engenharia Sênior**, **Tech Lead**, **Sales Engineering**, **Vendas B2B** e **Startups e empreendedorismo**) e cursos livres menores, começando pelo **Onboarding Corlix**.

O visual segue o design system do CorlixHub (base Oracle Redwood Light). Todos usam o mesmo catálogo de disciplinas, então o progresso numa disciplina vale em todos. Bilíngue (PT/EN). O progresso fica salvo na conta, cifrado.

## Rodar no seu computador

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Em desenvolvimento não é preciso configurar nada: o site usa um Postgres embutido gravado em `.data/` e cria uma chave de criptografia local em `.data/dev-master-key`.

## Páginas

| Rota | O que é |
| --- | --- |
| `/pt` | Formação em FDE: períodos, disciplinas e progresso |
| `/pt/tracks` | Graduações e cursos livres |
| `/pt/programs/senior-engineer` | Graduação em Engenharia Sênior |
| `/pt/programs/tech-lead` | Graduação em Tech Lead |
| `/pt/tracks/onboarding-corlix` | Onboarding Corlix |
| `/pt/programs/sales-engineer` | Graduação em Sales Engineering |
| `/pt/programs/sales` | Graduação em Vendas B2B |
| `/pt/programs/startups` | Graduação em Startups e empreendedorismo |
| `/pt/tracks/github` etc. | Um curso livre |
| `/pt/course/fde-222` | Disciplina: materiais, entrega, anotações, horas, tutor |
| `/pt/dashboard` | Horas por semana, previsão de formatura, conta, backup |
| `/pt/onboarding` | Onboarding interno da Corlix (24 módulos) |
| `/pt/login` | Entrada por link no e-mail (única página sem login) |

## Regra do conteúdo

Todo material de estudo vem de universidades (cursos, aulas, notas e leituras publicados por elas, inclusive no Coursera e no edX). Material de empresas, comunidades e blogs não entra. Uma disciplina sem material universitário sai da grade.

Única exceção: a graduação de Startups pode usar material da Y Combinator (Startup School, YC Library e os documentos do SAFE).

Segunda exceção: o **onboarding interno da Corlix** (`/onboarding`) não é material de estudo, e sim o conteúdo do próprio produto, escrito a partir da documentação do repositório `corlix-hub-next`. Ele só vale para a equipe e fica fora do catálogo público (ver abaixo). Cada módulo aponta para disciplinas do catálogo, e o material universitário continua sendo a base de estudo.

## Onde editar o conteúdo

- `src/content/curriculum.json`:
  - `periods`: a graduação em FDE, com as disciplinas completas (materiais e entregas).
  - `extraCourses`: disciplinas que só existem em outras graduações (códigos `SE-xxx`).
  - `programs`: outras graduações. Cada uma tem períodos que listam códigos de disciplina (de `periods` ou de `extraCourses`) e critérios de formatura. Para criar uma graduação nova, acrescente um item aqui e as disciplinas novas em `extraCourses`.
  - `tracks`: cursos livres, cada um uma lista de códigos de disciplina.

## Onboarding interno da Corlix

Trilhas para quem entra na equipe: **Núcleo** (todos), **Forward Deployed Engineer** (a mais funda), **Desenvolvimento**, **Vendas e pré-venda** e **Marketing**. São 24 módulos `CX-xxx`, cada um com uma entrega prática.

- **Onde editar:** `src/onboarding/manifest.ts` (trilhas, módulos, horas, entrega, disciplinas de apoio) e `src/onboarding/content/cx-xxx.md` (o texto). O que não estiver definido pelo time fica marcado como **[a definir]** no próprio texto: não preencha com suposição.
- **Por que está fora do `curriculum.json`:** aquele arquivo entra no JavaScript do site (visível a quem baixar o bundle). O texto do onboarding só é lido no servidor, depois de conferir a sessão, em páginas dinâmicas com `Cache-Control: no-store`.
- Os textos citam documentos internos: revise a cada mudança grande do produto (o plano de migração do repositório `corlix-hub-next` vence em caso de divergência).

## Quem entra

- **Só `@corlix.com.br`** (troque com `ALLOWED_EMAIL_DOMAIN`). A checagem é pelo domínio exato e acontece em **toda** requisição, não só no cadastro: contas de outro domínio ficam trancadas mesmo que já existam.
- **O e-mail é confirmado por link**, porque só olhar o domínio não prova nada (qualquer um digitaria `fulano@corlix.com.br`). Fluxo: a pessoa informa o e-mail → recebe um link que vale 15 minutos e só funciona uma vez → clica em "Entrar". Não há senha.
  - O token vai depois do `#` da URL, então leitores de e-mail que abrem links sozinhos não o gastam; só o clique no botão cria a sessão.
  - No máximo 5 links por hora por e-mail e 10 pedidos por hora por IP. A resposta é igual exista a conta ou não.
  - Contas criadas antes desta versão ficam sem acesso até a pessoa entrar uma vez pelo link (as sessões antigas dela são derrubadas nesse momento).
- **Tudo é fechado**: sem sessão válida, o proxy redireciona para o login, o layout de `(app)` confere a sessão no banco e toda rota da API confere por conta própria. Só `/login` e `/api/auth/request|confirm|me|logout` são públicos. Sem indexação (`X-Robots-Tag`, `robots`).

## Contas e segurança

- **Senhas**: não existem mais. As contas antigas mantêm uma coluna `password_hash` sem uso.
- **Sessão**: cookie `HttpOnly`, `SameSite=Lax`, `Secure` em produção, válido por 30 dias. O banco guarda só o SHA-256 do token.
- **Dados em repouso**: progresso e anotações são cifrados com AES-256-GCM antes de ir para o banco, amarrados ao id do usuário. O e-mail também é cifrado; a busca por e-mail usa um índice HMAC.
- **Chave**: tudo deriva de `DATA_ENCRYPTION_KEY` (HKDF). Guarde uma cópia fora do servidor. Se ela for perdida ou trocada, as contas e os dados existentes ficam ilegíveis.
- **Outros**: checagem de origem nas rotas de escrita, limite de pedidos de link (em memória por IP, e por e-mail no banco), exclusão de conta confirmada digitando o e-mail.

O que isto **não** cobre: quem administra o servidor tem a chave e consegue ler os dados (não é criptografia de ponta a ponta); quem controla a caixa de e-mail `@corlix.com.br` controla a conta (desligue o e-mail de quem sai da empresa); o limite por IP não é compartilhado entre instâncias. O código não passou por auditoria de segurança.

## Publicar na Vercel

1. Suba o projeto para um repositório no GitHub.
2. Em https://vercel.com/new, importe o repositório (o Next.js é detectado sozinho).
3. No projeto, aba **Storage**, crie um banco Postgres (Neon). Isso define `DATABASE_URL` automaticamente.
4. Em **Settings → Environment Variables**, adicione:
   - `DATA_ENCRYPTION_KEY`: gere com `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
   - `APP_URL`: endereço público do site, sem barra no fim (ex.: `https://www.corlix.academy`). Vai nos links dos e-mails.
   - `RESEND_API_KEY` e `MAIL_FROM` (ex.: `Corlix Academy <academy@corlix.com.br>`): envio do link de acesso pelo [Resend](https://resend.com). O domínio do remetente precisa estar verificado lá (registros DNS).
   - `ALLOWED_EMAIL_DOMAIN` (opcional, padrão `corlix.com.br`)
   - `ANTHROPIC_API_KEY` (opcional, para o tutor) e `TUTOR_MODEL` (opcional)
5. Faça um novo deploy. As tabelas são criadas no primeiro acesso.

Sem `DATABASE_URL`, `DATA_ENCRYPTION_KEY`, `APP_URL` ou `RESEND_API_KEY`, ninguém consegue entrar (a tela de login mostra um aviso de configuração). Em desenvolvimento, sem `RESEND_API_KEY`, o link de acesso é escrito no terminal do `npm run dev`.

## Tutor com IA

Chama a API da Anthropic pelo servidor (`src/app/api/tutor/route.ts`); a chave nunca vai para o navegador. Só funciona para quem está logado e tem limite de 30 perguntas a cada 10 minutos por IP. Confira os nomes de modelo atuais em https://docs.claude.com.

## Produção fora da Vercel

```bash
npm run setup   # cria .env.local com DATA_ENCRYPTION_KEY
# defina DATABASE_URL em .env.local
npm run build && npm start
```
