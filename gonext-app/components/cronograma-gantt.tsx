"use client"

import { useState, useRef } from "react"
import type { CSSProperties } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet"
import {
  Calendar, Video, FileText, ExternalLink,
  FileSpreadsheet, Presentation, Link as LinkIcon, Download,
} from "lucide-react"
import type { Fase } from "@/lib/cronograma"

// ── Timeline config ──────────────────────────────────────────────
const ALL_MONTHS = ["mar","abr","mai","jun","jul","ago","set","out","nov","dez","jan","fev","mar","abr","mai","jun"]
const N         = ALL_MONTHS.length   // 16 meses (mar/2025 → jun/2026)
const TODAY_IDX = 8                   // nov/2025
const LABEL_W   = 280                 // px

// ── Tipos ────────────────────────────────────────────────────────
type SegTipo   = "previsto" | "realizado" | "andamento" | "atencao" | "nao_realizado"
type Seg       = { tipo: SegTipo; de: number; ate: number }
type Reuniao   = { data: string; descricao?: string; gravacao?: string }
type Documento = { nome: string; url: string; tipo?: "pdf" | "slides" | "planilha" | "link" }
type GAtiv     = { nome: string; segs: Seg[]; reunioes?: Reuniao[]; documentos?: Documento[] }
type GFase     = { nome: string; atividades: GAtiv[] }
type Selecionado = { ativ: GAtiv; faseName: string }

// ── Estilos das barras ───────────────────────────────────────────
const BAR: Record<SegTipo, CSSProperties> = {
  previsto:      { backgroundImage: "repeating-linear-gradient(-45deg, #1B3561 0, #1B3561 2px, white 2px, white 9px)", border: "1px solid #9BA8BC" },
  realizado:     { background: "#4CAF50" },
  andamento:     { background: "#42A5F5" },
  atencao:       { background: "#FFC107" },
  nao_realizado: { background: "#BBBBBB" },
}

const SEG_LABEL: Record<SegTipo, string> = {
  previsto:      "Previsto",
  realizado:     "Realizado",
  andamento:     "Em andamento",
  atencao:       "Atenção",
  nao_realizado: "Não realizado",
}

const p = (m: number) => `${(m / N) * 100}%`

// ── Dados do Plano de Trabalho ───────────────────────────────────
const PLANO: GFase[] = [
  {
    nome: "1) Diagnóstico",
    atividades: [
      {
        nome: "Diagnóstico",
        segs: [
          { tipo: "previsto",  de: 0,   ate: 1.5 },
          { tipo: "realizado", de: 1.5, ate: 3.7 },
        ],
        reunioes: [
          { data: "17/03/2025", descricao: "Kickoff do diagnóstico", gravacao: "https://drive.google.com" },
          { data: "04/04/2025", descricao: "Apresentação dos resultados preliminares", gravacao: "https://drive.google.com" },
        ],
        documentos: [
          { nome: "Relatório de Diagnóstico v1.2", url: "#", tipo: "pdf" },
        ],
      },
      {
        nome: "Entrevistas em profundidade com os sócios e gestores",
        segs: [
          { tipo: "previsto",  de: 0,   ate: 1.5 },
          { tipo: "realizado", de: 1.5, ate: 2.7 },
        ],
        reunioes: [
          { data: "17/03/2025", descricao: "Entrevista individual — Sócio 1", gravacao: "https://drive.google.com" },
          { data: "20/03/2025", descricao: "Entrevista individual — Sócio 2", gravacao: "https://drive.google.com" },
          { data: "27/03/2025", descricao: "Entrevista — Diretoria Executiva" },
        ],
      },
      {
        nome: "Alinhamento de expectativas e dos interesses",
        segs: [
          { tipo: "previsto",  de: 0,   ate: 1.5 },
          { tipo: "realizado", de: 1.5, ate: 2.1 },
        ],
        reunioes: [
          { data: "14/04/2025", descricao: "Workshop de alinhamento de expectativas", gravacao: "https://drive.google.com" },
        ],
        documentos: [
          { nome: "Mapa de Interesses — sócios e família", url: "#", tipo: "slides" },
        ],
      },
    ],
  },
  {
    nome: "2) Instrumentos",
    atividades: [
      {
        nome: "Protocolo Geral de Governança - Familiar",
        segs: [
          { tipo: "previsto",      de: 2,   ate: 5.5  },
          { tipo: "realizado",     de: 5.5, ate: 7.7  },
          { tipo: "nao_realizado", de: 7.7, ate: 10.5 },
        ],
        reunioes: [
          { data: "10/02/2025", descricao: "Reunião cancelada a pedido do cliente" },
          { data: "03/09/2025", descricao: "Revisão do protocolo familiar v2", gravacao: "https://drive.google.com" },
        ],
        documentos: [
          { nome: "Protocolo Geral de Governança Familiar v2", url: "#", tipo: "pdf" },
        ],
      },
      {
        nome: "Protocolo Geral de Governança - Societário",
        segs: [
          { tipo: "previsto",      de: 2,   ate: 5.5  },
          { tipo: "realizado",     de: 5.5, ate: 7.7  },
          { tipo: "nao_realizado", de: 7.7, ate: 10.5 },
        ],
        documentos: [
          { nome: "Protocolo Geral de Governança Societária v1", url: "#", tipo: "pdf" },
        ],
      },
      {
        nome: "Protocolo Geral de Governança - Gestão",
        segs: [
          { tipo: "previsto",      de: 2,   ate: 5.5  },
          { tipo: "realizado",     de: 5.5, ate: 7.7  },
          { tipo: "nao_realizado", de: 7.7, ate: 10.5 },
        ],
        documentos: [
          { nome: "Protocolo de Gestão — v1", url: "#", tipo: "pdf" },
        ],
      },
      {
        nome: "Normas de gestão – estrutura e funcionamento",
        segs: [
          { tipo: "previsto",      de: 2,   ate: 6.5 },
          { tipo: "nao_realizado", de: 6.5, ate: 7.3 },
          { tipo: "realizado",     de: 7.3, ate: 8.0 },
          { tipo: "realizado",     de: 10,  ate: 15.8 },
        ],
        reunioes: [
          { data: "18/10/2025", descricao: "Apresentação das normas de gestão", gravacao: "https://drive.google.com" },
        ],
        documentos: [
          { nome: "Normas de Gestão — Estrutura e Funcionamento", url: "#", tipo: "pdf" },
          { nome: "Organograma Funcional 2025", url: "#", tipo: "slides" },
        ],
      },
      {
        nome: "Regimento interno do conselho",
        segs: [
          { tipo: "previsto",      de: 2,   ate: 5.5  },
          { tipo: "realizado",     de: 5.5, ate: 7.7  },
          { tipo: "nao_realizado", de: 7.7, ate: 10.5 },
        ],
        documentos: [
          { nome: "Regimento Interno do Conselho de Administração v1", url: "#", tipo: "pdf" },
        ],
      },
    ],
  },
  {
    nome: "3) Conselho de Administração",
    atividades: [
      {
        nome: "Operacionalização e funcionamento do Conselho",
        segs: [
          { tipo: "realizado",     de: 4,   ate: 6.2 },
          { tipo: "previsto",      de: 6.2, ate: 7.2 },
          { tipo: "nao_realizado", de: 7.2, ate: 8.0 },
        ],
        reunioes: [
          { data: "05/07/2025", descricao: "1ª Reunião do Conselho de Administração", gravacao: "https://drive.google.com" },
          { data: "02/08/2025", descricao: "2ª Reunião do Conselho de Administração", gravacao: "https://drive.google.com" },
          { data: "06/09/2025", descricao: "3ª Reunião do Conselho de Administração" },
        ],
        documentos: [
          { nome: "Ata — 1ª Reunião do CAD", url: "#", tipo: "pdf" },
          { nome: "Ata — 2ª Reunião do CAD", url: "#", tipo: "pdf" },
        ],
      },
      {
        nome: "Definição dos indicadores de performance",
        segs: [
          { tipo: "realizado", de: 4,   ate: 6.2 },
          { tipo: "andamento", de: 6.2, ate: 7.0 },
          { tipo: "nao_realizado", de: 7.0, ate: 7.7 },
        ],
        documentos: [
          { nome: "Dashboard de Indicadores — v1", url: "#", tipo: "planilha" },
        ],
      },
      {
        nome: "Ferramentas: Sumário Executivo e Calendário Anual",
        segs: [
          { tipo: "previsto",  de: 5, ate: 6   },
          { tipo: "realizado", de: 6, ate: 7.5 },
        ],
        documentos: [
          { nome: "Sumário Executivo Q3/2025", url: "#", tipo: "slides" },
          { nome: "Calendário Anual do Conselho 2025–2026", url: "#", tipo: "planilha" },
        ],
      },
    ],
  },
  {
    nome: "4) Sucessão",
    atividades: [
      {
        nome: "Assessments dos Herdeiros e Sucessores – realizado somente com os sócios",
        segs: [
          { tipo: "realizado", de: 2, ate: 3.5 },
          { tipo: "previsto",  de: 6, ate: 7.5 },
        ],
        reunioes: [
          { data: "20/05/2025", descricao: "Sessão de Assessment — Grupo 1", gravacao: "https://drive.google.com" },
          { data: "28/05/2025", descricao: "Sessão de Assessment — Grupo 2", gravacao: "https://drive.google.com" },
          { data: "04/06/2025", descricao: "Devolutiva individual dos assessments" },
        ],
        documentos: [
          { nome: "Relatório de Assessment dos Sucessores", url: "#", tipo: "pdf" },
        ],
      },
      {
        nome: "Plano de Desenvolvimento Individual - PDI",
        segs: [
          { tipo: "nao_realizado", de: 5, ate: 6    },
          { tipo: "previsto",      de: 6, ate: 8    },
          { tipo: "nao_realizado", de: 8, ate: 10.5 },
        ],
        documentos: [
          { nome: "Template PDI — Sucessores", url: "#", tipo: "planilha" },
        ],
      },
      {
        nome: "Acompanhamento dos PDI - Etapas de evolução no CAD",
        segs: [
          { tipo: "nao_realizado", de: 5, ate: 6    },
          { tipo: "previsto",      de: 6, ate: 8    },
          { tipo: "nao_realizado", de: 8, ate: 10.5 },
        ],
      },
    ],
  },
]

const LEGENDA: { tipo: SegTipo; label: string }[] = [
  { tipo: "previsto",      label: "Previsto" },
  { tipo: "realizado",     label: "Realizado" },
  { tipo: "andamento",     label: "Em andamento" },
  { tipo: "atencao",       label: "Atenção" },
  { tipo: "nao_realizado", label: "Não realizado" },
]

// ── Ícone por tipo de documento ──────────────────────────────────
function DocIcon({ tipo }: { tipo?: Documento["tipo"] }) {
  if (tipo === "planilha")  return <FileSpreadsheet size={14} className="text-green-600 shrink-0" />
  if (tipo === "slides")    return <Presentation    size={14} className="text-orange-500 shrink-0" />
  if (tipo === "link")      return <LinkIcon         size={14} className="text-blue-500 shrink-0"  />
  return                           <FileText         size={14} className="text-red-500 shrink-0"   />
}

// ── Painel de detalhes ───────────────────────────────────────────
function AtivDetalhes({ sel }: { sel: Selecionado }) {
  const { ativ, faseName } = sel
  const statusSet = [...new Set(ativ.segs.map((s) => s.tipo))]

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <SheetHeader className="px-5 pt-5 pb-4 border-b border-border">
        <p className="text-[10px] text-muted-foreground font-medium mb-1">{faseName}</p>
        <SheetTitle className="text-sm leading-snug">{ativ.nome}</SheetTitle>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {statusSet.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{
                background: s === "previsto" ? "#e8eef6" : s === "realizado" ? "#e8f5e9" : s === "andamento" ? "#e3f2fd" : s === "atencao" ? "#fff8e1" : "#f0f0f0",
                color:      s === "previsto" ? "#1B3561" : s === "realizado" ? "#2e7d32" : s === "andamento" ? "#1565c0" : s === "atencao" ? "#e65100" : "#555",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{ background: s === "previsto" ? "#1B3561" : s === "realizado" ? "#4CAF50" : s === "andamento" ? "#42A5F5" : s === "atencao" ? "#FFC107" : "#BBBBBB" }}
              />
              {SEG_LABEL[s]}
            </span>
          ))}
        </div>
      </SheetHeader>

      <div className="flex-1 p-5 space-y-5">

        {/* Reuniões */}
        {ativ.reunioes && ativ.reunioes.length > 0 && (
          <div>
            <p className="text-xs font-semibold mb-2.5 flex items-center gap-1.5">
              <Calendar size={13} className="text-primary" />
              Reuniões
              <span className="text-[10px] font-normal text-muted-foreground">({ativ.reunioes.length})</span>
            </p>
            <div className="space-y-2">
              {ativ.reunioes.map((r, i) => (
                <div key={i} className="rounded-lg border border-border p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-foreground flex items-center gap-1.5">
                      <Calendar size={11} className="text-muted-foreground" />
                      {r.data}
                    </span>
                    {r.gravacao && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-[11px] px-2 text-primary gap-1"
                        onClick={() => window.open(r.gravacao, "_blank")}
                      >
                        <Video size={11} /> Gravação
                        <ExternalLink size={9} />
                      </Button>
                    )}
                  </div>
                  {r.descricao && (
                    <p className="text-[11px] text-muted-foreground">{r.descricao}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documentos */}
        {ativ.documentos && ativ.documentos.length > 0 && (
          <div>
            <p className="text-xs font-semibold mb-2.5 flex items-center gap-1.5">
              <FileText size={13} className="text-primary" />
              Documentos
              <span className="text-[10px] font-normal text-muted-foreground">({ativ.documentos.length})</span>
            </p>
            <div className="space-y-2">
              {ativ.documentos.map((doc, i) => (
                <div key={i} className="rounded-lg border border-border p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <DocIcon tipo={doc.tipo} />
                    <span className="text-[11px] font-medium truncate">{doc.nome}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-6 text-[11px] px-2 shrink-0"
                    onClick={() => window.open(doc.url, "_blank")}
                  >
                    <ExternalLink size={10} /> Ver
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!ativ.reunioes?.length && !ativ.documentos?.length && (
          <div className="py-8 text-center">
            <p className="text-xs text-muted-foreground">Nenhuma reunião ou documento registrado.</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Sub-componentes do Gantt ─────────────────────────────────────
function Grid() {
  return (
    <>
      {Array.from({ length: N + 1 }, (_, i) => (
        <div
          key={i}
          className="absolute inset-y-0 pointer-events-none"
          style={{ left: p(i), borderLeft: "1px solid #e5e7eb" }}
        />
      ))}
    </>
  )
}

function HojeMarker() {
  return (
    <div
      className="absolute inset-y-0 w-0.5 bg-black z-10 pointer-events-none"
      style={{ left: p(TODAY_IDX) }}
    />
  )
}

// ── Tipos de progresso do Kanban ─────────────────────────────────
type PhaseStats = { faseNum: number; nome: string; total: number; concluido: number }

// ── Componente principal ─────────────────────────────────────────
export function CronogramaGantt({ title = "Cronograma do Projeto", phaseStats }: { fases?: Fase[]; title?: string; phaseStats?: PhaseStats[] }) {
  const [sel, setSel] = useState<Selecionado | null>(null)
  const ganttContentRef = useRef<HTMLDivElement>(null)

  async function handleExportPng() {
    if (!ganttContentRef.current) return
    try {
      const { default: html2canvas } = await import("html2canvas")
      const canvas = await html2canvas(ganttContentRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
        logging: false,
      })
      const link = document.createElement("a")
      link.download = "cronograma-projeto.png"
      link.href = canvas.toDataURL("image/png")
      link.click()
    } catch (e) {
      console.error("Erro ao exportar PNG:", e)
    }
  }

  async function handleExportExcel() {
    try {
      const XLSX = await import("xlsx")
      const cronRows: (string | number)[][] = [
        ["Fase", "Atividade", "Status", "Início", "Fim"],
      ]
      PLANO.forEach(fase => {
        fase.atividades.forEach(ativ => {
          ativ.segs.forEach(seg => {
            const deLabel  = ALL_MONTHS[Math.floor(seg.de)]  ?? `M${Math.floor(seg.de)}`
            const ateLabel = ALL_MONTHS[Math.min(Math.floor(seg.ate), ALL_MONTHS.length - 1)] ?? `M${Math.floor(seg.ate)}`
            cronRows.push([fase.nome, ativ.nome, SEG_LABEL[seg.tipo], deLabel, ateLabel])
          })
        })
      })
      const reuRows: string[][] = [["Fase", "Atividade", "Data", "Descrição", "Link da Gravação"]]
      PLANO.forEach(fase => {
        fase.atividades.forEach(ativ => {
          ;(ativ.reunioes ?? []).forEach(r => {
            reuRows.push([fase.nome, ativ.nome, r.data, r.descricao ?? "", r.gravacao ?? ""])
          })
        })
      })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(cronRows), "Cronograma")
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(reuRows), "Reuniões")
      XLSX.writeFile(wb, "cronograma-projeto.xlsx")
    } catch (e) {
      console.error("Erro ao exportar planilha:", e)
    }
  }

  // Mapeamento faseNum (1-5) → índice PLANO (0-3) pelo número na string "N) ..."
  const getPhaseStatsForPlano = (faseNome: string): PhaseStats | undefined => {
    if (!phaseStats) return undefined
    const match = faseNome.match(/^(\d+)/)
    if (!match) return undefined
    const num = parseInt(match[1])
    return phaseStats.find(s => s.faseNum === num)
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">{title}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPng}
              className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground border border-border rounded-md px-2 py-1 hover:bg-secondary/50 transition-colors"
              title="Exportar imagem PNG do gráfico"
            >
              <Download size={11} /> PNG
            </button>
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground border border-border rounded-md px-2 py-1 hover:bg-secondary/50 transition-colors"
              title="Exportar dados em planilha Excel"
            >
              <FileSpreadsheet size={11} /> Planilha
            </button>
            <span className="text-xs text-muted-foreground">2025 – 2026</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div style={{ minWidth: 700 }} ref={ganttContentRef}>

            {/* Header */}
            <div className="flex border-b border-gray-300 bg-gray-50 text-[10px] font-medium text-gray-600 select-none">
              <div
                className="shrink-0 border-r border-gray-300 px-3 py-2 text-[11px] font-semibold flex items-center"
                style={{ width: LABEL_W }}
              >
                Etapas / Atividades
              </div>
              <div className="flex-1 flex flex-col">
                <div className="flex border-b border-gray-200">
                  <div
                    className="text-center py-0.5 border-r border-gray-200 font-semibold"
                    style={{ width: `${(10 / 16) * 100}%` }}
                  >
                    2025
                  </div>
                  <div className="flex-1 text-center py-0.5 font-semibold">2026</div>
                </div>
                <div className="flex">
                  {ALL_MONTHS.map((m, i) => (
                    <div key={i} className="flex-1 text-center py-0.5 border-r border-gray-100 last:border-r-0 text-[9px]">
                      {m}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Body */}
            {PLANO.map((fase) => {
              const stats = getPhaseStatsForPlano(fase.nome)
              const pct   = stats && stats.total > 0 ? Math.round((stats.concluido / stats.total) * 100) : null
              return (
              <div key={fase.nome}>

                {/* Cabeçalho da fase */}
                <div className="flex" style={{ background: "#1B3561" }}>
                  <div className="shrink-0 px-3 py-1.5 text-white text-[11px] font-bold flex items-center justify-between" style={{ width: LABEL_W }}>
                    <span>{fase.nome}</span>
                    {pct !== null && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="w-16 h-1.5 rounded-full bg-white/20 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${pct}%`, background: pct === 100 ? "#4CAF50" : "#42A5F5" }}
                          />
                        </div>
                        <span className="text-[9px] font-normal text-white/80">
                          {stats!.concluido}/{stats!.total}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 relative" style={{ height: 30 }}>
                    <Grid />
                    <HojeMarker />
                  </div>
                </div>

                {/* Atividades */}
                {fase.atividades.map((at) => {
                  const hasDetails = !!(at.reunioes?.length || at.documentos?.length)
                  return (
                    <div
                      key={at.nome}
                      className={`flex items-stretch border-b border-gray-100 transition-colors ${hasDetails ? "cursor-pointer hover:bg-blue-50/40" : ""}`}
                      onClick={() => hasDetails && setSel({ ativ: at, faseName: fase.nome })}
                      title={hasDetails ? "Clique para ver detalhes" : undefined}
                    >
                      <div
                        className="shrink-0 px-3 py-1 text-[10px] text-gray-700 border-r border-gray-200 flex items-center gap-1"
                        style={{ width: LABEL_W }}
                      >
                        <span className="text-gray-400 shrink-0">•</span>
                        <span className="leading-snug flex-1">{at.nome}</span>
                        {hasDetails && (
                          <span className="shrink-0 text-[8px] text-primary/60 font-medium">›</span>
                        )}
                      </div>
                      <div className="flex-1 relative" style={{ height: 26 }}>
                        <Grid />
                        <HojeMarker />
                        {at.segs.map((seg, i) => (
                          <div
                            key={i}
                            className="absolute rounded-[3px]"
                            style={{
                              top: 4,
                              bottom: 4,
                              left:  `${(seg.de  / N) * 100}%`,
                              width: `${((seg.ate - seg.de) / N) * 100}%`,
                              ...BAR[seg.tipo],
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )})}

            {/* Legenda */}
            <div className="flex items-center gap-5 px-4 py-3 border-t border-gray-200 bg-gray-50 flex-wrap">
              <span className="text-[10px] font-semibold text-gray-600 italic">Legenda:</span>
              {LEGENDA.map(({ tipo, label }) => (
                <div key={tipo} className="flex items-center gap-1.5">
                  <div className="w-7 h-3 rounded-[2px]" style={BAR[tipo]} />
                  <span className="text-[10px] text-gray-600">{label}</span>
                </div>
              ))}
              <span className="text-[10px] text-gray-400 ml-auto">Clique em uma atividade para ver detalhes</span>
            </div>

          </div>
        </div>
      </Card>

      {/* Sheet de detalhes */}
      <Sheet open={!!sel} onOpenChange={(open) => { if (!open) setSel(null) }}>
        <SheetContent side="right" className="p-0 w-[400px] sm:max-w-[400px]">
          {sel && <AtivDetalhes sel={sel} />}
        </SheetContent>
      </Sheet>
    </>
  )
}
