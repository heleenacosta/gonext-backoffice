import { cn } from "@/lib/utils"
import { PageHeader, StatusPill, ActionLink, Section, StatTile } from "@/components/governance"

type Ata = {
  id: number
  reuniao: string
  data: string
  redatora: string
  deliberacoes: number
  status: string
}

type Deliberacao = {
  id: number
  descricao: string
  origem: string
  responsavel: string
  prazo: string
  status: "Em andamento" | "Atrasada" | "Concluída"
}

const atas: Ata[] = [
  { id: 1, reuniao: "Ata RO Mai/2026", data: "22 mai 2026", redatora: "Dra. Patricia Alvarez", deliberacoes: 4, status: "Aprovada" },
  { id: 2, reuniao: "Ata RE Abr/2026", data: "15 abr 2026", redatora: "Dra. Patricia Alvarez", deliberacoes: 2, status: "Aprovada" },
  { id: 3, reuniao: "Ata RO Mar/2026", data: "28 mar 2026", redatora: "Dra. Patricia Alvarez", deliberacoes: 6, status: "Aprovada" },
  { id: 4, reuniao: "Ata RE Fev/2026", data: "14 fev 2026", redatora: "Dra. Patricia Alvarez", deliberacoes: 3, status: "Aprovada" },
  { id: 5, reuniao: "Ata RO Jan/2026", data: "31 jan 2026", redatora: "Dra. Patricia Alvarez", deliberacoes: 5, status: "Aprovada" },
  { id: 6, reuniao: "Ata RO Dez/2025", data: "20 dez 2025", redatora: "Dra. Patricia Alvarez", deliberacoes: 4, status: "Aprovada" },
]

const deliberacoes: Deliberacao[] = [
  { id: 1, descricao: "Revisar Política de Dividendos para aprovação em jun/26", origem: "RO Mai/26", responsavel: "Carlos Mendes", prazo: "30 jun 2026", status: "Em andamento" },
  { id: 2, descricao: "Contratar assessoria jurídica para due diligence LogVia", origem: "RE Fev/26", responsavel: "Dr. André Camargo", prazo: "30 mai 2026", status: "Atrasada" },
  { id: 3, descricao: "Implementar programa Academia de Herdeiros", origem: "RO Mar/26", responsavel: "Mariana Vianello Costa", prazo: "31 jul 2026", status: "Em andamento" },
  { id: 4, descricao: "Aprovar relatório ESG para publicação", origem: "Comitê ESG", responsavel: "Profa. Lucia Ferreira", prazo: "15 jun 2026", status: "Em andamento" },
]

export function AtasPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-9">
      <PageHeader
        title="Atas e Deliberações"
        subtitle="Registro formal das reuniões e acompanhamento das decisões."
        action={<ActionLink plus>Nova ata</ActionLink>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile value="6" label="Atas" hint="Aprovadas no período" />
        <StatTile value="24" label="Deliberações" hint="Registradas em 2026" />
        <StatTile value="4" label="Em aberto" hint="Aguardam cumprimento" />
        <StatTile value="1" label="Atrasada" hint="Due diligence LogVia" />
      </div>

      <Section title="Atas aprovadas">
        <div className="overflow-hidden rounded-lg border border-border">
          {atas.map((a, i) => (
            <div
              key={a.id}
              className={cn(
                "flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/40",
                i > 0 && "border-t border-border"
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{a.reuniao}</p>
                <p className="text-xs text-muted-foreground">
                  {a.redatora} · {a.deliberacoes} deliberações
                </p>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">{a.data}</span>
              <StatusPill status={a.status} />
              <ActionLink>Abrir</ActionLink>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Deliberações em aberto"
        meta={<span className="text-xs text-muted-foreground">4 pendentes · 1 atrasada</span>}
      >
        <div className="space-y-2">
          {deliberacoes.map((d) => (
            <div
              key={d.id}
              className="rounded-lg border border-border px-4 py-3.5 transition-colors hover:bg-muted/40"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm">{d.descricao}</p>
                <StatusPill status={d.status} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <span>{d.origem}</span>
                <span className="text-border">·</span>
                <span>{d.responsavel}</span>
                <span className="text-border">·</span>
                <span className="tabular-nums">Prazo {d.prazo}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
