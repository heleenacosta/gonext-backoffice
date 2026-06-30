"use client"
import { createContext, useContext } from "react"
import type { Fase } from "@/lib/cronograma"
import type { Assinante, EntregaStatus, FaseEntregas, NotificacaoConsultor, Reuniao } from "./_data"
import { fasesDocumentos } from "./_data"

// ── Kanban types ───────────────────────────────────────────────────────
export type KanbanComentario = { id: string; autor: string; texto: string; data: string }
export type KanbanSubtarefa  = { id: string; nome: string; concluida: boolean }
export type KanbanDocAnexo   = { id: string; nome: string; data: string }
export type DataAlteracao    = { dataAnterior: string; dataNova: string; motivo: string; data: string }
export type EstadoCard       = "andamento" | "concluido" | "cancelado_cliente" | "cancelado_gonext" | "remarcado"

export type HistoricoAcaoTipo = "status" | "prazo" | "responsavel" | "comentario"
export type HistoricoAcao = {
  id: string
  tipo: HistoricoAcaoTipo
  descricao: string       // human-readable log line
  usuario: string
  data: string            // dd/mm/yyyy
  hora: string            // HH:MM
  estado?: EstadoCard
  justificativa?: string
  dataAnterior?: string
  dataNova?: string
}

export type KanbanCard = {
  id: string
  titulo: string
  fase: string
  faseNum: number
  tipo: "assinatura" | "ata" | "documento" | "atividade"
  status: string
  estado?: EstadoCard
  descricao?: string
  assinantes?: Assinante[]
  dataEntrega?: string
  comentarios: KanbanComentario[]
  subtarefas: KanbanSubtarefa[]
  documentos: KanbanDocAnexo[]
  responsaveis: { nome: string; tipo: "cliente" | "backoffice" }[]
  /** @deprecated usar responsaveis[] */
  responsavel?: { nome: string; tipo: "cliente" | "backoffice" }
  dataAlteracoes: DataAlteracao[]
  adendos?: import("@/lib/cronograma").Adendo[]
  historico?: HistoricoAcao[]
  // Consultor
  consultorEnvolvido?: boolean           // derived: consultoresVinculados.length > 0
  consultoresVinculados?: string[]       // list of consultant names
  notificacaoConsultor?: NotificacaoConsultor
}

export type KanbanCol = { id: string; label: string; cor: string; bg: string; headerBg: string }

export const KANBAN_COLS_INITIAL: KanbanCol[] = [
  { id: "a_fazer",         label: "A fazer",                    cor: "#6B7280", bg: "#F9FAFB", headerBg: "#F3F4F6" },
  { id: "backoffice",      label: "Backoffice",                 cor: "#7C3AED", bg: "#FAF5FF", headerBg: "#EDE9FE" },
  { id: "diagnostico",     label: "Diagnóstico",                cor: "#003D66", bg: "#F0F7FF", headerBg: "#DBEAFE" },
  { id: "instrumentos",    label: "Instrumentos de Governança", cor: "#534AB7", bg: "#F8F7FF", headerBg: "#EEEDFE" },
  { id: "assessment_pdi",  label: "Assessment e PDI",           cor: "#0F6E56", bg: "#F0FDF9", headerBg: "#DCFCE7" },
]

export const USUARIOS_PLANO = [
  { nome: "Carlos Plantar",    tipo: "cliente"    as const },
  { nome: "Ana Plantar",       tipo: "cliente"    as const },
  { nome: "Roberto Plantar",   tipo: "cliente"    as const },
  { nome: "Ricardo Oliveira",  tipo: "backoffice" as const },
  { nome: "Fernanda Santos",   tipo: "backoffice" as const },
  { nome: "Bruno Lima",        tipo: "backoffice" as const },
]

export const FASE_CORES: Record<number, string> = { 1: "#003D66", 2: "#534AB7", 3: "#0F6E56", 4: "#B45309", 5: "#6B21A8" }
export const TIPO_LABEL: Record<string, string>  = { assinatura: "Assinatura", ata: "Ata", documento: "Documento", atividade: "Atividade" }

export function parseResponsavel(val: string): { nome: string; tipo: "cliente" | "backoffice" } | undefined {
  if (!val) return undefined
  const [nome, tipo] = val.split("|")
  return { nome, tipo: tipo as "cliente" | "backoffice" }
}

export const isCronoCard = (id: string) => id.startsWith("crono::")

function entregaToKanbanStatus(s: EntregaStatus): string {
  if (s === "concluido")             return "assessment_pdi"
  if (s === "aguardando_assinatura") return "instrumentos"
  if (s === "em_andamento")          return "diagnostico"
  if (s === "pendente")              return "a_fazer"
  return "backoffice"
}

export function buildKanbanCards(): KanbanCard[] {
  return fasesDocumentos.flatMap(fase =>
    fase.entregas.map(e => ({
      id: e.id,
      titulo: e.nome,
      fase: fase.nome,
      faseNum: fase.numero,
      tipo: e.tipo,
      status: entregaToKanbanStatus(e.status),
      descricao: e.descricao,
      assinantes: e.assinantes,
      dataEntrega: e.dataEntrega,
      comentarios: [],
      subtarefas: [],
      documentos: [],
      responsaveis: [],
      dataAlteracoes: [],
    }))
  )
}

// ── Context ────────────────────────────────────────────────────────────
import type React from "react"
export type KanbanCtx = {
  cards: KanbanCard[]
  setCards: React.Dispatch<React.SetStateAction<KanbanCard[]>>
  cols: KanbanCol[]
  setCols: React.Dispatch<React.SetStateAction<KanbanCol[]>>
  cronogramaFases: Fase[]
  setCronogramaFases: React.Dispatch<React.SetStateAction<Fase[]>>
  /** Reuniões do consultor — estado compartilhado entre ConsultorTab e KanbanPlano */
  reunioes: Reuniao[]
  setReunioes: React.Dispatch<React.SetStateAction<Reuniao[]>>
}
export const KanbanContext = createContext<KanbanCtx | null>(null)
export const useKanban = () => useContext(KanbanContext)!
