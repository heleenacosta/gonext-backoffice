"use client"
import { useState } from "react"
import { Pie, PieChart, Cell, Label } from "recharts"
import brasilMap from "@svg-maps/brazil"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import {
  CheckCircle2, Clock, Bell, Paperclip, BarChart2, Users,
  ListChecks, Sparkles, Star, MessageSquare, Briefcase, ChevronLeft, FileText,
  CalendarDays, Circle, Video, Pencil, MapPin, Link2, Eye,
  PenLine, ScrollText, ChevronDown, ChevronRight, AlertTriangle, ArrowUpRight,
} from "lucide-react"
import { CronogramaGantt } from "@/components/cronograma-gantt"
import { ATIVIDADE_STATUS_LABEL, fasesIniciais, acoesNecessarias, parseDataBR } from "@/lib/cronograma"
import {
  empresasData, indicadores, historico, acessosPlataforma, ACESSO_ACAO_LABEL,
  NIVEIS, nivelFromScore, NIVEL_CARACTERISTICAS, RECOMENDACOES_TEMA,
  SUBTEMA_TEXTOS, ESCALA_PADRAO, PERGUNTAS, gerarRespostas,
  initials, projetos, meses, reunioes, fasesDocumentos,
  statusBar, statusLabel, statusVariant,
} from "./_data"
import type { Unidade, Indicador, IndicadorResultadoTema } from "./_data"
import { useKanban } from "./_kanban-context"
import { useToast } from "@/components/ui/toast"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  CnhVisaoGeral, CnhConsultor, CnhProjeto2025, CnhProjeto2026,
  CnhProjeto2025Documentos, CnhDocumentos2026, CNH_PROJETOS,
} from "./cnh-view"

// ── Donut genérico no padrão shadcn/ui charts (recharts) ─────────
function DonutChart({
  data, config, centerLabel, centerSub, centerColor,
  innerRadius = "70%", outerRadius = "100%", startAngle = 90, endAngle = -270,
  className, centerLabelClassName = "text-xl", centerSubClassName = "text-[10px]", centerSubGap = 16,
}: {
  data: { name: string; value: number; fill: string }[]
  config: ChartConfig
  centerLabel?: string
  centerSub?: string
  centerColor?: string
  innerRadius?: string | number
  outerRadius?: string | number
  startAngle?: number
  endAngle?: number
  className?: string
  centerLabelClassName?: string
  centerSubClassName?: string
  centerSubGap?: number
}) {
  return (
    <ChartContainer config={config} className={cn("mx-auto aspect-square w-full", className)}>
      <PieChart>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          strokeWidth={3}
          stroke="var(--card)"
          paddingAngle={2}
          cornerRadius={6}
          animationDuration={700}
          animationEasing="ease-out"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
          {centerLabel && (
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className={cn("font-bold", centerLabelClassName)}
                        fill={centerColor ?? "var(--foreground)"}
                      >
                        {centerLabel}
                      </tspan>
                      {centerSub && (
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy ?? 0) + centerSubGap}
                          className={cn("fill-muted-foreground", centerSubClassName)}
                        >
                          {centerSub}
                        </tspan>
                      )}
                    </text>
                  )
                }
              }}
            />
          )}
        </Pie>
      </PieChart>
    </ChartContainer>
  )
}

// ── Gauge de maturidade ───────────────────────────────────────────
function GaugeChart({ pct }: { pct: number }) {
  const activeIdx = NIVEIS.findIndex(n => pct >= n.min && pct <= n.max)
  const nivel = NIVEIS[activeIdx] ?? NIVEIS[0]

  // Zonas de maturidade (faixa de fundo)
  const zonas = NIVEIS.map(n => ({ name: n.nome, value: n.max - n.min, fill: n.cor }))
  // Progresso atual sobre as zonas
  const progresso = [
    { name: "progresso", value: pct, fill: "#534AB7" },
    { name: "restante", value: 100 - pct, fill: "transparent" },
  ]

  const config = Object.fromEntries(
    NIVEIS.map(n => [n.nome, { label: n.nome, color: n.cor }])
  ) satisfies ChartConfig

  return (
    <div className="flex flex-col items-center justify-center h-full w-full gap-3">
      <div className="relative w-full max-w-[280px] h-[170px]">
        <ChartContainer config={config} className="mx-auto aspect-auto h-full w-full">
          <PieChart>
            {/* Zonas de maturidade (fundo) */}
            <Pie
              data={zonas}
              dataKey="value"
              nameKey="name"
              innerRadius="78%"
              outerRadius="100%"
              startAngle={180}
              endAngle={0}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {zonas.map((z, i) => <Cell key={i} fill={z.fill} />)}
            </Pie>
            {/* Progresso atual */}
            <Pie
              data={progresso}
              dataKey="value"
              nameKey="name"
              innerRadius="56%"
              outerRadius="74%"
              startAngle={180}
              endAngle={0}
              stroke="none"
              cornerRadius={8}
              animationDuration={800}
              animationEasing="ease-out"
              animationBegin={150}
            >
              {progresso.map((p, i) => <Cell key={i} fill={p.fill} />)}
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 6} className="text-3xl font-bold" fill={nivel.cor}>
                          {pct}%
                        </tspan>
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 18} className="fill-muted-foreground text-sm">
                          {nivel.nome}
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <span className="absolute left-1 bottom-2 text-xs text-[#9999AA]">0%</span>
        <span className="absolute right-1 bottom-2 text-xs text-[#9999AA]">100%</span>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 w-full max-w-[220px]">
        {NIVEIS.map((n, i) => (
          <div key={n.nome} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: n.cor }} />
            <span className={`text-xs ${i === activeIdx ? "font-bold text-foreground" : "text-muted-foreground"}`}>
              {n.nome}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Donut de tema ──────────────────────────────────────────────────
function TemaDonut({ pct, cor }: { pct: number; cor: string }) {
  const data = [
    { name: "score", value: pct, fill: cor },
    { name: "restante", value: 100 - pct, fill: "#EEEEF2" },
  ]
  const config = {
    score: { label: "Score", color: cor },
    restante: { label: "Restante", color: "#EEEEF2" },
  } satisfies ChartConfig

  return (
    <div className="relative w-20 h-20 shrink-0">
      <DonutChart
        data={data}
        config={config}
        centerLabel={`${pct}%`}
        centerColor={cor}
        centerLabelClassName="text-sm"
        innerRadius="68%"
      />
    </div>
  )
}

// ── Donut de status dos indicadores ─────────────────────────────
function StatusIndicadoresDonut({ counts, total }: { counts: { label: string; value: number; cor: string }[]; total: number }) {
  const data = total > 0
    ? counts.map(c => ({ name: c.label, value: c.value, fill: c.cor }))
    : [{ name: "vazio", value: 1, fill: "#EEEEF2" }]
  const config = Object.fromEntries(
    counts.map(c => [c.label, { label: c.label, color: c.cor }])
  ) satisfies ChartConfig

  return (
    <div className="flex flex-col items-center justify-center h-full w-full gap-5">
      <div className="relative w-36 h-36 shrink-0">
        <DonutChart
          data={data}
          config={config}
          centerLabel={String(total)}
          centerSub="indicadores"
          centerLabelClassName="text-3xl"
          centerSubClassName="text-xs"
          centerSubGap={22}
          innerRadius="64%"
        />
      </div>
      <div className="flex items-center justify-center gap-5 flex-wrap w-full">
        {counts.map((c) => (
          <div key={c.label} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.cor }} />
            <span className="text-sm text-muted-foreground">{c.label}</span>
            <span className="text-sm font-semibold">{c.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Avanço do projeto ────────────────────────────────────────────
function AvancoProjeto({ pct }: { pct: number }) {
  const data = [
    { name: "concluido", value: pct, fill: "#534AB7" },
    { name: "restante", value: 100 - pct, fill: "#EEEEF2" },
  ]
  const config = {
    concluido: { label: "Concluído", color: "#534AB7" },
    restante: { label: "Restante", color: "#EEEEF2" },
  } satisfies ChartConfig

  return (
    <div className="flex items-center gap-5 h-full w-full">
      <div className="relative w-28 h-28 shrink-0">
        <DonutChart
          data={data}
          config={config}
          centerLabel={`${pct}%`}
          centerSub="concluído"
          centerColor="#534AB7"
          centerLabelClassName="text-xl"
          centerSubClassName="text-[10px]"
          centerSubGap={18}
          innerRadius="66%"
        />
      </div>
      <div className="flex-1 space-y-3 min-w-0">
        {projetos.map((p) => (
          <div key={p.id}>
            <div className="flex justify-between text-xs text-muted-foreground mb-1 gap-2">
              <span className="truncate">{p.nome}</span>
              <span className="shrink-0">{p.progresso}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className={`h-full rounded-full ${statusBar(p.status)}`} style={{ width: `${p.progresso}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Mapa de unidades (mapa real do Brasil por estado) ────────────
function UnidadesMap({
  unidades,
  selected,
  onSelect,
}: {
  unidades: Unidade[]
  selected: Unidade | null
  onSelect: (u: Unidade) => void
}) {
  const byUf = new Map(unidades.map((u) => [u.uf.toLowerCase(), u]))

  return (
    <Card className="overflow-hidden">
      <div className="px-5 py-3 border-b border-border">
        <p className="text-sm font-semibold">Unidades</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Nível de governança por unidade — clique para selecionar</p>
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
                  <Badge variant="gray" className="text-[10px]">{nivel.nome}</Badge>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}

// ── Resultado individual do respondente ──────────────────────────
function RespondenteResultado({
  respondente,
  onBack,
}: {
  respondente: { nome: string; cargo: string; score: number | null }
  onBack: () => void
}) {
  const score    = respondente.score ?? 0
  const nivel    = nivelFromScore(score)
  const respostas = gerarRespostas(score)

  // Agrupa por tema e calcula % do tema
  const temasMap = new Map<string, typeof respostas>()
  for (const r of respostas) {
    if (!temasMap.has(r.tema)) temasMap.set(r.tema, [])
    temasMap.get(r.tema)!.push(r)
  }
  const temaCores: Record<string, string> = { "Gestão": "#003D66", "Propriedade": "#A9AEBB", "Família": "#0F6E56" }
  const temas = Array.from(temasMap.entries()).map(([tema, qs]) => {
    const media = qs.reduce((acc, q) => acc + q.selecionada, 0) / qs.length
    return { tema, pct: Math.round((media / 3) * 100), cor: temaCores[tema] ?? "#003D66" }
  })

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft size={14} /> Voltar para Resultados
      </button>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-secondary-foreground">{initials(respondente.nome)}</span>
        </div>
        <div>
          <p className="text-sm font-semibold">{respondente.nome}</p>
          <p className="text-xs text-muted-foreground">{respondente.cargo}</p>
        </div>
      </div>

      {/* Gauge + temas */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-5">
          <p className="text-sm font-semibold mb-1">Resultado individual — nível {nivel.nome}</p>
          <GaugeChart pct={score} />
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={14} className="text-primary" />
            <p className="text-sm font-semibold">Temas Avaliados</p>
          </div>
          <div className="space-y-3">
            {temas.map((t) => (
              <div key={t.tema} className="flex items-center gap-3 rounded-lg bg-secondary/40 p-3">
                <TemaDonut pct={t.pct} cor={t.cor} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{t.tema}</p>
                  <Badge variant="gray" className="text-[10px] mt-1">{nivelFromScore(t.pct).nome}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Questionário respondido */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border">
          <p className="text-sm font-semibold">Questionário Respondido</p>
          <p className="text-xs text-muted-foreground mt-0.5">Pergunta e resposta selecionada por {respondente.nome.split(" ")[0]}</p>
        </div>
        <div className="divide-y divide-border">
          {Array.from(temasMap.entries()).map(([tema, qs]) => (
            <div key={tema}>
              <div className="px-5 py-2 bg-secondary/40">
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{tema}</p>
              </div>
              {qs.map((q, i) => (
                <div key={i} className="px-5 py-3.5 border-t border-border/60 first:border-t-0">
                  <p className="text-xs font-medium mb-2.5">{q.pergunta}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {q.opcoes.map((op, oi) => {
                      const selecionada = oi === q.selecionada
                      return (
                        <div
                          key={oi}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px] transition-colors ${
                            selecionada
                              ? "border-primary bg-primary/5 text-primary font-semibold"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            selecionada ? "border-primary" : "border-border"
                          }`}>
                            {selecionada && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                          </div>
                          {op}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ── Indicador detail (drilldown) ─────────────────────────────────
export function IndicadorDetail({
  indicador,
  onBack,
}: {
  indicador: typeof indicadores[number]
  onBack: () => void
}) {
  const { toast } = useToast()
  const [view, setView] = useState<"respondentes" | "resultados" | "analise" | "entrevistas">("respondentes")
  const [entrevistaAberta, setEntrevistaAberta] = useState<string | null>(null)
  const [novoComentario, setNovoComentario] = useState("")
  const [comentarios, setComentarios] = useState<string[]>([])
  const [selectedRespondente, setSelectedRespondente] = useState<typeof indicador.respondentes[number] | null>(null)
  const [expandedTema, setExpandedTema] = useState<string | null>(null)
  const [notificando, setNotificando] = useState<string | null>(null)
  const [notificados, setNotificados] = useState<string[]>([])

  const handleComentar = () => {
    if (!novoComentario.trim()) return
    setComentarios((prev) => [...prev, novoComentario.trim()])
    setNovoComentario("")
    toast({ title: "Comentário adicionado", description: "Seu comentário foi salvo no resultado." })
  }

  const handleNotificar = () => {
    if (!notificando) return
    setNotificados((prev) => [...prev, notificando])
    toast({ title: "Lembrete enviado", description: `${notificando} foi notificado para responder o questionário.`, variant: "info" })
    setNotificando(null)
  }

  const responderam = indicador.respondentes.filter(r => r.respondeu).length
  const total       = indicador.respondentes.length
  const concluido   = indicador.status === "concluido"
  const resultado   = indicador.resultado
  const avaliacao   = indicador.avaliacaoConsultor
  const entrevistas = indicador.entrevistas ?? []
  const respondidos = indicador.respondentes.filter(r => r.respondeu && r.score !== null)

  return (
    <div className="p-5 space-y-4">
      {/* Back + header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft size={14} /> Voltar para Indicadores
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">{indicador.nome}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Criado em {indicador.criacao} · {responderam}/{total} responderam
          </p>
        </div>
        <Badge variant={statusVariant(indicador.status)}>{statusLabel(indicador.status)}</Badge>
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1 bg-secondary/60 rounded-lg p-1 w-fit flex-wrap">
        <button
          onClick={() => setView("respondentes")}
          className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
            view === "respondentes" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ListChecks size={13} /> Respondentes
        </button>
        <button
          onClick={() => setView("resultados")}
          className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
            view === "resultados" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <BarChart2 size={13} /> Resultados
        </button>
        {avaliacao && (
          <button
            onClick={() => setView("analise")}
            className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
              view === "analise" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles size={13} /> Análise do Consultor
          </button>
        )}
        {entrevistas.length > 0 && (
          <button
            onClick={() => setView("entrevistas")}
            className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
              view === "entrevistas" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare size={13} /> Entrevistas ({entrevistas.length})
          </button>
        )}
      </div>

      {/* ── Respondentes view ────────────────────────────────────── */}
      {view === "respondentes" && (
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <p className="text-sm font-semibold">Respondentes</p>
            <span className="text-xs text-muted-foreground">{responderam} de {total} concluíram</span>
          </div>
          <div className="divide-y divide-border">
            {indicador.respondentes.map((r, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-secondary-foreground">{initials(r.nome)}</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{r.nome}</p>
                    <p className="text-[11px] text-muted-foreground">{r.cargo}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {r.respondeu ? (
                    <>
                      <div className="flex items-center gap-1.5 text-[#639922]">
                        <CheckCircle2 size={13} />
                        <span className="text-xs">{r.data}</span>
                      </div>
                      {r.score !== null && (
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5" onClick={() => setView("resultados")}>
                          <BarChart2 size={11} />
                          Ver resultado ({r.score}/100)
                        </Button>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock size={13} />
                        <span className="text-xs">Pendente</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        disabled={notificados.includes(r.nome)}
                        onClick={() => setNotificando(r.nome)}
                      >
                        <Bell size={11} /> {notificados.includes(r.nome) ? "Notificado" : "Notificar"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Resultados view ──────────────────────────────────────── */}
      {view === "resultados" && (
        <div className="space-y-4">
          {selectedRespondente ? (
            <RespondenteResultado
              respondente={{
                nome: selectedRespondente.nome,
                cargo: selectedRespondente.cargo,
                score: selectedRespondente.score,
              }}
              onBack={() => setSelectedRespondente(null)}
            />
          ) : respondidos.length === 0 ? (
            <Card className="p-10 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-3">
                <BarChart2 size={20} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold mb-1">Nenhum resultado disponível ainda</p>
              <p className="text-xs text-muted-foreground max-w-xs">
                Os resultados aparecem aqui assim que os respondentes começarem a concluir o indicador.
              </p>
            </Card>
          ) : (
            <>
              {/* Aviso de resultado parcial */}
              {!concluido && (
                <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                  <Clock size={13} className="shrink-0 text-amber-500" />
                  <span>
                    Resultado parcial — exibindo {respondidos.length} de {total} respostas. O resultado final e a avaliação do
                    consultor ficam disponíveis quando todos concluírem.
                  </span>
                </div>
              )}

              {/* Resultado geral + temas — só quando concluído e há dados agregados */}
              {concluido && resultado && (
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-5">
                    <p className="text-sm font-semibold mb-1">Sua empresa atingiu o nível {resultado.nivel}</p>
                    <GaugeChart pct={resultado.pct} />
                    <p className="text-xs text-muted-foreground leading-relaxed mt-2">{resultado.descricao}</p>
                    {NIVEL_CARACTERISTICAS[resultado.nivel] && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs font-semibold mb-1.5">Características comuns — nível {resultado.nivel} ({resultado.pct}%)</p>
                        <div className="space-y-1">
                          {NIVEL_CARACTERISTICAS[resultado.nivel].map((c, i) => (
                            <p key={i} className="text-xs text-muted-foreground leading-relaxed">{c}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>

                  <Card className="p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles size={14} className="text-primary" />
                      <p className="text-sm font-semibold">Temas Avaliados</p>
                    </div>
                    <div className="space-y-3">
                      {resultado.temas.map((t) => (
                        <div key={t.nome} className="flex items-start gap-3 rounded-lg bg-secondary/40 p-3">
                          <TemaDonut pct={t.pct} cor={t.cor} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">{t.nome}</p>
                            <Badge variant={statusVariant(t.nivel === "Efetivo" ? "andamento" : t.nivel === "Avançado" ? "concluido" : "pendente")} className="text-[10px] mt-1">
                              {t.nivel}
                            </Badge>
                            {RECOMENDACOES_TEMA[t.nivel]?.[t.nome] && (
                              <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                                {RECOMENDACOES_TEMA[t.nivel][t.nome]}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}

              {/* Detalhamento das notas por temas/subtemas */}
              {concluido && resultado && (
                <Card className="overflow-hidden">
                  <div className="px-5 py-3 border-b border-border">
                    <p className="text-sm font-semibold">Detalhamento das notas por temas</p>
                  </div>
                  <div className="divide-y divide-border">
                    {resultado.temas.map((t) => {
                      const isOpen = expandedTema === t.nome
                      return (
                        <div key={t.nome}>
                          <button
                            onClick={() => setExpandedTema(isOpen ? null : t.nome)}
                            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${t.cor}1A` }}>
                                <Sparkles size={14} style={{ color: t.cor }} />
                              </div>
                              <span className="text-sm font-semibold">{t.nome}</span>
                              <Badge variant="gray" className="text-[10px]">{t.nivel} · {t.pct}%</Badge>
                            </div>
                            <ChevronDown size={15} className={`text-muted-foreground shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                          </button>

                          {isOpen && (
                            <div className="px-5 pb-5 space-y-4">
                              <p className="text-xs text-muted-foreground leading-relaxed">{t.descricao}</p>

                              <div className="rounded-lg bg-secondary/40 p-4 space-y-1.5">
                                <p className="text-xs font-semibold mb-1">Características comuns — nível {t.nivel} ({t.pct}%)</p>
                                {t.caracteristicas.map((c, i) => (
                                  <p key={i} className="text-xs text-muted-foreground leading-relaxed">{c}</p>
                                ))}
                              </div>

                              <div className="space-y-3.5">
                                {t.subtemas.map((s) => {
                                  const textos = SUBTEMA_TEXTOS[s.nome]
                                  const texto = textos ? (s.score >= 60 ? textos.acima : textos.abaixo) : ""
                                  const barColor = s.score >= 60 ? "#639922" : s.score >= 40 ? "#A9AEBB" : "#A32D2D"
                                  return (
                                    <div key={s.nome}>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <p className="text-xs font-semibold">{s.nome}</p>
                                        <span className="text-[11px] text-muted-foreground shrink-0 ml-2">{s.score}/100</span>
                                      </div>
                                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden mb-1.5">
                                        <div className="h-full rounded-full" style={{ width: `${s.score}%`, background: barColor }} />
                                      </div>
                                      {texto && <p className="text-xs text-muted-foreground leading-relaxed">{texto}</p>}
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </Card>
              )}

              {/* Resultados individuais */}
              <Card className="overflow-hidden">
                <div className="px-5 py-3 border-b border-border">
                  <p className="text-sm font-semibold">Resultados Individuais</p>
                </div>
                <div className="p-5 grid grid-cols-5 gap-3">
                  {respondidos.map((r, i) => {
                    const score = r.score ?? 0
                    const nivel = nivelFromScore(score)
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedRespondente(r)}
                        className="flex flex-col items-center gap-2 rounded-lg bg-secondary/40 p-3 text-center hover:bg-secondary/70 hover:ring-2 hover:ring-primary/30 transition-all cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                          <span className="text-[10px] font-bold text-secondary-foreground">{initials(r.nome)}</span>
                        </div>
                        <p className="text-[11px] font-semibold leading-tight truncate w-full">{r.nome}</p>
                        <p className="text-lg font-bold leading-none" style={{ color: nivel.cor === "#C9CDD6" || nivel.cor === "#A9AEBB" ? "#7A8194" : nivel.cor }}>
                          {score}%
                        </p>
                        <Badge variant="gray" className="text-[10px]">{nivel.nome}</Badge>
                      </button>
                    )
                  })}
                </div>
              </Card>

              {/* Avaliação do consultor — só quando concluído */}
              {concluido && avaliacao && (
                <Card className="overflow-hidden">
                  <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold text-[#534AB7]">{initials(avaliacao.autor)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Avaliação do Consultor</p>
                        <p className="text-[10px] text-muted-foreground">{avaliacao.autor} · {avaliacao.cargo} · {avaliacao.data}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i < avaliacao.notaFinal ? "fill-amber-400 text-amber-400" : "text-border"}
                        />
                      ))}
                      <span className="text-xs text-muted-foreground ml-1">{avaliacao.notaFinal}/5</span>
                    </div>
                  </div>

                  {/* Avaliação por tema */}
                  <div className="divide-y divide-border">
                    {avaliacao.porTema.map((p, i) => (
                      <div key={i} className="px-5 py-3.5">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-xs font-semibold">{p.tema}</p>
                          {p.nota !== null ? (
                            <div className="flex items-center gap-1 shrink-0">
                              {Array.from({ length: 5 }).map((_, si) => (
                                <Star
                                  key={si}
                                  size={11}
                                  className={si < p.nota! ? "fill-amber-400 text-amber-400" : "text-border"}
                                />
                              ))}
                              <span className="text-[11px] text-muted-foreground ml-1">{p.nota}/5</span>
                            </div>
                          ) : (
                            <Badge variant="gray" className="text-[10px] shrink-0">Não pontuado</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{p.comentario}</p>
                      </div>
                    ))}
                  </div>

                  {/* Análise geral */}
                  <div className="px-5 py-4 bg-secondary/30 border-t border-border">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-xs font-semibold">Análise Geral</p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className={i < avaliacao.notaFinal ? "fill-amber-400 text-amber-400" : "text-border"}
                          />
                        ))}
                        <span className="text-[11px] text-muted-foreground ml-1">Nota final: {avaliacao.notaFinal}/5</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{avaliacao.analiseGeral}</p>
                  </div>

                  <div className="p-4 border-t border-border">
                    {comentarios.length > 0 && (
                      <div className="space-y-2 mb-3">
                        {comentarios.map((c, i) => (
                          <div key={i} className="flex items-start gap-2 rounded-lg bg-secondary/50 px-3 py-2">
                            <MessageSquare size={12} className="text-muted-foreground mt-0.5 shrink-0" />
                            <p className="text-xs text-foreground leading-relaxed">{c}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MessageSquare size={14} className="text-muted-foreground mt-2 shrink-0" />
                      <textarea
                        value={novoComentario}
                        onChange={(e) => setNovoComentario(e.target.value)}
                        placeholder="Adicionar comentário sobre o resultado..."
                        className="flex-1 text-xs rounded-lg border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                        rows={2}
                      />
                    </div>
                    <div className="flex justify-end mt-2">
                      <Button size="sm" disabled={!novoComentario.trim()} onClick={handleComentar}>Comentar</Button>
                    </div>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      )}

      {/* ── Análise do Consultor ─────────────────────────────────── */}
      {view === "analise" && avaliacao && (
        <div className="space-y-4">
          {/* Header do consultor */}
          <Card className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-[#534AB7]">{initials(avaliacao.autor)}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{avaliacao.autor}</p>
                <p className="text-xs text-muted-foreground">{avaliacao.cargo} · Análise emitida em {avaliacao.data}</p>
                <div className="flex items-center gap-1 mt-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className={i < avaliacao.notaFinal ? "fill-amber-400 text-amber-400" : "text-border"} />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">Nota final: {avaliacao.notaFinal}/5</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs font-semibold mb-2">Análise Geral</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{avaliacao.analiseGeral}</p>
            </div>
          </Card>

          {/* Comentários por tema */}
          <Card className="overflow-hidden">
            <div className="px-5 py-3 border-b border-border">
              <p className="text-sm font-semibold">Comentários por Tema</p>
            </div>
            <div className="divide-y divide-border">
              {avaliacao.porTema.map((p, i) => (
                <div key={i} className="px-5 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-[#EEEDFE] flex items-center justify-center shrink-0">
                        <Sparkles size={11} className="text-[#534AB7]" />
                      </div>
                      <p className="text-xs font-semibold">{p.tema}</p>
                    </div>
                    {p.nota !== null ? (
                      <div className="flex items-center gap-0.5 shrink-0">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <Star key={si} size={11} className={si < p.nota! ? "fill-amber-400 text-amber-400" : "text-border"} />
                        ))}
                        <span className="text-[11px] text-muted-foreground ml-1">{p.nota}/5</span>
                      </div>
                    ) : (
                      <Badge variant="gray" className="text-[10px]">Não pontuado</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed pl-8">{p.comentario}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── Entrevistas ──────────────────────────────────────────── */}
      {view === "entrevistas" && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Relatórios das entrevistas em profundidade realizadas com os respondentes do diagnóstico.
          </p>
          {entrevistas.map((e, i) => {
            const isOpen = entrevistaAberta === e.respondente
            return (
              <Card key={i} className="overflow-hidden">
                <button
                  onClick={() => setEntrevistaAberta(isOpen ? null : e.respondente)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/30 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-[#534AB7]">{initials(e.respondente)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{e.respondente}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[11px] text-muted-foreground">{e.cargo}</span>
                        <span className="text-[11px] text-muted-foreground">·</span>
                        <span className="text-[11px] text-muted-foreground">{e.data}</span>
                        <span className="text-[11px] text-muted-foreground">·</span>
                        <span className="text-[11px] text-muted-foreground">{e.duracao}</span>
                        <Badge variant="gray" className="text-[10px] gap-1">
                          {e.formato === "presencial" ? <MapPin size={9} /> : <Video size={9} />}
                          {e.formato}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <ChevronDown size={15} className={cn("text-muted-foreground shrink-0 transition-transform", isOpen && "rotate-180")} />
                </button>

                {isOpen && (
                  <div className="border-t border-border px-5 py-4 space-y-4">
                    {/* Resumo */}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground mb-1.5">Resumo</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{e.resumo}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Pontos fortes */}
                      <div className="rounded-lg bg-[#F7FDF2] border border-[#DCFCE7] p-3.5">
                        <div className="flex items-center gap-1.5 mb-2">
                          <CheckCircle2 size={12} className="text-[#3B7A14]" />
                          <p className="text-[11px] font-semibold text-[#3B7A14]">Pontos Fortes</p>
                        </div>
                        <div className="space-y-1.5">
                          {e.pontosFortes.map((p, pi) => (
                            <p key={pi} className="text-[11px] text-muted-foreground leading-relaxed">{p}</p>
                          ))}
                        </div>
                      </div>

                      {/* Pontos de atenção */}
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3.5">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Clock size={12} className="text-amber-600" />
                          <p className="text-[11px] font-semibold text-amber-700">Pontos de Atenção</p>
                        </div>
                        <div className="space-y-1.5">
                          {e.pontosAtencao.map((p, pi) => (
                            <p key={pi} className="text-[11px] text-muted-foreground leading-relaxed">{p}</p>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Recomendações */}
                    <div className="rounded-lg bg-[#F8F7FF] border border-[#EEEDFE] p-3.5">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Sparkles size={12} className="text-[#534AB7]" />
                        <p className="text-[11px] font-semibold text-[#534AB7]">Recomendações</p>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">{e.recomendacoes}</p>
                    </div>

                    {/* Links e anexos */}
                    {(e.gravacao || e.transcricao || (e.anexos && e.anexos.length > 0)) && (
                      <div className="pt-1">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Arquivos e Links</p>
                        <div className="flex flex-wrap gap-2">
                          {e.gravacao && (
                            <a
                              href={e.gravacao}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 h-7 rounded-lg border border-border bg-card text-xs font-medium hover:bg-secondary/50 hover:border-primary/40 transition-colors"
                            >
                              <Video size={11} className="text-[#534AB7]" />
                              Gravação
                            </a>
                          )}
                          {e.transcricao && (
                            <a
                              href={e.transcricao}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 h-7 rounded-lg border border-border bg-card text-xs font-medium hover:bg-secondary/50 hover:border-primary/40 transition-colors"
                            >
                              <ScrollText size={11} className="text-[#534AB7]" />
                              Transcrição
                            </a>
                          )}
                          {e.anexos?.map((a, ai) => (
                            <a
                              key={ai}
                              href={a.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 h-7 rounded-lg border border-border bg-card text-xs font-medium hover:bg-secondary/50 hover:border-primary/40 transition-colors max-w-[220px]"
                            >
                              <Paperclip size={11} className="text-muted-foreground shrink-0" />
                              <span className="truncate">{a.nome}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!notificando}
        onOpenChange={(v) => !v && setNotificando(null)}
        title="Notificar respondente?"
        description={notificando ? `Será enviado um lembrete por e-mail/WhatsApp para ${notificando} responder o questionário pendente.` : undefined}
        confirmLabel="Notificar"
        onConfirm={handleNotificar}
      />
    </div>
  )
}

// ── Visão Geral ─────────────────────────────────────────────────
type PhaseStats = { faseNum: number; nome: string; total: number; concluido: number }
export function VisaoGeral({ empresa, phaseStats }: { empresa: typeof empresasData[string]; phaseStats?: PhaseStats[] }) {
  // CNH (multi-unidade) gets its own dedicated Visão Geral
  if (empresa.tipo === "multi-unidade") {
    return <CnhVisaoGeral />
  }

  const { toast } = useToast()
  const [unidadeSelecionada, setUnidadeSelecionada] = useState<Unidade | null>(empresa.unidades?.[0] ?? null)
  const [notificando, setNotificando] = useState<string | null>(null)
  const [notificados, setNotificados] = useState<string[]>([])

  const handleNotificar = () => {
    if (!notificando) return
    setNotificados((prev) => [...prev, notificando])
    toast({ title: "Lembrete enviado", description: `${notificando} foi notificado para responder o questionário.`, variant: "info" })
    setNotificando(null)
  }

  const statusCounts = [
    { label: "Concluídos",   value: projetos.filter(p => p.status === "concluido").length, cor: "#639922" },
    { label: "Em andamento", value: projetos.filter(p => p.status === "andamento").length, cor: "#003D66" },
    { label: "Pendentes",    value: projetos.filter(p => p.status === "pendente").length,  cor: "#D8D8E0" },
  ]
  const avancoMedio = Math.round(projetos.reduce((acc, p) => acc + p.progresso, 0) / projetos.length)

  const hoje = new Date()
  // Próximas atividades: não concluídas cuja data de início ainda não passou (planejadas)
  const proximasAtividades = fasesIniciais
    .flatMap(f => f.atividades
      .filter(a => !a.concluida && parseDataBR(a.inicio) > hoje)
      .map(a => ({ fase: f.nome, atividade: a.nome, inicio: a.inicio, tipo: "atividade" as const }))
    )
    .sort((a, b) => parseDataBR(a.inicio).getTime() - parseDataBR(b.inicio).getTime())
    .slice(0, 5)

  // Reuniões agendadas futuras (próximas)
  const reunioesProximas = reunioes.filter(r => r.status === "agendada").slice(0, 2)

  // Requer atenção: atividades atrasadas/não realizadas
  const atividadesAtencao = acoesNecessarias(fasesIniciais)
    .filter(a => a.status === "nao_realizado")
    .slice(0, 4)

  // Reuniões desmarcadas / a agendar
  const reunioesAgendar = reunioes.filter(r => r.status === "agendada")

  return (
    <div className="p-5 space-y-5">
      {/* Status report — visão documentos */}
      {empresa.tipoDocumentos ? (() => {
        const allE      = fasesDocumentos.flatMap(f => f.entregas)
        const conclE    = allE.filter(e => e.status === "concluido").length
        const assinE    = allE.filter(e => e.status === "aguardando_assinatura").length
        const andamentoE = allE.filter(e => e.status === "em_andamento").length
        const faseAtualE = fasesDocumentos.find(f => f.status === "em_andamento")
        return (
          <div className="grid grid-cols-4 gap-4">
            <Card className="p-4 flex flex-col justify-between">
              <p className="text-sm font-semibold mb-3">Progresso do Projeto</p>
              <div className="flex-1 flex flex-col justify-center gap-3">
                {fasesDocumentos.map(f => (
                  <div key={f.numero} className="flex items-center gap-2">
                    <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold
                      ${f.status === "concluido" ? "bg-[#E8F5D6] text-[#3B6D11]" : f.status === "em_andamento" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}>
                      {f.numero}
                    </div>
                    <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                      <div className={`h-full rounded-full ${f.status === "concluido" ? "bg-[#639922]" : f.status === "em_andamento" ? "bg-primary" : ""}`}
                        style={{ width: f.status === "concluido" ? "100%" : f.status === "em_andamento" ? "40%" : "0%" }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0 truncate max-w-[80px]">{f.nome}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4 flex flex-col">
              <p className="text-sm font-semibold mb-3">Entregas</p>
              <div className="flex-1 flex flex-col justify-center gap-2">
                {[
                  { label: "Concluídas",    value: conclE,      cor: "#639922" },
                  { label: "Em elaboração", value: andamentoE,  cor: "#003D66" },
                  { label: "Pendentes",     value: allE.length - conclE - andamentoE - assinE, cor: "#D8D8E0" },
                  { label: "Ag. assinatura", value: assinE,     cor: "#F59E0B" },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.cor }} />
                      <span className="text-xs text-muted-foreground">{item.label}</span>
                    </div>
                    <span className="text-xs font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className={`p-4 flex flex-col ${assinE > 0 ? "border-amber-200 bg-amber-50/40" : ""}`}>
              <p className="text-sm font-semibold mb-3">Aguardando Assinatura</p>
              <div className="flex-1 flex flex-col justify-center">
                <p className="text-4xl font-bold text-amber-600 leading-none mb-1">{assinE}</p>
                <p className="text-xs text-amber-700 mb-3">documento{assinE !== 1 ? "s" : ""} pendente{assinE !== 1 ? "s" : ""}</p>
                {assinE > 0 && fasesDocumentos.flatMap(f => f.entregas).filter(e => e.status === "aguardando_assinatura").map(e => (
                  <p key={e.id} className="text-[11px] text-muted-foreground truncate">{e.nome}</p>
                ))}
              </div>
            </Card>
            <Card className="p-4 flex flex-col">
              <p className="text-sm font-semibold mb-3">Fase Atual</p>
              <div className="flex-1 flex flex-col justify-center gap-2">
                {faseAtualE && (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-sm font-bold text-primary">{faseAtualE.numero}</span>
                      </div>
                      <p className="text-sm font-semibold leading-tight">{faseAtualE.nome}</p>
                    </div>
                    <div className="space-y-1.5 mt-1">
                      {faseAtualE.entregas.map(e => (
                        <div key={e.id} className="flex items-center gap-2">
                          {e.status === "concluido"             ? <CheckCircle2 size={11} className="text-[#639922] shrink-0" /> :
                           e.status === "aguardando_assinatura" ? <PenLine size={11} className="text-amber-500 shrink-0" /> :
                           e.status === "em_andamento"          ? <Clock size={11} className="text-primary shrink-0" /> :
                           <Circle size={11} className="text-border shrink-0" />}
                          <p className="text-[11px] text-muted-foreground truncate">{e.nome}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>
        )
      })() : null}

      {/* Status report */}
      {empresa.novo ? (
        <div className="grid grid-cols-4 gap-4">
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <BarChart2 size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Score de Governança</p>
            <p className="text-[11px] text-muted-foreground">Diagnóstico não iniciado</p>
          </Card>
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <ListChecks size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Indicadores</p>
            <p className="text-[11px] text-muted-foreground">Nenhum indicador criado</p>
          </Card>
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <Briefcase size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Próximas Atividades</p>
            <p className="text-[11px] text-muted-foreground">Configure o cronograma para ver as atividades</p>
          </Card>
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <CalendarDays size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Requer Atenção</p>
            <p className="text-[11px] text-muted-foreground">Nenhum item crítico no momento</p>
          </Card>
        </div>
      ) : (
      <>
      {/* ── Banner de atenção (só aparece quando há itens críticos) ── */}
      {!empresa.novo && !empresa.tipoDocumentos && atividadesAtencao.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-red-200 bg-red-50">
          <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
            <AlertTriangle size={15} className="text-red-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-red-800">
              {atividadesAtencao.length} atividade{atividadesAtencao.length > 1 ? "s" : ""} não realizad{atividadesAtencao.length > 1 ? "as" : "a"} — ação necessária
            </p>
            <p className="text-xs text-red-600 truncate mt-0.5">
              {atividadesAtencao.slice(0, 2).map(a => a.atividade.nome).join(" · ")}
              {atividadesAtencao.length > 2 ? ` · +${atividadesAtencao.length - 2} mais` : ""}
            </p>
          </div>
          <span className="text-[10px] font-bold text-red-500 shrink-0 uppercase tracking-wide">Ver abaixo ↓</span>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        {/* Score de Governança */}
        <Card className={cn(
          "p-5 h-56 flex flex-col overflow-hidden",
          empresa.score > 0 && empresa.score < 60 ? "border-amber-200" : ""
        )}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Score de Governança</p>
            {empresa.score > 0 && (() => {
              const s = empresa.score
              const cfg = s >= 80 ? { label: "Excelente", cls: "bg-green-50 text-green-700 border-green-200" }
                : s >= 60 ? { label: "Bom", cls: "bg-blue-50 text-blue-700 border-blue-200" }
                : s >= 40 ? { label: "Em desenvolvimento", cls: "bg-amber-50 text-amber-700 border-amber-200" }
                : { label: "Crítico", cls: "bg-red-50 text-red-700 border-red-200" }
              return (
                <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0", cfg.cls)}>
                  {cfg.label}
                </span>
              )
            })()}
          </div>
          <div className="flex-1 flex items-center justify-center">
            <GaugeChart pct={empresa.score} />
          </div>
        </Card>


        {/* Próximas Atividades */}
        <Card className="p-5 h-56 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <CalendarDays size={13} className="text-primary" />
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary/90">Próximas atividades</span>
            </div>
          </div>
          {proximasAtividades.length === 0 ? (
            <p className="text-xs text-muted-foreground mt-2">Nenhuma atividade planejada.</p>
          ) : (
            <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
              {proximasAtividades.map((a, i) => (
                <div
                  key={i}
                  className="group flex items-start gap-2.5 rounded-lg border border-[#EEEDFE] bg-[#F8F7FF] px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm hover:border-primary/30"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold leading-snug truncate">{a.atividade}</p>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{a.fase}</p>
                    <span className="text-[11px] font-bold text-primary">Início {a.inicio}</span>
                  </div>
                  <ChevronRight size={14} className="shrink-0 mt-0.5 text-primary/30 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80" />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Informações do Projeto */}
        <Card className="p-5 h-56 flex flex-col overflow-hidden">
          <div className="flex items-center gap-1.5 mb-3">
            <Briefcase size={13} className="text-primary" />
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary/90">Projeto</span>
          </div>
          <div className="space-y-2.5 flex-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Consultor</p>
              <p className="text-xs font-semibold">{empresa.consultor}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Setor</p>
              <p className="text-xs font-semibold">{empresa.setor}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Início</p>
                <p className="text-xs font-semibold">{empresa.inicio}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Término</p>
                <p className="text-xs font-semibold">{empresa.fim}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-border">
              {atividadesAtencao.length === 0 ? (
                <div className="flex items-center gap-1.5 text-green-700">
                  <CheckCircle2 size={12} />
                  <span className="text-[11px] font-semibold">Projeto no prazo</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-red-600">
                  <AlertTriangle size={12} />
                  <span className="text-[11px] font-semibold">
                    {atividadesAtencao.length} atividade{atividadesAtencao.length > 1 ? "s" : ""} em atraso
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Requer Atenção */}
        <Card className={cn(
          "p-5 h-56 flex flex-col overflow-hidden transition-colors",
          atividadesAtencao.some(a => a.status === "nao_realizado") ? "border-red-200" : ""
        )}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={13} className="text-amber-600" />
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-600/90">Requer atenção</span>
            </div>
          </div>
          {atividadesAtencao.length === 0 && reunioesAgendar.length === 0 ? (
            <p className="text-xs text-muted-foreground mt-2">Nenhum item crítico no momento.</p>
          ) : (
            <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
              {reunioesAgendar.map((r, i) => (
                <div
                  key={`r-${i}`}
                  className="group flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm hover:border-amber-300 hover:bg-amber-100/70"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold leading-snug truncate">{r.titulo}</p>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{r.participantes}</p>
                    <span className="text-[11px] font-bold text-amber-700">Reunião a reagendar</span>
                  </div>
                  <ChevronRight size={14} className="shrink-0 mt-0.5 text-amber-600 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80" />
                </div>
              ))}
              {atividadesAtencao.map((acao, i) => {
                const isUrgente = acao.status === "nao_realizado"
                return (
                  <div
                    key={`at-${i}`}
                    className={`group flex items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm ${
                      isUrgente
                        ? "border-red-200 bg-red-50 hover:border-red-300 hover:bg-red-100/70"
                        : "border-amber-200 bg-amber-50 hover:border-amber-300 hover:bg-amber-100/70"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold leading-snug truncate">{acao.atividade.nome}</p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">{acao.fase}</p>
                      <span className={`text-[11px] font-bold ${isUrgente ? "text-red-600" : "text-amber-700"}`}>
                        {ATIVIDADE_STATUS_LABEL[acao.status]}
                      </span>
                    </div>
                    <ChevronRight size={14} className={`shrink-0 mt-0.5 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80 ${isUrgente ? "text-red-500" : "text-amber-600"}`} />
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
      </>
      )}

      {/* Gantt */}
      {!empresa.novo && !empresa.tipoDocumentos && (
        <>
          <div className="flex items-center gap-2 pt-1">
            <CalendarDays size={14} className="text-muted-foreground" />
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Cronograma de Fases</p>
            <div className="flex-1 h-px bg-border" />
          </div>
          <CronogramaGantt phaseStats={phaseStats} />
        </>
      )}

      {/* Histórico de respostas + Atividade na plataforma */}
      <div className="flex items-center gap-2 pt-1">
        <Users size={14} className="text-muted-foreground" />
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Engajamento do Cliente</p>
        <div className="flex-1 h-px bg-border" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Histórico */}
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <p className="text-sm font-semibold">Histórico de Respostas</p>
            <span className="text-xs text-muted-foreground">
              {historico.filter(h => h.respondeu).length}/{historico.length} responderam
            </span>
          </div>
          <div className="divide-y divide-border">
            {historico.map((h, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-secondary-foreground">{initials(h.nome)}</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium">{h.nome}</p>
                    <p className="text-[11px] text-muted-foreground">{h.cargo}</p>
                  </div>
                </div>
                {h.respondeu ? (
                  <div className="flex items-center gap-1.5 text-[#639922]">
                    <CheckCircle2 size={13} />
                    <span className="text-xs">{h.data}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock size={13} />
                      <span className="text-xs">Pendente</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs gap-1"
                      disabled={notificados.includes(h.nome)}
                      onClick={() => setNotificando(h.nome)}
                    >
                      <Bell size={11} /> {notificados.includes(h.nome) ? "Notificado" : "Notificar"}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Rastreamento de uso da plataforma */}
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-sm font-semibold">Atividade na Plataforma</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Rastreamento de acessos a indicadores e visualizações de documentos pelos usuários do cliente</p>
          </div>
          <div className="divide-y divide-border">
            {acessosPlataforma.map((a, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-secondary-foreground">{initials(a.usuario)}</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium">{a.usuario} <span className="text-muted-foreground font-normal">· {a.cargo}</span></p>
                    <p className="text-[11px] text-muted-foreground">{ACESSO_ACAO_LABEL[a.acao]}: {a.nome}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="gray" className="text-[10px] gap-1">
                    {a.tipo === "documento" ? <Paperclip size={9} /> : <Eye size={9} />}
                    {a.tipo === "documento" ? "Documento" : "Indicador"}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">{a.data} às {a.hora}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={!!notificando}
        onOpenChange={(v) => !v && setNotificando(null)}
        title="Notificar respondente?"
        description={notificando ? `Será enviado um lembrete por e-mail/WhatsApp para ${notificando} responder o questionário pendente.` : undefined}
        confirmLabel="Notificar"
        onConfirm={handleNotificar}
      />
    </div>
  )
}
