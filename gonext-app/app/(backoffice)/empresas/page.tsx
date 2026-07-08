"use client"
import { useState, useEffect, type FormEvent } from "react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast, InlineError } from "@/components/ui/toast"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Plus, Search, Archive, Clock, Pencil, X, Calendar, Check, ChevronRight, ChevronLeft, Layers, Briefcase, CheckCircle2, Circle } from "lucide-react"
import { cn } from "@/lib/utils"
import { getInitials } from "@/lib/score"

// ── Catálogo de projetos + módulos GoNext (mock local) ───────────────
const CATALOGO_PROJETOS_GONEXT = [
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
] as const

const SETORES = ["Agronegócio", "Tecnologia", "Alimentação", "Indústria", "Saúde", "Logística", "Varejo", "Serviços"]

type Filial = {
  nome: string
  cnpj: string
}

type EmpresaTag = "governanca" | "sucessao"

type ProjetoStatus = "em_andamento" | "concluido" | "nao_iniciado"

type Empresa = {
  id: number
  nome: string
  cnpj: string
  setor: string
  score: number
  ultimaAtividade: string
  tags?: EmpresaTag[]
  inicio?: string
  fim?: string
  status?: ProjetoStatus
  filiais?: Filial[]
}

const TAG_LABEL: Record<EmpresaTag, string> = { governanca: "Governança", sucessao: "Sucessão" }
const TAG_STYLE: Record<EmpresaTag, string> = {
  governanca: "bg-[#EFF5FA] text-[#003D66] border-[#C5D8E8]",
  sucessao:   "bg-[#F4F3FE] text-[#534AB7] border-[#CECBF6]",
}

const empresasIniciais: Empresa[] = [
  { id: 1,  nome: "Plantar Agro", cnpj: "12.345.678/0001-90", setor: "Agronegócio", score: 78, ultimaAtividade: "2 dias atrás", tags: ["governanca", "sucessao"], inicio: "10/01/2025", fim: "30/09/2025", status: "em_andamento" },
  { id: 11, nome: "CNH Industrial Brasil", cnpj: "59.104.422/0001-50", setor: "Indústria", score: 67, ultimaAtividade: "Hoje", tags: ["governanca"], inicio: "01/01/2025", fim: "31/12/2026", status: "em_andamento" },
]

// ── EmpresaFormDialog — modo editar (simples) ───────────────────────
function EmpresaEditDialog({
  open, empresa, onOpenChange, onSave,
}: {
  open: boolean
  empresa: Empresa
  onOpenChange: (open: boolean) => void
  onSave: (data: { nome: string; cnpj: string; setor: string; filiais: Filial[]; tags: EmpresaTag[] }) => void
}) {
  const [erro, setErro] = useState<string | null>(null)
  const [filiais, setFiliais] = useState<Filial[]>(empresa.filiais ?? [])
  const [tags, setTags] = useState<EmpresaTag[]>(empresa.tags ?? [])

  useEffect(() => {
    if (open) { setFiliais(empresa.filiais ?? []); setTags(empresa.tags ?? []) }
  }, [open, empresa])

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("nome") ?? "").trim()
    const cnpj = String(form.get("cnpj") ?? "").trim()
    const setor = String(form.get("setor") ?? SETORES[0])
    if (!nome) { setErro("Informe o nome da empresa."); return }
    setErro(null)
    onSave({ nome, cnpj, setor, filiais: filiais.filter(f => f.nome.trim()), tags })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar empresa</DialogTitle>
          <DialogDescription>Atualize os dados cadastrais de {empresa.nome}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome da empresa</label>
            <Input name="nome" defaultValue={empresa.nome} placeholder="Ex: Plantar Agro" className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">CNPJ (matriz)</label>
            <Input name="cnpj" defaultValue={empresa.cnpj} placeholder="00.000.000/0001-00" className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Setor</label>
            <Select name="setor" defaultValue={empresa.setor ?? SETORES[0]}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{SETORES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Salvar alterações</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Wizard de Nova Empresa ───────────────────────────────────────────
type WizardStep = 1 | 2 | 3 | 4

const STEPS = [
  { n: 1, label: "Empresa" },
  { n: 2, label: "Projetos" },
  { n: 3, label: "Módulos" },
  { n: 4, label: "Resumo" },
] as const

function NovaEmpresaWizard({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: { nome: string; cnpj: string; setor: string; filiais: Filial[]; tags: EmpresaTag[] }) => void
}) {
  const [step, setStep] = useState<WizardStep>(1)
  const [nome, setNome] = useState("")
  const [cnpj, setCnpj] = useState("")
  const [setor, setSetor] = useState(SETORES[0])
  const [erro, setErro] = useState<string | null>(null)
  const [projetosSelecionados, setProjetosSelecionados] = useState<string[]>([])
  const [modulosSelecionados, setModulosSelecionados] = useState<Record<string, string[]>>({})
  const [criado, setCriado] = useState(false)
  const [checklistDone, setChecklistDone] = useState<string[]>([])

  // Reset ao abrir
  useEffect(() => {
    if (open) {
      setStep(1); setNome(""); setCnpj(""); setSetor(SETORES[0]); setErro(null)
      setProjetosSelecionados([]); setModulosSelecionados({})
      setCriado(false); setChecklistDone([])
    }
  }, [open])

  const toggleProjeto = (id: string) => {
    setProjetosSelecionados(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
    if (!modulosSelecionados[id]) {
      const p = CATALOGO_PROJETOS_GONEXT.find(p => p.id === id)
      if (p) setModulosSelecionados(prev => ({ ...prev, [id]: [...p.modulos] }))
    }
  }

  const toggleModulo = (projetoId: string, modulo: string) => {
    setModulosSelecionados(prev => {
      const atual = prev[projetoId] ?? []
      return { ...prev, [projetoId]: atual.includes(modulo) ? atual.filter(m => m !== modulo) : [...atual, modulo] }
    })
  }

  const canNext = () => {
    if (step === 1) return nome.trim().length > 0
    if (step === 2) return projetosSelecionados.length > 0
    if (step === 3) return projetosSelecionados.every(id => (modulosSelecionados[id] ?? []).length > 0)
    return true
  }

  const next = () => {
    if (step === 1 && !nome.trim()) { setErro("Informe o nome da empresa."); return }
    setErro(null)
    setStep(s => (s < 4 ? s + 1 as WizardStep : s))
  }

  const back = () => setStep(s => (s > 1 ? s - 1 as WizardStep : s))

  const confirm = () => {
    const tags: EmpresaTag[] = []
    if (projetosSelecionados.some(id => id.includes("gov"))) tags.push("governanca")
    if (projetosSelecionados.includes("programa-sucessao")) tags.push("sucessao")
    onSave({ nome, cnpj, setor, filiais: [], tags })
    setCriado(true)
  }

  const projetosInfo = CATALOGO_PROJETOS_GONEXT.filter(p => projetosSelecionados.includes(p.id))

  const CHECKLIST_ITEMS = [
    { id: "operadores", label: "Adicionar operadores à empresa" },
    { id: "projeto", label: "Iniciar o primeiro projeto" },
    { id: "cronograma", label: "Revisar o cronograma" },
    { id: "indicadores", label: "Vincular indicadores de governança" },
  ]

  const toggleChecklist = (id: string) =>
    setChecklistDone(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova empresa</DialogTitle>
          <DialogDescription>Configure a empresa e seus projetos de governança.</DialogDescription>
        </DialogHeader>

        {/* ── Tela de sucesso + próximos passos ── */}
        {criado && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#F0FDF4] border border-[#B7DCA0]">
              <div className="w-10 h-10 rounded-full bg-[#639922]/15 flex items-center justify-center shrink-0">
                <CheckCircle2 size={20} className="text-[#639922]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#3B6D11]">{nome} criada com sucesso!</p>
                <p className="text-xs text-[#639922]/80">Os projetos e módulos foram configurados.</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Próximos passos</p>
              <div className="space-y-2">
                {CHECKLIST_ITEMS.map(item => {
                  const done = checklistDone.includes(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleChecklist(item.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all",
                        done ? "bg-[#F0FDF4] border-[#B7DCA0]" : "border-border hover:border-[#534AB7]/30 hover:bg-[#F4F3FE]/40"
                      )}
                    >
                      {done
                        ? <CheckCircle2 size={15} className="text-[#639922] shrink-0" />
                        : <Circle size={15} className="text-muted-foreground/30 shrink-0" />
                      }
                      <span className={cn("text-xs", done && "line-through text-muted-foreground")}>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" onClick={() => onOpenChange(false)}>Acessar empresa</Button>
            </DialogFooter>
          </div>
        )}

        {/* Stepper */}
        {!criado && (<>
        <div className="flex items-center mb-5">
          {STEPS.map((s, i) => (
            <div key={s.n} className="flex items-center flex-1">
              {/* Círculo + label */}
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
              {/* Linha conectora */}
              {i < STEPS.length - 1 && (
                <div className={cn("h-px flex-1 mx-2 mb-4", step > s.n ? "bg-[#534AB7]" : "bg-border")} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1 — Dados da empresa */}
        {step === 1 && (
          <div className="space-y-3">
            {erro && <InlineError message={erro} />}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Nome da empresa *</label>
              <Input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: Plantar Agro" className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground">CNPJ (matriz)</label>
              <Input value={cnpj} onChange={e => setCnpj(e.target.value)} placeholder="00.000.000/0001-00" className="h-8 text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Setor</label>
              <Select value={setor} onValueChange={setSetor}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{SETORES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Step 2 — Selecionar projetos */}
        {step === 2 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground mb-3">Selecione um ou mais projetos para <strong>{nome}</strong>.</p>
            {CATALOGO_PROJETOS_GONEXT.map(p => {
              const sel = projetosSelecionados.includes(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProjeto(p.id)}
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
                    <p className="text-[11px] text-muted-foreground truncate">{p.modulos.length} módulos disponíveis</p>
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

        {/* Step 3 — Selecionar módulos por projeto */}
        {step === 3 && (
          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {projetosInfo.map(p => (
              <div key={p.id}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 rounded-full" style={{ backgroundColor: p.cor }} />
                  <p className="text-xs font-bold">{p.nome}</p>
                </div>
                <div className="grid grid-cols-1 gap-1.5 pl-4">
                  {p.modulos.map(m => {
                    const sel = (modulosSelecionados[p.id] ?? []).includes(m)
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleModulo(p.id, m)}
                        className={cn(
                          "flex items-center gap-2 p-2 rounded-lg border text-left transition-all",
                          sel ? "border-current/30 font-medium" : "border-border hover:border-border/60 text-muted-foreground"
                        )}
                        style={sel ? { backgroundColor: `${p.cor}10`, color: p.cor, borderColor: `${p.cor}30` } : {}}
                      >
                        <Layers size={11} className="shrink-0" />
                        <span className="text-xs">{m}</span>
                        {sel && <Check size={10} className="ml-auto shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Step 4 — Resumo */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-muted/40 border border-border">
              <p className="text-xs font-bold mb-0.5">{nome}</p>
              <p className="text-[11px] text-muted-foreground">{setor}{cnpj ? ` · ${cnpj}` : ""}</p>
            </div>
            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {projetosInfo.length} projeto{projetosInfo.length !== 1 ? "s" : ""} selecionado{projetosInfo.length !== 1 ? "s" : ""}
              </p>
              {projetosInfo.map(p => (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full shrink-0" style={{ backgroundColor: p.cor }} />
                    <p className="text-xs font-semibold">{p.nome}</p>
                    <span className="text-[10px] text-muted-foreground ml-auto">
                      {(modulosSelecionados[p.id] ?? []).length} módulo{(modulosSelecionados[p.id] ?? []).length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 pl-3">
                    {(modulosSelecionados[p.id] ?? []).map(m => (
                      <span key={m} className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                        style={{ backgroundColor: `${p.cor}10`, color: p.cor, borderColor: `${p.cor}25` }}>
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="mt-2 flex items-center justify-between w-full">
          <Button type="button" variant="outline" size="sm" onClick={step === 1 ? () => onOpenChange(false) : back}>
            {step === 1 ? "Cancelar" : <><ChevronLeft size={13} /> Voltar</>}
          </Button>
          {step < 4
            ? <Button type="button" size="sm" disabled={!canNext()} onClick={next}>
                Próximo <ChevronRight size={13} />
              </Button>
            : <Button type="button" size="sm" onClick={confirm}>
                <Check size={13} /> Criar empresa
              </Button>
          }
        </DialogFooter>
        </>)}
      </DialogContent>
    </Dialog>
  )
}

// EmpresaFormDialog — agora delega para wizard ou edit dialog
function EmpresaFormDialog({
  open, mode, empresa, onOpenChange, onSave,
}: {
  open: boolean
  mode: "novo" | "editar"
  empresa: Empresa | null
  onOpenChange: (open: boolean) => void
  onSave: (data: { nome: string; cnpj: string; setor: string; filiais: Filial[]; tags: EmpresaTag[] }) => void
}) {
  if (mode === "editar" && empresa) {
    return <EmpresaEditDialog open={open} empresa={empresa} onOpenChange={onOpenChange} onSave={onSave} />
  }
  return <NovaEmpresaWizard open={open} onOpenChange={onOpenChange} onSave={onSave} />
}

export default function EmpresasPage() {
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<ProjetoStatus | "todos">("todos")
  const [filterTags, setFilterTags] = useState<EmpresaTag[]>([])
  const [empresas, setEmpresas] = useState<Empresa[]>(empresasIniciais)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<"novo" | "editar">("novo")
  const [editando, setEditando] = useState<Empresa | null>(null)
  const [arquivando, setArquivando] = useState<Empresa | null>(null)

  const toggleFilterTag = (tag: EmpresaTag) =>
    setFilterTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])

  const filtered = empresas.filter((e) => {
    const matchSearch = e.nome.toLowerCase().includes(search.toLowerCase()) || e.setor.toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "todos" || e.status === filterStatus
    const matchTags = filterTags.length === 0 || filterTags.every((ft) => e.tags?.includes(ft))
    return matchSearch && matchStatus && matchTags
  })

  const hasFilters = filterStatus !== "todos" || filterTags.length > 0

  const handleNovaEmpresa = () => {
    setEditando(null)
    setFormMode("novo")
    setFormOpen(true)
  }

  const handleEditar = (empresa: Empresa) => {
    setEditando(empresa)
    setFormMode("editar")
    setFormOpen(true)
  }

  const handleSave = (data: { nome: string; cnpj: string; setor: string; filiais: Filial[]; tags: EmpresaTag[] }) => {
    if (formMode === "editar" && editando) {
      setEmpresas((prev) => prev.map((e) => (e.id === editando.id ? { ...e, ...data } : e)))
      toast({ title: "Empresa atualizada", description: `Os dados de ${data.nome} foram salvos.` })
      return
    }

    const novo: Empresa = {
      id: Math.max(0, ...empresas.map((e) => e.id)) + 1,
      nome: data.nome,
      cnpj: data.cnpj || "—",
      setor: data.setor,
      filiais: data.filiais,
      tags: data.tags.length > 0 ? data.tags : undefined,
      score: 0,
      ultimaAtividade: "agora",
      status: "nao_iniciado",
    }
    setEmpresas((prev) => [...prev, novo])
    toast({ title: "Empresa criada", description: `${novo.nome} foi adicionada à lista.` })
  }

  const handleArquivar = (empresa: Empresa) => {
    setEmpresas((prev) => prev.filter((e) => e.id !== empresa.id))
    toast({ title: "Empresa arquivada", description: `${empresa.nome} foi removida da lista de empresas ativas.`, variant: "info" })
  }

  return (
    <>
      <Topbar search notificacoes={BACKOFFICE_NOTIFICACOES} />

      <PageHeader
        title="Empresas"
        description="Acompanhe as empresas atendidas, seus projetos em andamento e o score de governança."
      >
        {/* Search + count + nova empresa */}
        <div className="flex items-center justify-between mb-3">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar empresa ou setor..."
              className="pl-8 h-8 text-xs border-border bg-white w-72"
            />
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-muted-foreground">
              {filtered.length} empresa{filtered.length !== 1 ? "s" : ""} ativa{filtered.length !== 1 ? "s" : ""}
            </p>
            <Button size="sm" onClick={handleNovaEmpresa}>
              <Plus size={13} /> Nova Empresa
            </Button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex items-center gap-4 mb-4 flex-wrap">
          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Status</span>
            {([
              ["todos",        "Todos"],
              ["em_andamento", "Em andamento"],
              ["concluido",    "Concluído"],
              ["nao_iniciado", "Não iniciado"],
            ] as [ProjetoStatus | "todos", string][]).map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilterStatus(value)}
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border transition-colors
                  ${filterStatus === value
                    ? value === "concluido"    ? "bg-[#E8F5D6] text-[#3B6D11] border-[#B7DCA0]"
                    : value === "em_andamento" ? "bg-[#EFF5FA] text-[#003D66] border-[#C5D8E8]"
                    : value === "nao_iniciado" ? "bg-secondary text-muted-foreground border-border"
                    : "bg-foreground text-background border-foreground"
                    : "bg-white text-muted-foreground border-border hover:border-border/60"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Separador */}
          <div className="w-px h-4 bg-border" />

          {/* Tipo */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Tipo</span>
            {(["governanca", "sucessao"] as EmpresaTag[]).map((tag) => (
              <button
                key={tag}
                onClick={() => toggleFilterTag(tag)}
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border transition-colors
                  ${filterTags.includes(tag)
                    ? TAG_STYLE[tag]
                    : "bg-white text-muted-foreground border-border hover:border-border/60"
                  }`}
              >
                {TAG_LABEL[tag]}
              </button>
            ))}
          </div>

          {/* Limpar filtros */}
          {hasFilters && (
            <button
              onClick={() => { setFilterStatus("todos"); setFilterTags([]) }}
              className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              <X size={11} /> Limpar filtros
            </button>
          )}
        </div>

        {/* Lista de empresas (cards em formato de linha) */}
        <div className="space-y-2">
          {filtered.map((empresa) => (
            <Link key={empresa.id} href={`/empresas/${empresa.id}`} className="block">
            <Card
              className="group relative cursor-pointer hover:border-[#CECBF6] hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-4 p-3.5 pr-20">
                {/* Avatar + nome + setor */}
                <div className="w-9 h-9 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-[#534AB7]">
                    {getInitials(empresa.nome)}
                  </span>
                </div>
                <div className="min-w-0 w-56 shrink-0">
                  <p className="text-sm font-semibold text-foreground leading-snug truncate">
                    {empresa.nome}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{empresa.setor}</p>
                </div>

                {/* Tags + datas + status */}
                <div className="flex items-center gap-3 ml-auto shrink-0">
                  {/* Tipo de projeto */}
                  <div className="flex items-center gap-1.5">
                    {empresa.tags && empresa.tags.length > 0 ? (
                      empresa.tags.map(tag => (
                        <span key={tag} className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${TAG_STYLE[tag]}`}>
                          {TAG_LABEL[tag]}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-muted-foreground italic">Em configuração</span>
                    )}
                  </div>

                  {/* Datas */}
                  {empresa.inicio && (
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Calendar size={11} className="shrink-0" />
                      <span>{empresa.inicio}{empresa.fim ? ` → ${empresa.fim}` : ""}</span>
                    </div>
                  )}

                  {/* Progress bar */}
                  {empresa.status && empresa.status !== "nao_iniciado" && (
                    <div className="flex items-center gap-2 w-28 shrink-0">
                      <div className="flex-1 h-1.5 rounded-full bg-border overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${empresa.score}%`,
                            backgroundColor: empresa.status === "concluido" ? "#639922" : "#534AB7",
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold tabular-nums shrink-0"
                        style={{ color: empresa.status === "concluido" ? "#3B6D11" : "#534AB7" }}>
                        {empresa.score}%
                      </span>
                    </div>
                  )}

                  {/* Status de andamento */}
                  {empresa.status && (
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0
                      ${empresa.status === "concluido"    ? "bg-[#E8F5D6] text-[#3B6D11] border-[#B7DCA0]" :
                        empresa.status === "em_andamento" ? "bg-[#EFF5FA] text-[#003D66] border-[#C5D8E8]" :
                        "bg-secondary text-muted-foreground border-border"}`}
                    >
                      {empresa.status === "concluido" ? "Concluído" : empresa.status === "em_andamento" ? "Em andamento" : "Não iniciado"}
                    </span>
                  )}
                </div>
              </div>

              {/* Editar / Arquivar */}
              <div className="absolute top-1/2 -translate-y-1/2 right-3 flex items-center gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleEditar(empresa) }}
                      className="p-1.5 rounded-md hover:bg-[#EEEDFE] text-neutral-400 hover:text-[#534AB7] transition-colors"
                    >
                      <Pencil size={12} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Editar empresa</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setArquivando(empresa) }}
                      className="p-1.5 rounded-md hover:bg-danger-bg text-neutral-400 hover:text-danger transition-colors"
                    >
                      <Archive size={12} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Arquivar empresa</TooltipContent>
                </Tooltip>
              </div>
            </Card>
            </Link>
          ))}

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#EEEDFE] flex items-center justify-center">
                <Briefcase size={22} className="text-[#534AB7]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">
                  {search ? `Nenhuma empresa encontrada para "${search}"` : "Nenhuma empresa corresponde aos filtros"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {search ? "Tente buscar por outro nome ou setor." : "Limpe os filtros ou crie uma nova empresa."}
                </p>
              </div>
              {!search && (
                <Button size="sm" onClick={handleNovaEmpresa} className="mt-1">
                  <Plus size={13} /> Nova Empresa
                </Button>
              )}
            </div>
          )}
        </div>
      </PageHeader>

      <EmpresaFormDialog open={formOpen} mode={formMode} empresa={editando} onOpenChange={setFormOpen} onSave={handleSave} />

      <ConfirmDialog
        open={!!arquivando}
        onOpenChange={(v) => !v && setArquivando(null)}
        title="Arquivar empresa?"
        description={arquivando ? `${arquivando.nome} será removida da lista de empresas ativas. Você poderá reativá-la depois.` : undefined}
        confirmLabel="Arquivar"
        variant="destructive"
        onConfirm={() => arquivando && handleArquivar(arquivando)}
      />
    </>
  )
}
