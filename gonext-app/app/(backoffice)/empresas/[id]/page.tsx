"use client"
import { useParams, useSearchParams, useRouter, usePathname } from "next/navigation"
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
  Plus, UserPlus, Bell, FileText, ChevronLeft,
  CheckCircle2, Clock, Paperclip, BarChart2, Calendar, Users,
  LayoutDashboard, Briefcase, ListChecks, Sparkles, Star, MessageSquare, ChevronDown,
  CalendarDays, Circle, Video, Pencil, Trash2, MapPin, Link2, Eye,
  PenLine, ScrollText, Upload, FolderOpen, Folder, LayoutGrid, ChevronRight, GripVertical, UserCircle,
  Phone, Mail, Building2, AlertTriangle, ArrowUpRight, User, XCircle, X,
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

// ── Novo Projeto (a partir da empresa) ────────────────────────────
function NovoProjetoEmpresaDialog({
  empresaNome, open, onOpenChange, onSave,
}: {
  empresaNome: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: { indicador: string; usuarios: string[] }) => void
}) {
  const [erro, setErro] = useState<string | null>(null)
  const [selecionados, setSelecionados] = useState<string[]>([])

  const toggle = (nome: string) => {
    setSelecionados((prev) => prev.includes(nome) ? prev.filter((n) => n !== nome) : [...prev, nome])
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const indicador = String(form.get("indicador") ?? "").trim()

    if (!indicador) {
      setErro("Selecione um indicador.")
      return
    }

    setErro(null)
    onSave({ indicador, usuarios: selecionados })
    onOpenChange(false)
    setSelecionados([])
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo projeto</DialogTitle>
          <DialogDescription>Crie um novo diagnóstico para esta empresa e vincule os respondentes.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Empresa</label>
            <Input value={empresaNome} disabled className="h-8 text-xs bg-muted" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Indicador</label>
            <Select name="indicador" defaultValue="Maturidade de Governança">
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Maturidade de Governança">Maturidade de Governança</SelectItem>
                <SelectItem value="Avaliação de Compliance">Avaliação de Compliance</SelectItem>
                <SelectItem value="Maturidade ESG">Maturidade ESG</SelectItem>
                <SelectItem value="Prontidão Sucessória">Prontidão Sucessória</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Vincular ou adicionar usuários</label>
            <div className="space-y-1.5 max-h-44 overflow-y-auto rounded-md border border-border p-2">
              {usuariosIniciais.map((u) => (
                <label key={u.email} className="flex items-center gap-2 px-1.5 py-1 rounded-md hover:bg-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selecionados.includes(u.nome)}
                    onChange={() => toggle(u.nome)}
                    className="accent-[#534AB7]"
                  />
                  <span className="text-xs text-foreground">{u.nome}</span>
                  <Badge variant="gray" className="ml-auto text-[10px]">{u.cargo}</Badge>
                </label>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Criar projeto</Button>
          </DialogFooter>
        </form>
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
// ── Projetos Tab ────────────────────────────────────────────────
type ProjetoAno = {
  id: string
  nome: string
  periodo: string
}

const PROJETOS_ANO: ProjetoAno[] = [
  { id: "2026", nome: "Projeto 2026", periodo: "Jan 2026 – Dez 2026" },
]

function ProjetosTab() {
  const { id: empresaId } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const empresa = empresasData[empresaId] ?? empresasData["1"]
  const isCnh = empresa.tipo === "multi-unidade"
  // Read card param directly — URL is cleaned by parent's onValueChange on manual tab switch
  const initialCardId = searchParams.get("card")

  // If arriving from dashboard with a card deep-link, auto-select the active project
  // so the KanbanPlano renders immediately (without requiring a manual project click)
  const [selectedId, setSelectedId] = useState<string | null>(
    initialCardId ? (PROJETOS_ANO[0]?.id ?? null) : null
  )
  const [view, setView] = useState<"plano" | "indicadores" | "documentos" | "cronograma" | "consultor">(
    (searchParams.get("view") as "plano" | "indicadores" | "documentos" | "cronograma" | "consultor") ?? "plano"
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
            <button key={p.id} onClick={() => { setSelectedId(p.id); setView("plano") }} className="text-left group w-full">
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
            onClick={() => { setSelectedId(null); setView("plano") }}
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
            { id: "plano",       label: "Plano",        icon: LayoutGrid  },
            { id: "indicadores", label: "Indicadores",  icon: BarChart2   },
            { id: "documentos",  label: "Documentos",   icon: FileText    },
            { id: "cronograma",  label: "Cronograma",   icon: CalendarDays },
            { id: "consultor",   label: "Consultor",    icon: UserCircle  },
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

        {/* Sub-tab content — same components as Plantar where possible */}
        <div className="flex-1 overflow-y-auto">
          {/* For CNH 2025 (concluded): Plano and Cronograma run inside a frozen
              KanbanContext where every card/fase is marked as concluído */}
          {view === "plano" && selectedId === "2025" && (
            <KanbanContext.Provider value={{
              cards: buildKanbanCards().map(c => ({ ...c, status: "concluido" })),
              setCards: () => {},
              cols: KANBAN_COLS_INITIAL,
              setCols: () => {},
              cronogramaFases: fasesIniciais.map(f => ({
                ...f,
                atividades: f.atividades.map(a => ({ ...a, concluida: true })),
              })),
              setCronogramaFases: () => {},
            }}>
              <KanbanPlano initialCardId={initialCardId} />
            </KanbanContext.Provider>
          )}
          {view === "plano"      && selectedId === "2026" && <KanbanPlano initialCardId={initialCardId} />}
          {view === "cronograma" && selectedId === "2025" && (
            <KanbanContext.Provider value={{
              cards: buildKanbanCards().map(c => ({ ...c, status: "concluido" })),
              setCards: () => {},
              cols: KANBAN_COLS_INITIAL,
              setCols: () => {},
              cronogramaFases: fasesIniciais.map(f => ({
                ...f,
                atividades: f.atividades.map(a => ({ ...a, concluida: true })),
              })),
              setCronogramaFases: () => {},
            }}>
              <CronogramaTab />
            </KanbanContext.Provider>
          )}
          {view === "cronograma"  && selectedId === "2026" && <CronogramaTab />}
          {view === "consultor"   && <CnhConsultor />}
          {view === "indicadores" && (
            selectedId === "2025" ? <CnhProjeto2025 /> : <CnhProjeto2026 />
          )}
          {view === "documentos" && (
            selectedId === "2025"
              ? <CnhProjeto2025Documentos />
              : <CnhDocumentos2026 />
          )}
        </div>
      </div>
    )
  }

  const projeto = PROJETOS_ANO.find(p => p.id === selectedId)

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
            onClick={() => { setSelectedId(null); setView("plano") }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={14} /> Projetos
          </button>
          <span className="text-muted-foreground text-xs">/</span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EEEDFE] flex items-center justify-center shrink-0">
              <Briefcase size={12} className="text-[#534AB7]" />
            </div>
            <p className="text-sm font-semibold">{projeto.nome}</p>
          </div>
          <Badge variant="default" className="text-[10px]">Em andamento</Badge>
          <span className="ml-auto text-xs text-muted-foreground">{projeto.periodo}</span>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 px-5 py-2.5 border-b border-border bg-card shrink-0">
          {([
            { id: "plano",       label: "Plano",        icon: LayoutGrid },
            { id: "indicadores", label: "Indicadores",  icon: BarChart2 },
            { id: "documentos",  label: "Documentos",   icon: FileText },
            { id: "cronograma",  label: "Cronograma",   icon: CalendarDays },
            { id: "consultor",   label: "Consultor",    icon: UserCircle },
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

        {/* Conteúdo da sub-aba */}
        <div className="flex-1 overflow-y-auto">

          {/* Plano Kanban */}
          {view === "plano" && <KanbanPlano initialCardId={initialCardId} />}

          {/* Cronograma */}
          {view === "cronograma" && <CronogramaTab />}

          {/* Consultor */}
          {view === "consultor" && (
            <div className="p-5 space-y-5">
              {/* Card principal do consultor */}
              <Card className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                    <span className="text-lg font-bold text-[#534AB7]">{initials(empresa.consultor)}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-base font-semibold">{empresa.consultor}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Consultora Sênior de Governança</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Building2 size={12} />
                        <span>GoNext Governance</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        <span>No projeto desde {empresa.inicio}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="default" className="text-[10px] shrink-0">Responsável</Badge>
                </div>
              </Card>

              {/* Contato */}
              <Card className="overflow-hidden">
                <div className="px-5 py-3 border-b border-border">
                  <p className="text-sm font-semibold">Contato</p>
                </div>
                <div className="divide-y divide-border">
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Mail size={13} className="text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">E-mail</p>
                      <p className="text-xs font-medium">helena.costa@gonext.com.br</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Phone size={13} className="text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">WhatsApp</p>
                      <p className="text-xs font-medium">(11) 99999-0000</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Reuniões realizadas */}
              <Card className="overflow-hidden">
                <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                  <p className="text-sm font-semibold">Reuniões realizadas</p>
                  <span className="text-xs text-muted-foreground">
                    {reunioesIniciais.filter(r => r.status === "realizada").length} reuniões
                  </span>
                </div>
                <div className="divide-y divide-border">
                  {reunioesIniciais.filter(r => r.status === "realizada").map((r, i) => {
                    const tipoIcon = r.tipo === "online"
                      ? <Video size={12} className="text-muted-foreground" />
                      : r.tipo === "visita"
                      ? <MapPin size={12} className="text-[#0F6E56]" />
                      : <Users size={12} className="text-[#003D66]" />
                    const tipoCor = r.tipo === "online"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : r.tipo === "visita"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-navy-50 text-[#003D66] border-blue-100"
                    const tipoLabel = r.tipo === "online" ? "Online" : r.tipo === "visita" ? "Visita" : "Presencial"
                    return (
                      <div key={i} className="flex items-center justify-between px-5 py-3.5 hover:bg-secondary/40 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                            {tipoIcon}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate">{r.titulo}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[11px] text-muted-foreground">{r.data}</span>
                              {r.horario && (
                                <>
                                  <span className="text-[10px] text-muted-foreground/50">·</span>
                                  <span className="text-[11px] text-muted-foreground">{r.horario}</span>
                                </>
                              )}
                              <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded border", tipoCor)}>
                                {tipoLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                        {r.documento && (
                          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1 shrink-0 ml-2" onClick={() => toast({ title: "Abrindo ata..." })}>
                            <FileText size={11} /> Ata
                          </Button>
                        )}
                      </div>
                    )
                  })}
                  {reunioesIniciais.filter(r => r.status === "realizada").length === 0 && (
                    <p className="text-sm text-muted-foreground px-5 py-6">Nenhuma reunião realizada ainda.</p>
                  )}
                </div>
              </Card>
            </div>
          )}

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

          {/* Documentos – layout dois painéis */}
          {view === "documentos" && (
            <div className="flex flex-1 overflow-hidden">
              {/* Left: folder tree */}
              <div className="w-52 shrink-0 border-r border-border flex flex-col overflow-hidden bg-card">
                <div className="px-3 pt-3 pb-2.5 shrink-0 border-b border-border">
                  <div className="flex items-center gap-2 px-1">
                    <Building2 size={13} className="text-primary shrink-0" />
                    <span className="text-[11px] font-semibold text-primary leading-tight">{empresa.nome}</span>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
                  {pastas.map(pasta => {
                    const isSelected = pastaAberta === pasta.id
                    return (
                      <button key={pasta.id} onClick={() => setPastaAberta(pasta.id)}
                        className={cn(
                          "w-full flex items-center gap-1.5 px-3 pr-3 py-1.5 rounded-md text-left transition-all",
                          isSelected
                            ? "bg-primary/[0.07] text-primary font-semibold"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
                        )}>
                        <FolderOpen size={12} className={cn("shrink-0", isSelected ? "text-primary" : "text-amber-400")} />
                        <span className="text-[11px] truncate flex-1">{pasta.nome}</span>
                        {pasta.arquivos.length > 0 && (
                          <span className="text-[9px] font-semibold shrink-0 tabular-nums" style={{ color: isSelected ? "var(--primary)" : "#9CA3AF" }}>
                            {pasta.arquivos.length}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Right: file list with drag & drop */}
              {(() => {
                const pasta = pastas.find(p => p.id === pastaAberta)
                if (!pasta) {
                  return (
                    <div className="flex-1 flex items-center justify-center">
                      <p className="text-sm text-muted-foreground">Selecione uma pasta</p>
                    </div>
                  )
                }

                const ext2icon = (nome: string) => {
                  if (nome.endsWith(".pdf"))  return { bg: "#FEE2E2", color: "#DC2626" }
                  if (nome.endsWith(".xlsx") || nome.endsWith(".xls")) return { bg: "#DCFCE7", color: "#16A34A" }
                  if (nome.endsWith(".docx") || nome.endsWith(".doc")) return { bg: "#DBEAFE", color: "#2563EB" }
                  return { bg: "#F3F4F6", color: "#6B7280" }
                }

                function addFromList(fileList: FileList) {
                  const novos = Array.from(fileList).map(f => ({
                    id: Math.random().toString(36).slice(2),
                    nome: f.name,
                    tamanho: f.size < 1024 ? `${f.size} B` : f.size < 1048576 ? `${(f.size / 1024).toFixed(1)} KB` : `${(f.size / 1048576).toFixed(1)} MB`,
                    data: new Date().toLocaleDateString("pt-BR"),
                  }))
                  setPastas(prev => prev.map(p => p.id !== pasta!.id ? p : { ...p, arquivos: [...p.arquivos, ...novos] }))
                  toast({ title: `${novos.length} arquivo${novos.length > 1 ? "s" : ""} adicionado${novos.length > 1 ? "s" : ""}`, variant: "info" })
                }

                function openPicker() {
                  const input = document.createElement("input")
                  input.type = "file"
                  input.multiple = true
                  input.onchange = () => { if (input.files?.length) addFromList(input.files) }
                  input.click()
                }

                return (
                  <div className="flex-1 flex flex-col overflow-hidden"
                    onDragOver={e => { e.preventDefault(); setIsDraggingDoc(true) }}
                    onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDraggingDoc(false) }}
                    onDrop={e => { e.preventDefault(); setIsDraggingDoc(false); if (e.dataTransfer.files.length) addFromList(e.dataTransfer.files) }}>

                    {/* Folder header */}
                    <div className="px-5 py-3 border-b border-border shrink-0 flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: pasta.cor + "18" }}>
                        <FolderOpen size={14} style={{ color: pasta.cor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold">{pasta.nome}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {pasta.arquivos.length === 0 ? "Nenhum arquivo" : `${pasta.arquivos.length} arquivo${pasta.arquivos.length > 1 ? "s" : ""}`}
                        </p>
                      </div>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5 shrink-0" onClick={openPicker}>
                        <Plus size={11} /> Novo arquivo
                      </Button>
                    </div>

                    {/* Drag overlay or file list */}
                    {isDraggingDoc ? (
                      <div className="flex-1 m-4 rounded-xl border-2 border-dashed border-primary/50 bg-primary/5 flex flex-col items-center justify-center gap-2">
                        <Upload size={22} className="text-primary/50" />
                        <p className="text-xs font-medium text-primary">Solte os arquivos aqui</p>
                      </div>
                    ) : pasta.arquivos.length === 0 ? (
                      <button
                        onClick={openPicker}
                        className="flex-1 flex flex-col items-center justify-center gap-3 hover:bg-accent/20 transition-colors">
                        <Upload size={24} className="text-muted-foreground/25" />
                        <div className="text-center">
                          <p className="text-xs font-medium text-muted-foreground">Arraste arquivos ou clique em "Novo arquivo"</p>
                          <p className="text-[11px] text-muted-foreground/60 mt-0.5">Qualquer tipo de arquivo</p>
                        </div>
                      </button>
                    ) : (
                      <div className="flex-1 overflow-y-auto">
                        <div className="divide-y divide-border">
                          {pasta.arquivos.map(arq => {
                            const ic = ext2icon(arq.nome)
                            return (
                              <div key={arq.id} className="flex items-center gap-3 px-5 py-3.5 group hover:bg-accent/20 transition-colors">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: ic.bg }}>
                                  <FileText size={13} style={{ color: ic.color }} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium truncate">{arq.nome}</p>
                                  <p className="text-[10px] text-muted-foreground">{arq.tamanho} · {arq.data}</p>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button size="sm" variant="ghost" className="h-7 px-2.5 text-xs gap-1"
                                    onClick={() => toast({ title: "Download iniciado", description: `Baixando "${arq.nome}"…`, variant: "info" })}>
                                    <Upload size={11} className="rotate-180" /> Baixar
                                  </Button>
                                  <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                                    onClick={() => setPastas(prev => prev.map(p => p.id !== pasta.id ? p : {
                                      ...p, arquivos: p.arquivos.filter(a => a.id !== arq.id)
                                    }))}>
                                    <Trash2 size={11} />
                                  </Button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                        <div className="px-5 py-2.5 border-t border-border">
                          <button className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-primary transition-colors"
                            onClick={openPicker}>
                            <Plus size={12} /> Adicionar arquivo
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })()}
            </div>
          )}

        </div>
      </div>
    )
  }

  // ── Lista de projetos ────────────────────────────────────────
  const progressoMedio = Math.round(projetos.reduce((s, p) => s + p.progresso, 0) / projetos.length)
  const indicConc      = indicadores.filter(i => i.status === "concluido").length

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-base font-semibold">Projetos</p>
          <p className="text-xs text-muted-foreground">Selecione um projeto para ver cronograma, indicadores e documentos</p>
        </div>
        <Button size="sm"><Plus size={13} /> Novo Projeto</Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {PROJETOS_ANO.map(p => (
          <button key={p.id} onClick={() => setSelectedId(p.id)} className="text-left group w-full">
            <Card className="p-5 hover:border-[#CECBF6] hover:shadow-md transition-all duration-150 cursor-pointer">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                    <Briefcase size={22} className="text-[#534AB7]" />
                  </div>
                  <div>
                    <p className="text-base font-bold leading-tight">{p.nome}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.periodo}</p>
                  </div>
                </div>
                <Badge variant="default" className="text-[10px] shrink-0">Em andamento</Badge>
              </div>

              {/* Progresso */}
              <div className="mb-5">
                <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                  <span>Progresso geral</span>
                  <span className="font-semibold text-foreground">{progressoMedio}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressoMedio}%` }} />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-0 pt-4 border-t border-border">
                <div className="text-center pr-3">
                  <p className="text-xl font-bold text-foreground leading-none mb-1">{indicadores.length}</p>
                  <p className="text-[11px] text-muted-foreground">Indicadores</p>
                  <p className="text-[10px] text-[#639922] font-semibold mt-0.5">{indicConc} concluídos</p>
                </div>
                <div className="text-center border-x border-border px-3">
                  <p className="text-xl font-bold text-foreground leading-none mb-1">{documentos.length}</p>
                  <p className="text-[11px] text-muted-foreground">Documentos</p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-0.5">disponíveis</p>
                </div>
                <div className="text-center pl-3">
                  <p className="text-xl font-bold text-foreground leading-none mb-1">{fasesIniciais.length}</p>
                  <p className="text-[11px] text-muted-foreground">Fases</p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-0.5">no cronograma</p>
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
  const urlTab = searchParamsOuter.get("tab") as "visao" | "projetos" | "usuarios" | null
  const [manualTab, setManualTab] = useState<"visao" | "projetos" | "usuarios" | null>(null)
  const activeTab = urlTab ?? manualTab ?? "visao"
  const [adicionarUsuarioOpen, setAdicionarUsuarioOpen] = useState(false)
  const [novoProjetoOpen, setNovoProjetoOpen] = useState(false)

  // ── Estado compartilhado do Kanban (sincronizado com Gantt e Cronograma) ──
  const [kanbanCards, setKanbanCards] = useState<KanbanCard[]>(buildKanbanCards)
  const [kanbanCols,  setKanbanCols]  = useState<KanbanCol[]>([...KANBAN_COLS_INITIAL])
  const [cronogramaFases, setCronogramaFases] = useState<Fase[]>(
    fasesIniciais.map(f => ({ ...f, atividades: f.atividades.map(a => ({ ...a, adendos: [...a.adendos] })) }))
  )

  const handleAdicionarUsuario = (data: UsuarioProjeto) => {
    toast({ title: "Usuário adicionado", description: `${data.nome} foi adicionado à empresa ${empresa.nome}.` })
  }

  const handleNovoProjeto = (data: { indicador: string; usuarios: string[] }) => {
    toast({
      title: "Projeto criado",
      description: `Novo diagnóstico "${data.indicador}" criado para ${empresa.nome}${data.usuarios.length > 0 ? ` com ${data.usuarios.length} usuário(s) vinculado(s)` : ""}.`,
    })
  }

  // Phase stats derivados do kanban, passados ao Gantt
  const phaseStats = fasesDocumentos.map(f => ({
    faseNum: f.numero,
    nome: f.nome,
    total: kanbanCards.filter(c => c.faseNum === f.numero).length,
    concluido: kanbanCards.filter(c => c.faseNum === f.numero && c.status === "concluido").length,
  }))

  return (
    <KanbanContext.Provider value={{ cards: kanbanCards, setCards: setKanbanCards, cols: kanbanCols, setCols: setKanbanCols, cronogramaFases, setCronogramaFases }}>
    <>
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
          const next = v as "visao" | "projetos" | "usuarios"
          setManualTab(next)
          // Clean URL params so stale ?card= doesn't re-open a card on next manual visit
          routerOuter.replace(pathnameOuter, { scroll: false })
        }}
        className="flex flex-col flex-1 overflow-hidden"
      >
        <TabsList>
          <TabsTrigger value="visao"><LayoutDashboard />Visão Geral</TabsTrigger>
          <TabsTrigger value="projetos"><FolderOpen />Projetos</TabsTrigger>
          <TabsTrigger value="usuarios"><Users />Usuários</TabsTrigger>
        </TabsList>
        <TabsContent value="visao"><VisaoGeral empresa={empresa} phaseStats={phaseStats} /></TabsContent>
        <TabsContent value="projetos"><ProjetosTab /></TabsContent>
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
