import { useState } from "react"
import { cn } from "@/lib/utils"
import { FileText, ShieldCheck, Lock, Search } from "lucide-react"
import { PageHeader, StatusPill, ActionLink, Section, StatTile } from "@/components/governance"

type Documento = {
  id: number
  name: string
  categoria: string
  date: string
  responsavel: string
  status: string
}

const organizacional: Documento[] = [
  { id: 1, name: "Ata RO Maio 2026", categoria: "Ata", date: "22 mai 2026", responsavel: "Dra. Patricia Alvarez", status: "Assinada" },
  { id: 2, name: "Acordo de Sócios v3", categoria: "Acordo", date: "15 mai 2026", responsavel: "Dr. André Camargo", status: "Pendente assinatura" },
  { id: 3, name: "PDGC 2026-2028", categoria: "Estratégia", date: "2 mai 2026", responsavel: "Eduardo Vianello Neto", status: "Assinado" },
  { id: 4, name: "Regimento do Conselho v4", categoria: "Regimento", date: "10 jan 2026", responsavel: "Dra. Patricia Alvarez", status: "Assinado" },
  { id: 5, name: "Política de Dividendos 2026", categoria: "Política", date: "18 abr 2026", responsavel: "Carlos Mendes", status: "Em revisão" },
  { id: 6, name: "Ata RE Aquisição LogVia", categoria: "Ata", date: "14 fev 2026", responsavel: "Dra. Patricia Alvarez", status: "Assinada" },
  { id: 7, name: "Relatório ESG 2025", categoria: "Relatório", date: "3 mar 2026", responsavel: "Profa. Lucia Ferreira", status: "Assinado" },
  { id: 8, name: "Acordo de Família v2", categoria: "Acordo", date: "20 dez 2025", responsavel: "Eduardo Vianello Neto", status: "Assinado" },
  { id: 9, name: "Matriz de Prioridades do Conselho", categoria: "Ferramenta", date: "5 jan 2026", responsavel: "Dr. André Camargo", status: "Atual" },
  { id: 10, name: "Avaliação de Desempenho 2025", categoria: "Avaliação", date: "15 jan 2026", responsavel: "Dra. Patricia Alvarez", status: "Assinada" },
]

const privado: Documento[] = [
  { id: 11, name: "PDI Eduardo Vianello 2026", categoria: "Desenvolvimento", date: "1 fev 2026", responsavel: "Eduardo Vianello Neto", status: "Privado" },
  { id: 12, name: "Declaração de Conflito de Interesses", categoria: "Compliance", date: "5 jan 2026", responsavel: "Eduardo Vianello Neto", status: "Privado" },
]

function DocRows({ docs }: { docs: Documento[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      {docs.map((d, i) => (
        <div
          key={d.id}
          className={cn(
            "grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/40 sm:grid-cols-[minmax(0,2fr)_1fr_auto_auto]",
            i > 0 && "border-t border-border"
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground/60" />
            <div className="min-w-0">
              <p className="truncate text-sm">{d.name}</p>
              <p className="text-xs text-muted-foreground sm:hidden">{d.categoria}</p>
            </div>
          </div>
          <span className="hidden text-xs text-muted-foreground sm:block">{d.categoria}</span>
          <div className="hidden text-right sm:block">
            <p className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">{d.date}</p>
            <p className="text-xs text-muted-foreground/60 truncate">{d.responsavel}</p>
          </div>
          <div className="justify-self-end">
            <StatusPill status={d.status} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DocumentosPage() {
  const [busca, setBusca] = useState("")
  const filtra = (docs: Documento[]) =>
    docs.filter((d) => d.name.toLowerCase().includes(busca.toLowerCase()))

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        title="Cofre de Documentos"
        subtitle="Documentos de governança, organizados e protegidos."
        action={<ActionLink plus>Novo documento</ActionLink>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile value="47" label="Documentos" hint="Total no cofre" />
        <StatTile value="2" label="Pendentes" hint="Aguardam assinatura" />
        <StatTile value="1" label="Em revisão" hint="Política de Dividendos" />
        <StatTile value="12" label="Categorias" hint="Atas, acordos, políticas" />
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar documento"
          className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary/40"
        />
      </div>

      <Section
        title="Cofre Organizacional"
        meta={
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> Acesso do Conselho
          </span>
        }
      >
        <DocRows docs={filtra(organizacional)} />
      </Section>

      <Section
        title="Cofre Privado"
        meta={
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" /> Somente você
          </span>
        }
      >
        <DocRows docs={filtra(privado)} />
      </Section>
    </div>
  )
}
