"use client"
import { cn } from "@/lib/utils"
import type React from "react"

export type BarTipo = "previsto" | "realizado" | "andamento" | "atencao" | "nao_realizado"

export interface GanttBar {
  de: number   // month index (0-based, inclusive)
  ate: number  // month index (0-based, inclusive)
  tipo: BarTipo
}

export interface GanttRow {
  id?: string
  label: string
  bars: GanttBar[]
}

export interface GanttGroup {
  titulo: string
  rows: GanttRow[]
}

interface GanttChartProps {
  grupos: GanttGroup[]
  meses: string[]
  anoBoundaries: { idx: number; label: string }[]
  hoje?: number
  selectedRowId?: string | null
  onRowClick?: (id: string) => void
}

const HATCH_STYLE: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(-45deg, #9ca3af 0, #9ca3af 1.5px, transparent 0, transparent 50%)",
  backgroundSize: "8px 8px",
  border: "1px solid #9ca3af",
}

function barStyle(tipo: BarTipo): React.CSSProperties {
  switch (tipo) {
    case "previsto":      return HATCH_STYLE
    case "realizado":     return { backgroundColor: "#4ade80" }
    case "andamento":     return { backgroundColor: "#38bdf8" }
    case "atencao":       return { backgroundColor: "#fbbf24" }
    case "nao_realizado": return { backgroundColor: "#d1d5db" }
  }
}

const LEGENDA: { tipo: BarTipo; label: string }[] = [
  { tipo: "previsto",      label: "Previsto" },
  { tipo: "realizado",     label: "Realizado" },
  { tipo: "andamento",     label: "Em andamento" },
  { tipo: "atencao",       label: "Atenção" },
  { tipo: "nao_realizado", label: "Não realizado" },
]

const LABEL_W = 200

export function GanttChart({ grupos, meses, anoBoundaries, hoje, selectedRowId, onRowClick }: GanttChartProps) {
  const total = meses.length

  return (
    <div className="w-full overflow-x-auto">
      <div style={{ minWidth: 720 }}>

        {/* ── Header ──────────────────────────────────────────────── */}
        <div className="flex border-b border-border text-[10px] text-muted-foreground">
          {/* Label col */}
          <div
            className="shrink-0 border-r border-border bg-muted/20"
            style={{ width: LABEL_W }}
          >
            <div className="px-3 py-2 text-[10px] font-semibold text-muted-foreground">
              Etapas / Atividades
            </div>
          </div>

          {/* Chart col */}
          <div className="flex-1">
            {/* Year row */}
            <div className="flex border-b border-border">
              {anoBoundaries.map(({ idx, label }, i) => {
                const nextIdx = anoBoundaries[i + 1]?.idx ?? total
                const span = nextIdx - idx
                return (
                  <div
                    key={label}
                    className="text-center font-bold text-[11px] text-foreground/70 py-1 border-l border-border/50 first:border-l-0"
                    style={{ width: `${(span / total) * 100}%` }}
                  >
                    {label}
                  </div>
                )
              })}
            </div>

            {/* Month row */}
            <div className="flex">
              {meses.map((m, i) => (
                <div
                  key={i}
                  className="text-center text-[9px] py-1 border-l border-border/30 first:border-l-0"
                  style={{ width: `${(1 / total) * 100}%` }}
                >
                  {m}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Rows ────────────────────────────────────────────────── */}
        {grupos.map((grupo) => (
          <div key={grupo.titulo}>

            {/* Group header */}
            <div className="flex border-b border-border bg-[#003D66]/5">
              <div
                className="shrink-0 flex items-center px-3 py-2 border-r border-border"
                style={{ width: LABEL_W }}
              >
                <span className="text-[11px] font-bold text-[#003D66]">{grupo.titulo}</span>
              </div>
              <div className="flex-1 relative h-8">
                {meses.map((_, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0 border-l border-border/20"
                    style={{ left: `${(i / total) * 100}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Task rows */}
            {grupo.rows.map((row, ri) => {
              const isSelected = row.id && selectedRowId === row.id
              return (
              <div
                key={ri}
                className={cn(
                  "flex border-b border-border transition-colors",
                  onRowClick && row.id ? "cursor-pointer" : "",
                  isSelected ? "bg-primary/5" : "hover:bg-accent/10",
                )}
                onClick={() => row.id && onRowClick?.(row.id)}
              >
                {/* Label */}
                <div
                  className={cn(
                    "shrink-0 flex items-center px-3 border-r transition-colors",
                    isSelected ? "border-primary/30" : "border-border",
                  )}
                  style={{ width: LABEL_W }}
                >
                  {isSelected && (
                    <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-primary rounded-r" />
                  )}
                  <span className={cn(
                    "text-[10px] leading-tight py-2",
                    isSelected ? "text-primary font-semibold" : "text-foreground/60",
                  )}>
                    • {row.label}
                  </span>
                </div>

                {/* Chart area */}
                <div className="flex-1 relative h-10">
                  {/* Month grid */}
                  {meses.map((_, i) => (
                    <div
                      key={i}
                      className="absolute top-0 bottom-0 border-l border-border/20"
                      style={{ left: `${(i / total) * 100}%` }}
                    />
                  ))}

                  {/* Today line */}
                  {hoje !== undefined && (
                    <div
                      className="absolute top-0 bottom-0 z-20"
                      style={{
                        left: `${(hoje / total) * 100}%`,
                        width: "2px",
                        backgroundColor: "#003D66",
                      }}
                    />
                  )}

                  {/* Bars — previsto rendered first (below) */}
                  {[...row.bars]
                    .sort((a, b) =>
                      a.tipo === "previsto" ? -1 : b.tipo === "previsto" ? 1 : 0
                    )
                    .map((bar, bi) => {
                      const left = (bar.de / total) * 100
                      const width = ((bar.ate - bar.de + 1) / total) * 100
                      return (
                        <div
                          key={bi}
                          className="absolute top-1/2 -translate-y-1/2 rounded-[3px]"
                          style={{
                            left: `${left}%`,
                            width: `${width}%`,
                            height: 18,
                            zIndex: bar.tipo === "previsto" ? 1 : 2,
                            ...barStyle(bar.tipo),
                          }}
                        />
                      )
                    })}
                </div>
              </div>
            )})}
          </div>
        ))}

        {/* ── Legend ──────────────────────────────────────────────── */}
        <div className="flex items-center gap-5 px-4 py-3 border-t border-border bg-muted/20 flex-wrap">
          <span className="text-[10px] font-medium text-muted-foreground italic">Legenda:</span>
          {LEGENDA.map(({ tipo, label }) => (
            <span key={tipo} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span
                className="inline-block rounded-[2px]"
                style={{ height: 12, width: 24, ...barStyle(tipo) }}
              />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
