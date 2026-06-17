"use client"
import { useState } from "react"
import { Topbar } from "@/components/layout/topbar"
import {
  PageTabs as Tabs,
  PageTabsList as TabsList,
  PageTabsTrigger as TabsTrigger,
  PageTabsContent as TabsContent,
} from "@/components/ui/page-tabs"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  GraduationCap, FlaskConical, FolderOpen,
  Download, ExternalLink, CheckCircle2, Clock,
  AlertCircle, BarChart3, ChevronRight, ArrowRight,
  FileText, File, Presentation, Sparkles, Bell,
  Filter,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ── Dados: Testes por fase ─────────────────────────────────────────
const fases = [
  {
    fase: "Fase 1 — Autoconhecimento",
    periodo: "jan – mar 2026",
    concluida: true,
    testes: [
      {
        nome: "DISC — Perfil Comportamental",
        tipo: "DISC",
        aplicado: "12/01/2026",
        status: "Concluído",
        resultado: "Perfil Dominante / Influente (DI)",
        resumo: "Alta orientação a resultados com forte capacidade de influência. Ponto de atenção: paciência em processos colaborativos.",
      },
      {
        nome: "Inventário de Valores Pessoais",
        tipo: "Valores",
        aplicado: "28/01/2026",
        status: "Concluído",
        resultado: "Tradição · Liderança · Impacto Social",
        resumo: "Valores centrais alinhados ao propósito familiar. Forte senso de legado e responsabilidade geracional.",
      },
    ],
  },
  {
    fase: "Fase 2 — Liderança e Governança",
    periodo: "abr – jun 2026",
    concluida: false,
    testes: [
      {
        nome: "Assessment de Liderança — IBGC",
        tipo: "Liderança",
        aplicado: "03/04/2026",
        status: "Concluído",
        resultado: "Nível Avançado — 87/100",
        resumo: "Demonstra maturidade na tomada de decisão estratégica. Área de desenvolvimento: delegação e formação de sucessores.",
      },
      {
        nome: "Avaliação 360° — Conselho de Família",
        tipo: "360°",
        aplicado: "—",
        status: "Pendente",
        resultado: "—",
        resumo: "Avaliação pelos pares do Conselho. Prevista para julho/2026.",
      },
    ],
  },
  {
    fase: "Fase 3 — Sucessão e Impacto",
    periodo: "jul – dez 2026",
    concluida: false,
    testes: [
      {
        nome: "Mapa de Competências Sucessórias",
        tipo: "Sucessão",
        aplicado: "—",
        status: "Planejado",
        resultado: "—",
        resumo: "Mapeamento de aderência ao perfil do sucessor principal. Previsto para set/2026.",
      },
    ],
  },
]

const tipoColor: Record<string, string> = {
  DISC:      "bg-purple-100 text-purple-700",
  Valores:   "bg-blue-100 text-blue-700",
  Liderança: "bg-indigo-100 text-indigo-700",
  "360°":    "bg-teal-100 text-teal-700",
  Sucessão:  "bg-amber-100 text-amber-700",
}

// ── Dados: Arquivos unificados ────────────────────────────────────
type Arquivo = {
  nome: string
  categoria: string
  competencia?: string
  tamanho: string
  data: string
  tipo: "PDF" | "DOCX" | "PPTX"
}

const arquivos: Arquivo[] = [
  { nome: "DISC — Relatório Completo",                  categoria: "Teste",         competencia: "Autoconhecimento",    tamanho: "1.2 MB",  data: "12/01/2026", tipo: "PDF"  },
  { nome: "Inventário de Valores — Resultado",           categoria: "Teste",         competencia: "Autoconhecimento",    tamanho: "840 KB",  data: "28/01/2026", tipo: "PDF"  },
  { nome: "Assessment Liderança IBGC — Laudo",           categoria: "Teste",         competencia: "Liderança",           tamanho: "2.1 MB",  data: "10/04/2026", tipo: "PDF"  },
  { nome: "Plano de Ação — Gestão de Conflitos",         categoria: "Documento PDI", competencia: "Gestão de Conflitos", tamanho: "320 KB",  data: "15/03/2026", tipo: "DOCX" },
  { nome: "Feedback Mentor — Ciclo Abr/2026",            categoria: "Documento PDI", competencia: "Geral",               tamanho: "180 KB",  data: "30/04/2026", tipo: "PDF"  },
  { nome: "Certificado IBGC — Governança Familiar",      categoria: "Certificado",   tamanho: "560 KB",  data: "mai 2026",   tipo: "PDF"  },
  { nome: "Diploma — Curso ESG Avançado FGV",            categoria: "Diploma",       tamanho: "1.4 MB",  data: "mar 2026",   tipo: "PDF"  },
  { nome: "Carta de Recomendação — Dr. André Camargo",   categoria: "Carta",         tamanho: "210 KB",  data: "fev 2026",   tipo: "PDF"  },
  { nome: "Apresentação Programa Academia de Herdeiros", categoria: "Apresentação",  tamanho: "4.7 MB",  data: "jan 2026",   tipo: "PPTX" },
  { nome: "Relatório Parcial PDI 2025",                  categoria: "Relatório",     tamanho: "890 KB",  data: "dez 2025",   tipo: "PDF"  },
]

const categorias = ["Todos", "Teste", "Documento PDI", "Certificado", "Diploma", "Carta", "Apresentação", "Relatório"]

const categoriaColor: Record<string, string> = {
  Teste:          "bg-purple-100 text-purple-700",
  "Documento PDI":"bg-primary/8 text-primary",
  Certificado:    "bg-green-100 text-green-700",
  Diploma:        "bg-blue-100 text-blue-700",
  Carta:          "bg-violet-100 text-violet-700",
  Apresentação:   "bg-amber-100 text-amber-700",
  Relatório:      "bg-gray-100 text-gray-600",
}

const tipoIcon = {
  PDF:  { bg: "bg-red-50",    icon: <FileText size={16} className="text-red-500" />,    label: "PDF"  },
  DOCX: { bg: "bg-blue-50",   icon: <File size={16} className="text-blue-500" />,       label: "DOCX" },
  PPTX: { bg: "bg-orange-50", icon: <Presentation size={16} className="text-orange-500" />, label: "PPTX" },
}

// ── Dados: PDI ────────────────────────────────────────────────────
type StatusCompetencia = "Em andamento" | "Concluído" | "Planejado"

const competencias = [
  { nome: "Gestão de Conflitos Familiares",        progresso: 72,  status: "Em andamento" as StatusCompetencia, mentor: "Dr. André Camargo",    testeVinculado: null },
  { nome: "Liderança em Governança Corporativa",   progresso: 85,  status: "Em andamento" as StatusCompetencia, mentor: "Carlos Mendes",         testeVinculado: null },
  { nome: "ESG e Sustentabilidade Empresarial",    progresso: 40,  status: "Em andamento" as StatusCompetencia, mentor: "Profa. Lucia Ferreira",  testeVinculado: { nome: "Avaliação 360°", status: "Pendente" } },
  { nome: "Comunicação Institucional",             progresso: 100, status: "Concluído"    as StatusCompetencia, mentor: "—",                      testeVinculado: null },
  { nome: "Planejamento Sucessório Avançado",      progresso: 0,   status: "Planejado"    as StatusCompetencia, mentor: "Dr. André Camargo",    testeVinculado: { nome: "Mapa de Competências Sucessórias", status: "Planejado" } },
]

const objetivos = [
  { objetivo: "Concluir revisão do PDGC 2026-2028 com aprovação unânime do Conselho", prazo: "jul 2026", status: "Em andamento" },
  { objetivo: "Implementar programa Academia de Herdeiros para 3ª e 4ª gerações",      prazo: "set 2026", status: "Em andamento" },
  { objetivo: "Publicar Relatório ESG 2025 com asseguração externa",                   prazo: "jun 2026", status: "Em andamento" },
  { objetivo: "Concluir due diligence e integração LogVia S.A.",                       prazo: "ago 2026", status: "Atrasado"    },
  { objetivo: "Estruturar comitê de compliance e riscos do Conselho",                  prazo: "dez 2026", status: "Planejado"   },
]

const historico = [
  { periodo: "2025", nota: "Excelente", destaques: "Liderança na aquisição de Campos Frios S.A., reestruturação do Conselho Consultivo" },
  { periodo: "2024", nota: "Muito Bom", destaques: "Implantação do Comitê de Sucessão, aprovação do Acordo de Família v2" },
  { periodo: "2023", nota: "Muito Bom", destaques: "Certificação em Governança pelo IBGC, presidência do Conselho de Herdeiros" },
  { periodo: "2022", nota: "Bom",       destaques: "Primeiro ano como Presidente do Conselho, adaptação ao novo Regimento" },
]

const statusObjColor: Record<string, string> = {
  "Em andamento": "text-foreground",
  Atrasado:       "text-red-600",
  Planejado:      "text-muted-foreground/60",
  Concluído:      "text-muted-foreground",
}

// ── Subcomponents ─────────────────────────────────────────────────

function ProgressBar({ value, status }: { value: number; status: StatusCompetencia }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-1 flex-1 bg-secondary rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", status === "Concluído" ? "bg-muted-foreground" : "bg-primary")}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="w-8 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{value}%</span>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────
export default function DesenvolvimentoPessoalPage() {
  const [filtroAtivo, setFiltroAtivo] = useState("Todos")

  const arquivosFiltrados = filtroAtivo === "Todos"
    ? arquivos
    : arquivos.filter((a) => a.categoria === filtroAtivo)

  const testesPendentes = fases.flatMap((f) => f.testes).filter((t) => t.status === "Pendente")

  return (
    <>
      <Topbar title="Desenvolvimento Pessoal" userName="Carlos Souza" userRole="Plantar Agro" userInitials="CS" />

      <Tabs defaultValue="pdi" className="flex flex-col flex-1 overflow-hidden">
        <TabsList>
          <TabsTrigger value="pdi"><GraduationCap />PDI</TabsTrigger>
          <TabsTrigger value="testes">
            <FlaskConical />Testes
            {testesPendentes.length > 0 && (
              <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white">
                {testesPendentes.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="arquivos"><FolderOpen />Arquivos</TabsTrigger>
        </TabsList>

        {/* ── PDI ─────────────────────────────────────────────── */}
        <TabsContent value="pdi" className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-8">

            {/* Header */}
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Plano de Desenvolvimento Individual</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">Eduardo Vianello Neto · Presidente do Conselho · Ciclo 2026</p>
            </div>

            {/* Acionamentos: testes pendentes */}
            {testesPendentes.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Bell size={15} className="text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-amber-900 mb-1">
                    {testesPendentes.length} avaliação aguarda sua participação
                  </p>
                  <p className="text-[12px] text-amber-800 mb-3">
                    Complete as avaliações abaixo para avançar no seu ciclo de desenvolvimento.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {testesPendentes.map((t) => (
                      <button
                        key={t.nome}
                        className="flex items-center gap-1.5 text-[12px] font-medium bg-white border border-amber-300 text-amber-800 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors"
                      >
                        <FlaskConical size={11} />
                        {t.nome}
                        <ArrowRight size={11} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Competências */}
            <section className="space-y-1">
              <h2 className="text-sm font-semibold text-foreground mb-4">Competências em desenvolvimento</h2>
              <div className="space-y-3">
                {competencias.map((c) => (
                  <Card key={c.nome} className={cn(
                    "p-4 transition-all",
                    c.testeVinculado?.status === "Pendente" && "border-amber-200"
                  )}>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <p className="text-sm font-medium">{c.nome}</p>
                          {c.status === "Concluído" && (
                            <CheckCircle2 size={13} className="text-green-500 shrink-0" />
                          )}
                        </div>
                        {c.mentor !== "—" && (
                          <p className="text-[11px] text-muted-foreground">Mentor: {c.mentor}</p>
                        )}
                      </div>

                      {/* Acionamento de teste inline */}
                      {c.testeVinculado && (
                        <button className={cn(
                          "shrink-0 flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition-colors",
                          c.testeVinculado.status === "Pendente"
                            ? "bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100"
                            : "bg-muted/40 border-border text-muted-foreground hover:bg-accent"
                        )}>
                          <FlaskConical size={11} />
                          {c.testeVinculado.status === "Pendente" ? "Fazer avaliação" : "Avaliação planejada"}
                          {c.testeVinculado.status === "Pendente" && <ChevronRight size={11} />}
                        </button>
                      )}
                    </div>
                    <ProgressBar value={c.progresso} status={c.status} />
                  </Card>
                ))}
              </div>
            </section>

            {/* Objetivos */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-foreground">Objetivos do ciclo 2026</h2>
              <Card className="overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/20">
                      <th className="py-2.5 px-5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Objetivo</th>
                      <th className="py-2.5 px-4 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">Prazo</th>
                      <th className="py-2.5 px-5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {objetivos.map((o) => (
                      <tr key={o.objetivo} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3.5 px-5 text-sm leading-snug">{o.objetivo}</td>
                        <td className="py-3.5 px-4 text-sm text-muted-foreground tabular-nums whitespace-nowrap">{o.prazo}</td>
                        <td className={cn("py-3.5 px-5 text-[12px] font-medium", statusObjColor[o.status])}>{o.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </section>

            {/* Histórico */}
            <section className="space-y-4">
              <h2 className="text-sm font-semibold text-foreground">Histórico de avaliações</h2>
              <Card className="overflow-hidden divide-y divide-border">
                {historico.map((h) => (
                  <div key={h.periodo} className="flex items-start gap-6 px-5 py-4 hover:bg-muted/20 transition-colors">
                    <span className="text-sm tabular-nums text-muted-foreground w-10 shrink-0">{h.periodo}</span>
                    <span className="text-sm font-semibold w-24 shrink-0">{h.nota}</span>
                    <p className="text-sm text-muted-foreground leading-relaxed">{h.destaques}</p>
                  </div>
                ))}
              </Card>
            </section>

            {/* Nota mentor */}
            <section className="border-t border-border pt-6">
              <h2 className="text-sm font-semibold text-foreground mb-3">Nota do mentor</h2>
              <blockquote className="border-l-2 border-primary/30 pl-4 text-sm text-muted-foreground leading-relaxed italic max-w-2xl">
                "Eduardo demonstra maturidade crescente na condução de temas sensíveis junto à família controladora.
                O principal ponto de desenvolvimento para o ciclo 2026 é o avanço na integração da LogVia e a
                estruturação do programa de formação para a 4ª geração."
              </blockquote>
              <p className="text-xs text-muted-foreground pl-4 mt-2">Dr. André Camargo · maio 2026</p>
            </section>
          </div>
        </TabsContent>

        {/* ── Testes ──────────────────────────────────────────── */}
        <TabsContent value="testes" className="flex-1 overflow-y-auto">
          <div className="p-5 space-y-6">
            {fases.map((f) => (
              <div key={f.fase}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={cn("w-2 h-2 rounded-full shrink-0", f.concluida ? "bg-green-500" : "bg-primary/30")} />
                  <p className="text-sm font-semibold flex-1">{f.fase}</p>
                  <span className="text-[11px] text-muted-foreground">{f.periodo}</span>
                  {f.concluida && <Badge variant="green" className="text-[10px]"><CheckCircle2 size={10} />Concluída</Badge>}
                </div>

                <div className="ml-5 space-y-2.5">
                  {f.testes.map((t) => (
                    <Card key={t.nome} className={cn(
                      "overflow-hidden transition-all",
                      t.status === "Pendente" && "border-amber-200"
                    )}>
                      <div className="p-4 flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/6 flex items-center justify-center shrink-0 mt-0.5">
                          <BarChart3 size={16} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <p className="text-sm font-semibold leading-snug">{t.nome}</p>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {t.status === "Concluído" && <CheckCircle2 size={13} className="text-green-600" />}
                              {t.status === "Pendente"  && <Clock size={13} className="text-amber-500" />}
                              {t.status === "Planejado" && <AlertCircle size={13} className="text-muted-foreground/40" />}
                              <span className={cn("text-[11px] font-medium",
                                t.status === "Concluído" ? "text-green-700"
                                : t.status === "Pendente" ? "text-amber-600"
                                : "text-muted-foreground/60"
                              )}>{t.status}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", tipoColor[t.tipo] ?? "bg-gray-100 text-gray-600")}>
                              {t.tipo}
                            </span>
                            {t.aplicado !== "—" && (
                              <span className="text-[11px] text-muted-foreground">Aplicado em {t.aplicado}</span>
                            )}
                            {t.resultado !== "—" && (
                              <span className="text-[11px] font-medium text-foreground">{t.resultado}</span>
                            )}
                          </div>
                          <p className="text-[12px] text-muted-foreground leading-relaxed">{t.resumo}</p>
                        </div>
                        <div className="shrink-0 mt-0.5">
                          {t.status === "Concluído" && (
                            <Button size="sm" variant="outline" className="gap-1.5 text-[11px]">
                              Ver resultado <ExternalLink size={11} />
                            </Button>
                          )}
                          {t.status === "Pendente" && (
                            <Button size="sm" className="gap-1.5 text-[11px] bg-amber-500 hover:bg-amber-600 text-white border-0">
                              Iniciar avaliação <ArrowRight size={11} />
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* ── Arquivos ────────────────────────────────────────── */}
        <TabsContent value="arquivos" className="flex-1 overflow-y-auto">
          <div className="p-5 space-y-4">

            {/* Filtros */}
            <div className="flex items-center gap-2 flex-wrap">
              <Filter size={13} className="text-muted-foreground shrink-0" />
              {categorias.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFiltroAtivo(cat)}
                  className={cn(
                    "text-[12px] font-medium px-3 py-1.5 rounded-full border transition-all duration-150",
                    filtroAtivo === cat
                      ? "bg-primary text-white border-primary"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground bg-white"
                  )}
                >
                  {cat}
                  {cat !== "Todos" && (
                    <span className="ml-1 text-[10px] opacity-60">
                      {arquivos.filter((a) => a.categoria === cat).length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Tabela de arquivos */}
            <Card className="overflow-hidden">
              <div className="px-6 py-3 border-b border-border bg-muted/20 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {arquivosFiltrados.length} arquivo{arquivosFiltrados.length !== 1 ? "s" : ""}
                </p>
                <Button size="sm" variant="outline" className="text-[11px]">
                  <FolderOpen size={12} />Adicionar
                </Button>
              </div>

              <div className="divide-y divide-border">
                {arquivosFiltrados.map((a) => {
                  const icone = tipoIcon[a.tipo]
                  return (
                    <div
                      key={a.nome}
                      className="group flex items-center gap-4 px-6 py-4 hover:bg-accent/20 transition-colors"
                    >
                      {/* Ícone tipo arquivo */}
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", icone.bg)}>
                        {icone.icon}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate mb-1">{a.nome}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", categoriaColor[a.categoria] ?? "bg-gray-100 text-gray-600")}>
                            {a.categoria}
                          </span>
                          {a.competencia && (
                            <span className="text-[11px] text-muted-foreground">{a.competencia}</span>
                          )}
                          <span className="text-[11px] text-muted-foreground">{a.tamanho}</span>
                          <span className="text-[11px] text-muted-foreground">{a.data}</span>
                        </div>
                      </div>

                      {/* Tipo badge */}
                      <span className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest w-10 text-center shrink-0">
                        {a.tipo}
                      </span>

                      {/* Ações on hover */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-150">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                          <ExternalLink size={13} />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                          <Download size={13} />
                        </Button>
                      </div>
                    </div>
                  )
                })}

                {arquivosFiltrados.length === 0 && (
                  <div className="py-12 text-center">
                    <FolderOpen size={28} className="mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">Nenhum arquivo nesta categoria</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </>
  )
}
