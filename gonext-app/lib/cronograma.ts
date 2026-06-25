// ── Cronograma: tipos ────────────────────────────────────────────
export type Adendo = { inicio: string; fim: string; motivo: string; data: string }
export type Responsavel = { nome: string; tipo: "cliente" | "backoffice" }

export type Atividade = {
  id: string
  nome: string
  inicio: string
  fim: string
  concluida: boolean
  comentario?: string
  adendos: Adendo[]
  responsavel?: Responsavel
}
export type Fase = { id: string; nome: string; atividades: Atividade[] }

// Cronograma padrão do projeto (usado na Visão Geral da empresa e como base
// para os cronogramas editáveis na aba Projeto)
export const fasesIniciais: Fase[] = [
  {
    id: "f1", nome: "1) Diagnóstico",
    atividades: [
      { id: "f1a1", nome: "Diagnóstico", inicio: "17/03/2025", fim: "30/06/2025", concluida: true, adendos: [] },
      { id: "f1a2", nome: "Entrevistas em profundidade com os sócios e gestores", inicio: "17/03/2025", fim: "31/05/2025", concluida: true, adendos: [] },
      { id: "f1a3", nome: "Alinhamento de expectativas e dos interesses", inicio: "17/03/2025", fim: "30/04/2025", concluida: true, adendos: [] },
    ],
  },
  {
    id: "f2", nome: "2) Instrumentos",
    atividades: [
      { id: "f2a1", nome: "Protocolo Geral de Governança - Familiar",    inicio: "01/05/2025", fim: "31/01/2026", concluida: false, adendos: [] },
      { id: "f2a2", nome: "Protocolo Geral de Governança - Societário",  inicio: "01/05/2025", fim: "31/01/2026", concluida: false, adendos: [] },
      { id: "f2a3", nome: "Protocolo Geral de Governança - Gestão",      inicio: "01/05/2025", fim: "31/01/2026", concluida: false, adendos: [] },
      { id: "f2a4", nome: "Normas de gestão – estrutura e funcionamento", inicio: "01/05/2025", fim: "30/06/2026", concluida: false, adendos: [] },
      { id: "f2a5", nome: "Regimento interno do conselho",                inicio: "01/05/2025", fim: "31/01/2026", concluida: false, adendos: [] },
    ],
  },
  {
    id: "f3", nome: "3) Conselho de Administração",
    atividades: [
      { id: "f3a1", nome: "Operacionalização e funcionamento do Conselho",   inicio: "01/07/2025", fim: "30/11/2025", concluida: false, adendos: [] },
      { id: "f3a2", nome: "Definição dos indicadores de performance",         inicio: "01/07/2025", fim: "31/10/2025", concluida: false, adendos: [] },
      { id: "f3a3", nome: "Ferramentas: Sumário Executivo e Calendário Anual", inicio: "01/08/2025", fim: "31/10/2025", concluida: false, adendos: [] },
    ],
  },
  {
    id: "f4", nome: "4) Sucessão",
    atividades: [
      { id: "f4a1", nome: "Assessments dos Herdeiros e Sucessores – realizado somente com os sócios", inicio: "01/05/2025", fim: "31/10/2025", concluida: false, adendos: [] },
      { id: "f4a2", nome: "Plano de Desenvolvimento Individual - PDI",          inicio: "01/08/2025", fim: "31/01/2026", concluida: false, adendos: [] },
      { id: "f4a3", nome: "Acompanhamento dos PDI - Etapas de evolução no CAD", inicio: "01/08/2025", fim: "31/01/2026", concluida: false, adendos: [] },
    ],
  },
]

// ── Cronograma → status de atividade (Gantt) ─────────────────────
export type AtividadeStatus = "planejado" | "realizado" | "andamento" | "atencao" | "nao_realizado"

export const parseDataBR = (d: string) => {
  const [dia, mes, ano] = d.split("/").map(Number)
  return new Date(ano, mes - 1, dia)
}

// Span do Gantt: março/2025 → junho/2026
export const GANTT_START = new Date(2025, 2, 1)   // 1 Mar 2025
export const GANTT_END   = new Date(2026, 5, 30)  // 30 Jun 2026
export const GANTT_LABEL = "2025 – 2026"
const GANTT_DURATION_MS = GANTT_END.getTime() - GANTT_START.getTime()

/** Retorna a fração [0,1] da posição de uma data dentro do span do Gantt */
export const fracaoGantt = (d: string) =>
  (parseDataBR(d).getTime() - GANTT_START.getTime()) / GANTT_DURATION_MS

// Data de referência ("hoje") para calcular status das atividades
export const HOJE_CRONOGRAMA = "01/11/2025"
export const HOJE_FRACAO_GANTT = fracaoGantt(HOJE_CRONOGRAMA)

// Uma atividade pode durar mais de um mês: parte do período já pode ter
// passado (e, se ainda não concluída, está atrasada) enquanto a outra parte
// ainda está dentro do previsto.
export type Segmento = { left: number; width: number; status: AtividadeStatus; inicio: string; fim: string }

const LARGURA_MIN = 0.4 // % mínimo de largura para o segmento ficar visível

export const segmentosAtividade = (a: Atividade): Segmento[] => {
  const inicioF = fracaoGantt(a.inicio) * 100
  const fimF    = fracaoGantt(a.fim) * 100
  const hojeF   = HOJE_FRACAO_GANTT * 100
  const largura = Math.max(fimF - inicioF, LARGURA_MIN)

  if (a.concluida) {
    return [{ left: inicioF, width: largura, status: "realizado", inicio: a.inicio, fim: a.fim }]
  }
  if (hojeF >= fimF) {
    return [{ left: inicioF, width: largura, status: "nao_realizado", inicio: a.inicio, fim: a.fim }]
  }
  if (hojeF <= inicioF) {
    const diasParaInicio = (inicioF - hojeF) / 100 * (GANTT_DURATION_MS / 86400000)
    const status: AtividadeStatus = diasParaInicio <= 14 ? "atencao" : "planejado"
    return [{ left: inicioF, width: largura, status, inicio: a.inicio, fim: a.fim }]
  }
  return [
    { left: inicioF, width: hojeF - inicioF, status: "nao_realizado", inicio: a.inicio, fim: HOJE_CRONOGRAMA },
    { left: hojeF,   width: fimF - hojeF,    status: "andamento",     inicio: HOJE_CRONOGRAMA, fim: a.fim },
  ]
}

export const ATIVIDADE_STATUS_LABEL: Record<AtividadeStatus, string> = {
  planejado:    "Dentro do planejado",
  realizado:    "Realizado",
  andamento:    "Em andamento",
  atencao:      "Atenção",
  nao_realizado: "Não realizado",
}
export const ATIVIDADE_STATUS_FILL: Record<AtividadeStatus, string> = {
  planejado:    "bg-transparent",
  realizado:    "bg-[#639922]",
  andamento:    "bg-[#1D6FD9]",
  atencao:      "bg-[#E0B400]",
  nao_realizado: "bg-[#D64545]",
}
export const ATIVIDADE_STATUS_BORDER: Record<AtividadeStatus, string> = {
  planejado:    "border-2 border-dashed border-foreground",
  realizado:    "border border-[#639922]",
  andamento:    "border border-[#1D6FD9]",
  atencao:      "border border-[#E0B400]",
  nao_realizado: "border border-[#D64545]",
}
export const ATIVIDADE_STATUS_DOT: Record<AtividadeStatus, string> = {
  planejado:    "border-2 border-dashed border-foreground bg-transparent",
  realizado:    "bg-[#639922]",
  andamento:    "bg-[#1D6FD9]",
  atencao:      "bg-[#E0B400]",
  nao_realizado: "bg-[#D64545]",
}

// ── Ações necessárias (atividades atrasadas ou que exigem atenção) ─
export type AcaoNecessaria = {
  fase: string
  atividade: Atividade
  status: AtividadeStatus
  segmento: Segmento
}

export const acoesNecessarias = (fases: Fase[] = fasesIniciais): AcaoNecessaria[] => {
  const acoes: AcaoNecessaria[] = []
  for (const fase of fases) {
    for (const a of fase.atividades) {
      for (const seg of segmentosAtividade(a)) {
        if (seg.status === "nao_realizado" || seg.status === "atencao") {
          acoes.push({ fase: fase.nome, atividade: a, status: seg.status, segmento: seg })
        }
      }
    }
  }
  return acoes
}
