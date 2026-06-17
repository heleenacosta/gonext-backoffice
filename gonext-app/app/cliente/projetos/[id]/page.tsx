"use client"
import { useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"
import { PageTabs as Tabs, PageTabsList as TabsList, PageTabsTrigger as TabsTrigger, PageTabsContent as TabsContent } from "@/components/ui/page-tabs"
import { GanttChart } from "@/components/charts/gantt-chart"
import {
  ChevronLeft, ClipboardList, FileText, Download, CheckCircle2, Clock, CalendarClock,
  ChevronDown, LayoutDashboard, PackageCheck, AlertCircle, PenLine,
} from "lucide-react"
import { PROJETOS_CLIENTE, type FormularioCliente } from "@/lib/projetos-cliente"
import {
  GANTT_CRONOGRAMA, MESES, ANO_BOUNDARIES, HOJE_IDX, HISTORICO_ATIVIDADES,
} from "@/lib/cronograma-cliente"
import { AtividadePanel } from "@/components/cronograma/atividade-panel"
import { PlanoFases, type FasePlano } from "@/components/cronograma/plano-fases"

const ESCALA = ["Não atende", "Atende parcialmente", "Atende", "Atende totalmente"]

const statusVariant = (s: string): "green" | "amber" | "default" =>
  s === "Concluído" ? "green" : s === "Aguardando você" ? "amber" : "default"

// ── Formulário Dialog ─────────────────────────────────────────────

function ResponderFormularioDialog({
  formulario, open, onOpenChange, onSubmit,
}: {
  formulario: FormularioCliente | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: () => void
}) {
  const [respostas, setRespostas] = useState<Record<number, number>>({})
  if (!formulario) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{formulario.nome}</DialogTitle>
          <DialogDescription>{formulario.descricao}</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          {formulario.perguntas.map((pergunta, i) => (
            <div key={i} className="space-y-2">
              <p className="text-sm font-medium">{i + 1}. {pergunta}</p>
              <div className="grid grid-cols-2 gap-2">
                {ESCALA.map((opcao, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setRespostas((r) => ({ ...r, [i]: idx }))}
                    className={`rounded-lg border px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                      respostas[i] === idx
                        ? "border-primary bg-primary/5 text-primary font-semibold"
                        : "border-border hover:bg-accent/30"
                    }`}
                  >
                    {opcao}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button
            type="button" size="sm"
            disabled={Object.keys(respostas).length < formulario.perguntas.length}
            onClick={() => { onSubmit(); setRespostas({}) }}
          >
            Enviar respostas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Page ──────────────────────────────────────────────────────────

export default function ClienteProjetoDetailPage() {
  const params = useParams()
  const id = String(params.id)
  const projeto = PROJETOS_CLIENTE.find((p) => String(p.id) === id) ?? PROJETOS_CLIENTE[0]
  const { toast } = useToast()

  const allFormularios = PROJETOS_CLIENTE.flatMap((p) => p.formularios)
  const [respondidos, setRespondidos] = useState<Set<number>>(
    new Set(allFormularios.filter((f) => f.status === "Respondido").map((f) => f.id))
  )
  const [selecionado, setSelecionado] = useState<FormularioCliente | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [expandedSubProjeto, setExpandedSubProjeto] = useState<number | null>(null)

  const [selectedRowId, setSelectedRowId] = useState<string | null>(null)

  // ── Fases do Plano de Trabalho (compartilhadas entre Visão Geral e Cronograma) ──
  const fasesCliente: FasePlano[] = [
    { numero: 1, nome: "Diagnóstico", status: "concluido",
      entregas: [
        { nome: "Diagnóstico de Governança Corporativa", tipo: "documento", status: "concluido" },
        { nome: "Ata — Alinhamento de Expectativas e Customização do Projeto", tipo: "ata", status: "concluido" },
      ],
    },
    { numero: 2, nome: "Instrumentos da Governança", status: "em_andamento",
      entregas: [
        { nome: "PDGC — Protocolo Geral de Governança", tipo: "assinatura", status: "aguardando_assinatura" },
        { nome: "Regimento Interno do CAD", tipo: "documento", status: "em_andamento" },
      ],
    },
    { numero: 3, nome: "Conselho de Administração", status: "pendente",
      entregas: [
        { nome: "Sumário Executivo e Calendário Anual", tipo: "documento", status: "pendente" },
        { nome: "Agenda Anual do Conselho", tipo: "documento", status: "pendente" },
        { nome: "Dinâmica de Reuniões — Reunião Modelo", tipo: "documento", status: "pendente" },
      ],
    },
    { numero: 4, nome: "Sucessão", status: "pendente",
      entregas: [
        { nome: "Assessment e PDI dos Herdeiros e Sucessores", tipo: "documento", status: "pendente" },
        { nome: "Ata — Modelagem do Processo Sucessório", tipo: "ata", status: "pendente" },
      ],
    },
    { numero: 5, nome: "Acompanhamento", status: "pendente",
      entregas: [
        { nome: "Atas das Reuniões do Conselho", tipo: "ata", status: "pendente" },
        { nome: "Sistemática de Implementação do Conselho", tipo: "documento", status: "pendente" },
        { nome: "Relatório de Performance e Metas Econômico-Financeiras", tipo: "documento", status: "pendente" },
      ],
    },
  ]

  const formulariosPendentes = projeto.formularios.filter((f) => !respondidos.has(f.id))
  const formulariosConcluidos = projeto.formularios.filter((f) => respondidos.has(f.id))
  const entregasConcluidas = fasesCliente.flatMap((fase) =>
    fase.entregas.filter((e) => e.status === "concluido")
  )
  const assinaturasPendentes = fasesCliente.flatMap((fase) =>
    fase.entregas.filter((e) => e.status === "aguardando_assinatura")
  )

  const [assinaturaDialogItem, setAssinaturaDialogItem] = useState<string | null>(null)
  const [assinaturasConcluidas, setAssinaturasConcluidas] = useState<Set<string>>(new Set())

  const handleAssinar = (nome: string) => {
    setAssinaturasConcluidas((prev) => new Set([...prev, nome]))
    setAssinaturaDialogItem(null)
    toast({ title: "Documento assinado", description: `"${nome}" foi assinado com sucesso.` })
  }

  const atividadeSelecionada = selectedRowId
    ? HISTORICO_ATIVIDADES.find((a) => a.id === selectedRowId) ?? null
    : null

  const handleRowClick = (rowId: string) => {
    setSelectedRowId((prev) => (prev === rowId ? null : rowId))
  }

  const abrirFormulario = (f: FormularioCliente) => {
    setSelecionado(f)
    setDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!selecionado) return
    setRespondidos((prev) => new Set([...prev, selecionado.id]))
    setDialogOpen(false)
    toast({ title: "Respostas enviadas", description: `O formulário "${selecionado.nome}" foi respondido com sucesso.` })
  }

  return (
    <>
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="px-4 py-3.5 border-b border-border bg-card flex items-center gap-3 shrink-0">
        <Link
          href="/cliente/projetos"
          className="flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors shrink-0"
          aria-label="Voltar para projetos"
        >
          <ChevronLeft size={18} />
        </Link>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold truncate">{projeto.nome}</h2>
          <p className="text-xs text-muted-foreground truncate">{projeto.descricao}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-semibold">Prazo</p>
            <p className="text-sm font-semibold">{projeto.prazo}</p>
          </div>
          <Badge variant={statusVariant(projeto.status)}>{projeto.status}</Badge>
        </div>
      </div>

      {/* ── Tabs ────────────────────────────────────────────────── */}
      <Tabs defaultValue="visao-geral" className="flex flex-col flex-1 overflow-hidden">
        <TabsList>
          <TabsTrigger value="visao-geral"><LayoutDashboard />Visão Geral</TabsTrigger>
          <TabsTrigger value="formularios"><ClipboardList />Formulários</TabsTrigger>
          <TabsTrigger value="documentos"><FileText />Documentos</TabsTrigger>
          <TabsTrigger value="cronograma"><CalendarClock />Cronograma</TabsTrigger>
        </TabsList>

        {/* ── Visão Geral ─────────────────────────────────────── */}
        <TabsContent value="visao-geral">
          <div className="p-5 space-y-6">

            {/* Barra de progresso do projeto */}
            <Card className="px-5 py-4">
              <div className="flex items-center gap-5">
                <div className="flex-1">
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Progresso do projeto</span>
                    <span className="text-sm font-bold text-foreground tabular-nums">{projeto.progresso}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-700"
                      style={{ width: `${projeto.progresso}%` }}
                    />
                  </div>
                </div>
                <div className="text-right shrink-0 pl-2 border-l border-border">
                  <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-semibold">Prazo</p>
                  <p className="text-sm font-semibold">{projeto.prazo}</p>
                </div>
              </div>
            </Card>

            {/* O que você precisa fazer */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={13} className="text-amber-500 shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">O que você precisa fazer</h3>
              </div>
              {assinaturasPendentes.length === 0 && formulariosPendentes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/10 px-5 py-5 flex items-center gap-3">
                  <CheckCircle2 size={16} className="text-[#639922] shrink-0" />
                  <p className="text-sm text-muted-foreground">Tudo em dia! Nenhuma pendência.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Assinaturas pendentes — em destaque */}
                  {assinaturasPendentes.filter((e) => !assinaturasConcluidas.has(e.nome)).map((e, i) => (
                    <Card key={i} className="overflow-hidden border-amber-200 bg-amber-50/40">
                      <div className="flex items-center gap-3 px-4 py-3.5">
                        <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
                          <PenLine size={15} className="text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{e.nome}</p>
                          <p className="text-xs text-amber-700/80 font-medium">Requer sua assinatura digital</p>
                        </div>
                        <Button size="sm" className="shrink-0" onClick={() => setAssinaturaDialogItem(e.nome)}>
                          <PenLine size={13} /> Assinar
                        </Button>
                      </div>
                    </Card>
                  ))}

                  {/* Formulários pendentes */}
                  {formulariosPendentes.map((f) => (
                    <Card key={f.id} className="overflow-hidden">
                      <div className="flex items-center gap-3 px-4 py-3.5">
                        <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                          <ClipboardList size={15} className="text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{f.nome}</p>
                          <p className="text-xs text-muted-foreground">{f.descricao}</p>
                        </div>
                        <Badge variant="amber" className="shrink-0 text-[10px]">
                          <Clock size={10} />Pendente
                        </Badge>
                        <Button size="sm" className="shrink-0" onClick={() => abrirFormulario(f)}>Responder</Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Andamento do Projeto */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CalendarClock size={13} className="text-[#534AB7] shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Andamento do Projeto</h3>
              </div>
              <Card className="p-4">
                <PlanoFases fases={fasesCliente} />
              </Card>
            </div>

            {/* O que já foi entregue */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <PackageCheck size={13} className="text-[#639922] shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">O que já foi entregue</h3>
              </div>
              {entregasConcluidas.length === 0 && projeto.documentos.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/10 px-5 py-5">
                  <p className="text-sm text-muted-foreground text-center">Nenhuma entrega concluída ainda.</p>
                </div>
              ) : (
                <Card className="overflow-hidden">
                  <div className="divide-y divide-border">
                    {/* Entregas concluídas das fases */}
                    {entregasConcluidas.map((e, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-3.5">
                        <div className="w-9 h-9 rounded-lg bg-[#E8F5D6] border border-[#B7DCA0] flex items-center justify-center shrink-0">
                          <CheckCircle2 size={15} className="text-[#639922]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{e.nome}</p>
                          <p className="text-xs text-muted-foreground capitalize">{e.tipo ?? "Documento"}</p>
                        </div>
                        <Badge variant="green" className="text-[10px] shrink-0">
                          <CheckCircle2 size={10} />Concluído
                        </Badge>
                      </div>
                    ))}
                    {/* Documentos disponíveis */}
                    {projeto.documentos.map((d) => (
                      <div key={d.nome} className="flex items-center gap-3 px-4 py-3.5">
                        <div className="w-9 h-9 rounded-lg bg-[#E6F1FB] border border-blue-100 flex items-center justify-center shrink-0">
                          <FileText size={15} className="text-[#185FA5]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{d.nome}</p>
                          <p className="text-xs text-muted-foreground">{d.tamanho} · {d.data}</p>
                        </div>
                        <Button size="sm" variant="outline" className="shrink-0"><Download size={13} />Baixar</Button>
                      </div>
                    ))}
                    {/* Formulários respondidos */}
                    {formulariosConcluidos.map((f) => (
                      <div key={f.id} className="flex items-center gap-3 px-4 py-3.5">
                        <div className="w-9 h-9 rounded-lg bg-[#EEEDFE] border border-[#CECBF6] flex items-center justify-center shrink-0">
                          <ClipboardList size={15} className="text-[#534AB7]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{f.nome}</p>
                          <p className="text-xs text-muted-foreground">{f.descricao}</p>
                        </div>
                        <Badge variant="green" className="text-[10px] shrink-0">
                          <CheckCircle2 size={10} />Respondido
                        </Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

          </div>
        </TabsContent>

        {/* ── Formulários ─────────────────────────────────────── */}
        <TabsContent value="formularios">
          <div className="p-5 space-y-3">
            {PROJETOS_CLIENTE.map((subProjeto) => {
              const isExpanded = expandedSubProjeto === subProjeto.id
              const pendentes = subProjeto.formularios.filter((f) => f.status !== "Respondido").length
              return (
                <Card key={subProjeto.id} className="overflow-hidden">
                  {/* Card header — clicável para expandir */}
                  <button
                    onClick={() => setExpandedSubProjeto(isExpanded ? null : subProjeto.id)}
                    className="w-full p-5 flex items-center gap-4 hover:bg-accent/20 transition-colors text-left"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                      <FileText size={17} className="text-[#534AB7]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold">{subProjeto.nome}</p>
                        <Badge variant={statusVariant(subProjeto.status)} className="text-[10px]">
                          {subProjeto.status}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">{subProjeto.descricao}</p>
                    </div>

                    {/* Progresso */}
                    <div className="w-36 shrink-0 hidden sm:block">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Progresso</span>
                        <span className="font-medium">{subProjeto.progresso}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${subProjeto.progresso}%` }} />
                      </div>
                    </div>

                    {/* Formulários pendentes */}
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground shrink-0 w-36">
                      <ClipboardList size={12} />
                      {pendentes} formulário(s) pendente(s)
                    </div>

                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-muted-foreground transition-transform duration-200 ${isExpanded ? "rotate-0" : "-rotate-90"}`}
                    />
                  </button>

                  {/* Formulários expandidos */}
                  {isExpanded && (
                    <div className="border-t border-border divide-y divide-border bg-muted/10">
                      {subProjeto.formularios.map((f) => (
                        <div key={f.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-accent/20 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
                            <ClipboardList size={14} className="text-[#534AB7]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium truncate">{f.nome}</p>
                            <p className="text-[11px] text-muted-foreground">{f.descricao}</p>
                          </div>
                          {respondidos.has(f.id) ? (
                            <Badge variant="green" className="shrink-0 text-[10px]">
                              <CheckCircle2 size={10} />Respondido
                            </Badge>
                          ) : (
                            <>
                              <Badge variant="amber" className="shrink-0 text-[10px]">
                                <Clock size={10} />Pendente
                              </Badge>
                              <Button size="sm" onClick={() => abrirFormulario(f)}>Responder</Button>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* ── Documentos ──────────────────────────────────────── */}
        <TabsContent value="documentos">
          <div className="p-5">
            <Card className="overflow-hidden">
              <div className="divide-y divide-border">
                {projeto.documentos.map((d) => (
                  <div key={d.nome} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-9 h-9 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                      <FileText size={16} className="text-[#185FA5]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{d.nome}</p>
                      <p className="text-[11px] text-muted-foreground">{d.tamanho} · {d.data}</p>
                    </div>
                    <Button size="sm" variant="outline"><Download size={13} />Baixar</Button>
                  </div>
                ))}
                {projeto.documentos.length === 0 && (
                  <p className="text-sm text-muted-foreground px-5 py-4">Nenhum documento disponível.</p>
                )}
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* ── Cronograma ──────────────────────────────────────── */}
        <TabsContent value="cronograma" className="flex flex-col overflow-hidden p-0">
          <div className="flex-1 overflow-y-auto">

            {/* Plano de Trabalho — fases */}
            <div className="px-5 pt-5 pb-3">
              <PlanoFases fases={fasesCliente} />
            </div>

            {/* Instrução */}
            <div className="px-5 py-3 border-b border-border bg-muted/20 flex items-center gap-2">
              <CalendarClock size={13} className="text-muted-foreground shrink-0" />
              <p className="text-[11px] text-muted-foreground">
                Clique em uma atividade para ver o histórico detalhado de reuniões, entregas e alterações.
              </p>
            </div>

            {/* Gantt */}
            <div className="p-5">
              <Card className="overflow-hidden">
                <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Plano de Trabalho</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{projeto.nome} · Plantar Agro</p>
                  </div>
                  <span className="text-[10px] font-medium text-[#003D66] bg-[#003D66]/8 px-2 py-0.5 rounded-full">
                    mar 2025 – jun 2026
                  </span>
                </div>
                <GanttChart
                  grupos={GANTT_CRONOGRAMA}
                  meses={MESES}
                  anoBoundaries={ANO_BOUNDARIES}
                  hoje={HOJE_IDX}
                  selectedRowId={selectedRowId}
                  onRowClick={handleRowClick}
                />
              </Card>
            </div>

            {/* Histórico da atividade selecionada */}
            {atividadeSelecionada ? (
              <div className="px-5 pb-5">
                <Card className="overflow-hidden">
                  <AtividadePanel
                    atividade={atividadeSelecionada}
                    onClose={() => setSelectedRowId(null)}
                  />
                </Card>
              </div>
            ) : selectedRowId && !atividadeSelecionada ? (
              <div className="px-5 pb-5">
                <Card className="p-5 text-center">
                  <p className="text-sm text-muted-foreground">Nenhum histórico disponível para esta atividade ainda.</p>
                </Card>
              </div>
            ) : (
              <div className="px-5 pb-5">
                <div className="rounded-xl border border-dashed border-border bg-muted/10 px-5 py-6 text-center">
                  <CalendarClock size={18} className="mx-auto mb-2 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">Selecione uma atividade no gráfico para ver o histórico</p>
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <ResponderFormularioDialog
        formulario={selecionado}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
      />

      {/* Dialog: Assinar documento */}
      <Dialog open={!!assinaturaDialogItem} onOpenChange={(open) => !open && setAssinaturaDialogItem(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assinar Documento</DialogTitle>
            <DialogDescription>{assinaturaDialogItem}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2 text-[12px] text-foreground leading-relaxed">
              <p>O <span className="font-semibold">PDGC — Protocolo Geral de Governança Corporativa</span> é o documento que formaliza as regras e princípios de governança acordados entre os sócios.</p>
              <p>Ao assinar, você confirma que leu e concorda com os termos estabelecidos nas dimensões de Gestão, Propriedade e Família.</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/10 px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold">Assinante</p>
                <p className="text-[11px] text-muted-foreground">Carlos Mendes — Sócio Fundador</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-muted-foreground">Data</p>
                <p className="text-[11px] font-medium">{new Date().toLocaleDateString("pt-BR")}</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setAssinaturaDialogItem(null)}>Cancelar</Button>
            <Button size="sm" className="gap-2" onClick={() => assinaturaDialogItem && handleAssinar(assinaturaDialogItem)}>
              <PenLine size={13} /> Assinar digitalmente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
