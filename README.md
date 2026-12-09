# Corlix Academy

Plataforma de estudos da Corlix em Next.js (App Router + TypeScript), aberta para quem é de fora e usada pela equipe como onboarding e reforço de conteúdo. A graduação principal é **Forward Deployed Engineering**. Ao lado dela há outras graduações completas (**Engenharia Sênior**, **Tech Lead**, **Sales Engineering**, **Vendas B2B** e **Startups e empreendedorismo**) e cursos livres menores, começando pelo **Onboarding Corlix** (e também Fundamentos, Git e GitHub, Infraestrutura, Front-end e Design System, IA aplicada, Pré-venda, Primeiros passos de fundador, Negociação).

O visual segue o design system do CorlixHub (base Oracle Redwood Light). Todos usam o mesmo catálogo de disciplinas, então o progresso numa disciplina vale em todos. Bilíngue (PT/EN).

Qualquer pessoa pode estudar sem conta (o progresso fica no navegador) ou criar uma conta para salvar o progresso no servidor e usar em vários aparelhos.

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
| `/pt/interviews` | Banco de entrevistas |
| `/pt/jobs` | Tracker de vagas |
| `/pt/portfolio` | Portfólio público do dono do site |
| `/pt/signup`, `/pt/login` | Cadastro e login |
| `/pt/onboarding` | **Área fechada.** Onboarding interno da Corlix (só com convite) |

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
- `src/content/profile.ts`: nome, bio, links e projetos da página `/portfolio`.
- `src/content/interview.ts` e `src/content/skills.ts`: perguntas de entrevista e requisitos de vaga.

## Onboarding interno da Corlix (área fechada)

Trilhas para quem entra na equipe: **Núcleo** (todos), **Forward Deployed Engineer** (a mais funda), **Desenvolvimento**, **Vendas e pré-venda** e **Marketing**. São 24 módulos `CX-xxx`, cada um com uma entrega prática.

- **Onde editar:** `src/onboarding/manifest.ts` (trilhas, módulos, horas, entrega, disciplinas de apoio) e `src/onboarding/content/cx-xxx.md` (o texto). O que não estiver definido pelo time fica marcado como **[a definir]** no próprio texto: não preencha com suposição.
- **Por que está fora do `curriculum.json`:** aquele arquivo entra no JavaScript público do site. O onboarding só é lido no servidor, depois de conferir a sessão **e** um convite, em páginas dinâmicas com `Cache-Control: no-store` e `noindex`.
- **Por que convite e não lista de e-mails:** o cadastro não verifica e-mail, então qualquer pessoa poderia criar uma conta com um e-mail da empresa. O acesso exige um código de uso único, entregue por fora do site.
- **Dar acesso a uma pessoa:**

```bash
npm run onboarding -- invite "Maria Souza"     # mostra o código UMA vez (vale 14 dias, uso único)
npm run onboarding -- list                      # quem tem acesso e convites em aberto
npm run onboarding -- revoke maria@empresa.com  # tira o acesso
```

  A pessoa cria a conta normalmente, abre `/pt/onboarding` e digita o código. Em produção, rode o comando com `DATABASE_URL` apontando para o banco do site (nunca commite). Em desenvolvimento, pare o `npm run dev` antes (o banco embutido aceita um processo por vez).
- **Antes de publicar:** os textos citam documentos internos. Confirme com o time quem pode ver e revise as informações a cada mudança grande do produto (o plano de migração do repositório vence em caso de divergência).

## Contas e segurança

- **Senhas**: nunca são guardadas. O banco guarda só um hash scrypt (N=2^16, r=8, p=2) com sal por usuário.
- **Sessão**: cookie `HttpOnly`, `SameSite=Lax`, `Secure` em produção, válido por 30 dias. O banco guarda só o SHA-256 do token.
- **Dados em repouso**: progresso, anotações e vagas são cifrados com AES-256-GCM antes de ir para o banco, amarrados ao id do usuário. O e-mail também é cifrado; a busca por e-mail usa um índice HMAC.
- **Chave**: tudo deriva de `DATA_ENCRYPTION_KEY` (HKDF). Guarde uma cópia fora do servidor. Se ela for perdida ou trocada, as contas e os dados existentes ficam ilegíveis.
- **Outros**: checagem de origem nas rotas de escrita, limite de tentativas de login (em memória, por instância), exclusão de conta com confirmação de senha.

O que isto **não** cobre: quem administra o servidor tem a chave e consegue ler os dados (não é criptografia de ponta a ponta); ainda não há recuperação de senha nem verificação de e-mail; o limite de tentativas não é compartilhado entre instâncias. O código não passou por auditoria de segurança.

## Publicar na Vercel

1. Suba o projeto para um repositório no GitHub.
2. Em https://vercel.com/new, importe o repositório (o Next.js é detectado sozinho).
3. No projeto, aba **Storage**, crie um banco Postgres (Neon). Isso define `DATABASE_URL` automaticamente.
4. Em **Settings → Environment Variables**, adicione:
   - `DATA_ENCRYPTION_KEY`: gere com `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
   - `ANTHROPIC_API_KEY` (opcional, para o tutor) e `TUTOR_MODEL` (opcional)
5. Faça um novo deploy. As tabelas são criadas no primeiro acesso.

Sem `DATABASE_URL` ou sem `DATA_ENCRYPTION_KEY`, o site abre normalmente e só o cadastro/login mostra um aviso de configuração.

## Tutor com IA

Chama a API da Anthropic pelo servidor (`src/app/api/tutor/route.ts`); a chave nunca vai para o navegador. Só funciona para quem está logado e tem limite de 30 perguntas a cada 10 minutos por IP. Confira os nomes de modelo atuais em https://docs.claude.com.

## Produção fora da Vercel

```bash
npm run setup   # cria .env.local com DATA_ENCRYPTION_KEY
# defina DATABASE_URL em .env.local
npm run build && npm start
```
