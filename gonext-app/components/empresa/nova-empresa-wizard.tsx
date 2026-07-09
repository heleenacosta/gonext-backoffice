"use client"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InlineError } from "@/components/ui/toast"
import {
  Check, ChevronRight, ChevronLeft, Briefcase, Layers, Plus, Trash2, Wand2,
  CheckCircle2, Circle, FileText, PenLine, ScrollText, ListChecks, Link2, Paperclip, X,
} from "lucide-react"

// ── Shared types & constants ─────────────────────────────────────────
export type EmpresaTag = "governanca" | "sucessao"
export type Filial = { nome: string; cnpj: string }

export const SETORES = [
  "Agronegócio", "Tecnologia", "Alimentação", "Indústria",
  "Saúde", "Logística", "Varejo", "Serviços",
]

export const CATALOGO_PROJETOS_GONEXT = [
  {
    id: "gov-corporativa",
    nome: "Governança Corporativa",
    descricao: "Estruturação da governança corporativa, órgãos e plano de sucessão",
    cor: "#003D66",
    modulos: [
      "Diagnóstico de Governança", "Plano Diretor (PDGC)",
      "Órgãos de Governança", "Avaliação de Desempenho", "Guias e Orientações",
    ],
  },
  {
    id: "gov-familiar",
    nome: "Governança Familiar",
    descricao: "Estruturação da governança familiar, conselhos e Family Office",
    cor: "#534AB7",
    modulos: [
      "Diagnóstico Familiar", "Plano Diretor (PDGF)",
      "Órgãos de Governança Familiar", "Family Office", "Guias e Orientações",
    ],
  },
  {
    id: "programa-sucessao",
    nome: "Programa de Sucessão",
    descricao: "Diagnóstico de maturidade, assessment e desenvolvimento de lideranças",
    cor: "#0F6E56",
    modulos: ["Diagnóstico de Maturidade", "Assessment & PDI", "Desenvolvimento de Lideranças"],
  },
] as const

export const BANCO_MODULOS = Array.from(
  new Set(CATALOGO_PROJETOS_GONEXT.flatMap(p => [...p.modulos]))
)

export const TAG_LABEL: Record<EmpresaTag, string> = {
  governanca: "Governança",
  sucessao: "Sucessão",
}
export const TAG_STYLE: Record<EmpresaTag, string> = {
  governanca: "bg-[#EFF5FA] text-[#003D66] border-[#C5D8E8]",
  sucessao:   "bg-[#F4F3FE] text-[#534AB7] border-[#CECBF6]",
}

// ── Activity types ───────────────────────────────────────────────────
const TIPOS_ATIVIDADE = [
  { id: "tarefa",     label: "Tarefa",    Icon: ListChecks },
  { id: "documento",  label: "Documento", Icon: FileText   },
  { id: "assinatura", label: "Assinatura",Icon: PenLine    },
  { id: "ata",        label: "Ata",       Icon: ScrollText },
  { id: "reuniao",    label: "Reunião",   Icon: Link2      },
  { id: "entrega",    label: "Entrega",   Icon: Paperclip  },
] as const

type TipoAtividade = typeof TIPOS_ATIVIDADE[number]["id"]
type AtividadeWizard = { tipo: TipoAtividade; nome: string }

type ProjetoPath = "existente" | "zero" | null
type WizardStep  = 1 | 2 | 3 | 4 | 5   // 4 = Atividades (conditional)

export type NovaEmpresaSaveData = {
  nome: string; cnpj: string; setor: string; filiais: Filial[]; tags: EmpresaTag[]
}

// ── Wizard ───────────────────────────────────────────────────────────
export function NovaEmpresaWizard({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: NovaEmpresaSaveData) => void
}) {
  // Step 1 — Empresa
  const [step, setStep]   = useState<WizardStep>(1)
  const [nome, setNome]   = useState("")
  const [cnpj, setCnpj]   = useState("")
  const [setor, setSetor] = useState(SETORES[0])
  const [erro, setErro]   = useState<string | null>(null)

  // Step 2 — Tipo
  const [projetoPath, setProjetoPath] = useState<ProjetoPath>(null)

  // Step 3a — Existente
  const [projetosSelecionados, setProjetosSelecionados] = useState<string[]>([])
  const [modulosSelecionados, setModulosSelecionados]   = useState<Record<string, string[]>>({})

  // Step 3b — Zero
  // Bank modules = existing modules from BANCO_MODULOS
  // New modules  = typed by user → require activities
  const [projetoCustomNome, setProjetoCustomNome]   = useState("")
  const [modulosDoBanco, setModulosDoBanco]         = useState<string[]>([])
  const [modulosNovos, setModulosNovos]             = useState<string[]>([])
  const [novoModuloInput, setNovoModuloInput]       = useState("")

  // Step 4 — Atividades (only for new modules in zero path)
  const [atividadesPorModulo, setAtividadesPorModulo] = useState<Record<string, AtividadeWizard[]>>({})
  const [novaAtividade, setNovaAtividade]             = useState<Record<string, { tipo: TipoAtividade; nome: string }>>({})

  // Success
  const [criado, setCriado]               = useState(false)
  const [checklistDone, setChecklistDone] = useState<string[]>([])

  // Reset on open
  useEffect(() => {
    if (!open) return
    setStep(1); setNome(""); setCnpj(""); setSetor(SETORES[0]); setErro(null)
    setProjetoPath(null)
    setProjetosSelecionados([]); setModulosSelecionados({})
    setProjetoCustomNome(""); setModulosDoBanco([]); setModulosNovos([]); setNovoModuloInput("")
    setAtividadesPorModulo({}); setNovaAtividade({})
    setCriado(false); setChecklistDone([])
  }, [open])

  // ── Derived ──────────────────────────────────────────────────────
  // Activities step only exists when creating zero-path project with at least one NEW module
  const needsAtividades = projetoPath === "zero" && modulosNovos.length > 0

  const projetosInfo = CATALOGO_PROJETOS_GONEXT.filter(p => projetosSelecionados.includes(p.id))

  // The modules that need activities = new modules (zero path only)
  const modulosParaAtividades = modulosNovos.map(m => ({
    key: `novo::${m}`,
    projetoNome: projetoCustomNome,
    cor: "#534AB7",
    moduloNome: m,
  }))

  const totalAtividades = Object.values(atividadesPorModulo).reduce((s, a) => s + a.length, 0)

  // Dynamic visible steps (skip Atividades when not needed)
  const visibleSteps = [
    { n: 1 as WizardStep, label: "Empresa"    },
    { n: 2 as WizardStep, label: "Projeto"    },
    { n: 3 as WizardStep, label: "Configurar" },
    ...(needsAtividades ? [{ n: 4 as WizardStep, label: "Atividades" }] : []),
    { n: 5 as WizardStep, label: "Resumo"     },
  ]

  // ── Existente helpers ──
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
      return {
        ...prev,
        [projetoId]: atual.includes(modulo) ? atual.filter(m => m !== modulo) : [...atual, modulo],
      }
    })
  }

  // ── Zero helpers ──
  const toggleBanco = (m: string) =>
    setModulosDoBanco(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])

  const addModuloNovo = () => {
    const v = novoModuloInput.trim()
    if (!v || modulosNovos.includes(v) || modulosDoBanco.includes(v)) return
    setModulosNovos(prev => [...prev, v])
    setNovoModuloInput("")
  }

  const removeModuloNovo = (m: string) => {
    setModulosNovos(prev => prev.filter(x => x !== m))
    // Remove any activities associated with this module
    setAtividadesPorModulo(prev => {
      const next = { ...prev }
      delete next[`novo::${m}`]
      return next
    })
  }

  // ── Atividades helpers ──
  const addAtividade = (key: string) => {
    const nova = novaAtividade[key]
    if (!nova?.nome?.trim()) return
    setAtividadesPorModulo(prev => ({
      ...prev,
      [key]: [...(prev[key] ?? []), { tipo: nova.tipo ?? "tarefa", nome: nova.nome.trim() }],
    }))
    setNovaAtividade(prev => ({ ...prev, [key]: { tipo: prev[key]?.tipo ?? "tarefa", nome: "" } }))
  }

  const removeAtividade = (key: string, idx: number) => {
    setAtividadesPorModulo(prev => ({
      ...prev,
      [key]: (prev[key] ?? []).filter((_, i) => i !== idx),
    }))
  }

  // ── Navigation ──
  const canNext = (): boolean => {
    if (step === 1) return nome.trim().length > 0
    if (step === 2) return projetoPath !== null
    if (step === 3) {
      if (projetoPath === "existente")
        return projetosSelecionados.length > 0 &&
          projetosSelecionados.every(id => (modulosSelecionados[id] ?? []).length > 0)
      if (projetoPath === "zero")
        return projetoCustomNome.trim().length > 0 &&
          (modulosDoBanco.length + modulosNovos.length) > 0
    }
    return true
  }

  const next = () => {
    if (step === 1 && !nome.trim()) { setErro("Informe o nome da empresa."); return }
    setErro(null)
    // Skip Atividades step when it's not needed
    if (step === 3 && !needsAtividades) { setStep(5); return }
    setStep(s => (s < 5 ? (s + 1) as WizardStep : s))
  }

  const back = () => {
    // Skip Atividades step going backwards when not needed
    if (step === 5 && !needsAtividades) { setStep(3); return }
    setStep(s => (s > 1 ? (s - 1) as WizardStep : s))
  }

  const confirm = () => {
    const tags: EmpresaTag[] = []
    if (projetoPath === "existente") {
      if (projetosSelecionados.some(id => id.includes("gov"))) tags.push("governanca")
      if (projetosSelecionados.includes("programa-sucessao")) tags.push("sucessao")
    }
    onSave({ nome, cnpj, setor, filiais: [], tags })
    setCriado(true)
  }

  const CHECKLIST_ITEMS = [
    { id: "operadores",  label: "Adicionar operadores à empresa"    },
    { id: "cronograma",  label: "Revisar o cronograma"              },
    { id: "indicadores", label: "Vincular indicadores de governança" },
  ]
  const toggleChecklist = (id: string) =>
    setChecklistDone(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  // ── Render ────────────────────────────────────────────────────────
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova empresa</DialogTitle>
          <DialogDescription>Configure a empresa e seus projetos de governança.</DialogDescription>
        </DialogHeader>

        {/* ── Sucesso ── */}
        {criado && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#F0FDF4] border border-[#B7DCA0]">
              <div className="w-10 h-10 rounded-full bg-[#639922]/15 flex items-center justify-center shrink-0">
                <CheckCircle2 size={20} className="text-[#639922]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#3B6D11]">{nome} criada com sucesso!</p>
                <p className="text-xs text-[#639922]/80">
                  {projetoPath === "existente"
                    ? `${projetosInfo.length} projeto${projetosInfo.length !== 1 ? "s" : ""} configurado${projetosInfo.length !== 1 ? "s" : ""}`
                    : `"${projetoCustomNome}" · ${modulosDoBanco.length + modulosNovos.length} módulo${(modulosDoBanco.length + modulosNovos.length) !== 1 ? "s" : ""}`
                  }
                  {totalAtividades > 0 ? ` · ${totalAtividades} atividade${totalAtividades !== 1 ? "s" : ""}` : ""}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Próximos passos</p>
              <div className="space-y-2">
                {CHECKLIST_ITEMS.map(item => {
                  const done = checklistDone.includes(item.id)
                  return (
                    <button key={item.id} type="button" onClick={() => toggleChecklist(item.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all",
                        done ? "bg-[#F0FDF4] border-[#B7DCA0]" : "border-border hover:border-[#534AB7]/30 hover:bg-[#F4F3FE]/40"
                      )}>
                      {done
                        ? <CheckCircle2 size={15} className="text-[#639922] shrink-0" />
                        : <Circle size={15} className="text-muted-foreground/30 shrink-0" />}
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

        {/* ── Wizard ── */}
        {!criado && (
          <>
            {/* Dynamic stepper */}
            <div className="flex items-center mb-4">
              {visibleSteps.map((s, i) => (
                <div key={s.n} className="flex items-center flex-1">
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className={cn(
                      "flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border-2 transition-colors",
                      step > s.n ? "bg-[#534AB7] border-[#534AB7] text-white"
                      : step === s.n ? "border-[#534AB7] text-[#534AB7] bg-white"
                      : "border-border text-muted-foreground bg-white"
                    )}>
                      {step > s.n ? <Check size={12} /> : i + 1}
                    </div>
                    <span className={cn(
                      "text-[10px] font-semibold whitespace-nowrap",
                      step === s.n ? "text-[#534AB7]" : "text-muted-foreground"
                    )}>{s.label}</span>
                  </div>
                  {i < visibleSteps.length - 1 && (
                    <div className={cn("h-px flex-1 mx-2 mb-4", step > s.n ? "bg-[#534AB7]" : "bg-border")} />
                  )}
                </div>
              ))}
            </div>

            {/* ── Step 1: Empresa ── */}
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

            {/* ── Step 2: Tipo de Projeto ── */}
            {step === 2 && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Como deseja criar o projeto para <strong>{nome}</strong>?
                </p>

                <button type="button" onClick={() => setProjetoPath("existente")}
                  className={cn(
                    "w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all",
                    projetoPath === "existente" ? "border-[#003D66] bg-[#003D66]/05" : "border-border hover:border-[#003D66]/30 hover:bg-muted/30"
                  )}>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                    projetoPath === "existente" ? "bg-[#003D66]/15" : "bg-muted")}>
                    <Briefcase size={18} className={projetoPath === "existente" ? "text-[#003D66]" : "text-muted-foreground"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-bold">Usar projeto existente</p>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#003D66]/10 text-[#003D66]">Catálogo GoNext</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Selecione a partir dos projetos GoNext — estrutura de módulos já definida, sem necessidade de criar atividades.</p>
                  </div>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                    projetoPath === "existente" ? "bg-[#003D66] border-[#003D66]" : "border-border"
                  )}>
                    {projetoPath === "existente" && <Check size={10} className="text-white" />}
                  </div>
                </button>

                <button type="button" onClick={() => setProjetoPath("zero")}
                  className={cn(
                    "w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all",
                    projetoPath === "zero" ? "border-[#534AB7] bg-[#534AB7]/05" : "border-border hover:border-[#534AB7]/30 hover:bg-muted/30"
                  )}>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                    projetoPath === "zero" ? "bg-[#534AB7]/15" : "bg-muted")}>
                    <Wand2 size={18} className={projetoPath === "zero" ? "text-[#534AB7]" : "text-muted-foreground"} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold mb-0.5">Criar projeto do zero</p>
                    <p className="text-xs text-muted-foreground">
                      Defina o nome e escolha módulos do banco ou crie novos.
                      Módulos novos precisarão de atividades vinculadas.
                    </p>
                  </div>
                  <div className={cn(
                    "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                    projetoPath === "zero" ? "bg-[#534AB7] border-[#534AB7]" : "border-border"
                  )}>
                    {projetoPath === "zero" && <Check size={10} className="text-white" />}
                  </div>
                </button>
              </div>
            )}

            {/* ── Step 3a: Configurar — Existente ── */}
            {step === 3 && projetoPath === "existente" && (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                <p className="text-xs text-muted-foreground">
                  Selecione os projetos e ajuste os módulos que serão ativados.
                </p>
                {CATALOGO_PROJETOS_GONEXT.map(p => {
                  const sel  = projetosSelecionados.includes(p.id)
                  const mods = modulosSelecionados[p.id] ?? []
                  return (
                    <div key={p.id}
                      className={cn("rounded-xl border-2 overflow-hidden transition-all", sel ? "" : "border-border")}
                      style={sel ? { borderColor: `${p.cor}35` } : {}}>
                      {/* Header */}
                      <button type="button" onClick={() => toggleProjeto(p.id)}
                        className="w-full flex items-center gap-3 p-3 text-left transition-colors"
                        style={sel ? { backgroundColor: `${p.cor}08` } : {}}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${p.cor}15` }}>
                          <Briefcase size={14} style={{ color: p.cor }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold">{p.nome}</p>
                          <p className="text-[11px] text-muted-foreground truncate">{p.descricao}</p>
                        </div>
                        <div className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                          sel ? "text-white" : "border-border"
                        )} style={sel ? { backgroundColor: p.cor, borderColor: p.cor } : {}}>
                          {sel && <Check size={10} />}
                        </div>
                      </button>

                      {/* Modules accordion */}
                      {sel && (
                        <div className="px-3 pb-3 pt-2 border-t" style={{ borderColor: `${p.cor}20` }}>
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                            Módulos — {mods.length}/{p.modulos.length} ativos
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {p.modulos.map(m => {
                              const active = mods.includes(m)
                              return (
                                <button key={m} type="button" onClick={() => toggleModulo(p.id, m)}
                                  className={cn(
                                    "flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg border font-medium transition-all",
                                    active ? "text-white" : "border-border text-muted-foreground hover:border-current/40"
                                  )}
                                  style={active ? { backgroundColor: p.cor, borderColor: p.cor } : { borderColor: `${p.cor}30` }}>
                                  <Layers size={9} className="shrink-0" />
                                  {m}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {/* ── Step 3b: Configurar — Zero ── */}
            {step === 3 && projetoPath === "zero" && (
              <div className="space-y-4">
                {/* Project name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Nome do projeto *</label>
                  <Input
                    value={projetoCustomNome}
                    onChange={e => setProjetoCustomNome(e.target.value)}
                    placeholder="Ex: Programa de Governança 2026"
                    className="h-8 text-xs"
                  />
                </div>

                {/* Banco de módulos */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-muted-foreground">
                      Módulos do banco
                    </label>
                    <span className="text-[10px] text-muted-foreground">Sem necessidade de criar atividades</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-3 rounded-xl border border-border bg-muted/20">
                    {BANCO_MODULOS.map(m => {
                      const sel = modulosDoBanco.includes(m)
                      return (
                        <button key={m} type="button" onClick={() => toggleBanco(m)}
                          className={cn(
                            "flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg border font-medium transition-all",
                            sel
                              ? "bg-[#003D66] border-[#003D66] text-white"
                              : "border-border text-muted-foreground hover:border-[#003D66]/40 hover:text-[#003D66]"
                          )}>
                          {sel && <Check size={9} className="shrink-0" />}
                          <Layers size={9} className="shrink-0" />
                          {m}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Novo módulo personalizado */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-muted-foreground">
                      Criar módulo novo
                    </label>
                    <span className="text-[10px] text-amber-600 font-medium flex items-center gap-1">
                      <ListChecks size={10} /> Vai precisar de atividades
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={novoModuloInput}
                      onChange={e => setNovoModuloInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addModuloNovo() } }}
                      placeholder="Nome do novo módulo..."
                      className="h-8 text-xs flex-1"
                    />
                    <Button type="button" size="sm" variant="outline" className="h-8 px-3 shrink-0"
                      onClick={addModuloNovo} disabled={!novoModuloInput.trim()}>
                      <Plus size={12} /> Adicionar
                    </Button>
                  </div>
                  {modulosNovos.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {modulosNovos.map(m => (
                        <span key={m}
                          className="flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                          <Wand2 size={9} className="shrink-0" />
                          {m}
                          <button type="button" onClick={() => removeModuloNovo(m)}
                            className="hover:text-destructive transition-colors ml-0.5">
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Summary of selection */}
                {(modulosDoBanco.length + modulosNovos.length) > 0 && (
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border text-[11px] text-muted-foreground">
                    <span className="font-semibold text-foreground">{modulosDoBanco.length + modulosNovos.length}</span> módulo{(modulosDoBanco.length + modulosNovos.length) !== 1 ? "s" : ""} selecionado{(modulosDoBanco.length + modulosNovos.length) !== 1 ? "s" : ""}
                    {modulosNovos.length > 0 && (
                      <> · <span className="text-amber-600 font-medium">{modulosNovos.length} novo{modulosNovos.length !== 1 ? "s" : ""}</span> precisar{modulosNovos.length === 1 ? "á" : "ão"} de atividades</>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── Step 4: Atividades (only for new modules in zero path) ── */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <ListChecks size={14} className="text-amber-600 mt-0.5 shrink-0" />
                  <p className="text-xs text-amber-700">
                    <strong>Módulos novos precisam de atividades.</strong> Adicione pelo menos uma atividade para cada módulo criado.
                    Os módulos do banco não precisam.
                  </p>
                </div>

                <div className="space-y-5 max-h-60 overflow-y-auto pr-1">
                  {modulosParaAtividades.map(({ key, projetoNome, cor, moduloNome }) => {
                    const atividades = atividadesPorModulo[key] ?? []
                    const formState  = novaAtividade[key] ?? { tipo: "tarefa" as TipoAtividade, nome: "" }
                    const tipoAtual  = TIPOS_ATIVIDADE.find(t => t.id === formState.tipo) ?? TIPOS_ATIVIDADE[0]
                    const temAtividades = atividades.length > 0

                    return (
                      <div key={key}>
                        {/* Module header */}
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className="w-1.5 h-4 rounded-full shrink-0" style={{ backgroundColor: cor }} />
                          <span className="text-xs font-bold">{moduloNome}</span>
                          {temAtividades
                            ? <span className="ml-auto text-[10px] text-[#3B6D11] font-semibold flex items-center gap-0.5">
                                <Check size={9} /> {atividades.length} atividade{atividades.length !== 1 ? "s" : ""}
                              </span>
                            : <span className="ml-auto text-[10px] text-amber-600 font-semibold">Nenhuma atividade ainda</span>
                          }
                        </div>

                        {/* Existing activities */}
                        {atividades.length > 0 && (
                          <div className="mb-2 space-y-1 pl-3">
                            {atividades.map((a, idx) => {
                              const TIcon = TIPOS_ATIVIDADE.find(t => t.id === a.tipo)?.Icon ?? ListChecks
                              return (
                                <div key={idx} className="flex items-center gap-2 p-1.5 rounded-lg bg-muted/30 group">
                                  <TIcon size={11} className="text-muted-foreground shrink-0" />
                                  <span className="text-xs flex-1 truncate">{a.nome}</span>
                                  <button type="button" onClick={() => removeAtividade(key, idx)}
                                    className="text-muted-foreground/30 hover:text-destructive shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              )
                            })}
                          </div>
                        )}

                        {/* Tipo pills */}
                        <div className="flex flex-wrap gap-1 pl-3 mb-2">
                          {TIPOS_ATIVIDADE.map(t => {
                            const sel = formState.tipo === t.id
                            return (
                              <button key={t.id} type="button"
                                onClick={() => setNovaAtividade(prev => ({
                                  ...prev,
                                  [key]: { tipo: t.id, nome: prev[key]?.nome ?? "" },
                                }))}
                                className={cn(
                                  "flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-lg border font-medium transition-all",
                                  sel ? "bg-[#534AB7] text-white border-[#534AB7]"
                                      : "border-border text-muted-foreground hover:border-[#534AB7]/30 hover:text-[#534AB7]"
                                )}>
                                <t.Icon size={9} />{t.label}
                              </button>
                            )
                          })}
                        </div>

                        {/* Name input */}
                        <div className="pl-3 flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${cor}15` }}>
                            <tipoAtual.Icon size={12} style={{ color: cor }} />
                          </div>
                          <Input
                            value={formState.nome}
                            onChange={e => setNovaAtividade(prev => ({
                              ...prev,
                              [key]: { tipo: prev[key]?.tipo ?? "tarefa", nome: e.target.value },
                            }))}
                            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addAtividade(key) } }}
                            placeholder={`Nova ${tipoAtual.label.toLowerCase()}...`}
                            className="h-7 text-xs flex-1"
                          />
                          <Button type="button" size="sm" variant="outline" className="h-7 w-7 p-0 shrink-0"
                            onClick={() => addAtividade(key)} disabled={!formState.nome?.trim()}>
                            <Plus size={12} />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── Step 5: Resumo ── */}
            {step === 5 && (
              <div className="space-y-4">
                {/* Empresa */}
                <div className="p-3 rounded-xl bg-muted/40 border border-border">
                  <p className="text-xs font-bold mb-0.5">{nome}</p>
                  <p className="text-[11px] text-muted-foreground">{setor}{cnpj ? ` · ${cnpj}` : ""}</p>
                </div>

                {/* Existente */}
                {projetoPath === "existente" && (
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {projetosInfo.length} projeto{projetosInfo.length !== 1 ? "s" : ""} selecionado{projetosInfo.length !== 1 ? "s" : ""}
                    </p>
                    {projetosInfo.map(p => {
                      const mods = modulosSelecionados[p.id] ?? []
                      return (
                        <div key={p.id} className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <div className="w-1 h-4 rounded-full shrink-0" style={{ backgroundColor: p.cor }} />
                            <p className="text-xs font-semibold">{p.nome}</p>
                            <span className="text-[10px] text-muted-foreground ml-auto">{mods.length} módulo{mods.length !== 1 ? "s" : ""}</span>
                          </div>
                          <div className="flex flex-wrap gap-1 pl-3">
                            {mods.map(m => (
                              <span key={m} className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                                style={{ backgroundColor: `${p.cor}10`, color: p.cor, borderColor: `${p.cor}25` }}>
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Zero */}
                {projetoPath === "zero" && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Projeto customizado</p>
                    <div className="p-3 rounded-xl border border-[#CECBF6] bg-[#F4F3FE]/40">
                      <div className="flex items-center gap-2 mb-2">
                        <Wand2 size={13} className="text-[#534AB7]" />
                        <p className="text-xs font-bold text-[#534AB7]">{projetoCustomNome}</p>
                      </div>
                      {/* Bank modules */}
                      {modulosDoBanco.length > 0 && (
                        <div className="mb-2">
                          <p className="text-[10px] text-muted-foreground font-medium mb-1">Do banco</p>
                          <div className="flex flex-wrap gap-1">
                            {modulosDoBanco.map(m => (
                              <span key={m} className="text-[10px] px-2 py-0.5 rounded-full border border-[#003D66]/20 bg-[#003D66]/08 text-[#003D66] font-medium">
                                {m}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {/* New modules */}
                      {modulosNovos.length > 0 && (
                        <div>
                          <p className="text-[10px] text-muted-foreground font-medium mb-1">Novos</p>
                          <div className="flex flex-wrap gap-1">
                            {modulosNovos.map(m => {
                              const qtd = (atividadesPorModulo[`novo::${m}`] ?? []).length
                              return (
                                <span key={m} className="text-[10px] px-2 py-0.5 rounded-full border border-amber-200 bg-amber-50 text-amber-700 font-medium">
                                  {m}{qtd > 0 ? ` · ${qtd} ativ.` : ""}
                                </span>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer */}
            <DialogFooter className="mt-4 flex items-center justify-between w-full">
              <Button type="button" variant="outline" size="sm"
                onClick={step === 1 ? () => onOpenChange(false) : back}>
                {step === 1 ? "Cancelar" : <><ChevronLeft size={13} /> Voltar</>}
              </Button>

              {step < 5 ? (
                <Button type="button" size="sm" disabled={!canNext()} onClick={next}>
                  Próximo <ChevronRight size={13} />
                </Button>
              ) : (
                <Button type="button" size="sm" onClick={confirm}>
                  <Check size={13} /> Criar empresa
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
