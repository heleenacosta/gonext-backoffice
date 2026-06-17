import type { GanttGroup } from "@/components/charts/gantt-chart"

// ── Tipos ──────────────────────────────────────────────────────────

export type HistoricoTipo = "reuniao" | "realizado" | "remarcado" | "iniciado"

export interface HistoricoReuniao {
  linkGravacao?: string
  linkTranscricao?: string
  linkDocumento?: string
  participantes?: string[]
  duracao?: string
}

export interface HistoricoItem {
  tipo: HistoricoTipo
  data: string
  titulo: string
  descricao?: string
  documento?: { nome: string }
  reuniao?: HistoricoReuniao
  remarcado?: { de: string; para: string; motivo?: string }
}

export interface AtividadeCronograma {
  id: string
  label: string
  historico: HistoricoItem[]
}

// ── Mock: histórico por atividade ──────────────────────────────────

export const HISTORICO_ATIVIDADES: AtividadeCronograma[] = [
  {
    id: "diagnostico",
    label: "Diagnóstico",
    historico: [
      {
        tipo: "realizado",
        data: "15/06/2025",
        titulo: "Relatório de diagnóstico entregue",
        descricao: "Análise completa das 5 unidades com score de governança individual e recomendações por área.",
        documento: { nome: "Diagnóstico de Governança — Plantar Agro.pdf" },
      },
      {
        tipo: "reuniao",
        data: "10/06/2025",
        titulo: "Reunião de consolidação do diagnóstico",
        descricao: "Apresentação dos resultados preliminares e alinhamento sobre lacunas identificadas.",
        reuniao: {
          participantes: ["Carlos Souza", "Eduardo Lima (GoNext)", "Ana Paula — CFO"],
          duracao: "1h 42min",
          linkGravacao: "#gravacao-diagnostico",
          linkTranscricao: "#transcricao-diagnostico",
          linkDocumento: "#ata-diagnostico",
        },
      },
      {
        tipo: "remarcado",
        data: "03/06/2025",
        titulo: "Reunião remarcada",
        remarcado: {
          de: "04/06/2025",
          para: "10/06/2025",
          motivo: "Indisponibilidade do CFO na data original.",
        },
      },
      {
        tipo: "iniciado",
        data: "01/04/2025",
        titulo: "Atividade iniciada",
        descricao: "Início do ciclo de diagnóstico com coleta de dados das unidades MT, BA, GO, MG e SP.",
      },
    ],
  },
  {
    id: "entrevistas",
    label: "Entrevistas em profundidade com os sócios e gestores",
    historico: [
      {
        tipo: "realizado",
        data: "20/05/2025",
        titulo: "Ciclo de entrevistas concluído",
        descricao: "12 entrevistas realizadas com sócios e gestores nas 5 unidades. Síntese disponível no documento anexo.",
        documento: { nome: "Síntese de Entrevistas — Maio 2025.pdf" },
      },
      {
        tipo: "reuniao",
        data: "14/05/2025",
        titulo: "Entrevista — Carlos Souza (CEO)",
        descricao: "Entrevista aprofundada sobre visão estratégica e expectativas de governança.",
        reuniao: {
          participantes: ["Carlos Souza", "Eduardo Lima (GoNext)"],
          duracao: "58min",
          linkGravacao: "#gravacao-entrevista-ceo",
          linkTranscricao: "#transcricao-entrevista-ceo",
        },
      },
      {
        tipo: "reuniao",
        data: "07/05/2025",
        titulo: "Entrevista — Diretoria SP e MG",
        reuniao: {
          participantes: ["Roberto Alves — Dir. SP", "Fernanda Costa — Dir. MG", "Mariana Luz (GoNext)"],
          duracao: "1h 15min",
          linkGravacao: "#gravacao-entrevista-dir",
          linkTranscricao: "#transcricao-entrevista-dir",
          linkDocumento: "#ata-entrevista-dir",
        },
      },
      {
        tipo: "iniciado",
        data: "05/04/2025",
        titulo: "Entrevistas iniciadas",
        descricao: "Roteiro de entrevistas validado e agenda com sócios confirmada.",
      },
    ],
  },
  {
    id: "alinhamento",
    label: "Alinhamento de expectativas e dos interesses",
    historico: [
      {
        tipo: "realizado",
        data: "30/04/2025",
        titulo: "Documento de expectativas consolidado",
        descricao: "Mapeamento de expectativas dos 3 sócios com pontos convergentes e divergentes identificados.",
        documento: { nome: "Mapeamento de Expectativas — Plantar Agro.pdf" },
      },
      {
        tipo: "reuniao",
        data: "22/04/2025",
        titulo: "Workshop de alinhamento societário",
        descricao: "Sessão com os 3 sócios para nivelamento de expectativas sobre estrutura de governança.",
        reuniao: {
          participantes: ["Carlos Souza", "Roberto Alves", "Fernanda Costa", "Eduardo Lima (GoNext)"],
          duracao: "3h 20min",
          linkGravacao: "#gravacao-workshop",
          linkTranscricao: "#transcricao-workshop",
          linkDocumento: "#ata-workshop",
        },
      },
      {
        tipo: "iniciado",
        data: "15/04/2025",
        titulo: "Fase de alinhamento iniciada",
        descricao: "Coleta de expectativas individuais por questionário enviado aos sócios.",
      },
    ],
  },
  {
    id: "protocolo-familiar",
    label: "Protocolo Geral de Governança - Familiar",
    historico: [
      {
        tipo: "realizado",
        data: "20/10/2025",
        titulo: "Protocolo Familiar — 1ª versão aprovada",
        descricao: "Versão inicial revisada pelos sócios e aprovada em assembleia. Inclui cláusulas de sucessão e código de conduta familiar.",
        documento: { nome: "Protocolo de Governança Familiar v1.0.pdf" },
      },
      {
        tipo: "reuniao",
        data: "10/10/2025",
        titulo: "Revisão final do Protocolo Familiar",
        reuniao: {
          participantes: ["Carlos Souza", "Roberto Alves", "Fernanda Costa", "Eduardo Lima (GoNext)", "Dra. Ana Ramos — Jurídico"],
          duracao: "2h 05min",
          linkGravacao: "#gravacao-prot-fam",
          linkTranscricao: "#transcricao-prot-fam",
          linkDocumento: "#ata-prot-fam",
        },
      },
      {
        tipo: "remarcado",
        data: "25/09/2025",
        titulo: "Reunião remarcada",
        remarcado: {
          de: "01/10/2025",
          para: "10/10/2025",
          motivo: "Solicitação de revisão jurídica adicional nas cláusulas de transferência de cotas.",
        },
      },
      {
        tipo: "iniciado",
        data: "15/05/2025",
        titulo: "Redação do Protocolo Familiar iniciada",
        descricao: "Estrutura base elaborada a partir do diagnóstico e alinhamento de expectativas.",
      },
    ],
  },
  {
    id: "normas-gestao",
    label: "Normas de gestão – estrutura e funcionamento",
    historico: [
      {
        tipo: "reuniao",
        data: "12/06/2026",
        titulo: "Revisão das normas com equipe de gestão",
        descricao: "Sessão para ajuste das normas de alçada e aprovação de investimentos.",
        reuniao: {
          participantes: ["Carlos Souza", "Ana Paula — CFO", "Rodrigo Melo — COO", "Mariana Luz (GoNext)"],
          duracao: "1h 30min",
          linkGravacao: "#gravacao-normas-jun26",
          linkTranscricao: "#transcricao-normas-jun26",
          linkDocumento: "#ata-normas-jun26",
        },
      },
      {
        tipo: "realizado",
        data: "10/12/2025",
        titulo: "Normas de gestão — rascunho validado",
        descricao: "Estrutura de alçadas e fluxos aprovada pela diretoria. Revisão jurídica em andamento.",
        documento: { nome: "Normas de Gestão — Rascunho Aprovado.pdf" },
      },
      {
        tipo: "iniciado",
        data: "15/05/2025",
        titulo: "Mapeamento do modelo de gestão atual iniciado",
        descricao: "Levantamento dos processos internos e estrutura de aprovação das 5 unidades.",
      },
    ],
  },
  {
    id: "operacionalizacao-conselho",
    label: "Operacionalização e funcionamento do Conselho",
    historico: [
      {
        tipo: "realizado",
        data: "15/11/2025",
        titulo: "Conselho de Administração — 1ª sessão formal realizada",
        descricao: "Primeira reunião oficial com regimento interno aprovado e pauta estruturada.",
        documento: { nome: "Ata da 1ª Reunião do Conselho — Nov 2025.pdf" },
      },
      {
        tipo: "reuniao",
        data: "05/10/2025",
        titulo: "Formação dos conselheiros",
        descricao: "Treinamento sobre papéis, responsabilidades e boas práticas de conselhos.",
        reuniao: {
          participantes: ["Carlos Souza", "Roberto Alves", "Fernanda Costa", "Conselheiros independentes", "Eduardo Lima (GoNext)"],
          duracao: "4h 00min",
          linkGravacao: "#gravacao-formacao",
          linkTranscricao: "#transcricao-formacao",
          linkDocumento: "#material-formacao",
        },
      },
      {
        tipo: "remarcado",
        data: "20/08/2025",
        titulo: "Sessão piloto remarcada",
        remarcado: {
          de: "01/09/2025",
          para: "05/10/2025",
          motivo: "Aguardando aprovação do regimento interno para realizar a sessão piloto.",
        },
      },
      {
        tipo: "iniciado",
        data: "01/07/2025",
        titulo: "Estruturação do Conselho iniciada",
        descricao: "Definição do perfil dos conselheiros e elaboração do regimento.",
      },
    ],
  },
  {
    id: "assessments",
    label: "Assessments dos Herdeiros e Sucessores – com os sócios",
    historico: [
      {
        tipo: "realizado",
        data: "30/08/2025",
        titulo: "Assessments individuais concluídos",
        descricao: "Avaliação de competências e potencial de sucessão dos 3 herdeiros. Relatórios individuais entregues.",
        documento: { nome: "Relatório de Assessment — Herdeiros Plantar Agro.pdf" },
      },
      {
        tipo: "reuniao",
        data: "20/08/2025",
        titulo: "Devolutiva dos assessments com os sócios",
        descricao: "Apresentação dos perfis e recomendações de desenvolvimento para cada herdeiro.",
        reuniao: {
          participantes: ["Carlos Souza", "Roberto Alves", "Fernanda Costa", "Dra. Patricia — Psicóloga Organizacional", "Eduardo Lima (GoNext)"],
          duracao: "2h 15min",
          linkGravacao: "#gravacao-assessment",
          linkTranscricao: "#transcricao-assessment",
          linkDocumento: "#ata-assessment",
        },
      },
      {
        tipo: "iniciado",
        data: "15/06/2025",
        titulo: "Ciclo de assessments iniciado",
        descricao: "Aplicação de ferramentas de avaliação individual com os herdeiros identificados.",
      },
    ],
  },
]

// ── Gantt com IDs por row ──────────────────────────────────────────

export const MESES = ["mar","abr","mai","jun","jul","ago","set","out","nov","dez","jan","fev","mar","abr","mai","jun"]
export const ANO_BOUNDARIES = [{ idx: 0, label: "2025" }, { idx: 10, label: "2026" }]
export const HOJE_IDX = 15.57  // 17 jun 2026

export const GANTT_CRONOGRAMA: GanttGroup[] = [
  {
    titulo: "1) Diagnóstico",
    rows: [
      { id: "diagnostico",   label: "Diagnóstico", bars: [{ de: 0, ate: 1, tipo: "previsto" }, { de: 1, ate: 3, tipo: "realizado" }]},
      { id: "entrevistas",   label: "Entrevistas em profundidade com os sócios e gestores", bars: [{ de: 0, ate: 1, tipo: "previsto" }, { de: 1, ate: 2, tipo: "realizado" }]},
      { id: "alinhamento",   label: "Alinhamento de expectativas e dos interesses", bars: [{ de: 0, ate: 1, tipo: "previsto" }, { de: 1, ate: 1, tipo: "realizado" }]},
    ],
  },
  {
    titulo: "2) Instrumentos",
    rows: [
      { id: "protocolo-familiar",   label: "Protocolo Geral de Governança - Familiar", bars: [{ de: 2, ate: 7, tipo: "previsto" }, { de: 5, ate: 7, tipo: "realizado" }, { de: 8, ate: 10, tipo: "nao_realizado" }]},
      { id: "protocolo-societario", label: "Protocolo Geral de Governança - Societário", bars: [{ de: 3, ate: 7, tipo: "previsto" }, { de: 5, ate: 7, tipo: "realizado" }, { de: 8, ate: 10, tipo: "nao_realizado" }]},
      { id: "protocolo-gestao",     label: "Protocolo Geral de Governança - Gestão", bars: [{ de: 3, ate: 7, tipo: "previsto" }, { de: 5, ate: 7, tipo: "realizado" }, { de: 8, ate: 10, tipo: "nao_realizado" }]},
      { id: "normas-gestao",        label: "Normas de gestão – estrutura e funcionamento", bars: [{ de: 2, ate: 8, tipo: "previsto" }, { de: 7, ate: 8, tipo: "realizado" }, { de: 9, ate: 15, tipo: "andamento" }]},
      { id: "regimento",            label: "Regimento interno do conselho", bars: [{ de: 2, ate: 7, tipo: "previsto" }, { de: 5, ate: 7, tipo: "realizado" }, { de: 8, ate: 10, tipo: "nao_realizado" }]},
    ],
  },
  {
    titulo: "3) Conselho de Administração",
    rows: [
      { id: "operacionalizacao-conselho", label: "Operacionalização e funcionamento do Conselho", bars: [{ de: 4, ate: 5, tipo: "realizado" }, { de: 5, ate: 6, tipo: "atencao" }, { de: 6, ate: 8, tipo: "realizado" }, { de: 9, ate: 10, tipo: "nao_realizado" }]},
      { id: "indicadores-performance",   label: "Definição dos indicadores de performance", bars: [{ de: 4, ate: 5, tipo: "realizado" }, { de: 5, ate: 6, tipo: "atencao" }, { de: 6, ate: 8, tipo: "realizado" }, { de: 9, ate: 10, tipo: "nao_realizado" }]},
      { id: "ferramentas-sumario",       label: "Ferramentas: Sumário Executivo e Calendário Anual", bars: [{ de: 4, ate: 6, tipo: "previsto" }, { de: 7, ate: 7, tipo: "realizado" }, { de: 8, ate: 10, tipo: "nao_realizado" }]},
    ],
  },
  {
    titulo: "4) Sucessão",
    rows: [
      { id: "assessments",    label: "Assessments dos Herdeiros e Sucessores – com os sócios", bars: [{ de: 3, ate: 5, tipo: "realizado" }, { de: 6, ate: 8, tipo: "previsto" }]},
      { id: "pdi",            label: "Plano de Desenvolvimento Individual - PDI", bars: [{ de: 5, ate: 7, tipo: "nao_realizado" }, { de: 7, ate: 10, tipo: "nao_realizado" }]},
      { id: "acompanhamento", label: "Acompanhamento dos PDI - Etapas de evolução no CAD", bars: [{ de: 5, ate: 7, tipo: "nao_realizado" }, { de: 7, ate: 10, tipo: "nao_realizado" }]},
    ],
  },
]
