import { useState } from "react"
import { cn } from "@/lib/utils"
import { PageHeader, StatusPill, ActionLink, StatTile } from "@/components/governance"

type Status = "Agendada" | "Concluída" | "Cancelada"

type Reuniao = {
  id: number
  data: string
  tipo: string
  pauta: string
  presentes: number
  total: number
  status: Status
}

const reunioes: Reuniao[] = [
  { id: 1, data: "3 jun 2026, 14h00", tipo: "Ordinária", pauta: "Distribuição de Resultados", presentes: 7, total: 7, status: "Agendada" },
  { id: 2, data: "11 jun 2026, 10h00", tipo: "Comitê de Gestão", pauta: "Revisão do PDGC", presentes: 4, total: 7, status: "Agendada" },
  { id: 3, data: "18 jun 2026, 09h30", tipo: "Comitê ESG", pauta: "Relatório Anual ESG", presentes: 3, total: 7, status: "Agendada" },
  { id: 4, data: "9 jul 2026, 14h00", tipo: "Comitê de Sucessão", pauta: "Plano de Sucessão v2", presentes: 5, total: 7, status: "Agendada" },
  { id: 5, data: "22 mai 2026, 14h00", tipo: "Ordinária", pauta: "Resultados Q1", presentes: 7, total: 7, status: "Concluída" },
  { id: 6, data: "15 abr 2026, 15h00", tipo: "Extraordinária", pauta: "Aprovação Acordo de Sócios v3", presentes: 7, total: 7, status: "Concluída" },
  { id: 7, data: "27 mar 2026, 14h00", tipo: "Ordinária", pauta: "Orçamento 2026", presentes: 6, total: 7, status: "Concluída" },
  { id: 8, data: "14 fev 2026, 14h00", tipo: "Extraordinária", pauta: "Aquisição LogVia S.A.", presentes: 7, total: 7, status: "Concluída" },
]

const filtros = ["Todas", "Próximas", "Concluídas"] as const

export function ReunioesPage() {
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>("Todas")

  const lista = reunioes.filter((r) => {
    if (filtro === "Próximas") return r.status === "Agendada"
    if (filtro === "Concluídas") return r.status === "Concluída"
    return true
  })

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <PageHeader
        title="Reuniões de Conselho"
        subtitle="Encontros dos órgãos de governança do Grupo Vianello."
        action={<ActionLink plus>Nova reunião</ActionLink>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile value="3 jun" label="Próxima reunião" hint="RO do Conselho" />
        <StatTile value="94%" label="Presença média" hint="Últimos 12 meses" />
        <StatTile value="12" label="Reuniões" hint="No ano de 2026" />
        <StatTile value="4" label="Comitês ativos" hint="Gestão, ESG, Sucessão" />
      </div>

      <div className="flex items-center gap-1">
        {filtros.map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={cn(
              "rounded-full px-3 py-1 text-[13px] transition-colors",
              filtro === f
                ? "bg-primary/8 font-medium text-primary"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2.5 font-medium">Data</th>
              <th className="px-4 py-2.5 font-medium">Tipo</th>
              <th className="px-4 py-2.5 font-medium">Pauta</th>
              <th className="px-4 py-2.5 font-medium">Presença</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((r, i) => (
              <tr
                key={r.id}
                className={cn(
                  "transition-colors hover:bg-muted/40",
                  i > 0 && "border-t border-border"
                )}
              >
                <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">{r.data}</td>
                <td className="px-4 py-3.5 text-muted-foreground">{r.tipo}</td>
                <td className="px-4 py-3.5">{r.pauta}</td>
                <td className="px-4 py-3.5 text-muted-foreground tabular-nums">
                  {r.presentes}/{r.total}
                </td>
                <td className="px-4 py-3.5">
                  <StatusPill status={r.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
