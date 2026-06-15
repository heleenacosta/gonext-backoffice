// ── Dados de projetos do cliente (Plantar Agro) ──────────────────
// Usado pela visão cliente: lista de projetos, formulários a responder
// e documentos disponíveis para download.

export type FormularioCliente = {
  id: number
  nome: string
  descricao: string
  status: "Pendente" | "Respondido"
  perguntas: string[]
}

export type DocumentoCliente = {
  nome: string
  tamanho: string
  data: string
}

export type ProjetoCliente = {
  id: number
  nome: string
  descricao: string
  status: "Em andamento" | "Aguardando você" | "Concluído"
  progresso: number
  prazo: string
  formularios: FormularioCliente[]
  documentos: DocumentoCliente[]
}

export const PROJETOS_CLIENTE: ProjetoCliente[] = [
  {
    id: 1,
    nome: "Diagnóstico de Governança",
    descricao: "Avaliação da maturidade de governança nas dimensões Gestão, Propriedade e Família.",
    status: "Em andamento",
    progresso: 65,
    prazo: "10/07/2026",
    formularios: [
      { id: 1, nome: "Questionário de Maturidade — Gestão",     descricao: "7 perguntas sobre processos de gestão", status: "Respondido",
        perguntas: ["A empresa possui um planejamento estratégico formal?", "Existem reuniões periódicas de acompanhamento de resultados?", "Os processos de decisão estão documentados?"] },
      { id: 2, nome: "Questionário de Maturidade — Propriedade", descricao: "7 perguntas sobre estrutura societária", status: "Pendente",
        perguntas: ["Existe um acordo de sócios atualizado?", "Há regras claras para entrada e saída de sócios?", "A distribuição de dividendos segue uma política definida?"] },
    ],
    documentos: [
      { nome: "Relatório Diagnóstico Q1.pdf", tamanho: "5.1 MB", data: "02/04/2026" },
      { nome: "Plano de Ação 2026.xlsx",      tamanho: "1.8 MB", data: "15/04/2026" },
    ],
  },
  {
    id: 2,
    nome: "Avaliação de Compliance",
    descricao: "Mapeamento de riscos e práticas de compliance corporativo.",
    status: "Aguardando você",
    progresso: 40,
    prazo: "20/06/2026",
    formularios: [
      { id: 3, nome: "Questionário de Compliance", descricao: "5 perguntas sobre políticas e controles internos", status: "Pendente",
        perguntas: ["Existe um código de conduta formalizado?", "Há canal de denúncias ativo?", "Os colaboradores recebem treinamento de compliance?"] },
    ],
    documentos: [
      { nome: "Contrato de Consultoria.pdf", tamanho: "2.4 MB", data: "10/01/2026" },
    ],
  },
  {
    id: 3,
    nome: "Maturidade ESG",
    descricao: "Diagnóstico de práticas ambientais, sociais e de governança.",
    status: "Concluído",
    progresso: 100,
    prazo: "—",
    formularios: [
      { id: 4, nome: "Questionário ESG", descricao: "6 perguntas sobre práticas ESG", status: "Respondido",
        perguntas: ["A empresa possui política ambiental formal?", "Existem metas sociais definidas e acompanhadas?", "Há relatório de sustentabilidade publicado?"] },
    ],
    documentos: [
      { nome: "Relatório ESG Final.pdf",     tamanho: "3.2 MB", data: "28/05/2026" },
      { nome: "Ata Devolutiva ESG.docx",     tamanho: "0.4 MB", data: "29/05/2026" },
    ],
  },
]
