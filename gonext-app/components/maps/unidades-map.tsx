"use client"
import type { ReactNode } from "react"
import brasilMap from "@svg-maps/brazil"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { nivelFromScore, type Unidade } from "@/lib/governanca"

// ── Mapa de unidades (mapa real do Brasil por estado) ────────────
export function UnidadesMap({
  unidades,
  selected,
  onSelect,
  title = "Unidades",
  subtitle = "Nível de governança por unidade — clique para selecionar",
  rightAction,
}: {
  unidades: Unidade[]
  selected: Unidade | null
  onSelect: (u: Unidade) => void
  title?: string
  subtitle?: string
  rightAction?: ReactNode
}) {
  const byUf = new Map(unidades.map((u) => [u.uf.toLowerCase(), u]))

  return (
    <Card className="overflow-hidden">
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
        {rightAction}
      </div>
      <div className="p-5 grid grid-cols-2 gap-6 items-center">
        <div className="mx-auto w-full max-w-[260px]">
          <svg viewBox={brasilMap.viewBox} className="w-full h-auto">
            {brasilMap.locations.map((loc) => {
              const unidade = byUf.get(loc.id)
              const isSelected = selected?.uf.toLowerCase() === loc.id
              if (!unidade) {
                return (
                  <path
                    key={loc.id}
                    d={loc.path}
                    fill="#F0F0F4"
                    stroke="var(--card)"
                    strokeWidth={1.5}
                  />
                )
              }
              const nivel = nivelFromScore(unidade.score)
              return (
                <path
                  key={loc.id}
                  d={loc.path}
                  fill={nivel.cor}
                  stroke={isSelected ? "var(--primary)" : "var(--card)"}
                  strokeWidth={isSelected ? 3 : 1.5}
                  className="cursor-pointer transition-opacity hover:opacity-80"
                  onClick={() => onSelect(unidade)}
                >
                  <title>{`${unidade.nome} · ${unidade.score}% · ${nivel.nome}`}</title>
                </path>
              )
            })}
          </svg>
        </div>
        <div className="space-y-1.5">
          {unidades.map((u) => {
            const nivel = nivelFromScore(u.score)
            const isSelected = selected?.uf === u.uf
            return (
              <button
                key={u.uf}
                onClick={() => onSelect(u)}
                className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                  isSelected ? "bg-secondary/60 ring-1 ring-primary/30" : "hover:bg-secondary/30"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-3 h-3 rounded-sm shrink-0" style={{ background: nivel.cor }} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{u.nome}</p>
                    <p className="text-[10px] text-muted-foreground">{u.uf}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 pl-2">
                  <p className="text-xs font-bold">{u.score}%</p>
                  <Badge variant="gray" className="text-[9px]">{nivel.nome}</Badge>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
