"use client"
import { useParams, useSearchParams, useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useState, useEffect, createContext, useContext, type FormEvent } from "react"
import { Pie, PieChart, Cell, Label } from "recharts"
import brasilMap from "@svg-maps/brazil"
import { cn } from "@/lib/utils"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast, InlineError } from "@/components/ui/toast"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { PageTabs as Tabs, PageTabsList as TabsList, PageTabsTrigger as TabsTrigger, PageTabsContent as TabsContent } from "@/components/ui/page-tabs"
import {
  Plus, UserPlus, Bell, FileText, ChevronLeft, Check,
  CheckCircle2, Clock, Paperclip, BarChart2, Calendar, Users,
  LayoutDashboard, Briefcase, ListChecks, Sparkles, Star, MessageSquare, ChevronDown,
  CalendarDays, Circle, Video, Pencil, Trash2, MapPin, Link2, Eye,
  PenLine, ScrollText, Upload, FolderOpen, Folder, LayoutGrid, ChevronRight, GripVertical, UserCircle,
  Phone, Mail, Building2, AlertTriangle, ArrowUpRight, User, XCircle, X,
  Settings, Layers, Package, Target, TrendingUp, Activity,
} from "lucide-react"
import { CronogramaGantt } from "@/components/cronograma-gantt"
import {
  type Atividade, type Adendo, type Fase, fasesIniciais, acoesNecessarias, segmentosAtividade, parseDataBR, ATIVIDADE_STATUS_LABEL,
} from "@/lib/cronograma"
import { PlanoFases, type FasePlano } from "@/components/cronograma/plano-fases"
import {
  CnhVisaoGeral, CnhConsultor, CnhProjeto2025, CnhProjeto2026,
  CnhProjeto2025Documentos, CnhDocumentos2026, CNH_PROJETOS,
} from "./cnh-view"


// ── Extracted modules ─────────────────────────────────────────────
import {
  empresasData, fasesDocumentos, projetos, meses, historico,
  acessosPlataforma, ACESSO_ACAO_LABEL, indicadores,
  ENTREGA_TIPO_LABEL, ENTREGA_STATUS_LABEL, PASTAS_INICIAIS, documentos,
  usuariosIniciais, reunioes as reunioesIniciais,
  statusBar, statusLabel, statusVariant, initials,
  nivelFromScore, NIVEIS, gerarRespostas,
  NIVEL_CARACTERISTICAS, RECOMENDACOES_TEMA, SUBTEMA_TEXTOS, ESCALA_PADRAO, PERGUNTAS,
} from "./_data"
import type {
  Unidade, ReuniaoTipo, ReuniaoStatus, ReuniaoRemarcacao, ReuniaoCancelamento, Reuniao,
  EntregaTipo, EntregaStatus, Assinante, Entrega, FaseEntregas,
  AcessoTipo, AcessoAcao, AcessoPlataforma,
  IndicadorResultadoTema, IndicadorResultado, IndicadorAvaliacaoConsultor,
  EntrevistaAnexo, EntrevistaRespondente, Indicador,
  DocArquivo, DocPasta, UsuarioProjeto,
} from "./_data"
import {
  KanbanContext, useKanban,
  KANBAN_COLS_INITIAL, USUARIOS_PLANO, FASE_CORES, TIPO_LABEL,
  parseResponsavel, isCronoCard, buildKanbanCards,
} from "./_kanban-context"
import type {
  KanbanComentario, KanbanSubtarefa, KanbanDocAnexo, DataAlteracao,
  EstadoCard, KanbanCard, KanbanCol, KanbanCtx,
} from "./_kanban-context"
import { VisaoGeral, IndicadorDetail } from "./visao-geral"
import { CronogramaTab } from "./cronograma-tab"
import { KanbanPlano } from "./kanban-plano"
import { ConsultorTab } from "./consultor-tab"
import { ModulosView } from "./modulos-view"
import type { Modulo, Produto, AtividadeModulo } from "./_data"
import { MODULOS_POR_PROJETO } from "./_data"

// ── Projeto Tab ─────────────────────────────────────────────────
const CATALOGO_INDICADORES = [
  "Diagnóstico de Governança Corporativa",
  "Avaliação de Compliance",
  "Maturidade ESG",
  "Gestão de Riscos",
  "Auditoria Interna",
  "Prontidão Sucessória",
]

function VincularIndicadorDialog({
  open, onOpenChange, disponiveis, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  disponiveis: string[]
  onSave: (nome: string, inicio: string, fim: string) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("indicador") ?? "").trim()
    const inicio = String(form.get("inicio") ?? "").trim()
    const fim = String(form.get("fim") ?? "").trim()
    if (!nome) {
      setErro("Selecione um indicador.")
      return
    }
    if (!inicio || !fim) {
      setErro("Informe a data de início e a data final previstas.")
      return
    }
    setErro(null)
    onSave(nome, inicio, fim)
    onOpenChange(false)
    e.currentTarget.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vincular indicador</DialogTitle>
          <DialogDescription>Selecione um indicador do banco e defina o período previsto de aplicação.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          {disponiveis.length === 0 ? (
            <p className="text-xs text-muted-foreground">Todos os indicadores do banco já estão vinculados a este projeto.</p>
          ) : (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground">Indicador</label>
                <Select name="indicador" defaultValue={disponiveis[0]}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {disponiveis.map((nome) => <SelectItem key={nome} value={nome}>{nome}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Data de início</label>
                  <Input name="inicio" placeholder="dd/mm/aaaa" className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Data final</label>
                  <Input name="fim" placeholder="dd/mm/aaaa" className="h-8 text-xs" />
                </div>
              </div>
            </>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm" disabled={disponiveis.length === 0}>Vincular</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AdicionarDocumentoDialog({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (nome: string) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("nome") ?? "").trim()
    if (!nome) {
      setErro("Informe o nome do arquivo.")
      return
    }
    setErro(null)
    onSave(nome)
    onOpenChange(false)
    e.currentTarget.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar documento</DialogTitle>
          <DialogDescription>Anexe um documento ao projeto (atas, contratos, relatórios etc).</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome do arquivo</label>
            <Input name="nome" placeholder="Ex: Ata Reunião Maio.docx" className="h-8 text-xs" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Adicionar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ProjetoTab() {
  const { toast } = useToast()
  const [selectedIndicador, setSelectedIndicador] = useState<typeof indicadores[number] | null>(null)
  const [indicadoresVinculados, setIndicadoresVinculados] = useState(indicadores)
  const [docs, setDocs] = useState(documentos)
  const [vincularOpen, setVincularOpen] = useState(false)
  const [adicionarDocOpen, setAdicionarDocOpen] = useState(false)

  if (selectedIndicador) {
    return <IndicadorDetail indicador={selectedIndicador} onBack={() => setSelectedIndicador(null)} />
  }

  const disponiveis = CATALOGO_INDICADORES.filter(
    (nome) => !indicadoresVinculados.some((i) => i.nome === nome)
  )

  const handleVincular = (nome: string, inicio: string, fim: string) => {
    const novo: typeof indicadores[number] = {
      id: Math.max(0, ...indicadoresVinculados.map((i) => i.id)) + 1,
      nome,
      criacao: new Date().toLocaleDateString("pt-BR"),
      inicio,
      fim,
      status: "andamento",
      respondentes: usuariosIniciais.map((u) => ({ nome: u.nome, cargo: u.cargo, respondeu: false, data: null, score: null })),
    }
    setIndicadoresVinculados((prev) => [...prev, novo])
    toast({ title: "Indicador vinculado", description: `"${nome}" foi vinculado a este projeto (${inicio} – ${fim}).` })
  }

  const handleAdicionarDoc = (nome: string) => {
    setDocs((prev) => [...prev, { nome, tamanho: "—", data: new Date().toLocaleDateString("pt-BR") }])
    toast({ title: "Documento adicionado", description: `"${nome}" foi anexado ao projeto.` })
  }

  const handleBaixar = (nome: string) => {
    toast({ title: "Download iniciado", description: `Baixando "${nome}"...`, variant: "info" })
  }

  return (
    <div className="p-5 space-y-5">
      {/* Indicadores */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold">Indicadores</p>
          <Button size="sm" variant="outline" onClick={() => setVincularOpen(true)}><Plus size={12} /> Vincular Indicador</Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {indicadoresVinculados.map((ind) => {
            const responderam = ind.respondentes.filter(r => r.respondeu).length
            const total       = ind.respondentes.length
            const pct         = Math.round((responderam / total) * 100)
            return (
              <button
                key={ind.id}
                onClick={() => setSelectedIndicador(ind)}
                className="text-left group"
              >
                <Card className="p-4 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer group-hover:bg-accent/30">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <FileText size={13} className="text-secondary-foreground" />
                    </div>
                    <Badge variant={statusVariant(ind.status)} className="text-[10px]">
                      {statusLabel(ind.status)}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold leading-snug mb-3">{ind.nome}</p>
                  <div className="space-y-2">
                    {/* Período previsto de aplicação */}
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Calendar size={11} />
                      {ind.inicio && ind.fim ? `${ind.inicio} – ${ind.fim}` : `Criado em ${ind.criacao}`}
                    </div>
                    {/* Respondentes */}
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Users size={11} />
                      {responderam}/{total} respondentes
                    </div>
                    {/* Progress bar */}
                    <div className="pt-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Progresso</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-border overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            ind.status === "concluido" ? "bg-[#639922]" : "bg-primary"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      </div>

      {/* Documentos */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Documentos do Projeto</p>
          <Button size="sm" variant="outline" onClick={() => setAdicionarDocOpen(true)}><Plus size={12} /> Adicionar</Button>
        </div>
        <div className="divide-y divide-border">
          {docs.map((d, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3 group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                  <Paperclip size={13} className="text-[#185FA5]" />
                </div>
                <div>
                  <p className="text-xs font-medium">{d.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{d.tamanho} · {d.data}</p>
                </div>
              </div>
              <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 h-7 text-xs" onClick={() => handleBaixar(d.nome)}>
                Baixar
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <VincularIndicadorDialog open={vincularOpen} onOpenChange={setVincularOpen} disponiveis={disponiveis} onSave={handleVincular} />
      <AdicionarDocumentoDialog open={adicionarDocOpen} onOpenChange={setAdicionarDocOpen} onSave={handleAdicionarDoc} />
    </div>
  )
}

// ── Adicionar/editar usuário do projeto ──────────────────────────
const usuarioVazio: UsuarioProjeto = { nome: "", email: "", whatsapp: "", cargo: "" }

function UsuarioFormDialog({
  usuario, mode, open, onOpenChange, onSave,
}: {
  usuario: UsuarioProjeto | null
  mode: "edit" | "add"
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: UsuarioProjeto) => void
}) {
  const valores = usuario ?? usuarioVazio
  if (mode === "edit" && !usuario) return null

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    onSave({
      nome: String(form.get("nome") ?? valores.nome),
      email: String(form.get("email") ?? valores.email),
      whatsapp: String(form.get("whatsapp") ?? valores.whatsapp),
      cargo: String(form.get("cargo") ?? valores.cargo),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "edit" ? "Editar usuário" : "Adicionar usuário"}</DialogTitle>
          <DialogDescription>
            {mode === "edit" ? "Atualize os dados do usuário da empresa." : "Cadastre um novo usuário da empresa."}
          </DialogDescription>
        </DialogHeader>
        <form key={mode === "edit" ? usuario?.email : "novo"} onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome</label>
            <Input name="nome" defaultValue={valores.nome} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">E-mail</label>
            <Input name="email" type="email" defaultValue={valores.email} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">WhatsApp</label>
            <Input name="whatsapp" defaultValue={valores.whatsapp} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Perfil (cargo)</label>
            <Input name="cargo" defaultValue={valores.cargo} className="h-8 text-xs" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">{mode === "edit" ? "Salvar" : "Adicionar"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Usuários Tab ─────────────────────────────────────────────────
function UsuariosTab() {
  const [usuarios, setUsuarios] = useState<UsuarioProjeto[]>(usuariosIniciais)
  const [editando, setEditando] = useState<UsuarioProjeto | null>(null)
  const [editIdx, setEditIdx] = useState<number | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<"edit" | "add">("edit")

  const handleEdit = (u: UsuarioProjeto, i: number) => {
    setEditando(u)
    setEditIdx(i)
    setDialogMode("edit")
    setDialogOpen(true)
  }

  const handleAdd = () => {
    setEditando(null)
    setEditIdx(null)
    setDialogMode("add")
    setDialogOpen(true)
  }

  const handleSave = (data: UsuarioProjeto) => {
    if (dialogMode === "add") {
      setUsuarios((prev) => [...prev, data])
      return
    }
    if (editIdx === null) return
    setUsuarios((prev) => prev.map((u, i) => (i === editIdx ? data : u)))
  }

  const handleDelete = (i: number) => {
    setUsuarios((prev) => prev.filter((_, idx) => idx !== i))
  }

  return (
    <div className="p-5">
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Usuários da Empresa</p>
          <Button size="sm" onClick={handleAdd}><UserPlus size={13} /> Adicionar Usuário</Button>
        </div>
        <div className="divide-y divide-border">
          {usuarios.map((u, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3 group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-secondary-foreground">{initials(u.nome)}</span>
                </div>
                <div>
                  <p className="text-xs font-semibold">{u.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="gray">{u.cargo}</Badge>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleEdit(u, i)}
                        className="p-1 rounded hover:bg-[#EEEDFE] text-neutral-400 hover:text-[#534AB7] transition-colors"
                      >
                        <Pencil size={12} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Editar</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleDelete(i)}
                        className="p-1 rounded hover:bg-danger-bg text-neutral-400 hover:text-danger transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Excluir</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <UsuarioFormDialog
        usuario={editando}
        mode={dialogMode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />
    </div>
  )
}

// ── Catálogo de projetos disponíveis ──────────────────────────────
const CATALOGO_PROJETOS = [
  {
    id: "gov-corporativa",
    nome: "Governança Corporativa",
    descricao: "Estruturação da governança corporativa, órgãos e plano de sucessão",
    cor: "#003D66",
    modulos: ["Diagnóstico de Governança", "Plano Diretor (PDGC)", "Órgãos de Governança", "Avaliação de Desempenho", "Guias e Orientações"],
  },
  {
    id: "gov-familiar",
    nome: "Governança Familiar",
    descricao: "Estruturação da governança familiar, conselhos e Family Office",
    cor: "#534AB7",
    modulos: ["Diagnóstico Familiar", "Plano Diretor (PDGF)", "Órgãos de Governança Familiar", "Family Office", "Guias e Orientações"],
  },
  {
    id: "programa-sucessao",
    nome: "Programa de Sucessão",
    descricao: "Diagnóstico de maturidade, assessment e desenvolvimento de lideranças",
    cor: "#0F6E56",
    modulos: ["Diagnóstico de Maturidade", "Assessment & PDI", "Desenvolvimento de Lideranças"],
  },
]

type NovoProjetoStep = 1 | 2 | 3
const NOVO_PROJETO_STEPS = [
  { n: 1, label: "Projeto" },
  { n: 2, label: "Módulos" },
  { n: 3, label: "Resumo" },
] as const

// ── Wizard Novo Projeto ────────────────────────────────────────────
function NovoProjetoEmpresaDialog({
  empresaNome, open, onOpenChange, onSave,
}: {
  empresaNome: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: ProjetoGonext) => void
}) {
  const [step, setStep] = useState<NovoProjetoStep>(1)
  const [projetoId, setProjetoId] = useState<string | null>(null)
  const [modulos, setModulos] = useState<string[]>([])

  useEffect(() => {
    if (open) { setStep(1); setProjetoId(null); setModulos([]) }
  }, [open])

  const projeto = CATALOGO_PROJETOS.find(p => p.id === projetoId)

  const selecionarProjeto = (id: string) => {
    setProjetoId(id)
    const p = CATALOGO_PROJETOS.find(p => p.id === id)
    if (p) setModulos([...p.modulos])
  }

  const toggleModulo = (m: string) => {
    setModulos(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])
  }

  const canNext = () => {
    if (step === 1) return projetoId !== null
    if (step === 2) return modulos.length > 0
    return true
  }

  const next = () => { if (canNext()) setStep(s => (s < 3 ? s + 1 as NovoProjetoStep : s)) }
  const back = () => setStep(s => (s > 1 ? s - 1 as NovoProjetoStep : s))

  const confirm = () => {
    if (!projeto) return
    onSave({
      id: `${projeto.id}-${Date.now()}`,
      nome: projeto.nome,
      descricao: projeto.descricao,
      cor: projeto.cor,
      status: "andamento",
      progresso: 0,
      ciclo: "Ciclo 1 — Estruturação",
      modulos,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo projeto</DialogTitle>
          <DialogDescription>Adicione um novo projeto a <strong>{empresaNome}</strong>.</DialogDescription>
        </DialogHeader>

        {/* Stepper */}
        <div className="flex items-center mb-4">
          {NOVO_PROJETO_STEPS.map((s, i) => (
            <div key={s.n} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-1 shrink-0">
                <div className={cn(
                  "flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border-2 transition-colors",
                  step > s.n ? "bg-[#534AB7] border-[#534AB7] text-white"
                  : step === s.n ? "border-[#534AB7] text-[#534AB7] bg-white"
                  : "border-border text-muted-foreground bg-white"
                )}>
                  {step > s.n ? <Check size={12} /> : s.n}
                </div>
                <span className={cn("text-[10px] font-semibold whitespace-nowrap", step === s.n ? "text-[#534AB7]" : "text-muted-foreground")}>
                  {s.label}
                </span>
              </div>
              {i < NOVO_PROJETO_STEPS.length - 1 && (
                <div className={cn("h-px flex-1 mx-2 mb-4", step > s.n ? "bg-[#534AB7]" : "bg-border")} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1 — Tipo de projeto */}
        {step === 1 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground mb-3">Selecione o tipo de projeto a adicionar.</p>
            {CATALOGO_PROJETOS.map(p => {
              const sel = projetoId === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selecionarProjeto(p.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                    sel ? "border-2" : "border hover:border-border/60"
                  )}
                  style={sel ? { borderColor: p.cor, backgroundColor: `${p.cor}08` } : {}}
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${p.cor}15` }}>
                    <Briefcase size={16} style={{ color: p.cor }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">{p.nome}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{p.descricao}</p>
                  </div>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                    sel ? "text-white" : "border-border"
                  )} style={sel ? { backgroundColor: p.cor, borderColor: p.cor } : {}}>
                    {sel && <Check size={11} />}
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Step 2 — Módulos */}
        {step === 2 && projeto && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1.5 h-4 rounded-full" style={{ backgroundColor: projeto.cor }} />
              <p className="text-xs font-bold">{projeto.nome}</p>
            </div>
            <p className="text-xs text-muted-foreground">Selecione os módulos que farão parte deste projeto.</p>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {projeto.modulos.map(m => {
                const sel = modulos.includes(m)
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleModulo(m)}
                    className={cn(
                      "w-full flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all",
                      sel ? "font-medium" : "border-border hover:border-border/60 text-muted-foreground"
                    )}
                    style={sel ? { backgroundColor: `${projeto.cor}10`, color: projeto.cor, borderColor: `${projeto.cor}30` } : {}}
                  >
                    <Layers size={11} className="shrink-0" />
                    <span className="text-xs flex-1">{m}</span>
                    {sel && <Check size={10} className="shrink-0" />}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 3 — Resumo */}
        {step === 3 && projeto && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-muted/40 border border-border">
              <p className="text-xs font-bold mb-0.5">{empresaNome}</p>
              <p className="text-[11px] text-muted-foreground">Empresa</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 rounded-full shrink-0" style={{ backgroundColor: projeto.cor }} />
                <p className="text-xs font-semibold">{projeto.nome}</p>
                <span className="text-[10px] text-muted-foreground ml-auto">{modulos.length} módulo{modulos.length !== 1 ? "s" : ""}</span>
              </div>
              <div className="flex flex-wrap gap-1 pl-3">
                {modulos.map(m => (
                  <span key={m} className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                    style={{ backgroundColor: `${projeto.cor}10`, color: projeto.cor, borderColor: `${projeto.cor}25` }}>
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="mt-4 flex items-center justify-between w-full">
          <Button type="button" variant="outline" size="sm" onClick={step === 1 ? () => onOpenChange(false) : back}>
            {step === 1 ? "Cancelar" : <><ChevronLeft size={13} /> Voltar</>}
          </Button>
          {step < 3
            ? <Button type="button" size="sm" disabled={!canNext()} onClick={next}>
                Próximo <ChevronRight size={13} />
              </Button>
            : <Button type="button" size="sm" onClick={confirm}>
                <Check size={13} /> Criar projeto
              </Button>
          }
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Projeto baseado em documentos ───────────────────────────────
function ProjetoDocumentosTab() {
  const { toast } = useToast()
  const [expandedFase, setExpandedFase]       = useState<number | null>(2)
  const [expandedEntrega, setExpandedEntrega] = useState<string | null>("e3")
  const [notificando, setNotificando]         = useState<string | null>(null)

  const allEntregas           = fasesDocumentos.flatMap(f => f.entregas)
  const concluidas            = allEntregas.filter(e => e.status === "concluido").length
  const aguardandoAssinatura  = allEntregas.filter(e => e.status === "aguardando_assinatura").length
  const faseAtual             = fasesDocumentos.find(f => f.status === "em_andamento") ?? fasesDocumentos[0]

  function tipoIcon(tipo: EntregaTipo) {
    if (tipo === "assinatura") return <PenLine size={12} className="text-[#534AB7]" />
    if (tipo === "ata")        return <ScrollText size={12} className="text-[#003D66]" />
    return <FileText size={12} className="text-muted-foreground" />
  }

  function entregaStatusVariant(s: EntregaStatus): "green" | "default" | "gray" | "amber" {
    if (s === "concluido")              return "green"
    if (s === "em_andamento")           return "default"
    if (s === "aguardando_assinatura")  return "amber"
    return "gray"
  }

  function faseStatusIcon(s: FaseEntregas["status"]) {
    if (s === "concluido")    return <CheckCircle2 size={15} className="text-[#639922]" />
    if (s === "em_andamento") return <Clock size={15} className="text-primary" />
    return <Circle size={15} className="text-border" />
  }

  return (
    <div className="p-5 space-y-4">
      {/* Sumário */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Progresso geral</p>
          <p className="text-2xl font-bold leading-none">{concluidas}<span className="text-sm text-muted-foreground font-normal"> / {allEntregas.length} entregas</span></p>
          <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
            <div className="h-full rounded-full bg-[#639922] transition-all" style={{ width: `${(concluidas / allEntregas.length) * 100}%` }} />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">{Math.round((concluidas / allEntregas.length) * 100)}% concluído</p>
        </Card>
        <Card className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Fase atual</p>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <span className="text-[11px] font-bold text-primary">{faseAtual.numero}</span>
            </div>
            <p className="text-sm font-semibold leading-snug">{faseAtual.nome}</p>
          </div>
          <Badge variant="default" className="text-[10px]">Em andamento</Badge>
        </Card>
        <Card className={`p-4 ${aguardandoAssinatura > 0 ? "border-amber-200 bg-amber-50/40" : ""}`}>
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Aguardando assinatura</p>
          <p className="text-2xl font-bold leading-none text-amber-600">{aguardandoAssinatura}</p>
          <p className="text-xs text-amber-700 mt-1">documento{aguardandoAssinatura !== 1 ? "s" : ""} pendente{aguardandoAssinatura !== 1 ? "s" : ""}</p>
          {aguardandoAssinatura > 0 && (
            <button
              className="text-[10px] text-primary hover:underline mt-2"
              onClick={() => { setExpandedFase(2); setExpandedEntrega("e3") }}
            >
              Ver detalhes →
            </button>
          )}
        </Card>
      </div>

      {/* Fases */}
      <div className="space-y-3">
        {fasesDocumentos.map((fase) => {
          const isOpen = expandedFase === fase.numero
          return (
            <Card key={fase.numero} className="overflow-hidden">
              <button
                onClick={() => setExpandedFase(isOpen ? null : fase.numero)}
                className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-secondary/20 transition-colors"
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold
                  ${fase.status === "concluido"    ? "bg-[#E8F5D6] text-[#3B6D11]" :
                    fase.status === "em_andamento" ? "bg-primary/10 text-primary" :
                    "bg-secondary text-muted-foreground"}`}
                >
                  {fase.numero}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-semibold">{fase.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{fase.entregas.length} entrega{fase.entregas.length !== 1 ? "s" : ""}</p>
                </div>
                {faseStatusIcon(fase.status)}
                <Badge
                  variant={fase.status === "concluido" ? "green" : fase.status === "em_andamento" ? "default" : "gray"}
                  className="text-[10px] shrink-0"
                >
                  {fase.status === "concluido" ? "Concluída" : fase.status === "em_andamento" ? "Em andamento" : "Pendente"}
                </Badge>
                <ChevronDown size={14} className={`text-muted-foreground shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <div className="border-t border-border divide-y divide-border">
                  {fase.entregas.map((entrega) => {
                    const isEntregaOpen = expandedEntrega === entrega.id
                    return (
                      <div key={entrega.id}>
                        <div
                          className="flex items-start gap-3 px-5 py-3.5 hover:bg-secondary/10 cursor-pointer transition-colors"
                          onClick={() => setExpandedEntrega(isEntregaOpen ? null : entrega.id)}
                        >
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5
                            ${entrega.tipo === "assinatura" ? "bg-[#F4F3FE]" : entrega.tipo === "ata" ? "bg-[#EFF5FA]" : "bg-secondary/60"}`}
                          >
                            {tipoIcon(entrega.tipo)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-medium leading-snug">{entrega.nome}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md border
                                ${entrega.tipo === "assinatura" ? "border-[#CECBF6] text-[#534AB7] bg-[#F4F3FE]" :
                                  entrega.tipo === "ata"        ? "border-[#C5D8E8] text-[#003D66] bg-[#EFF5FA]" :
                                  "border-border text-muted-foreground bg-secondary/40"}`}
                              >
                                {ENTREGA_TIPO_LABEL[entrega.tipo]}
                              </span>
                              <Badge variant={entregaStatusVariant(entrega.status)} className="text-[10px]">
                                {ENTREGA_STATUS_LABEL[entrega.status]}
                              </Badge>
                              {entrega.dataEntrega && (
                                <span className="text-[10px] text-muted-foreground">{entrega.dataEntrega}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                            {entrega.status === "concluido" && (
                              <Button size="sm" variant="ghost" className="h-7 text-[11px] gap-1 px-2"><Eye size={11} /> Ver</Button>
                            )}
                            {(entrega.status === "em_andamento" || entrega.status === "pendente") && (
                              <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1 px-2">
                                <Upload size={11} /> Upload
                              </Button>
                            )}
                            {entrega.status === "aguardando_assinatura" && (
                              <Button size="sm" variant="ghost" className="h-7 text-[11px] gap-1 px-2"><Eye size={11} /> Ver doc</Button>
                            )}
                          </div>
                        </div>

                        {/* Expanded: descrição + assinantes */}
                        {isEntregaOpen && (entrega.assinantes || entrega.descricao) && (
                          <div className="mx-5 mb-3 rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                            {entrega.descricao && (
                              <p className="text-[11px] text-muted-foreground">{entrega.descricao}</p>
                            )}
                            {entrega.assinantes && (
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2.5">Signatários</p>
                                <div className="space-y-2.5">
                                  {entrega.assinantes.map((a, i) => (
                                    <div key={i} className="flex items-center justify-between">
                                      <div className="flex items-center gap-2.5">
                                        <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0">
                                          <span className="text-[10px] font-bold text-secondary-foreground">{initials(a.nome)}</span>
                                        </div>
                                        <div>
                                          <p className="text-[11px] font-semibold">{a.nome}</p>
                                          <p className="text-[10px] text-muted-foreground">{a.cargo}</p>
                                        </div>
                                      </div>
                                      {a.assinado ? (
                                        <div className="flex items-center gap-1.5 text-[#639922]">
                                          <CheckCircle2 size={13} />
                                          <span className="text-[11px]">Assinado{a.data ? ` · ${a.data}` : ""}</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-2">
                                          <div className="flex items-center gap-1 text-amber-600">
                                            <Clock size={12} />
                                            <span className="text-[11px]">Pendente</span>
                                          </div>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-6 text-[10px] px-2 gap-1"
                                            onClick={(e) => { e.stopPropagation(); setNotificando(a.nome) }}
                                          >
                                            <Bell size={10} /> Notificar
                                          </Button>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          )
        })}
      </div>

      <ConfirmDialog
        open={!!notificando}
        onOpenChange={(open) => { if (!open) setNotificando(null) }}
        title={`Notificar ${notificando}?`}
        description={`Será enviado um lembrete para ${notificando} assinar o documento pendente.`}
        onConfirm={() => {
          toast({ title: "Notificação enviada", description: `${notificando} foi notificado para assinar.`, variant: "info" })
          setNotificando(null)
        }}
      />
    </div>
  )
}
// ── Documentos da Empresa (tab de nível superior) ───────────────────
function EmpresaDocumentos() {
  const [pastas, setPastas] = useState<DocPasta[]>(PASTAS_INICIAIS)
  const [pastaAberta, setPastaAberta] = useState<string | null>(PASTAS_INICIAIS[0]?.id ?? null)
  const [isDragging, setIsDragging] = useState(false)
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")
  const [sortBy, setSortBy] = useState<"nome" | "data" | "tamanho">("nome")
  const [sortAsc, setSortAsc] = useState(true)
  const { toast } = useToast()

  function ext2icon(nome: string) {
    const ext = nome.split(".").pop()?.toLowerCase()
    if (ext === "pdf")  return { bg: "#FEF2F2", color: "#DC2626", label: "PDF" }
    if (ext === "docx" || ext === "doc")  return { bg: "#EFF6FF", color: "#2563EB", label: "Word" }
    if (ext === "xlsx" || ext === "xls")  return { bg: "#F0FDF4", color: "#16A34A", label: "Excel" }
    if (ext === "pptx" || ext === "ppt")  return { bg: "#FFF7ED", color: "#EA580C", label: "PPT" }
    return { bg: "#F5F3FF", color: "#7C3AED", label: "Arquivo" }
  }

  const pasta = pastas.find(p => p.id === pastaAberta)

  const arquivosOrdenados = [...(pasta?.arquivos ?? [])].sort((a, b) => {
    const cmp = sortBy === "nome" ? a.nome.localeCompare(b.nome)
      : sortBy === "data" ? a.data.localeCompare(b.data)
      : a.tamanho.localeCompare(b.tamanho)
    return sortAsc ? cmp : -cmp
  })

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortAsc(v => !v)
    else { setSortBy(col); setSortAsc(true) }
  }

  const openPicker = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.multiple = true
    input.accept = ".pdf,.docx,.doc,.xlsx,.xls,.pptx,.ppt"
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files ?? [])
      if (!files.length || !pastaAberta) return
      const novos: DocArquivo[] = files.map(f => ({
        id: `f-${Date.now()}-${Math.random()}`,
        nome: f.name,
        tamanho: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
        data: new Date().toLocaleDateString("pt-BR"),
      }))
      setPastas(prev => prev.map(p => p.id !== pastaAberta ? p : { ...p, arquivos: [...p.arquivos, ...novos] }))
      toast({ title: "Upload concluído", description: `${files.length} arquivo(s) adicionado(s).`, variant: "success" })
    }
    input.click()
  }

  const SortIcon = ({ col }: { col: typeof sortBy }) => (
    sortBy === col
      ? <span className="ml-0.5 text-[9px]">{sortAsc ? "▲" : "▼"}</span>
      : null
  )

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-0 flex-1 overflow-hidden">

        {/* ── Sidebar de pastas (estilo SharePoint nav) ─────────── */}
        <div className="w-52 border-r border-border flex flex-col shrink-0 bg-muted/20">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <FolderOpen size={14} className="text-muted-foreground" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Documentos</p>
          </div>
          <div className="flex-1 overflow-y-auto py-2 px-2">
            {pastas.map(p => (
              <button
                key={p.id}
                onClick={() => setPastaAberta(p.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors rounded-md text-left mb-0.5",
                  p.id === pastaAberta
                    ? "bg-[#534AB7] text-white font-medium"
                    : "hover:bg-accent/60 text-foreground"
                )}
              >
                <FolderOpen size={13} className={p.id === pastaAberta ? "text-white/80" : "text-amber-500"} />
                <span className="flex-1 truncate">{p.nome}</span>
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium",
                  p.id === pastaAberta ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                )}>{p.arquivos.length}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Painel principal (estilo SharePoint) ───────────────── */}
        <div
          className={cn("flex-1 flex flex-col overflow-hidden", isDragging && "bg-[#534AB7]/5 ring-2 ring-inset ring-[#534AB7]/30")}
          onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={e => {
            e.preventDefault(); setIsDragging(false)
            const files = Array.from(e.dataTransfer.files)
            if (!files.length || !pastaAberta) return
            const novos: DocArquivo[] = files.map(f => ({
              id: `f-${Date.now()}-${Math.random()}`,
              nome: f.name,
              tamanho: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
              data: new Date().toLocaleDateString("pt-BR"),
            }))
            setPastas(prev => prev.map(p => p.id !== pastaAberta ? p : { ...p, arquivos: [...p.arquivos, ...novos] }))
            toast({ title: "Upload concluído", description: `${files.length} arquivo(s) adicionado(s).`, variant: "success" })
          }}
        >
          {/* Command bar */}
          <div className="px-5 py-2.5 border-b border-border flex items-center gap-2 shrink-0 bg-card">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground flex-1 min-w-0">
              <span className="font-medium text-foreground">Documentos</span>
              {pasta && <>
                <ChevronRight size={12} />
                <span className="font-semibold text-[#534AB7] truncate">{pasta.nome}</span>
              </>}
            </div>
            {/* Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Button size="sm" variant="outline" onClick={openPicker} className="h-7 text-xs gap-1.5">
                <Upload size={11} /> Carregar
              </Button>
              <Button size="sm" onClick={openPicker} className="h-7 text-xs gap-1.5">
                <Plus size={11} /> Novo
              </Button>
              <div className="w-px h-5 bg-border mx-1" />
              <button
                onClick={() => setViewMode("list")}
                className={cn("p-1.5 rounded transition-colors", viewMode === "list" ? "bg-[#EEEDFE] text-[#534AB7]" : "text-muted-foreground hover:bg-accent/40")}
              >
                <LayoutGrid size={13} />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={cn("p-1.5 rounded transition-colors", viewMode === "grid" ? "bg-[#EEEDFE] text-[#534AB7]" : "text-muted-foreground hover:bg-accent/40")}
              >
                <Package size={13} />
              </button>
            </div>
          </div>

          {/* Conteúdo */}
          <div className="flex-1 overflow-y-auto">
            {isDragging && (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-[#534AB7]">
                <Upload size={32} />
                <p className="text-sm font-semibold">Solte para fazer upload</p>
              </div>
            )}

            {!isDragging && (!pasta || arquivosOrdenados.length === 0) && (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground/40 text-sm gap-3">
                <FolderOpen size={36} strokeWidth={1.5} />
                <div className="text-center">
                  <p className="font-medium mb-1">Esta pasta está vazia</p>
                  <p className="text-xs">Arraste arquivos aqui ou clique em "Carregar"</p>
                </div>
              </div>
            )}

            {!isDragging && pasta && arquivosOrdenados.length > 0 && viewMode === "list" && (
              <table className="w-full text-xs">
                {/* Cabeçalho */}
                <thead>
                  <tr className="border-b border-border bg-muted/30 sticky top-0">
                    <th className="w-8 px-4 py-2.5" />
                    <th className="text-left px-3 py-2.5 font-semibold text-muted-foreground">
                      <button onClick={() => toggleSort("nome")} className="flex items-center gap-0.5 hover:text-foreground transition-colors">
                        Nome <SortIcon col="nome" />
                      </button>
                    </th>
                    <th className="text-left px-3 py-2.5 font-semibold text-muted-foreground w-24">Tipo</th>
                    <th className="text-left px-3 py-2.5 font-semibold text-muted-foreground w-32">
                      <button onClick={() => toggleSort("data")} className="flex items-center gap-0.5 hover:text-foreground transition-colors">
                        Modificado <SortIcon col="data" />
                      </button>
                    </th>
                    <th className="text-left px-3 py-2.5 font-semibold text-muted-foreground w-24">
                      <button onClick={() => toggleSort("tamanho")} className="flex items-center gap-0.5 hover:text-foreground transition-colors">
                        Tamanho <SortIcon col="tamanho" />
                      </button>
                    </th>
                    <th className="w-24 px-3 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {arquivosOrdenados.map(arq => {
                    const ic = ext2icon(arq.nome)
                    return (
                      <tr key={arq.id} className="group border-b border-border/50 hover:bg-accent/20 transition-colors">
                        <td className="px-4 py-2.5">
                          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: ic.bg }}>
                            <FileText size={13} style={{ color: ic.color }} />
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-medium truncate max-w-[280px]">{arq.nome}</p>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold" style={{ background: ic.bg, color: ic.color }}>
                            {ic.label}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-muted-foreground">{arq.data}</td>
                        <td className="px-3 py-2.5 text-muted-foreground">{arq.tamanho}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                            <button
                              className="p-1.5 rounded hover:bg-accent/60 text-muted-foreground hover:text-foreground transition-colors"
                              onClick={() => toast({ title: "Download iniciado", description: `Baixando "${arq.nome}"…` })}
                              title="Baixar"
                            >
                              <Upload size={12} className="rotate-180" />
                            </button>
                            <button
                              className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-600 transition-colors"
                              onClick={() => setPastas(prev => prev.map(p => p.id !== pasta.id ? p : { ...p, arquivos: p.arquivos.filter(a => a.id !== arq.id) }))}
                              title="Excluir"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}

            {!isDragging && pasta && arquivosOrdenados.length > 0 && viewMode === "grid" && (
              <div className="p-5 grid grid-cols-4 gap-3">
                {arquivosOrdenados.map(arq => {
                  const ic = ext2icon(arq.nome)
                  return (
                    <div key={arq.id} className="group border border-border rounded-xl p-4 hover:shadow-md transition-all cursor-pointer bg-card flex flex-col gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: ic.bg }}>
                        <FileText size={18} style={{ color: ic.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold leading-tight line-clamp-2 mb-1">{arq.nome}</p>
                        <p className="text-[10px] text-muted-foreground">{arq.tamanho} · {arq.data}</p>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          className="flex-1 text-[10px] py-1 rounded bg-muted hover:bg-accent/60 font-medium transition-colors"
                          onClick={() => toast({ title: "Download iniciado", description: `Baixando "${arq.nome}"…` })}
                        >
                          Baixar
                        </button>
                        <button
                          className="p-1 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors"
                          onClick={() => setPastas(prev => prev.map(p => p.id !== pasta.id ? p : { ...p, arquivos: p.arquivos.filter(a => a.id !== arq.id) }))}
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Status bar */}
          {pasta && (
            <div className="px-5 py-1.5 border-t border-border bg-muted/20 flex items-center gap-3 shrink-0">
              <p className="text-[10px] text-muted-foreground">
                {arquivosOrdenados.length} item{arquivosOrdenados.length !== 1 ? "s" : ""} · Arraste arquivos para fazer upload
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Dashboard do Projeto ────────────────────────────────────────────
function ProjetoDashboard({ projeto }: { projeto: ProjetoGonext }) {
  const modulos = MODULOS_POR_PROJETO[projeto.id] ?? []
  const totalProdutos   = modulos.reduce((s, m) => s + m.produtos.length, 0)
  const totalAtividades = modulos.reduce((s, m) => s + m.produtos.reduce((ss, p) => ss + p.atividades.length, 0), 0)
  const concluidas      = modulos.reduce((s, m) => s + m.produtos.reduce((ss, p) => ss + p.atividades.filter(a => a.status === "concluido").length, 0), 0)
  const atrasadas       = modulos.reduce((s, m) => s + m.produtos.reduce((ss, p) => ss + p.atividades.filter(a => a.status === "atrasada").length, 0), 0)
  const modConcluidos   = modulos.filter(m => m.status === "concluido").length
  const modAndamento    = modulos.filter(m => m.status === "em_andamento").length

  const proximas = modulos
    .flatMap(m => m.produtos.flatMap(p => p.atividades.filter(a => a.status !== "concluido" && a.prazo !== "Recorrente").map(a => ({ ...a, modulo: m.nome }))))
    .slice(0, 5)

  return (
    <div className="p-5 space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Progresso", value: `${projeto.progresso}%`, sub: "do projeto", icon: TrendingUp, cor: projeto.cor },
          { label: "Módulos",   value: `${modConcluidos}/${modulos.length}`, sub: "concluídos", icon: Layers, cor: projeto.cor },
          { label: "Produtos",  value: totalProdutos, sub: "entregáveis", icon: Package, cor: projeto.cor },
          { label: "Atividades", value: `${concluidas}/${totalAtividades}`, sub: "concluídas", icon: ListChecks, cor: projeto.cor },
        ].map(({ label, value, sub, icon: Icon, cor }) => (
          <Card key={label} className="p-4">
            <div className="flex items-start justify-between mb-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
              <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${cor}15` }}>
                <Icon size={12} style={{ color: cor }} />
              </div>
            </div>
            <p className="text-2xl font-bold leading-none" style={{ color: cor }}>{value}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Progresso dos módulos */}
        <Card className="col-span-2 p-4">
          <p className="text-sm font-semibold mb-3">Progresso por Módulo</p>
          <div className="space-y-3">
            {modulos.map(m => (
              <div key={m.id}>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span className="truncate mr-2">{m.nome}</span>
                  <span className="font-semibold shrink-0" style={{ color: projeto.cor }}>{m.progresso}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${m.progresso}%`, backgroundColor: projeto.cor }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Próximas entregas */}
        <Card className="p-4">
          <p className="text-sm font-semibold mb-3">Próximas Entregas</p>
          {proximas.length === 0 ? (
            <p className="text-xs text-muted-foreground/50 italic">Nenhuma pendente</p>
          ) : (
            <div className="space-y-2.5">
              {proximas.map(a => (
                <div key={a.id} className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: projeto.cor }} />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium truncate">{a.nome}</p>
                    <p className="text-[10px] text-muted-foreground">{a.modulo} · {a.prazo}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Alerta se atrasadas */}
      {atrasadas > 0 && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs">
          <AlertTriangle size={13} />
          <span>{atrasadas} atividade{atrasadas !== 1 ? "s" : ""} em atraso neste projeto.</span>
        </div>
      )}
    </div>
  )
}

// ── Projetos Tab ────────────────────────────────────────────────
type ProjetoGonext = {
  id: string
  nome: string
  descricao: string
  status: "andamento" | "concluido"
  progresso: number
  cor: string
  ciclo: string
  modulos: string[]
}

const PROJETOS_GONEXT: ProjetoGonext[] = [
  {
    id: "gov-corporativa",
    nome: "Governança Corporativa",
    descricao: "Estruturação da governança corporativa, órgãos e plano de sucessão",
    status: "andamento",
    progresso: 48,
    cor: "#003D66",
    ciclo: "Ciclo 1 — Estruturação",
    modulos: [
      "Diagnóstico de Governança",
      "Plano Diretor (PDGC)",
      "Órgãos de Governança",
      "Avaliação de Desempenho",
      "Guias e Orientações",
    ],
  },
  {
    id: "gov-familiar",
    nome: "Governança Familiar",
    descricao: "Estruturação da governança familiar, conselhos e Family Office",
    status: "andamento",
    progresso: 22,
    cor: "#534AB7",
    ciclo: "Ciclo 1 — Estruturação",
    modulos: [
      "Diagnóstico Familiar",
      "Plano Diretor (PDGF)",
      "Órgãos de Governança Familiar",
      "Family Office",
      "Guias e Orientações",
    ],
  },
  {
    id: "programa-sucessao",
    nome: "Programa de Sucessão",
    descricao: "Diagnóstico de maturidade, assessment e desenvolvimento de lideranças",
    status: "andamento",
    progresso: 12,
    cor: "#0F6E56",
    ciclo: "Ciclo 1 — Estruturação",
    modulos: [
      "Diagnóstico de Maturidade",
      "Assessment & PDI",
      "Desenvolvimento de Lideranças",
    ],
  },
]

function ProjetosTab({ onNovoProjeto, extraProjetos = [] }: { onNovoProjeto?: () => void; extraProjetos?: ProjetoGonext[] }) {
  const { id: empresaId } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const empresa = empresasData[empresaId] ?? empresasData["1"]
  const isCnh = empresa.tipo === "multi-unidade"
  // Read card param directly — URL is cleaned by parent's onValueChange on manual tab switch
  const initialCardId = searchParams.get("card")

  const todosProjetos = [...PROJETOS_GONEXT, ...extraProjetos]

  // If arriving from dashboard with a card deep-link, auto-select the active project
  // so the KanbanPlano renders immediately (without requiring a manual project click)
  const [selectedId, setSelectedId] = useState<string | null>(
    initialCardId ? (todosProjetos[0]?.id ?? null) : null
  )
  const [view, setView] = useState<"dashboard" | "modulos" | "indicadores">(
    (() => {
      const v = searchParams.get("view")
      if (v === "dashboard" || v === "modulos" || v === "indicadores") return v
      return "dashboard"
    })()
  )
  const { toast } = useToast()

  const [indicadoresVinculados, setIndicadoresVinculados] = useState(indicadores)
  const [docs, setDocs] = useState(documentos)
  const [pastas, setPastas] = useState<DocPasta[]>(PASTAS_INICIAIS)
  const [pastaAberta, setPastaAberta] = useState<string | null>(PASTAS_INICIAIS[0]?.id ?? null)
  const [isDraggingDoc, setIsDraggingDoc] = useState(false)
  const [selectedIndicador, setSelectedIndicador] = useState<typeof indicadores[number] | null>(null)
  const [vincularOpen, setVincularOpen] = useState(false)
  const [adicionarDocOpen, setAdicionarDocOpen] = useState(false)

  // ── CNH: project list ────────────────────────────────────────
  if (isCnh && !selectedId) {
    return (
      <div className="p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-base font-semibold">Projetos</p>
            <p className="text-xs text-muted-foreground">Selecione um projeto para ver cronograma, indicadores e documentos</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {CNH_PROJETOS.map(p => (
            <button key={p.id} onClick={() => { setSelectedId(p.id); setView("dashboard") }} className="text-left group w-full">
              <Card className="p-5 hover:border-[#CECBF6] hover:shadow-md transition-all duration-150 cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                      <Briefcase size={22} className="text-[#534AB7]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{p.nome}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{p.periodo}</p>
                    </div>
                  </div>
                  <span className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-semibold border shrink-0",
                    p.status === "concluido"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-blue-50 text-blue-700 border-blue-200"
                  )}>
                    {p.status === "concluido" ? "Concluído" : "Em andamento"}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{p.descricao}</p>
                <div className="mt-4 flex items-center gap-1 text-[10px] text-primary font-semibold">
                  Ver projeto <ChevronRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Card>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ── CNH: project detail — reuses the same sub-tab components ─
  if (isCnh && selectedId) {
    const cnhProjeto = CNH_PROJETOS.find(p => p.id === selectedId)!
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Breadcrumb — identical to Plantar */}
        <div className="px-5 py-3 border-b border-border bg-card flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => { setSelectedId(null); setView("dashboard") }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={14} /> Projetos
          </button>
          <span className="text-muted-foreground text-xs">/</span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EEEDFE] flex items-center justify-center shrink-0">
              <Briefcase size={12} className="text-[#534AB7]" />
            </div>
            <p className="text-sm font-semibold">{cnhProjeto.nome}</p>
          </div>
          <span className={cn(
            "text-[10px] px-2 py-0.5 rounded-full font-semibold border",
            cnhProjeto.status === "concluido"
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-blue-50 text-blue-700 border-blue-200"
          )}>
            {cnhProjeto.status === "concluido" ? "Concluído" : "Em andamento"}
          </span>
          <span className="ml-auto text-xs text-muted-foreground">{cnhProjeto.periodo}</span>
        </div>

        {/* Sub-tabs — identical to Plantar */}
        <div className="flex items-center gap-1 px-5 py-2.5 border-b border-border bg-card shrink-0">
          {([
            { id: "indicadores", label: "Indicadores",  icon: BarChart2   },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 h-8 rounded-lg text-xs font-medium transition-all duration-150",
                view === id
                  ? "bg-[#EEEDFE] text-[#534AB7]"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {/* Sub-tab content */}
        <div className="flex-1 overflow-y-auto">
          {view === "indicadores" && (
            selectedId === "2025" ? <CnhProjeto2025 /> : <CnhProjeto2026 />
          )}
        </div>
      </div>
    )
  }

  const projeto = todosProjetos.find(p => p.id === selectedId)

  // ── Indicador drilldown dentro da sub-aba ────────────────────
  if (selectedId && projeto && selectedIndicador) {
    return (
      <div className="p-5">
        <IndicadorDetail indicador={selectedIndicador} onBack={() => setSelectedIndicador(null)} />
      </div>
    )
  }

  // ── Projeto detail view ──────────────────────────────────────
  if (selectedId && projeto) {
    const disponiveis = CATALOGO_INDICADORES.filter(n => !indicadoresVinculados.some(i => i.nome === n))

    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header com breadcrumb */}
        <div className="px-5 py-3 border-b border-border bg-card flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => { setSelectedId(null); setView("dashboard") }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={14} /> Projetos
          </button>
          <span className="text-muted-foreground text-xs">/</span>
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${projeto.cor}18` }}
            >
              <Briefcase size={12} style={{ color: projeto.cor }} />
            </div>
            <p className="text-sm font-semibold">{projeto.nome}</p>
          </div>
          <span
            className="text-[10px] px-2 py-0.5 rounded-full font-semibold border"
            style={{ backgroundColor: `${projeto.cor}12`, color: projeto.cor, borderColor: `${projeto.cor}30` }}
          >
            Em andamento
          </span>
          <span className="ml-auto text-xs text-muted-foreground">{projeto.ciclo}</span>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 px-5 py-2.5 border-b border-border bg-card shrink-0 overflow-x-auto">
          {([
            { id: "dashboard",   label: "Dashboard",    icon: LayoutDashboard },
            { id: "modulos",     label: "Módulos",      icon: Layers },
            { id: "indicadores", label: "Indicadores",  icon: BarChart2 },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 h-8 rounded-lg text-xs font-medium transition-all duration-150 shrink-0",
                view === id
                  ? "bg-[#EEEDFE] text-[#534AB7]"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {/* Conteúdo da sub-aba */}
        <div className="flex-1 overflow-y-auto">

          {/* Dashboard do projeto */}
          {view === "dashboard" && <ProjetoDashboard projeto={projeto} />}

          {/* Módulos */}
          {view === "modulos" && <ModulosView projetoId={projeto.id} cor={projeto.cor} />}

          {/* Indicadores */}
          {view === "indicadores" && (
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Indicadores</p>
                  <p className="text-xs text-muted-foreground">{indicadoresVinculados.length} indicadores vinculados ao projeto</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setVincularOpen(true)}>
                  <Plus size={12} /> Vincular Indicador
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {indicadoresVinculados.map((ind) => {
                  const responderam = ind.respondentes.filter(r => r.respondeu).length
                  const total       = ind.respondentes.length
                  const pct         = Math.round((responderam / total) * 100)
                  return (
                    <button key={ind.id} onClick={() => setSelectedIndicador(ind)} className="text-left group">
                      <Card className="p-4 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer group-hover:bg-accent/30">
                        <div className="flex items-start justify-between mb-3">
                          <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                            <FileText size={13} className="text-secondary-foreground" />
                          </div>
                          <Badge variant={statusVariant(ind.status)} className="text-[10px]">
                            {statusLabel(ind.status)}
                          </Badge>
                        </div>
                        <p className="text-sm font-semibold leading-snug mb-3">{ind.nome}</p>
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Calendar size={11} />
                            {ind.inicio && ind.fim ? `${ind.inicio} – ${ind.fim}` : `Criado em ${ind.criacao}`}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Users size={11} />
                            {responderam}/{total} respondentes
                          </div>
                          <div className="pt-1">
                            <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                              <span>Progresso</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-border overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${ind.status === "concluido" ? "bg-[#639922]" : "bg-primary"}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </Card>
                    </button>
                  )
                })}
              </div>
              <VincularIndicadorDialog
                open={vincularOpen}
                onOpenChange={setVincularOpen}
                disponiveis={disponiveis}
                onSave={(nome, inicio, fim) => {
                  const novo: typeof indicadores[number] = {
                    id: Math.max(0, ...indicadoresVinculados.map(i => i.id)) + 1,
                    nome,
                    criacao: new Date().toLocaleDateString("pt-BR"),
                    inicio,
                    fim,
                    status: "andamento",
                    respondentes: usuariosIniciais.map(u => ({ nome: u.nome, cargo: u.cargo, respondeu: false, data: null, score: null })),
                  }
                  setIndicadoresVinculados(prev => [...prev, novo])
                  toast({ title: "Indicador vinculado", description: `"${nome}" foi vinculado ao projeto.` })
                }}
              />
            </div>
          )}


        </div>
      </div>
    )
  }

  // ── Lista de projetos ────────────────────────────────────────
  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-base font-semibold">Projetos</p>
          <p className="text-xs text-muted-foreground">Selecione um projeto para ver plano, cronograma, indicadores e documentos</p>
        </div>
        {onNovoProjeto && (
          <Button size="sm" onClick={onNovoProjeto}>
            <Plus size={13} /> Novo Projeto
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {todosProjetos.map(p => (
          <button key={p.id} onClick={() => { setSelectedId(p.id); setView("dashboard") }} className="text-left group w-full">
            <Card className="p-5 hover:shadow-md transition-all duration-150 cursor-pointer h-full flex flex-col"
              style={{ borderColor: "transparent" }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = `${p.cor}40`)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = "transparent")}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${p.cor}15` }}
                >
                  <Briefcase size={20} style={{ color: p.cor }} />
                </div>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-semibold border shrink-0 mt-0.5"
                  style={{ backgroundColor: `${p.cor}12`, color: p.cor, borderColor: `${p.cor}30` }}
                >
                  Em andamento
                </span>
              </div>

              <p className="text-sm font-bold leading-tight mb-1">{p.nome}</p>
              <p className="text-[11px] text-muted-foreground leading-snug mb-4">{p.descricao}</p>

              {/* Módulos */}
              <div className="mb-4 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                  Módulos ({p.modulos.length})
                </p>
                <div className="space-y-1.5">
                  {p.modulos.map(m => (
                    <div key={m} className="flex items-center gap-1.5">
                      <div className="w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: p.cor }} />
                      <span className="text-[11px] text-muted-foreground leading-none">{m}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progresso + CTA */}
              <div className="pt-3 border-t border-border">
                <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
                  <span>Progresso</span>
                  <span className="font-semibold" style={{ color: p.cor }}>{p.progresso}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${p.progresso}%`, backgroundColor: p.cor }}
                  />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: p.cor }}>
                  Ver projeto <ChevronRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────────
type EmpresaTab = "resumo" | "projetos" | "atividades" | "cronograma" | "reunioes" | "documentos" | "usuarios"

export default function EmpresaDetailPage() {
  const params  = useParams()
  const id      = String(params.id)
  const empresa = empresasData[id] ?? empresasData["1"]
  const ini     = initials(empresa.nome)
  const { toast } = useToast()
  const searchParamsOuter = useSearchParams()
  const routerOuter = useRouter()
  const pathnameOuter = usePathname()

  // Derive active tab directly from URL — no useEffect, no render lag
  // URL takes priority (dashboard deep-link); manualTab tracks user clicks while URL is clean
  const urlTabRaw = searchParamsOuter.get("tab")
  const urlTab = urlTabRaw as EmpresaTab | null
  const [manualTab, setManualTab] = useState<EmpresaTab | null>(null)
  // backwards-compat: "visao" → "resumo"
  const activeTab: EmpresaTab = (urlTabRaw === "visao" ? "resumo" : urlTab) ?? manualTab ?? "resumo"
  const [adicionarUsuarioOpen, setAdicionarUsuarioOpen] = useState(false)
  const [novoProjetoOpen, setNovoProjetoOpen] = useState(false)
  const [extraProjetos, setExtraProjetos] = useState<ProjetoGonext[]>([])

  // ── Estado compartilhado do Kanban (sincronizado com Gantt e Cronograma) ──
  const [kanbanCards, setKanbanCards] = useState<KanbanCard[]>(buildKanbanCards)
  const [kanbanCols,  setKanbanCols]  = useState<KanbanCol[]>([...KANBAN_COLS_INITIAL])
  const [kanbanReunioes, setKanbanReunioes] = useState<Reuniao[]>(reunioesIniciais)
  const [cronogramaFases, setCronogramaFases] = useState<Fase[]>(
    fasesIniciais.map(f => ({ ...f, atividades: f.atividades.map(a => ({ ...a, adendos: [...a.adendos] })) }))
  )

  const handleAdicionarUsuario = (data: UsuarioProjeto) => {
    toast({ title: "Usuário adicionado", description: `${data.nome} foi adicionado à empresa ${empresa.nome}.` })
  }

  const handleNovoProjeto = (data: ProjetoGonext) => {
    setExtraProjetos(prev => [...prev, data])
    toast({ title: "Projeto criado", description: `"${data.nome}" adicionado com ${data.modulos.length} módulo${data.modulos.length !== 1 ? "s" : ""}.` })
  }

  // Phase stats derivados do kanban, passados ao Gantt
  const phaseStats = fasesDocumentos.map(f => ({
    faseNum: f.numero,
    nome: f.nome,
    total: kanbanCards.filter(c => c.faseNum === f.numero).length,
    concluido: kanbanCards.filter(c => c.faseNum === f.numero && c.status === "concluido").length,
  }))

  return (
    <KanbanContext.Provider value={{ cards: kanbanCards, setCards: setKanbanCards, cols: kanbanCols, setCols: setKanbanCols, cronogramaFases, setCronogramaFases, reunioes: kanbanReunioes, setReunioes: setKanbanReunioes }}>
    <>
      {/* Breadcrumb */}
      <div className="px-5 py-2 border-b border-border/60 bg-muted/20 flex items-center gap-1.5 shrink-0">
        <Link href="/empresas" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors font-medium">
          Empresas
        </Link>
        <ChevronRight size={11} className="text-muted-foreground/50" />
        <span className="text-[11px] font-semibold text-foreground truncate max-w-xs">{empresa.nome}</span>
      </div>

      <div className="px-5 py-3.5 border-b border-border bg-card flex items-center gap-4 shrink-0">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
          <span className="text-sm font-bold text-[#534AB7]">{ini}</span>
        </div>

        {/* Nome + setor + status */}
        <div className="flex items-center gap-2.5">
          <div>
            <h2 className="text-base font-bold leading-tight">{empresa.nome}</h2>
            <p className="text-xs text-muted-foreground">{empresa.setor}</p>
          </div>
          {empresa.novo
            ? <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200 shrink-0">Novo</span>
            : empresa.score > 0
              ? <span className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                  empresa.score >= 80 ? "bg-green-50 text-green-700 border-green-200"
                  : empresa.score >= 60 ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
                )}>
                  Score {empresa.score}%
                </span>
              : null
          }
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-border mx-1 shrink-0" />

        {/* Meta info */}
        <div className="flex items-center gap-6">
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Consultor</p>
            <p className="text-xs font-semibold">{empresa.consultor}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Início</p>
            <p className="text-xs font-semibold">{empresa.inicio}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Término</p>
            <p className="text-xs font-semibold">{empresa.fim}</p>
          </div>
        </div>

        <div className="flex gap-2 shrink-0 ml-auto">
          <Button size="sm" variant="outline" onClick={() => setAdicionarUsuarioOpen(true)}><UserPlus size={13} /> Adicionar Usuário</Button>
          <Button size="sm" onClick={() => setNovoProjetoOpen(true)}><Plus size={13} /> Novo Projeto</Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => {
          setManualTab(v as EmpresaTab)
          routerOuter.replace(pathnameOuter, { scroll: false })
        }}
        className="flex flex-col flex-1 overflow-hidden"
      >
        <TabsList>
          <TabsTrigger value="resumo"><LayoutDashboard />Resumo</TabsTrigger>
          <TabsTrigger value="projetos"><FolderOpen />Projetos</TabsTrigger>
          <TabsTrigger value="atividades"><LayoutGrid />Atividades</TabsTrigger>
          <TabsTrigger value="cronograma"><CalendarDays />Cronograma</TabsTrigger>
          <TabsTrigger value="reunioes"><Video />Reuniões</TabsTrigger>
          <TabsTrigger value="documentos"><FileText />Documentos</TabsTrigger>
          <TabsTrigger value="usuarios"><Users />Usuários</TabsTrigger>
        </TabsList>
        <TabsContent value="resumo"><VisaoGeral empresa={empresa} phaseStats={phaseStats} /></TabsContent>
        <TabsContent value="projetos"><ProjetosTab onNovoProjeto={() => setNovoProjetoOpen(true)} extraProjetos={extraProjetos} /></TabsContent>
        <TabsContent value="atividades"><KanbanPlano initialCardId={null} /></TabsContent>
        <TabsContent value="cronograma">
          <CronogramaTab projetos={[...PROJETOS_GONEXT, ...extraProjetos].map(p => ({ id: p.id, nome: p.nome, cor: p.cor }))} />
        </TabsContent>
        <TabsContent value="reunioes"><ConsultorTab consultorNome={empresa.consultor} /></TabsContent>
        <TabsContent value="documentos"><EmpresaDocumentos /></TabsContent>
        <TabsContent value="usuarios"><UsuariosTab /></TabsContent>
      </Tabs>

      <UsuarioFormDialog
        usuario={null}
        mode="add"
        open={adicionarUsuarioOpen}
        onOpenChange={setAdicionarUsuarioOpen}
        onSave={handleAdicionarUsuario}
      />

      <NovoProjetoEmpresaDialog
        empresaNome={empresa.nome}
        open={novoProjetoOpen}
        onOpenChange={setNovoProjetoOpen}
        onSave={handleNovoProjeto}
      />
    </>
    </KanbanContext.Provider>
  )
}
