import "server-only";
import fs from "node:fs";
import path from "node:path";

// Onboarding interno da Corlix. Fica FORA de src/content/curriculum.json de propósito:
// aquele arquivo vai para o JavaScript público do site. Este só é lido no servidor,
// depois de conferir a sessão (src/lib/server/auth.ts: e-mail @corlix.com.br verificado).

export type Track = { id: string; title: string; desc: string };
export type OnboardingModule = {
  code: string; // CX-xxx
  track: string;
  hours: number;
  title: string;
  why: string;
  deliverable: string;
  /** Disciplinas do catálogo público (material universitário) para estudar junto. */
  study: string[];
  file: string; // arquivo em src/onboarding/content
};

export const tracks: Track[] = [
  { id: "nucleo", title: "Núcleo (todo mundo)", desc: "O produto, a empresa e como trabalhamos. Comece por aqui, qualquer que seja a sua função." },
  { id: "fde", title: "Forward Deployed Engineer", desc: "Implantar o Corlix Hub no cliente, operar, demonstrar e estender sem quebrar o produto. É a trilha mais funda." },
  { id: "dev", title: "Desenvolvimento", desc: "Do ambiente local ao primeiro PR no backend e no front, com as regras de segurança que não se negociam." },
  { id: "vendas", title: "Vendas e pré-venda", desc: "O que vendemos, o que podemos provar e o que ainda está por definir." },
  { id: "marketing", title: "Marketing", desc: "Mensagem, provas e cuidados com dados nas peças. Boa parte depende de decisões do time." },
];

export const modules: OnboardingModule[] = [
  { code: "CX-001", track: "nucleo", hours: 3, title: "A Corlix e o Corlix Hub", file: "cx-001.md",
    why: "Antes de qualquer tarefa, você precisa saber o que o produto é, para quem é e em que ponto está.",
    deliverable: "Explicar o Corlix Hub em um minuto, em voz alta, para alguém de fora da empresa.", study: [] },
  { code: "CX-002", track: "nucleo", hours: 4, title: "Tour do produto: módulos e perfis", file: "cx-002.md",
    why: "Cada perfil enxerga um produto diferente. Quem não sabe o que cada um vê não consegue vender, implantar nem testar.",
    deliverable: "Uma tabela sua: para cada perfil, as três telas mais importantes e o que ele não pode fazer.", study: [] },
  { code: "CX-003", track: "nucleo", hours: 3, title: "Subir o produto no seu computador", file: "cx-003.md",
    why: "Ver o produto rodando é o jeito mais rápido de entendê-lo. Todo mundo sobe, até quem não programa.",
    deliverable: "O produto rodando com os 4 perfis testados e uma captura de tela da sua sessão.", study: ["FDE-102", "FDE-105"] },
  { code: "CX-004", track: "nucleo", hours: 3, title: "Multiempresa, segurança e LGPD sem jargão", file: "cx-004.md",
    why: "Segurança é a prioridade do projeto e o que o cliente mais pergunta. Todo mundo precisa explicar o básico sem errar.",
    deliverable: "Explicar em dois minutos como uma empresa não enxerga os dados da outra, sem usar a sigla RLS.", study: ["FDE-204"] },
  { code: "CX-005", track: "nucleo", hours: 2, title: "Como trabalhamos", file: "cx-005.md",
    why: "Branches, PRs, registro e decisões seguem regras fixas. Conhecê-las evita retrabalho no primeiro dia.",
    deliverable: "Ler o plano de migração e o registro dos últimos 7 dias e resumir o que mudou.", study: [] },

  { code: "CX-101", track: "fde", hours: 4, title: "O papel do FDE na Corlix", file: "cx-101.md",
    why: "O FDE trabalha entre o produto e o cliente. A linha entre configurar para um cliente e mudar o produto é a regra mais importante do cargo.",
    deliverable: "Dado um pedido de cliente, classificar em: configuração, dado, integração, ou mudança de produto, com a justificativa.", study: ["FDE-502", "FDE-503"] },
  { code: "CX-102", track: "fde", hours: 8, title: "Implantação ponta a ponta", file: "cx-102.md",
    why: "Do cadastro da empresa ao primeiro holerite publicado. É o que o FDE faz toda semana.",
    deliverable: "Implantar a Doce Fornada (empresa fictícia da demo) do zero: RH convidado, estrutura, planilha importada, convites enviados.", study: ["FDE-103", "FDE-214"] },
  { code: "CX-103", track: "fde", hours: 4, title: "Teste gratuito e fim de contrato", file: "cx-103.md",
    why: "O ciclo de vida do cliente tem começo, fim e obrigações de privacidade nos dois. A Corlix é operadora dos dados.",
    deliverable: "Percorrer o ciclo do teste no ambiente isolado: abrir, adiantar o prazo, exportar e eliminar, e conferir o que sobrou no banco.", study: ["FDE-204"] },
  { code: "CX-104", track: "fde", hours: 6, title: "Operar e diagnosticar", file: "cx-104.md",
    why: "Quando algo quebra no cliente, o FDE é a primeira pessoa a olhar. Precisa de um caminho para achar a causa sem adivinhar.",
    deliverable: "Provocar um erro conhecido no ambiente de teste e achá-lo seguindo o id da requisição do log até a causa.", study: ["FDE-211", "FDE-201"] },
  { code: "CX-105", track: "fde", hours: 4, title: "Demonstração ao vivo", file: "cx-105.md",
    why: "A demo é onde o produto vira confiança. Ela precisa ser ensaiada e nunca usar dado real.",
    deliverable: "Uma demo de 15 minutos gravada, com o roteiro do repositório, sem travar e sem sair do script.", study: ["FDE-501", "SE-403"] },
  { code: "CX-106", track: "fde", hours: 6, title: "Estender sem bifurcar", file: "cx-106.md",
    why: "Cliente sempre pede o que o produto não faz. A resposta certa quase nunca é copiar o código para o repositório dele.",
    deliverable: "Uma proposta de uma página para um pedido fictício de cliente: o que vai para o produto, o que fica no repositório do cliente, o que se recusa.", study: ["FDE-203", "FDE-214"] },
  { code: "CX-107", track: "fde", hours: 12, title: "Capstone: a implantação simulada", file: "cx-107.md",
    why: "Junta tudo. É a avaliação de que você está pronto para acompanhar um cliente real com alguém ao lado.",
    deliverable: "Um relatório de implantação (o que fez, o que deu errado, o que mudaria) e a demo final apresentada ao time.", study: ["FDE-601"] },

  { code: "CX-201", track: "dev", hours: 6, title: "Backend: monolito modular", file: "cx-201.md",
    why: "Cada módulo tem fronteiras verificadas por teste. Quebrar uma fronteira faz a CI falhar.",
    deliverable: "Desenhar o fluxo de uma requisição (controller, service, repositório, evento) para um módulo à sua escolha.", study: ["FDE-203", "FDE-214"] },
  { code: "CX-202", track: "dev", hours: 5, title: "Front-end: React, tokens e API", file: "cx-202.md",
    why: "O front segue tokens e protótipos. Estilo solto não passa na revisão.",
    deliverable: "Uma tela pequena nova (ou ajuste) fiel ao protótipo, usando só os tokens.", study: ["FDE-221", "FDE-222"] },
  { code: "CX-203", track: "dev", hours: 6, title: "Banco e RLS na prática", file: "cx-203.md",
    why: "Tabela nova sem RLS e sem teste de isolamento é falha de segurança, não detalhe.",
    deliverable: "Uma migração de tabela de negócio com id_empresa, RLS forçada, política e o teste de isolamento passando.", study: ["FDE-103", "FDE-202"] },
  { code: "CX-204", track: "dev", hours: 4, title: "Qualidade, CI e esteira", file: "cx-204.md",
    why: "Qualidade antes de velocidade: o que a CI confere e como o código chega ao ambiente do cliente.",
    deliverable: "Rodar make check, ler uma falha de CI e explicar o que cada etapa da esteira garante.", study: ["FDE-211", "FDE-402"] },
  { code: "CX-205", track: "dev", hours: 8, title: "Primeira contribuição", file: "cx-205.md",
    why: "O jeito de aprender o fluxo é fazer um PR pequeno de verdade.",
    deliverable: "Um PR aprovado para a DEV: pequeno, com teste e registro.", study: ["FDE-105"] },

  { code: "CX-301", track: "vendas", hours: 4, title: "O que vendemos e para quem", file: "cx-301.md",
    why: "Vender bem começa por dizer com exatidão o que o produto faz hoje, sem prometer o que ainda não existe.",
    deliverable: "Uma página com o que o produto faz, o que não faz ainda e o que é preciso definir com o time.", study: ["SE-401", "VD-201"] },
  { code: "CX-302", track: "vendas", hours: 4, title: "Segurança e LGPD na venda", file: "cx-302.md",
    why: "Questionário de segurança é onde negócios travam. Responder certo, sem exagerar, protege a empresa.",
    deliverable: "Responder cinco perguntas típicas de questionário usando só o que a documentação confirma, e marcar o que precisa de validação.", study: ["SE-202"] },
  { code: "CX-303", track: "vendas", hours: 3, title: "Demo e teste gratuito como motor de venda", file: "cx-303.md",
    why: "O teste de 30 dias e a demo são os dois instrumentos que o produto já oferece.",
    deliverable: "Um roteiro de demo de 10 minutos para uma PME, começando pelo problema dela.", study: ["SE-403", "SE-404"] },
  { code: "CX-304", track: "vendas", hours: 2, title: "O que está por definir", file: "cx-304.md",
    why: "Preço, perfil de cliente ideal, concorrentes e prova social ainda não estão decididos. Saber o que falta evita improvisar.",
    deliverable: "Uma lista priorizada de decisões comerciais que você acha que o time precisa tomar primeiro.", study: ["SE-501", "VD-401"] },

  { code: "CX-401", track: "marketing", hours: 3, title: "Mensagem e posicionamento", file: "cx-401.md",
    why: "Marketing parte do que o produto de fato faz e do que podemos provar.",
    deliverable: "Três versões de uma frase de valor, cada uma ligada a uma capacidade real do produto.", study: ["ST-102", "SE-503"] },
  { code: "CX-402", track: "marketing", hours: 2, title: "Regras para peças e demonstrações", file: "cx-402.md",
    why: "Nenhum dado de cliente real aparece em material de marketing. E há promessas que não podemos fazer.",
    deliverable: "Revisar uma peça fictícia e apontar o que não pode ser publicado e por quê.", study: ["ST-401"] },
  { code: "CX-403", track: "marketing", hours: 2, title: "Site, buscadores e respostas de IA", file: "cx-403.md",
    why: "O app não é indexado de propósito. O site institucional é outra peça, com outras regras.",
    deliverable: "Um mapa de quais páginas devem aparecer em buscadores e respostas de IA e quais nunca.", study: ["ST-401"] },
];

export const moduleByCode = (code: string) => modules.find((m) => m.code === code);
export const modulesOf = (track: string) => modules.filter((m) => m.track === track);
export const trackOf = (m: OnboardingModule) => tracks.find((t) => t.id === m.track)!;

/** Lê o texto do módulo. O nome do arquivo vem do manifesto (nunca da URL). */
export function readContent(m: OnboardingModule): string {
  return fs.readFileSync(path.join(process.cwd(), "src", "onboarding", "content", m.file), "utf8");
}
