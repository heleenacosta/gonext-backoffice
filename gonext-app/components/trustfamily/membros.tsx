import { useState } from "react"
import { cn } from "@/lib/utils"
import { PageHeader, StatusPill, PersonAvatar, ActionLink, StatTile } from "@/components/governance"

type Membro = {
  id: number
  nome: string
  papel: string
  tipo: "Familiar" | "Independente" | "Gestão"
  desde: string
  contato: string
  status: string
}

const membros: Membro[] = [
  { id: 1, nome: "Eduardo Vianello Neto", papel: "Presidente do Conselho", tipo: "Familiar", desde: "jan 2018", contato: "eduardo@vianello.com.br", status: "Ativo" },
  { id: 2, nome: "Mariana Vianello Costa", papel: "Conselheira", tipo: "Familiar", desde: "jan 2018", contato: "mariana@vianello.com.br", status: "Ativa" },
  { id: 3, nome: "Rafael Vianello", papel: "Conselheiro", tipo: "Familiar", desde: "mar 2020", contato: "rafael@vianello.com.br", status: "Ativo" },
  { id: 4, nome: "Dr. André Camargo", papel: "Conselheiro Independente", tipo: "Independente", desde: "jan 2022", contato: "andre.camargo@conselho.com.br", status: "Ativo" },
  { id: 5, nome: "Profa. Lucia Ferreira", papel: "Conselheira Independente", tipo: "Independente", desde: "jun 2023", contato: "lucia.ferreira@esg.com.br", status: "Ativa" },
  { id: 6, nome: "Carlos Mendes", papel: "Conselheiro Independente", tipo: "Independente", desde: "jan 2022", contato: "carlos.mendes@conselho.com.br", status: "Ativo" },
  { id: 7, nome: "Dra. Patricia Alvarez", papel: "Secretária Geral", tipo: "Gestão", desde: "mai 2019", contato: "patricia.alvarez@vianello.com.br", status: "Ativa" },
]

const filtros = ["Todos", "Familiar", "Independente", "Gestão"] as const

const tipoTone: Record<Membro["tipo"], string> = {
  Familiar: "bg-primary/8 text-primary",
  Independente: "bg-sky-50 text-sky-700",
  Gestão: "bg-muted text-muted-foreground",
}

export function MembrosPage() {
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>("Todos")
  const lista = membros.filter((m) => filtro === "Todos" || m.tipo === filtro)

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <PageHeader
        title="Membros"
        subtitle="Conselheiros e gestores do Grupo Vianello."
        action={<ActionLink plus>Convidar membro</ActionLink>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile value="7" label="Membros ativos" hint="Conselho e gestão" />
        <StatTile value="3" label="Familiares" hint="3ª geração" />
        <StatTile value="3" label="Independentes" hint="Conselheiros externos" />
        <StatTile value="8,2" label="Anos de mandato" hint="Média do Conselho" />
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
        {lista.map((m, i) => (
          <div
            key={m.id}
            className={cn(
              "flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/40",
              i > 0 && "border-t border-border"
            )}
          >
            <PersonAvatar name={m.nome} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{m.nome}</p>
              <p className="truncate text-xs text-muted-foreground">{m.contato}</p>
            </div>
            <div className="hidden w-44 sm:block">
              <p className="text-sm">{m.papel}</p>
              <p className="text-xs text-muted-foreground tabular-nums">desde {m.desde}</p>
            </div>
            <span
              className={cn(
                "hidden rounded-full px-2 py-0.5 text-[11px] font-medium md:inline-flex",
                tipoTone[m.tipo]
              )}
            >
              {m.tipo}
            </span>
            <div className="w-16 text-right">
              <StatusPill status={m.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
