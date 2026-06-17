import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { RefreshCw, Plus, ArrowUpRight, Download } from "lucide-react"
import { PageHeader, Section } from "@/components/governance"

/* Rampa GoNext: azul-marinho ao azul claro. Pouco colorido, monocromático. */
const NAVY = "#003d66"
const BLUE = "#007ba7"
const RAMP = ["#003d66", "#007ba7", "#3a9bc1", "#7fc1d9", "#b9dded"]

const indicePorTrimestre = [
  { q: "Q1 25", Governança: 70, Família: 60, Sucessão: 52 },
  { q: "Q2 25", Governança: 73, Família: 62, Sucessão: 55 },
  { q: "Q3 25", Governança: 76, Família: 64, Sucessão: 57 },
  { q: "Q4 25", Governança: 79, Família: 66, Sucessão: 59 },
  { q: "Q1 26", Governança: 82, Família: 68, Sucessão: 61 },
]

const composicaoConselho = [
  { name: "Familiares", value: 3 },
  { name: "Independentes", value: 3 },
  { name: "Gestão", value: 1 },
]

const presenca = [
  { m: "Jan", pct: 86 },
  { m: "Fev", pct: 100 },
  { m: "Mar", pct: 86 },
  { m: "Abr", pct: 100 },
  { m: "Mai", pct: 100 },
]

const porGeracao = [
  { name: "1ª", value: 2 },
  { name: "2ª", value: 3 },
  { name: "3ª", value: 4 },
  { name: "4ª", value: 4 },
]

const deliberacoes = [
  { label: "Concluídas", value: 20, tone: "bg-emerald-500" },
  { label: "Em andamento", value: 3, tone: "bg-sky-500" },
  { label: "Atrasadas", value: 1, tone: "bg-red-500" },
]

const recentes = [
  { titulo: "Participação em Reuniões", periodo: "1º semestre 2026", date: "22 mai 2026" },
  { titulo: "Índice de Governança", periodo: "Q1 2026", date: "2 abr 2026" },
  { titulo: "Atividade no Cofre", periodo: "Mar/2026", date: "31 mar 2026" },
]

function ChartCard({
  title,
  source,
  children,
  delta,
}: {
  title: string
  source: string
  children: React.ReactNode
  delta?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium">{title}</h3>
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            {source}
          </span>
        </div>
        {delta && (
          <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600">
            <ArrowUpRight className="h-3.5 w-3.5" />
            {delta}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

function TooltipBox({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
      {label && <p className="mb-1 text-xs font-medium">{label}</p>}
      {payload.map((p: any) => (
        <p key={p.name} className="flex items-center gap-2 text-xs">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto font-medium tabular-nums">{p.value}</span>
        </p>
      ))}
    </div>
  )
}

export function RelatoriosPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <PageHeader
        title="Relatórios"
        subtitle="Indicadores de governança e da família do Grupo Vianello."
        action={
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted">
              <RefreshCw className="h-3.5 w-3.5" /> Atualizar
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
              <Plus className="h-3.5 w-3.5" /> Novo relatório
            </button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Índice de Governança por trimestre */}
        <ChartCard title="Índice de Governança por dimensão" source="Trimestral" delta="+6 no ano">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={indicePorTrimestre} barGap={2} barCategoryGap="22%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="q" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} width={28} domain={[0, 100]} />
              <Tooltip content={<TooltipBox />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
              <Bar dataKey="Governança" fill={NAVY} radius={[3, 3, 0, 0]} />
              <Bar dataKey="Família" fill={BLUE} radius={[3, 3, 0, 0]} />
              <Bar dataKey="Sucessão" fill={RAMP[3]} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
            {[["Governança", NAVY], ["Família", BLUE], ["Sucessão", RAMP[3]]].map(([l, c]) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: c }} />
                {l}
              </span>
            ))}
          </div>
        </ChartCard>

        {/* Composição do Conselho (donut) */}
        <ChartCard title="Composição do Conselho" source="Membros">
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="55%" height={240}>
              <PieChart>
                <Pie
                  data={composicaoConselho}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={2}
                  stroke="var(--card)"
                  strokeWidth={2}
                >
                  {composicaoConselho.map((_, i) => (
                    <Cell key={i} fill={RAMP[i]} />
                  ))}
                </Pie>
                <Tooltip content={<TooltipBox />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {composicaoConselho.map((c, i) => (
                <div key={c.name} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: RAMP[i] }} />
                  <span className="flex-1 text-muted-foreground">{c.name}</span>
                  <span className="font-medium tabular-nums">{c.value}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 border-t border-border pt-3 text-sm">
                <span className="flex-1 font-medium">Total</span>
                <span className="font-semibold tabular-nums">7</span>
              </div>
            </div>
          </div>
        </ChartCard>

        {/* Presença nas reuniões (linha) */}
        <ChartCard title="Presença nas reuniões" source="Mensal" delta="94% média">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={presenca}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="m" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} width={32} domain={[60, 100]} unit="%" />
              <Tooltip content={<TooltipBox />} />
              <Line type="monotone" dataKey="pct" name="Presença" stroke={BLUE} strokeWidth={2.5} dot={{ r: 3, fill: NAVY }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Membros por geração (donut) */}
        <ChartCard title="Membros por geração" source="Família">
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="55%" height={220}>
              <PieChart>
                <Pie
                  data={porGeracao}
                  dataKey="value"
                  innerRadius={54}
                  outerRadius={88}
                  paddingAngle={2}
                  stroke="var(--card)"
                  strokeWidth={2}
                >
                  {porGeracao.map((_, i) => (
                    <Cell key={i} fill={RAMP[i]} />
                  ))}
                </Pie>
                <Tooltip content={<TooltipBox />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {porGeracao.map((g, i) => (
                <div key={g.name} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: RAMP[i] }} />
                  <span className="flex-1 text-muted-foreground">{g.name} geração</span>
                  <span className="font-medium tabular-nums">{g.value}</span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Deliberações por status (barras horizontais simples) */}
      <ChartCard title="Deliberações por status" source="2026">
        <div className="space-y-3">
          {deliberacoes.map((d) => {
            const total = deliberacoes.reduce((s, x) => s + x.value, 0)
            return (
              <div key={d.label} className="flex items-center gap-3">
                <span className="w-28 shrink-0 text-sm text-muted-foreground">{d.label}</span>
                <div className="h-2.5 flex-1 rounded-full bg-muted">
                  <div className={`h-full rounded-full ${d.tone}`} style={{ width: `${(d.value / total) * 100}%` }} />
                </div>
                <span className="w-6 shrink-0 text-right text-sm font-medium tabular-nums">{d.value}</span>
              </div>
            )
          })}
        </div>
      </ChartCard>

      {/* Gerados recentemente */}
      <Section title="Gerados recentemente">
        <div className="overflow-hidden rounded-lg border border-border">
          {recentes.map((r, i) => (
            <div
              key={i}
              className={`flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/40 ${
                i > 0 ? "border-t border-border" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm">{r.titulo}</p>
                <p className="text-xs text-muted-foreground">{r.periodo}</p>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">{r.date}</span>
              <button className="flex items-center gap-1.5 text-sm text-primary transition-colors hover:text-primary/75">
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Baixar</span>
              </button>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
