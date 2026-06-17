import { cn } from "@/lib/utils"
import {
  Section,
  StatTile,
  StatusPill,
  ActionLink,
  PersonAvatar,
} from "@/components/governance"
import { ArrowUpRight, FileSignature, Clock } from "lucide-react"

const meetings = [
  { tipo: "Reunião Ordinária do Conselho", date: "3 jun", hora: "14h00", detalhe: "Distribuição de Resultados", confirmados: 7, total: 7 },
  { tipo: "Comitê de Gestão", date: "11 jun", hora: "10h00", detalhe: "Revisão do PDGC", confirmados: 4, total: 7 },
  { tipo: "Comitê ESG", date: "18 jun", hora: "09h30", detalhe: "Relatório Anual ESG", confirmados: 3, total: 7 },
]

const pendencias = [
  { texto: "Acordo de Sócios v3 aguarda sua assinatura", contexto: "Cofre Organizacional", status: "Pendente" },
  { texto: "Due diligence LogVia: prazo vencido", contexto: "Deliberação RE Fev/26", status: "Atrasada" },
  { texto: "Política de Dividendos em revisão", contexto: "Carlos Mendes", status: "Em revisão" },
]

const atividade = [
  { autor: "Dra. Patricia Alvarez", acao: "publicou a Ata da RO de Maio", quando: "há 2 dias" },
  { autor: "Profa. Lucia Ferreira", acao: "atualizou o cronograma do Comitê ESG", quando: "há 4 dias" },
  { autor: "Carlos Mendes", acao: "comentou na Política de Dividendos", quando: "há 5 dias" },
  { autor: "Dr. André Camargo", acao: "assinou o Relatório ESG 2025", quando: "há 6 dias" },
]

const indices = [
  { dim: "Governança", valor: 82 },
  { dim: "Propriedade", valor: 74 },
  { dim: "Família", valor: 68 },
  { dim: "Sucessão", valor: 61 },
]

function saudacao() {
  const h = new Date().getHours()
  if (h < 12) return "Bom dia"
  if (h < 18) return "Boa tarde"
  return "Boa noite"
}

function ScoreBar({ valor }: { valor: number }) {
  return (
    <div className="h-1.5 flex-1 rounded-full bg-muted">
      <div className="h-full rounded-full bg-primary" style={{ width: `${valor}%` }} />
    </div>
  )
}

export function DashboardPage() {
  const hoje = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date())

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{hoje}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{saudacao()}, Eduardo.</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Você tem 3 pendências e a próxima reunião do Conselho é em 3 de junho.
        </p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile value="7" label="Membros" hint="Conselho e gestão" />
        <StatTile value="3" label="Reuniões" hint="Agendadas este mês" />
        <StatTile value="47" label="Documentos" hint="No cofre" />
        <StatTile value="4" label="Deliberações" hint="Em aberto" />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Coluna principal */}
        <div className="space-y-8 lg:col-span-2">
          {/* Agenda */}
          <Section title="Próximas reuniões" meta={<ActionLink>Ver agenda</ActionLink>}>
            <div className="overflow-hidden rounded-lg border border-border">
              {meetings.map((m, i) => (
                <div
                  key={m.tipo}
                  className={cn(
                    "flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/40",
                    i > 0 && "border-t border-border"
                  )}
                >
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-md bg-primary/8 text-primary">
                    <span className="text-sm font-semibold leading-none tabular-nums">
                      {m.date.split(" ")[0]}
                    </span>
                    <span className="text-[10px] uppercase">{m.date.split(" ")[1]}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{m.tipo}</p>
                    <p className="text-xs text-muted-foreground">{m.detalhe}</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                      <Clock className="h-3 w-3" /> {m.hora}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {m.confirmados}/{m.total} confirmados
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Atividade recente */}
          <Section title="Atividade recente">
            <div className="space-y-1">
              {atividade.map((a, i) => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <PersonAvatar name={a.autor} />
                  <p className="flex-1 text-sm">
                    <span className="font-medium">{a.autor}</span>{" "}
                    <span className="text-muted-foreground">{a.acao}</span>
                  </p>
                  <span className="shrink-0 text-xs text-muted-foreground">{a.quando}</span>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* Coluna lateral */}
        <div className="space-y-8">
          {/* Requer atenção */}
          <Section title="Requer atenção">
            <div className="space-y-2">
              {pendencias.map((p) => (
                <div
                  key={p.texto}
                  className="rounded-lg border border-border px-3.5 py-3 transition-colors hover:bg-muted/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <FileSignature className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" />
                    <p className="flex-1 text-sm leading-snug">{p.texto}</p>
                  </div>
                  <div className="mt-2 flex items-center justify-between pl-6">
                    <span className="text-xs text-muted-foreground">{p.contexto}</span>
                    <StatusPill status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Índice de Governança */}
          <Section
            title="Índice de Governança"
            meta={
              <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600">
                <ArrowUpRight className="h-3.5 w-3.5" /> +6 no ano
              </span>
            }
          >
            <div className="rounded-lg border border-border p-4">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold tracking-tight tabular-nums">74</span>
                <span className="text-sm text-muted-foreground">/ 100 · Eficiente</span>
              </div>
              <div className="mt-4 space-y-2.5">
                {indices.map((idx) => (
                  <div key={idx.dim} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 text-xs text-muted-foreground">{idx.dim}</span>
                    <ScoreBar valor={idx.valor} />
                    <span className="w-7 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                      {idx.valor}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
