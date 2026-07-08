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
  Check, ChevronRight, ChevronLeft, Briefcase, Layers, Plus, Trash2,
  CheckCircle2, Circle, FileText, PenLine, ScrollText, ListChecks,
  Link2, Paperclip,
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

// ── Wizard steps ─────────────────────────────────────────────────────
type WizardStep = 1 | 2 | 3 | 4 | 5

const STEPS = [
  { n: 1, label: "Empresa"    },
  { n: 2, label: "Projetos"   },
  { n: 3, label: "Módulos"    },
  { n: 4, label: "Atividades" },
  { n: 5, label: "Resumo"     },
] as const

// ── Exported save data type ──────────────────────────────────────────
export type NovaEmpresaSaveData = {
  nome: string
  cnpj: string
  setor: string
  filiais: Filial[]
  tags: EmpresaTag[]
}

// ── Wizard component ─────────────────────────────────────────────────
export function NovaEmpresaWizard({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: NovaEmpresaSaveData) => void
}) {
  const [step, setStep]   = useState<WizardStep>(1)
  const [nome, setNome]   = useState("")
  const [cnpj, setCnpj]   = useState("")
  const [setor, setSetor] = useState(SETORES[0])
  const [erro, setErro]   = useState<string | null>(null)

  const [projetosSelecionados, setProjetosSelecionados] = useState<string[]>([])
  const [modulosSelecionados, setModulosSelecionados]   = useState<Record<string, string[]>>({})

  // key = "projetoId::moduloNome"
  const [atividadesPorModulo, setAtividadesPorModulo] = useState<Record<string, AtividadeWizard[]>>({})
  const [novaAtividade, setNovaAtividade]             = useState<Record<string, { tipo: TipoAtividade; nome: string }>>({})

  const [criado, setCriado]               = useState(false)
  const [checklistDone, setChecklistDone] = useState<string[]>([])

  // Reset on open
  useEffect(() => {
    if (open) {
      setStep(1); setNome(""); setCnpj(""); setSetor(SETORES[0]); setErro(null)
      setProjetosSelecionados([]); setModulosSelecionados({})
      setAtividadesPorModulo({}); setNovaAtividade({})
      setCriado(false); setChecklistDone([])
    }
  }, [open])

  // ── Projetos & módulos ──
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

  // ── Atividades ──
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
  const canNext = () => {
    if (step === 1) return nome.trim().length > 0
    if (step === 2) return projetosSelecionados.length > 0
    if (step === 3) return projetosSelecionados.every(id => (modulosSelecionados[id] ?? []).length > 0)
    return true
  }

  const next = () => {
    if (step === 1 && !nome.trim()) { setErro("Informe o nome da empresa."); return }
    setErro(null)
    setStep(s => (s < 5 ? (s + 1) as WizardStep : s))
  }

  const back = () => setStep(s => (s > 1 ? (s - 1) as WizardStep : s))

  const confirm = () => {
    const tags: EmpresaTag[] = []
    if (projetosSelecionados.some(id => id.includes("gov"))) tags.push("governanca")
    if (projetosSelecionados.includes("programa-sucessao")) tags.push("sucessao")
    onSave({ nome, cnpj, setor, filiais: [], tags })
    setCriado(true)
  }

  // ── Derived ──
  const projetosInfo = CATALOGO_PROJETOS_GONEXT.filter(p => projetosSelecionados.includes(p.id))

  const todosModulosSelecionados = projetosInfo.flatMap(p =>
    (modulosSelecionados[p.id] ?? []).map(m => ({
      key: `${p.id}::${m}`,
      projetoId: p.id,
      projetoNome: p.nome,
      cor: p.cor,
      moduloNome: m,
    }))
  )

  const totalAtividades = Object.values(atividadesPorModulo).reduce((s, arr) => s + arr.length, 0)

  const CHECKLIST_ITEMS = [
    { id: "operadores",   label: "Adicionar operadores à empresa"         },
    { id: "cronograma",   label: "Revisar o cronograma"                   },
    { id: "indicadores",  label: "Vincular indicadores de governança"      },
  ]

  const toggleChecklist = (id: string) =>
    setChecklistDone(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  // ── Render ──
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova empresa</DialogTitle>
          <DialogDescription>
            Configure a empresa, projetos, módulos e atividades de governança.
          </DialogDescription>
        </DialogHeader>

        {/* ── Tela de sucesso ── */}
        {criado && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-[#F0FDF4] border border-[#B7DCA0]">
              <div className="w-10 h-10 rounded-full bg-[#639922]/15 flex items-center justify-center shrink-0">
                <CheckCircle2 size={20} className="text-[#639922]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#3B6D11]">{nome} criada com sucesso!</p>
                <p className="text-xs text-[#639922]/80">
                  {projetosInfo.length} projeto{projetosInfo.length !== 1 ? "s" : ""}
                  {totalAtividades > 0 ? ` · ${totalAtividades} atividade${totalAtividades !== 1 ? "s" : ""} configurada${totalAtividades !== 1 ? "s" : ""}` : ""}.
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Próximos passos
              </p>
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
                        done
                          ? "bg-[#F0FDF4] border-[#B7DCA0]"
                          : "border-border hover:border-[#534AB7]/30 hover:bg-[#F4F3FE]/40"
                      )}
                    >
                      {done
                        ? <CheckCircle2 size={15} className="text-[#639922] shrink-0" />
                        : <Circle size={15} className="text-muted-foreground/30 shrink-0" />
                      }
                      <span className={cn("text-xs", done && "line-through text-muted-foreground")}>
                        {item.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" onClick={() => onOpenChange(false)}>
                Acessar empresa
              </Button>
            </DialogFooter>
          </div>
        )}

        {/* ── Wizard ── */}
        {!criado && (
          <>
            {/* Stepper */}
            <div className="flex items-center mb-4">
              {STEPS.map((s, i) => (
                <div key={s.n} className="flex items-center flex-1">
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className={cn(
                      "flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border-2 transition-colors",
                      step > s.n
                        ? "bg-[#534AB7] border-[#534AB7] text-white"
                        : step === s.n
                          ? "border-[#534AB7] text-[#534AB7] bg-white"
                          : "border-border text-muted-foreground bg-white"
                    )}>
                      {step > s.n ? <Check size={12} /> : s.n}
                    </div>
                    <span className={cn(
                      "text-[10px] font-semibold whitespace-nowrap",
                      step === s.n ? "text-[#534AB7]" : "text-muted-foreground"
                    )}>
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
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
                    <SelectContent>
                      {SETORES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* ── Step 2: Projetos ── */}
            {step === 2 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground mb-3">
                  Selecione um ou mais projetos para <strong>{nome}</strong>.
                </p>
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
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${p.cor}15` }}
                      >
                        <Briefcase size={16} style={{ color: p.cor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold">{p.nome}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{p.descricao}</p>
                      </div>
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                          sel ? "text-white" : "border-border"
                        )}
                        style={sel ? { backgroundColor: p.cor, borderColor: p.cor } : {}}
                      >
                        {sel && <Check size={11} />}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            {/* ── Step 3: Módulos ── */}
            {step === 3 && (
              <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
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
                              sel
                                ? "border-current/30 font-medium"
                                : "border-border hover:border-border/60 text-muted-foreground"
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

            {/* ── Step 4: Atividades ── */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#F4F3FE] border border-[#CECBF6]">
                  <div className="w-6 h-6 rounded-lg bg-[#534AB7]/15 flex items-center justify-center shrink-0">
                    <ListChecks size={12} className="text-[#534AB7]" />
                  </div>
                  <p className="text-xs text-[#534AB7]">
                    <strong>Opcional.</strong> Adicione atividades iniciais aos módulos — você pode pular e criar depois.
                  </p>
                </div>

                <div className="space-y-5 max-h-60 overflow-y-auto pr-1">
                  {todosModulosSelecionados.map(({ key, projetoNome, cor, moduloNome }) => {
                    const atividades = atividadesPorModulo[key] ?? []
                    const formState  = novaAtividade[key] ?? { tipo: "tarefa" as TipoAtividade, nome: "" }
                    const tipoAtual  = TIPOS_ATIVIDADE.find(t => t.id === formState.tipo) ?? TIPOS_ATIVIDADE[0]

                    return (
                      <div key={key}>
                        {/* Module header */}
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className="w-1 h-3.5 rounded-full shrink-0" style={{ backgroundColor: cor }} />
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{projetoNome}</span>
                          <ChevronRight size={9} className="text-muted-foreground/40" />
                          <span className="text-xs font-semibold">{moduloNome}</span>
                        </div>

                        {/* Activity list */}
                        {atividades.length > 0 && (
                          <div className="mb-2 space-y-1 pl-3">
                            {atividades.map((a, idx) => {
                              const TIcon = TIPOS_ATIVIDADE.find(t => t.id === a.tipo)?.Icon ?? ListChecks
                              return (
                                <div key={idx} className="flex items-center gap-2 p-1.5 rounded-lg bg-muted/30 group">
                                  <TIcon size={11} className="text-muted-foreground shrink-0" />
                                  <span className="text-xs flex-1 truncate">{a.nome}</span>
                                  <span className="text-[10px] text-muted-foreground/50 shrink-0 hidden group-hover:inline">
                                    {TIPOS_ATIVIDADE.find(t => t.id === a.tipo)?.label}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => removeAtividade(key, idx)}
                                    className="text-muted-foreground/30 hover:text-destructive shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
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
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => setNovaAtividade(prev => ({
                                  ...prev,
                                  [key]: { tipo: t.id, nome: prev[key]?.nome ?? "" },
                                }))}
                                className={cn(
                                  "flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-lg border font-medium transition-all",
                                  sel
                                    ? "bg-[#534AB7] text-white border-[#534AB7]"
                                    : "border-border text-muted-foreground hover:border-[#534AB7]/30 hover:text-[#534AB7]"
                                )}
                              >
                                <t.Icon size={9} />
                                {t.label}
                              </button>
                            )
                          })}
                        </div>

                        {/* Name input + add */}
                        <div className="pl-3 flex items-center gap-2">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${cor}15` }}
                          >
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
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 w-7 p-0 shrink-0"
                            onClick={() => addAtividade(key)}
                            disabled={!formState.nome?.trim()}
                          >
                            <Plus size={12} />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {totalAtividades > 0 && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#3B6D11]">
                    <Check size={11} />
                    {totalAtividades} atividade{totalAtividades !== 1 ? "s" : ""} adicionada{totalAtividades !== 1 ? "s" : ""}
                  </div>
                )}
              </div>
            )}

            {/* ── Step 5: Resumo ── */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-muted/40 border border-border">
                  <p className="text-xs font-bold mb-0.5">{nome}</p>
                  <p className="text-[11px] text-muted-foreground">{setor}{cnpj ? ` · ${cnpj}` : ""}</p>
                </div>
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
                          <span className="text-[10px] text-muted-foreground ml-auto">
                            {mods.length} módulo{mods.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 pl-3">
                          {mods.map(m => {
                            const key = `${p.id}::${m}`
                            const qtd = (atividadesPorModulo[key] ?? []).length
                            return (
                              <span
                                key={m}
                                className="text-[10px] px-2 py-0.5 rounded-full border font-medium"
                                style={{ backgroundColor: `${p.cor}10`, color: p.cor, borderColor: `${p.cor}25` }}
                              >
                                {m}{qtd > 0 ? ` · ${qtd} ativ.` : ""}
                              </span>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                  {totalAtividades > 0 && (
                    <p className="text-[11px] text-muted-foreground">
                      <span className="font-semibold text-[#534AB7]">{totalAtividades}</span>{" "}
                      atividade{totalAtividades !== 1 ? "s" : ""} pré-configurada{totalAtividades !== 1 ? "s" : ""}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Footer */}
            <DialogFooter className="mt-4 flex items-center justify-between w-full">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={step === 1 ? () => onOpenChange(false) : back}
              >
                {step === 1 ? "Cancelar" : <><ChevronLeft size={13} /> Voltar</>}
              </Button>

              <div className="flex items-center gap-2">
                {/* "Pular" only on step 4 */}
                {step === 4 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground text-xs"
                    onClick={next}
                  >
                    Pular
                  </Button>
                )}

                {step < 5 ? (
                  <Button type="button" size="sm" disabled={!canNext()} onClick={next}>
                    Próximo <ChevronRight size={13} />
                  </Button>
                ) : (
                  <Button type="button" size="sm" onClick={confirm}>
                    <Check size={13} /> Criar empresa
                  </Button>
                )}
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
