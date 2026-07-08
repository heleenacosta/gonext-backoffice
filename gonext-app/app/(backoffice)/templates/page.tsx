"use client"

import { useState, useMemo } from "react"
import {
  Layers, Plus, Search, MoreHorizontal, ChevronRight, ChevronLeft,
  Copy, Archive, Trash2, Edit3, Check, X, AlertTriangle,
  FolderOpen, BookOpen, Activity, BarChart2, Globe, Users,
  FileText, Settings, Shield, Briefcase, Clock, Star, Link,
  ArrowLeft, Grip, Package, Paperclip
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

// ─── TYPES ───────────────────────────────────────────────────────────────────

type AtividadeTipo =
  | "diagnostico"
  | "workshop"
  | "entrevista"
  | "documento"
  | "reuniao"
  | "apresentacao"
  | "treinamento"
  | "pesquisa"
  | "validacao"
  | "implantacao"
  | "monitoramento"
  | "relatorio"
  | "consultoria"

type TemplateStatus = "ativo" | "rascunho" | "arquivado"

type TemplateAtividade = {
  id: string
  nome: string
  tipo: AtividadeTipo
  descricao: string
  duracaoDias: number
  obrigatoria: boolean
  ordem: number
  link?: string
  anexo?: string
}

type TemplateModulo = {
  id: string
  nome: string
  descricao: string
  cor: string
  icone: string
  atividades: TemplateAtividade[]
  projetosIds: string[]
  status: TemplateStatus
  ordem: number
}

type TemplateProjeto = {
  id: string
  nome: string
  descricao: string
  cor: string
  categoria: string
  modulosIds: string[]
  status: TemplateStatus
  versao: string
}

type NavState =
  | { view: "overview" }
  | { view: "projetos" }
  | { view: "modulos" }
  | { view: "projeto-detail"; projetoId: string }
  | { view: "modulo-detail"; moduloId: string }

type AtividadeComModulo = TemplateAtividade & { moduloId: string; moduloNome: string; moduloCor: string }

// ─── CORES ───────────────────────────────────────────────────────────────────

const CORES = [
  "#534AB7", "#003D66", "#0F6E56", "#B74A4A", "#B7884A",
  "#4A9AB7", "#7E4AB7", "#B74A8E", "#3D7A3D", "#7A5C3D",
]

// ─── MOCK DATA ────────────────────────────────────────────────────────────────

const ATIVIDADES_BASE: Record<string, TemplateAtividade[]> = {
  "gov-estrutura": [
    { id: "a1", nome: "Diagnóstico Inicial de Governança", tipo: "diagnostico", descricao: "Levantamento do estado atual de governança da empresa", duracaoDias: 5, obrigatoria: true, ordem: 1 },
    { id: "a2", nome: "Workshop de Alinhamento Familiar", tipo: "workshop", descricao: "Reunião com família para alinhar expectativas e objetivos", duracaoDias: 2, obrigatoria: true, ordem: 2 },
    { id: "a3", nome: "Mapeamento de Stakeholders", tipo: "pesquisa", descricao: "Identificação e análise dos principais stakeholders", duracaoDias: 3, obrigatoria: false, ordem: 3 },
  ],
  "gov-conselho": [
    { id: "a4", nome: "Definição do Perfil dos Conselheiros", tipo: "documento", descricao: "Elaboração do perfil ideal para cada posição no conselho", duracaoDias: 3, obrigatoria: true, ordem: 1 },
    { id: "a5", nome: "Processo de Seleção", tipo: "consultoria", descricao: "Apoio na seleção e onboarding de conselheiros", duracaoDias: 10, obrigatoria: true, ordem: 2 },
    { id: "a6", nome: "Regimento Interno do Conselho", tipo: "documento", descricao: "Elaboração do regimento com atribuições e responsabilidades", duracaoDias: 5, obrigatoria: true, ordem: 3 },
    { id: "a7", nome: "Primeira Reunião do Conselho", tipo: "reuniao", descricao: "Facilitação da primeira reunião formal do conselho", duracaoDias: 1, obrigatoria: false, ordem: 4 },
  ],
  "gov-politicas": [
    { id: "a8", nome: "Mapeamento de Políticas Existentes", tipo: "diagnostico", descricao: "Inventário das políticas e normas já existentes", duracaoDias: 3, obrigatoria: true, ordem: 1 },
    { id: "a9", nome: "Elaboração da Política de Conflito de Interesses", tipo: "documento", descricao: "Criação da política formal de conflito de interesses", duracaoDias: 5, obrigatoria: true, ordem: 2 },
    { id: "a10", nome: "Política de Transações com Partes Relacionadas", tipo: "documento", descricao: "Normas para transações entre empresa e partes relacionadas", duracaoDias: 5, obrigatoria: true, ordem: 3 },
    { id: "a11", nome: "Treinamento em Compliance", tipo: "treinamento", descricao: "Treinamento da equipe nas novas políticas", duracaoDias: 2, obrigatoria: false, ordem: 4 },
  ],
  "guias-orientacoes": [
    { id: "a12", nome: "Manual de Boas Práticas de Governança", tipo: "documento", descricao: "Guia com as principais práticas de governança corporativa", duracaoDias: 7, obrigatoria: true, ordem: 1 },
    { id: "a13", nome: "Glossário de Governança", tipo: "documento", descricao: "Dicionário com termos e definições de governança", duracaoDias: 3, obrigatoria: false, ordem: 2 },
    { id: "a14", nome: "FAQ — Dúvidas Frequentes", tipo: "documento", descricao: "Respostas para as principais dúvidas sobre o processo", duracaoDias: 2, obrigatoria: false, ordem: 3 },
  ],
  "fam-protocolo": [
    { id: "a15", nome: "Diagnóstico de Relacionamento Familiar", tipo: "diagnostico", descricao: "Avaliação do estado atual das relações familiares", duracaoDias: 3, obrigatoria: true, ordem: 1 },
    { id: "a16", nome: "Workshop de Valores Familiares", tipo: "workshop", descricao: "Identificação e formalização dos valores da família", duracaoDias: 2, obrigatoria: true, ordem: 2 },
    { id: "a17", nome: "Elaboração do Protocolo Familiar", tipo: "documento", descricao: "Redação do protocolo com regras e acordos da família", duracaoDias: 10, obrigatoria: true, ordem: 3 },
    { id: "a18", nome: "Validação Jurídica", tipo: "validacao", descricao: "Revisão e validação jurídica do protocolo familiar", duracaoDias: 5, obrigatoria: true, ordem: 4 },
    { id: "a19", nome: "Assinatura e Celebração", tipo: "reuniao", descricao: "Cerimônia de assinatura e celebração do protocolo", duracaoDias: 1, obrigatoria: false, ordem: 5 },
  ],
  "suc-mapeamento": [
    { id: "a20", nome: "Entrevistas com Possíveis Sucessores", tipo: "entrevista", descricao: "Avaliação de perfil e interesse de potenciais sucessores", duracaoDias: 5, obrigatoria: true, ordem: 1 },
    { id: "a21", nome: "Assessment de Competências", tipo: "diagnostico", descricao: "Avaliação técnica e comportamental dos candidatos", duracaoDias: 7, obrigatoria: true, ordem: 2 },
    { id: "a22", nome: "Plano de Desenvolvimento Individual", tipo: "documento", descricao: "PDI personalizado para cada candidato a sucessor", duracaoDias: 5, obrigatoria: true, ordem: 3 },
  ],
  "suc-transicao": [
    { id: "a23", nome: "Cronograma de Transição", tipo: "documento", descricao: "Plano detalhado do processo de transição de liderança", duracaoDias: 3, obrigatoria: true, ordem: 1 },
    { id: "a24", nome: "Mentoria do Fundador", tipo: "consultoria", descricao: "Programa de mentoria do fundador ao sucessor", duracaoDias: 90, obrigatoria: true, ordem: 2 },
    { id: "a25", nome: "Comunicação ao Mercado", tipo: "apresentacao", descricao: "Estratégia de comunicação da sucessão para o mercado", duracaoDias: 2, obrigatoria: false, ordem: 3 },
  ],
}

const TEMPLATE_MODULOS: TemplateModulo[] = [
  {
    id: "mod-gov-estrutura",
    nome: "Estrutura de Governança",
    descricao: "Diagnóstico e estruturação inicial dos mecanismos de governança corporativa",
    cor: "#534AB7",
    icone: "Shield",
    atividades: ATIVIDADES_BASE["gov-estrutura"],
    projetosIds: ["proj-gov-corp"],
    status: "ativo",
    ordem: 1,
  },
  {
    id: "mod-gov-conselho",
    nome: "Conselho de Administração",
    descricao: "Implementação e estruturação do Conselho de Administração",
    cor: "#003D66",
    icone: "Users",
    atividades: ATIVIDADES_BASE["gov-conselho"],
    projetosIds: ["proj-gov-corp"],
    status: "ativo",
    ordem: 2,
  },
  {
    id: "mod-gov-politicas",
    nome: "Políticas e Compliance",
    descricao: "Elaboração e implementação de políticas de governança e compliance",
    cor: "#0F6E56",
    icone: "FileText",
    atividades: ATIVIDADES_BASE["gov-politicas"],
    projetosIds: ["proj-gov-corp"],
    status: "ativo",
    ordem: 3,
  },
  {
    id: "mod-guias",
    nome: "Guias e Orientações",
    descricao: "Materiais de referência e orientação para todos os processos de governança",
    cor: "#B7884A",
    icone: "BookOpen",
    atividades: ATIVIDADES_BASE["guias-orientacoes"],
    projetosIds: ["proj-gov-corp", "proj-gov-fam"],
    status: "ativo",
    ordem: 4,
  },
  {
    id: "mod-fam-protocolo",
    nome: "Protocolo Familiar",
    descricao: "Elaboração e formalização do protocolo de convivência familiar",
    cor: "#B74A8E",
    icone: "Star",
    atividades: ATIVIDADES_BASE["fam-protocolo"],
    projetosIds: ["proj-gov-fam"],
    status: "ativo",
    ordem: 1,
  },
  {
    id: "mod-suc-mapeamento",
    nome: "Mapeamento de Sucessores",
    descricao: "Identificação e avaliação de candidatos à sucessão",
    cor: "#4A9AB7",
    icone: "Search",
    atividades: ATIVIDADES_BASE["suc-mapeamento"],
    projetosIds: ["proj-sucessao"],
    status: "ativo",
    ordem: 1,
  },
  {
    id: "mod-suc-transicao",
    nome: "Plano de Transição",
    descricao: "Estruturação e acompanhamento do processo de transição de liderança",
    cor: "#7E4AB7",
    icone: "Briefcase",
    atividades: ATIVIDADES_BASE["suc-transicao"],
    projetosIds: ["proj-sucessao"],
    status: "ativo",
    ordem: 2,
  },
  {
    id: "mod-suc-rascunho",
    nome: "Avaliação de Desempenho",
    descricao: "Métricas e acompanhamento do desempenho dos sucessores",
    cor: "#3D7A3D",
    icone: "BarChart2",
    atividades: [],
    projetosIds: ["proj-sucessao"],
    status: "rascunho",
    ordem: 3,
  },
]

const TEMPLATE_PROJETOS: TemplateProjeto[] = [
  {
    id: "proj-gov-corp",
    nome: "Governança Corporativa",
    descricao: "Estruturação completa de governança corporativa para empresas familiares e de capital fechado",
    cor: "#534AB7",
    categoria: "Governança",
    modulosIds: ["mod-gov-estrutura", "mod-gov-conselho", "mod-gov-politicas", "mod-guias"],
    status: "ativo",
    versao: "2.1",
  },
  {
    id: "proj-gov-fam",
    nome: "Governança Familiar",
    descricao: "Implementação de mecanismos de governança para a família empresária",
    cor: "#B74A8E",
    categoria: "Governança",
    modulosIds: ["mod-fam-protocolo", "mod-guias"],
    status: "ativo",
    versao: "1.3",
  },
  {
    id: "proj-sucessao",
    nome: "Programa de Sucessão",
    descricao: "Planejamento e execução do processo de sucessão em empresas familiares",
    cor: "#0F6E56",
    categoria: "Sucessão",
    modulosIds: ["mod-suc-mapeamento", "mod-suc-transicao", "mod-suc-rascunho"],
    status: "ativo",
    versao: "1.0",
  },
]

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const TIPO_LABELS: Record<AtividadeTipo, string> = {
  diagnostico: "Diagnóstico",
  workshop: "Workshop",
  entrevista: "Entrevista",
  documento: "Documento",
  reuniao: "Reunião",
  apresentacao: "Apresentação",
  treinamento: "Treinamento",
  pesquisa: "Pesquisa",
  validacao: "Validação",
  implantacao: "Implantação",
  monitoramento: "Monitoramento",
  relatorio: "Relatório",
  consultoria: "Consultoria",
}

const TIPO_CORES: Record<AtividadeTipo, string> = {
  diagnostico:   "bg-purple-100 text-purple-700",
  workshop:      "bg-blue-100 text-blue-700",
  entrevista:    "bg-teal-100 text-teal-700",
  documento:     "bg-amber-100 text-amber-700",
  reuniao:       "bg-orange-100 text-orange-700",
  apresentacao:  "bg-pink-100 text-pink-700",
  treinamento:   "bg-indigo-100 text-indigo-700",
  pesquisa:      "bg-cyan-100 text-cyan-700",
  validacao:     "bg-green-100 text-green-700",
  implantacao:   "bg-red-100 text-red-700",
  monitoramento: "bg-slate-100 text-slate-700",
  relatorio:     "bg-lime-100 text-lime-700",
  consultoria:   "bg-violet-100 text-violet-700",
}

function StatusBadge({ status }: { status: TemplateStatus }) {
  if (status === "ativo") return (
    <span className="inline-flex items-center gap-1 px-2 h-5 rounded-full text-[10px] font-semibold bg-green-100 text-green-700">
      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />Ativo
    </span>
  )
  if (status === "rascunho") return (
    <span className="inline-flex items-center gap-1 px-2 h-5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-700">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />Rascunho
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1 px-2 h-5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />Arquivado
    </span>
  )
}

function ModuloIcone({ icone, cor, size = 16 }: { icone: string; cor: string; size?: number }) {
  const icons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
    Shield, Users, FileText, BookOpen, Search, BarChart2, Settings, Star, Globe, Package, Activity, Briefcase, Layers
  }
  const Icon = icons[icone] ?? Layers
  return <Icon size={size} />
}

// ─── ATIVIDADE FORM DIALOG ────────────────────────────────────────────────────

function AtividadeFormDialog({
  open,
  onClose,
  onSave,
  todasAtividades,
  nextOrdem = 1,
}: {
  open: boolean
  onClose: () => void
  onSave: (a: TemplateAtividade) => void
  todasAtividades: AtividadeComModulo[]
  nextOrdem?: number
}) {
  const [tab, setTab] = useState<"nova" | "existente">("nova")
  const [tipo, setTipo] = useState<AtividadeTipo>("documento")
  const [nome, setNome] = useState("")
  const [descricao, setDescricao] = useState("")
  const [link, setLink] = useState("")
  const [anexo, setAnexo] = useState("")
  const [search, setSearch] = useState("")

  function reset() {
    setTab("nova"); setTipo("documento"); setNome("")
    setDescricao(""); setLink(""); setAnexo(""); setSearch("")
  }
  function handleClose() { reset(); onClose() }

  function handleSaveNova() {
    if (!nome.trim()) return
    onSave({
      id: `a-${Date.now()}`,
      nome: nome.trim(),
      tipo,
      descricao,
      duracaoDias: 1,
      obrigatoria: false,
      ordem: nextOrdem,
      link: link.trim() || undefined,
      anexo: anexo || undefined,
    })
    handleClose()
  }

  function handleVincular(a: AtividadeComModulo) {
    onSave({ ...a, id: `a-${Date.now()}`, ordem: nextOrdem })
    handleClose()
  }

  const filtradas = useMemo(() => {
    if (!search.trim()) return todasAtividades
    const q = search.toLowerCase()
    return todasAtividades.filter(a =>
      a.nome.toLowerCase().includes(q) ||
      a.moduloNome.toLowerCase().includes(q) ||
      TIPO_LABELS[a.tipo].toLowerCase().includes(q)
    )
  }, [search, todasAtividades])

  return (
    <Dialog open={open} onOpenChange={v => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Adicionar Atividade</DialogTitle>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex border-b -mx-6 px-6 mb-4">
          {(["nova", "existente"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn(
                "px-4 h-9 text-xs font-semibold border-b-2 transition-all",
                tab === t
                  ? "border-[#534AB7] text-[#534AB7]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}>
              {t === "nova" ? "Nova atividade" : "Vincular existente"}
            </button>
          ))}
        </div>

        {/* ── Nova atividade ── */}
        {tab === "nova" && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Tipo</Label>
              <select
                value={tipo}
                onChange={e => setTipo(e.target.value as AtividadeTipo)}
                className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#534AB7]/40"
              >
                {Object.entries(TIPO_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nome *</Label>
              <Input
                value={nome}
                onChange={e => setNome(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSaveNova()}
                placeholder="Nome da atividade"
                className="h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Descrição</Label>
              <Textarea
                value={descricao}
                onChange={e => setDescricao(e.target.value)}
                placeholder="Descreva o objetivo desta atividade..."
                className="text-sm resize-none"
                rows={2}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Link size={11} className="text-muted-foreground" />
                Link (opcional)
              </Label>
              <Input
                value={link}
                onChange={e => setLink(e.target.value)}
                placeholder="https://..."
                className="h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold flex items-center gap-1.5">
                <Paperclip size={11} className="text-muted-foreground" />
                Anexo (opcional)
              </Label>
              <label className={cn(
                "flex items-center gap-2 h-9 px-3 rounded-md border border-input bg-background text-sm cursor-pointer hover:bg-muted/50 transition-colors",
                anexo ? "text-foreground" : "text-muted-foreground"
              )}>
                <Paperclip size={13} className="shrink-0" />
                <span className="flex-1 truncate">{anexo || "Escolher arquivo..."}</span>
                {anexo && (
                  <button
                    onClick={e => { e.preventDefault(); setAnexo("") }}
                    className="text-muted-foreground hover:text-destructive shrink-0"
                  >
                    <X size={12} />
                  </button>
                )}
                <input
                  type="file"
                  className="hidden"
                  onChange={e => setAnexo(e.target.files?.[0]?.name ?? "")}
                />
              </label>
            </div>
          </div>
        )}

        {/* ── Vincular existente ── */}
        {tab === "existente" && (
          <div className="space-y-3">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por nome, módulo ou tipo..."
                className="h-9 text-sm pl-8"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X size={12} />
                </button>
              )}
            </div>

            {filtradas.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">Nenhuma atividade encontrada</p>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                {filtradas.map(a => (
                  <button
                    key={`${a.id}-${a.moduloId}`}
                    onClick={() => handleVincular(a)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl border hover:bg-muted/40 hover:border-[#534AB7]/30 text-left transition-all group"
                  >
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: a.moduloCor }} />
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0", TIPO_CORES[a.tipo])}>
                      {TIPO_LABELS[a.tipo]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{a.nome}</div>
                      <div className="text-[11px] text-muted-foreground">{a.moduloNome}</div>
                    </div>
                    <Plus size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t mt-2">
          <button onClick={handleClose} className="px-3 h-9 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors">
            Cancelar
          </button>
          {tab === "nova" && (
            <button
              onClick={handleSaveNova}
              disabled={!nome.trim()}
              className={cn(
                "flex items-center gap-1.5 px-4 h-9 rounded-lg text-sm font-semibold transition-all",
                nome.trim()
                  ? "bg-[#534AB7] text-white hover:bg-[#4239a0]"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              )}
            >
              <Check size={13} />Adicionar
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── SHARED MODULE DIALOG ─────────────────────────────────────────────────────

function SharedModuleDialog({
  open, modulo, onClose, onConfirm
}: {
  open: boolean
  modulo: TemplateModulo | null
  onClose: () => void
  onConfirm: (action: "update-all" | "create-copy") => void
}) {
  if (!modulo) return null
  const projetoNomes = modulo.projetosIds.map(pid => {
    const p = TEMPLATE_PROJETOS.find(p => p.id === pid)
    return p?.nome ?? pid
  })

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: modulo.cor }}>
              <Link size={14} />
            </div>
            <DialogTitle className="text-base">Módulo Compartilhado</DialogTitle>
          </div>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            <strong className="text-foreground">{modulo.nome}</strong> é usado em {modulo.projetosIds.length} projetos:{" "}
            {projetoNomes.join(" e ")}. Como deseja salvar as alterações?
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 mt-2">
          <button
            onClick={() => onConfirm("update-all")}
            className="flex items-start gap-3 p-3 rounded-xl border-2 border-[#534AB7] bg-[#534AB7]/5 text-left hover:bg-[#534AB7]/10 transition-colors"
          >
            <div className="w-5 h-5 rounded-full bg-[#534AB7] flex items-center justify-center shrink-0 mt-0.5">
              <Check size={11} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#534AB7]">Atualizar em todos os projetos</div>
              <div className="text-xs text-muted-foreground mt-0.5">As alterações serão refletidas em {projetoNomes.join(" e ")}</div>
            </div>
          </button>
          <button
            onClick={() => onConfirm("create-copy")}
            className="flex items-start gap-3 p-3 rounded-xl border border-border text-left hover:bg-muted/40 transition-colors"
          >
            <div className="w-5 h-5 rounded-full border-2 border-border flex items-center justify-center shrink-0 mt-0.5">
              <Copy size={10} className="text-muted-foreground" />
            </div>
            <div>
              <div className="text-sm font-semibold">Criar uma cópia</div>
              <div className="text-xs text-muted-foreground mt-0.5">Uma cópia independente será criada para este projeto</div>
            </div>
          </button>
          <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground text-center py-1 transition-colors">
            Cancelar
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── NOVO PROJETO WIZARD ──────────────────────────────────────────────────────

type NovoProjetoStep = 1 | 2 | 3

const CATEGORIAS_PROJETO = ["Governança", "Sucessão", "Família", "Estratégia", "Outro"]

function NovoProjetoWizard({
  open, onClose, onSave, todosModulos, todasAtividades, onModuloCreated
}: {
  open: boolean
  onClose: () => void
  onSave: (p: TemplateProjeto) => void
  todosModulos: TemplateModulo[]
  todasAtividades: AtividadeComModulo[]
  onModuloCreated: (m: TemplateModulo) => void
}) {
  const [step, setStep] = useState<NovoProjetoStep>(1)
  const [nome, setNome] = useState("")
  const [descricao, setDescricao] = useState("")
  const [cor, setCor] = useState(CORES[0])
  const [categoria, setCategoria] = useState(CATEGORIAS_PROJETO[0])
  const [versao, setVersao] = useState("1.0")
  const [selectedModulos, setSelectedModulos] = useState<string[]>([])
  const [searchModulo, setSearchModulo] = useState("")
  const [subNovoModulo, setSubNovoModulo] = useState(false)

  function reset() {
    setStep(1); setNome(""); setDescricao(""); setCor(CORES[0])
    setCategoria(CATEGORIAS_PROJETO[0]); setVersao("1.0")
    setSelectedModulos([]); setSearchModulo("")
  }
  function handleClose() { reset(); onClose() }

  function handleSave() {
    onSave({
      id: `proj-${Date.now()}`,
      nome, descricao, cor, categoria,
      modulosIds: selectedModulos,
      status: "rascunho",
      versao,
    })
    handleClose()
  }

  const toggleModulo = (id: string) =>
    setSelectedModulos(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id])

  const stepValid = step === 1 ? nome.trim().length > 0 : true

  return (
    <>
    <Dialog open={open} onOpenChange={v => !v && handleClose()}>
      <DialogContent className="max-w-lg">
        <div className="flex items-center gap-2 mb-4">
          {([1, 2, 3] as const).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                step === s ? "bg-[#534AB7] text-white" : step > s ? "bg-[#534AB7]/20 text-[#534AB7]" : "bg-muted text-muted-foreground"
              )}>
                {step > s ? <Check size={12} /> : s}
              </div>
              <span className={cn("text-xs", step === s ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {s === 1 ? "Identificação" : s === 2 ? "Módulos" : "Resumo"}
              </span>
              {s < 3 && <ChevronRight size={12} className="text-muted-foreground" />}
            </div>
          ))}
        </div>

        <DialogHeader>
          <DialogTitle className="text-base">
            {step === 1 ? "Novo Template de Projeto" : step === 2 ? "Selecionar Módulos" : "Confirmar Template"}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-3 space-y-4 min-h-[260px]">
          {step === 1 && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Nome *</Label>
                <Input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: Governança Corporativa" className="h-9 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Descrição</Label>
                <Textarea value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Descreva o objetivo deste template..." className="text-sm resize-none" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Categoria</Label>
                  <select value={categoria} onChange={e => setCategoria(e.target.value)} className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm">
                    {CATEGORIAS_PROJETO.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Versão</Label>
                  <Input value={versao} onChange={e => setVersao(e.target.value)} placeholder="1.0" className="h-9 text-sm" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Cor</Label>
                <div className="flex gap-2 flex-wrap">
                  {CORES.map(c => (
                    <button key={c} onClick={() => setCor(c)}
                      className={cn("w-7 h-7 rounded-full transition-all", cor === c ? "ring-2 ring-offset-2 ring-foreground/40 scale-110" : "hover:scale-105")}
                      style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-2">
              {/* Search */}
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  value={searchModulo}
                  onChange={e => setSearchModulo(e.target.value)}
                  placeholder="Buscar módulo..."
                  className="h-9 text-sm pl-8"
                />
                {searchModulo && (
                  <button onClick={() => setSearchModulo("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Lista de módulos */}
              <div className="max-h-64 overflow-y-auto space-y-1.5 pr-0.5">
                {(() => {
                  const q = searchModulo.trim().toLowerCase()
                  const filtrados = todosModulos
                    .filter(m => m.status !== "arquivado")
                    .filter(m => !q || m.nome.toLowerCase().includes(q) || m.descricao.toLowerCase().includes(q))

                  if (filtrados.length === 0) return (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      Nenhum módulo encontrado{q ? ` para "${searchModulo}"` : ""}.
                    </p>
                  )

                  return filtrados.map(mod => {
                    const selected = selectedModulos.includes(mod.id)
                    const isShared = mod.projetosIds.length > 1
                    return (
                      <button key={mod.id} onClick={() => toggleModulo(mod.id)}
                        className={cn(
                          "w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                          selected ? "border-[#534AB7] bg-[#534AB7]/5" : "border-border hover:bg-muted/40"
                        )}>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: mod.cor }}>
                          <ModuloIcone icone={mod.icone} cor={mod.cor} size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-medium truncate">{mod.nome}</span>
                            {isShared && (
                              <span className="flex items-center gap-0.5 px-1.5 h-4 rounded text-[9px] font-semibold bg-amber-100 text-amber-700 shrink-0">
                                <Link size={8} />compartilhado
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">{mod.atividades.length} atividade{mod.atividades.length !== 1 ? "s" : ""}</div>
                        </div>
                        <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all",
                          selected ? "bg-[#534AB7] border-[#534AB7]" : "border-border"
                        )}>
                          {selected && <Check size={10} className="text-white" />}
                        </div>
                      </button>
                    )
                  })
                })()}
              </div>

              {/* Criar novo módulo */}
              <button
                onClick={() => setSubNovoModulo(true)}
                className="w-full flex items-center gap-2 px-4 h-9 rounded-xl border border-dashed border-[#0F6E56] text-[#0F6E56] hover:bg-[#0F6E56]/5 transition-colors text-sm font-medium"
              >
                <Plus size={14} />
                Criar novo módulo
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/40 border">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: cor }}>
                  <Layers size={18} />
                </div>
                <div>
                  <div className="font-semibold text-sm">{nome || "—"}</div>
                  <div className="text-xs text-muted-foreground">{categoria} · v{versao}</div>
                </div>
              </div>
              {descricao && <p className="text-sm text-muted-foreground">{descricao}</p>}
              <div>
                <div className="text-xs font-semibold mb-2">Módulos selecionados ({selectedModulos.length})</div>
                {selectedModulos.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nenhum módulo selecionado.</p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {selectedModulos.map(mid => {
                      const m = todosModulos.find(m => m.id === mid)
                      if (!m) return null
                      return (
                        <div key={mid} className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: m.cor }} />
                          <span className="text-sm">{m.nome}</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <div className="flex items-center gap-2 text-amber-700 text-xs font-semibold">
                  <AlertTriangle size={13} />
                  O template será criado como rascunho. Ative-o quando estiver pronto.
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t mt-4">
          <button onClick={() => step > 1 ? setStep((step - 1) as NovoProjetoStep) : handleClose()}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 h-9">
            <ChevronLeft size={14} />
            {step === 1 ? "Cancelar" : "Voltar"}
          </button>
          <button
            onClick={() => step < 3 ? setStep((step + 1) as NovoProjetoStep) : handleSave()}
            disabled={!stepValid}
            className={cn(
              "flex items-center gap-1.5 px-4 h-9 rounded-lg text-sm font-semibold transition-all",
              stepValid ? "bg-[#534AB7] text-white hover:bg-[#4239a0]" : "bg-muted text-muted-foreground cursor-not-allowed"
            )}>
            {step === 3 ? <><Check size={14} />Criar Template</> : <>Próximo<ChevronRight size={14} /></>}
          </button>
        </div>
      </DialogContent>
    </Dialog>

    {/* Sub-wizard: Criar novo módulo sem sair do fluxo */}
    <NovoModuloWizard
      open={subNovoModulo}
      onClose={() => setSubNovoModulo(false)}
      onSave={m => {
        onModuloCreated(m)
        setSelectedModulos(prev => [...prev, m.id])
        setSubNovoModulo(false)
      }}
      todasAtividades={todasAtividades}
    />
    </>
  )
}

// ─── NOVO MÓDULO WIZARD ───────────────────────────────────────────────────────

type NovoModuloStep = 1 | 2 | 3

function NovoModuloWizard({
  open, onClose, onSave, projetoId, todasAtividades
}: {
  open: boolean
  onClose: () => void
  onSave: (m: TemplateModulo) => void
  projetoId?: string
  todasAtividades: AtividadeComModulo[]
}) {
  const [step, setStep] = useState<NovoModuloStep>(1)
  const [nome, setNome] = useState("")
  const [descricao, setDescricao] = useState("")
  const [cor, setCor] = useState(CORES[2])
  const [icone, setIcone] = useState("Layers")
  const [atividades, setAtividades] = useState<TemplateAtividade[]>([])
  const [atividadeDialogOpen, setAtividadeDialogOpen] = useState(false)
  const [compartilharCom, setCompartilharCom] = useState<string[]>(projetoId ? [projetoId] : [])

  const ICONES = ["Layers", "Shield", "Users", "FileText", "BookOpen", "Search", "BarChart2", "Settings", "Star", "Globe", "Package", "Activity", "Briefcase"]

  function reset() {
    setStep(1); setNome(""); setDescricao(""); setCor(CORES[2])
    setIcone("Layers"); setAtividades([])
    setCompartilharCom(projetoId ? [projetoId] : [])
  }
  function handleClose() { reset(); onClose() }

  function handleAddAtividade(a: TemplateAtividade) {
    setAtividades(prev => [...prev, { ...a, ordem: prev.length + 1 }])
  }

  function handleSave() {
    onSave({
      id: `mod-${Date.now()}`,
      nome, descricao, cor, icone,
      atividades,
      projetosIds: compartilharCom.length > 0 ? compartilharCom : (projetoId ? [projetoId] : []),
      status: "rascunho",
      ordem: TEMPLATE_MODULOS.length + 1,
    })
    handleClose()
  }

  const stepValid = step === 1 ? nome.trim().length > 0 : true

  return (
    <>
      <Dialog open={open} onOpenChange={v => !v && handleClose()}>
        <DialogContent className="max-w-lg">
          <div className="flex items-center gap-2 mb-4">
            {([1, 2, 3] as const).map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all",
                  step === s ? "bg-[#0F6E56] text-white" : step > s ? "bg-[#0F6E56]/20 text-[#0F6E56]" : "bg-muted text-muted-foreground"
                )}>
                  {step > s ? <Check size={12} /> : s}
                </div>
                <span className={cn("text-xs", step === s ? "font-semibold text-foreground" : "text-muted-foreground")}>
                  {s === 1 ? "Identificação" : s === 2 ? "Atividades" : "Compartilhamento"}
                </span>
                {s < 3 && <ChevronRight size={12} className="text-muted-foreground" />}
              </div>
            ))}
          </div>

          <DialogHeader>
            <DialogTitle className="text-base">
              {step === 1 ? "Novo Módulo" : step === 2 ? "Adicionar Atividades" : "Compartilhamento"}
            </DialogTitle>
          </DialogHeader>

          <div className="mt-3 space-y-4 min-h-[240px]">
            {step === 1 && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Nome *</Label>
                  <Input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: Conselho de Administração" className="h-9 text-sm" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Descrição</Label>
                  <Textarea value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Descreva o objetivo deste módulo..." className="text-sm resize-none" rows={2} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Cor</Label>
                    <div className="flex gap-1.5 flex-wrap">
                      {CORES.map(c => (
                        <button key={c} onClick={() => setCor(c)}
                          className={cn("w-6 h-6 rounded-full transition-all", cor === c ? "ring-2 ring-offset-1 ring-foreground/40 scale-110" : "hover:scale-105")}
                          style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Ícone</Label>
                    <div className="flex gap-1 flex-wrap">
                      {ICONES.map(ic => (
                        <button key={ic} onClick={() => setIcone(ic)}
                          className={cn("w-7 h-7 rounded-lg flex items-center justify-center transition-all",
                            icone === ic ? "text-white" : "text-muted-foreground bg-muted hover:bg-muted/70"
                          )}
                          style={icone === ic ? { backgroundColor: cor } : {}}>
                          <ModuloIcone icone={ic} cor={cor} size={13} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">Adicione atividades a este módulo ou vincule atividades já existentes na plataforma.</p>

                <button
                  onClick={() => setAtividadeDialogOpen(true)}
                  className="w-full flex items-center gap-2 px-4 h-9 rounded-xl border border-dashed border-[#0F6E56] text-[#0F6E56] hover:bg-[#0F6E56]/5 transition-colors text-sm font-medium"
                >
                  <Plus size={14} />
                  Adicionar nova atividade
                </button>

                {atividades.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">Nenhuma atividade adicionada ainda.</p>
                ) : (
                  <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-1">
                    {atividades.map((a, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border">
                        <Grip size={12} className="text-muted-foreground shrink-0" />
                        <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0", TIPO_CORES[a.tipo])}>
                          {TIPO_LABELS[a.tipo]}
                        </span>
                        <span className="text-sm flex-1 truncate">{a.nome}</span>
                        {a.link && <Link size={11} className="text-muted-foreground shrink-0" />}
                        {a.anexo && <Paperclip size={11} className="text-muted-foreground shrink-0" />}
                        <button onClick={() => setAtividades(prev => prev.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive transition-colors shrink-0">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground">Você pode compartilhar este módulo com outros projetos. Quando compartilhado, alterações afetam todos os projetos vinculados.</p>
                <div className="space-y-2">
                  {TEMPLATE_PROJETOS.map(proj => {
                    const selected = compartilharCom.includes(proj.id)
                    return (
                      <button key={proj.id} onClick={() => setCompartilharCom(prev =>
                        prev.includes(proj.id) ? prev.filter(p => p !== proj.id) : [...prev, proj.id]
                      )}
                        className={cn("w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                          selected ? "border-[#0F6E56] bg-[#0F6E56]/5" : "border-border hover:bg-muted/40"
                        )}>
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: proj.cor }} />
                        <span className="text-sm flex-1">{proj.nome}</span>
                        {selected && <Check size={14} className="text-[#0F6E56] shrink-0" />}
                      </button>
                    )
                  })}
                </div>
                {compartilharCom.length > 1 && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs">
                    <Link size={12} className="shrink-0" />
                    Este módulo será compartilhado entre {compartilharCom.length} projetos.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t mt-4">
            <button onClick={() => step > 1 ? setStep((step - 1) as NovoModuloStep) : handleClose()}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 h-9">
              <ChevronLeft size={14} />
              {step === 1 ? "Cancelar" : "Voltar"}
            </button>
            <button onClick={() => step < 3 ? setStep((step + 1) as NovoModuloStep) : handleSave()}
              disabled={!stepValid}
              className={cn(
                "flex items-center gap-1.5 px-4 h-9 rounded-lg text-sm font-semibold transition-all",
                stepValid ? "bg-[#0F6E56] text-white hover:bg-[#0a5a45]" : "bg-muted text-muted-foreground cursor-not-allowed"
              )}>
              {step === 3 ? <><Check size={14} />Criar Módulo</> : <>Próximo<ChevronRight size={14} /></>}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sub-dialog for activities inside wizard */}
      <AtividadeFormDialog
        open={atividadeDialogOpen}
        onClose={() => setAtividadeDialogOpen(false)}
        onSave={handleAddAtividade}
        todasAtividades={todasAtividades}
        nextOrdem={atividades.length + 1}
      />
    </>
  )
}

// ─── VISÃO GERAL ──────────────────────────────────────────────────────────────

function VisaoGeral({
  projetos, modulos, onNavigate, onNovoProjeto, onNovoModulo
}: {
  projetos: TemplateProjeto[]
  modulos: TemplateModulo[]
  onNavigate: (s: NavState) => void
  onNovoProjeto: () => void
  onNovoModulo: () => void
}) {
  const totalAtividades = modulos.reduce((acc, m) => acc + m.atividades.length, 0)
  const modulosCompartilhados = modulos.filter(m => m.projetosIds.length > 1).length

  const stats = [
    { label: "Projetos", value: projetos.length, icon: FolderOpen, cor: "#534AB7" },
    { label: "Módulos", value: modulos.length, icon: Layers, cor: "#0F6E56" },
    { label: "Atividades", value: totalAtividades, icon: Activity, cor: "#003D66" },
    { label: "Compartilhados", value: modulosCompartilhados, icon: Link, cor: "#B7884A" },
  ]

  const projetosAtivos = projetos.filter(p => p.status === "ativo")
  const modulosRecentes = [...modulos].slice(0, 4)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {stats.map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="bg-white rounded-2xl border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${s.cor}15` }}>
                <Icon size={18} style={{ color: s.cor }} />
              </div>
              <div>
                <div className="text-2xl font-bold tracking-tight" style={{ color: s.cor }}>{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border">
          <div className="flex items-center justify-between px-5 py-4 border-b">
            <span className="text-sm font-semibold">Projetos Ativos</span>
            <button onClick={() => onNavigate({ view: "projetos" })} className="text-xs text-[#534AB7] hover:underline">Ver todos</button>
          </div>
          <div className="p-3 space-y-1">
            {projetosAtivos.map(p => {
              const mods = modulos.filter(m => p.modulosIds.includes(m.id))
              return (
                <button key={p.id} onClick={() => onNavigate({ view: "projeto-detail", projetoId: p.id })}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 text-left transition-colors group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: p.cor }}>
                    <Layers size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{p.nome}</div>
                    <div className="text-xs text-muted-foreground">{mods.length} módulo{mods.length !== 1 ? "s" : ""}</div>
                  </div>
                  <ChevronRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </button>
              )
            })}
            <button onClick={onNovoProjeto}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border text-muted-foreground hover:text-[#534AB7] hover:border-[#534AB7] transition-colors text-sm">
              <Plus size={14} />Novo projeto
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border">
          <div className="flex items-center justify-between px-5 py-4 border-b">
            <span className="text-sm font-semibold">Módulos Recentes</span>
            <button onClick={() => onNavigate({ view: "modulos" })} className="text-xs text-[#534AB7] hover:underline">Ver todos</button>
          </div>
          <div className="p-3 space-y-1">
            {modulosRecentes.map(m => {
              const isShared = m.projetosIds.length > 1
              return (
                <button key={m.id} onClick={() => onNavigate({ view: "modulo-detail", moduloId: m.id })}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 text-left transition-colors group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: m.cor }}>
                    <ModuloIcone icone={m.icone} cor={m.cor} size={14} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium truncate">{m.nome}</span>
                      {isShared && <Link size={10} className="text-amber-500 shrink-0" />}
                    </div>
                    <div className="text-xs text-muted-foreground">{m.atividades.length} atividade{m.atividades.length !== 1 ? "s" : ""}</div>
                  </div>
                  <StatusBadge status={m.status} />
                </button>
              )
            })}
            <button onClick={onNovoModulo}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border text-muted-foreground hover:text-[#0F6E56] hover:border-[#0F6E56] transition-colors text-sm">
              <Plus size={14} />Novo módulo
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── PROJETOS VIEW ────────────────────────────────────────────────────────────

function ProjetosView({
  projetos, modulos, onNavigate, onNovoProjeto
}: {
  projetos: TemplateProjeto[]
  modulos: TemplateModulo[]
  onNavigate: (s: NavState) => void
  onNovoProjeto: () => void
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{projetos.length} template{projetos.length !== 1 ? "s" : ""} de projeto</span>
        <button onClick={onNovoProjeto}
          className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#534AB7] text-white text-xs font-semibold hover:bg-[#4239a0] transition-colors">
          <Plus size={13} />Novo Projeto
        </button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {projetos.map(p => {
          const mods = modulos.filter(m => p.modulosIds.includes(m.id))
          const totalAtiv = mods.reduce((acc, m) => acc + m.atividades.length, 0)
          return (
            <button key={p.id} onClick={() => onNavigate({ view: "projeto-detail", projetoId: p.id })}
              className="bg-white rounded-2xl border p-5 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: p.cor }}>
                  <Layers size={20} />
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="mb-1 font-semibold text-sm group-hover:text-[#534AB7] transition-colors">{p.nome}</div>
              <div className="text-xs text-muted-foreground mb-3 line-clamp-2">{p.descricao}</div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Layers size={11} />{mods.length} módulos</span>
                <span className="flex items-center gap-1"><Activity size={11} />{totalAtiv} atividades</span>
                <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded">v{p.versao}</span>
              </div>
            </button>
          )
        })}
        <button onClick={onNovoProjeto}
          className="bg-white rounded-2xl border border-dashed p-5 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-[#534AB7] hover:border-[#534AB7] transition-colors min-h-[160px]">
          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
            <Plus size={18} />
          </div>
          <span className="text-sm font-medium">Novo Projeto</span>
        </button>
      </div>
    </div>
  )
}

// ─── MÓDULOS VIEW ─────────────────────────────────────────────────────────────

function ModulosView({
  modulos, projetos, onNavigate, onNovoModulo
}: {
  modulos: TemplateModulo[]
  projetos: TemplateProjeto[]
  onNavigate: (s: NavState) => void
  onNovoModulo: () => void
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{modulos.length} módulo{modulos.length !== 1 ? "s" : ""}</span>
        <button onClick={onNovoModulo}
          className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0F6E56] text-white text-xs font-semibold hover:bg-[#0a5a45] transition-colors">
          <Plus size={13} />Novo Módulo
        </button>
      </div>
      <div className="bg-white rounded-2xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Módulo</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Projetos</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Atividades</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {modulos.map((m, i) => {
              const isShared = m.projetosIds.length > 1
              const projetoNomes = m.projetosIds.map(pid => projetos.find(p => p.id === pid)?.nome ?? pid)
              return (
                <tr key={m.id} className={cn("border-b last:border-0 hover:bg-muted/20 transition-colors cursor-pointer", i % 2 === 0 ? "" : "bg-muted/10")}
                  onClick={() => onNavigate({ view: "modulo-detail", moduloId: m.id })}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: m.cor }}>
                        <ModuloIcone icone={m.icone} cor={m.cor} size={14} />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium">{m.nome}</span>
                          {isShared && (
                            <span className="flex items-center gap-0.5 px-1.5 h-4 rounded text-[9px] font-semibold bg-amber-100 text-amber-700">
                              <Link size={8} />compartilhado
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground truncate max-w-xs">{m.descricao}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {projetoNomes.map(n => (
                        <span key={n} className="px-1.5 py-0.5 rounded bg-muted text-xs">{n}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{m.atividades.length}</td>
                  <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
                          <MoreHorizontal size={14} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem className="gap-2 text-xs" disabled><Edit3 size={12} />Editar</DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-xs" disabled><Copy size={12} />Duplicar</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="gap-2 text-xs" disabled><Archive size={12} />Arquivar</DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-xs text-destructive" disabled><Trash2 size={12} />Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── PROJETO DETAIL ───────────────────────────────────────────────────────────

function ProjetoDetail({
  projeto, modulos, onNavigate, onNovoModulo
}: {
  projeto: TemplateProjeto
  modulos: TemplateModulo[]
  onNavigate: (s: NavState) => void
  onNovoModulo: () => void
}) {
  const mods = modulos.filter(m => projeto.modulosIds.includes(m.id))
  const totalAtiv = mods.reduce((acc, m) => acc + m.atividades.length, 0)

  return (
    <div className="space-y-5">
      <button onClick={() => onNavigate({ view: "projetos" })}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft size={13} />Projetos
      </button>

      <div className="bg-white rounded-2xl border p-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: projeto.cor }}>
            <Layers size={24} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-lg font-bold">{projeto.nome}</h2>
              <StatusBadge status={projeto.status} />
              <span className="text-xs bg-muted px-2 py-0.5 rounded">v{projeto.versao}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{projeto.descricao}</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Layers size={12} />{mods.length} módulos</span>
              <span className="flex items-center gap-1"><Activity size={12} />{totalAtiv} atividades</span>
              <span className="flex items-center gap-1"><FolderOpen size={12} />{projeto.categoria}</span>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
                <MoreHorizontal size={15} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem className="gap-2 text-xs" disabled><Edit3 size={12} />Editar</DropdownMenuItem>
              <DropdownMenuItem className="gap-2 text-xs" disabled><Copy size={12} />Duplicar</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="gap-2 text-xs" disabled><Archive size={12} />Arquivar</DropdownMenuItem>
              <DropdownMenuItem className="gap-2 text-xs text-destructive" disabled><Trash2 size={12} />Excluir</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold">Módulos ({mods.length})</span>
          <button onClick={onNovoModulo}
            className="flex items-center gap-1.5 h-7 px-3 rounded-lg bg-[#0F6E56] text-white text-xs font-semibold hover:bg-[#0a5a45] transition-colors">
            <Plus size={12} />Novo Módulo
          </button>
        </div>
        <div className="space-y-2">
          {mods.map((m, idx) => {
            const isShared = m.projetosIds.length > 1
            return (
              <button key={m.id} onClick={() => onNavigate({ view: "modulo-detail", moduloId: m.id })}
                className="w-full bg-white rounded-2xl border p-4 text-left hover:shadow-sm hover:-translate-y-px transition-all group flex items-center gap-4">
                <div className="w-3 h-3 rounded-full bg-muted-foreground/20 text-xs flex items-center justify-center font-bold text-muted-foreground shrink-0">
                  {idx + 1}
                </div>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: m.cor }}>
                  <ModuloIcone icone={m.icone} cor={m.cor} size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm group-hover:text-[#534AB7] transition-colors">{m.nome}</span>
                    {isShared && (
                      <span className="flex items-center gap-0.5 px-1.5 h-4 rounded text-[9px] font-semibold bg-amber-100 text-amber-700 shrink-0">
                        <Link size={8} />compartilhado
                      </span>
                    )}
                    <StatusBadge status={m.status} />
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{m.descricao}</div>
                </div>
                <div className="text-xs text-muted-foreground shrink-0">{m.atividades.length} ativ.</div>
                <ChevronRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </button>
            )
          })}
          <button onClick={onNovoModulo}
            className="w-full bg-white rounded-2xl border border-dashed p-4 flex items-center gap-3 text-muted-foreground hover:text-[#0F6E56] hover:border-[#0F6E56] transition-colors">
            <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
              <Plus size={15} />
            </div>
            <span className="text-sm">Adicionar módulo</span>
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── MÓDULO DETAIL ────────────────────────────────────────────────────────────

function ModuloDetail({
  modulo, projetos, onNavigate, onSharedAction, todasAtividades, onAddAtividade
}: {
  modulo: TemplateModulo
  projetos: TemplateProjeto[]
  onNavigate: (s: NavState) => void
  onSharedAction: (modulo: TemplateModulo) => void
  todasAtividades: AtividadeComModulo[]
  onAddAtividade: (moduloId: string, a: TemplateAtividade) => void
}) {
  const [atividadeDialogOpen, setAtividadeDialogOpen] = useState(false)
  const isShared = modulo.projetosIds.length > 1
  const projetoNomes = modulo.projetosIds.map(pid => projetos.find(p => p.id === pid)?.nome ?? pid)

  // Exclude activities already in this module from the "vincular existente" list
  const atividadesDisponiveis = todasAtividades.filter(a => a.moduloId !== modulo.id)

  return (
    <>
      <div className="space-y-5">
        <button onClick={() => onNavigate({ view: "modulos" })}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={13} />Módulos
        </button>

        <div className="bg-white rounded-2xl border p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: modulo.cor }}>
              <ModuloIcone icone={modulo.icone} cor={modulo.cor} size={20} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-lg font-bold">{modulo.nome}</h2>
                <StatusBadge status={modulo.status} />
                {isShared && (
                  <span className="flex items-center gap-1 px-2 h-5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-700">
                    <Link size={9} />Compartilhado
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-3">{modulo.descricao}</p>
              {isShared && (
                <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  <Link size={12} className="shrink-0" />
                  <span>Compartilhado entre: <strong>{projetoNomes.join(", ")}</strong></span>
                  <button onClick={() => onSharedAction(modulo)} className="ml-auto text-[#534AB7] font-semibold hover:underline">Gerenciar</button>
                </div>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
                  <MoreHorizontal size={15} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem className="gap-2 text-xs" disabled><Edit3 size={12} />Editar</DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-xs" onClick={() => isShared && onSharedAction(modulo)}><Link size={12} />Compartilhamento</DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-xs" disabled><Copy size={12} />Duplicar</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 text-xs" disabled><Archive size={12} />Arquivar</DropdownMenuItem>
                <DropdownMenuItem className="gap-2 text-xs text-destructive" disabled><Trash2 size={12} />Excluir</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Atividades */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold">Atividades ({modulo.atividades.length})</span>
            <button
              onClick={() => setAtividadeDialogOpen(true)}
              className="flex items-center gap-1.5 h-7 px-3 rounded-lg bg-[#534AB7] text-white text-xs font-semibold hover:bg-[#4239a0] transition-colors"
            >
              <Plus size={12} />Adicionar nova atividade
            </button>
          </div>

          {modulo.atividades.length === 0 ? (
            <button
              onClick={() => setAtividadeDialogOpen(true)}
              className="w-full bg-white rounded-2xl border border-dashed p-10 flex flex-col items-center gap-3 text-muted-foreground hover:text-[#534AB7] hover:border-[#534AB7] transition-colors"
            >
              <Activity size={24} className="opacity-30" />
              <p className="text-sm">Nenhuma atividade ainda</p>
              <span className="flex items-center gap-1.5 text-xs font-medium">
                <Plus size={12} />Adicionar nova atividade
              </span>
            </button>
          ) : (
            <div className="space-y-2">
              {modulo.atividades.map((a) => (
                <div key={a.id} className="bg-white rounded-2xl border p-4 flex items-center gap-4">
                  <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground shrink-0">
                    {a.ordem}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-medium text-sm">{a.nome}</span>
                      {a.obrigatoria && (
                        <span className="px-1.5 h-4 rounded text-[9px] font-semibold bg-red-100 text-red-700">obrigatória</span>
                      )}
                    </div>
                    {a.descricao && <div className="text-xs text-muted-foreground">{a.descricao}</div>}
                    {/* Link and attachment indicators */}
                    {(a.link || a.anexo) && (
                      <div className="flex items-center gap-3 mt-1.5">
                        {a.link && (
                          <a href={a.link} target="_blank" rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                            className="flex items-center gap-1 text-[11px] text-[#534AB7] hover:underline">
                            <Link size={10} />
                            <span className="truncate max-w-[160px]">{a.link}</span>
                          </a>
                        )}
                        {a.anexo && (
                          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Paperclip size={10} />{a.anexo}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={cn("px-2 py-0.5 rounded text-[10px] font-semibold", TIPO_CORES[a.tipo])}>
                      {TIPO_LABELS[a.tipo]}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock size={11} />{a.duracaoDias}d
                    </span>
                    <button className="w-6 h-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                      <MoreHorizontal size={13} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Add more */}
              <button
                onClick={() => setAtividadeDialogOpen(true)}
                className="w-full flex items-center gap-2 px-4 h-9 rounded-xl border border-dashed border-border text-muted-foreground hover:text-[#534AB7] hover:border-[#534AB7] transition-colors text-sm"
              >
                <Plus size={13} />Adicionar nova atividade
              </button>
            </div>
          )}
        </div>
      </div>

      <AtividadeFormDialog
        open={atividadeDialogOpen}
        onClose={() => setAtividadeDialogOpen(false)}
        onSave={a => onAddAtividade(modulo.id, a)}
        todasAtividades={atividadesDisponiveis}
        nextOrdem={modulo.atividades.length + 1}
      />
    </>
  )
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function TemplatesPage() {
  const [nav, setNav] = useState<NavState>({ view: "overview" })
  const [search, setSearch] = useState("")
  const [novoProjeto, setNovoProjeto] = useState(false)
  const [novoModulo, setNovoModulo] = useState(false)
  const [sharedDialog, setSharedDialog] = useState<{ open: boolean; modulo: TemplateModulo | null }>({ open: false, modulo: null })

  const [extraProjetos, setExtraProjetos] = useState<TemplateProjeto[]>([])
  const [extraModulos, setExtraModulos] = useState<TemplateModulo[]>([])
  // Track added activities per module: Record<moduloId, TemplateAtividade[]>
  const [atividadesExtras, setAtividadesExtras] = useState<Record<string, TemplateAtividade[]>>({})

  const todosProjetos = useMemo(() => [...TEMPLATE_PROJETOS, ...extraProjetos], [extraProjetos])

  // Merge extra activities into each module
  const todosModulos = useMemo(() =>
    [...TEMPLATE_MODULOS, ...extraModulos].map(m => ({
      ...m,
      atividades: [
        ...m.atividades,
        ...(atividadesExtras[m.id] ?? []),
      ],
    })),
    [extraModulos, atividadesExtras]
  )

  // Flat list of all activities with module context (for "vincular existente")
  const todasAtividades = useMemo<AtividadeComModulo[]>(() =>
    todosModulos.flatMap(m =>
      m.atividades.map(a => ({
        ...a,
        moduloId: m.id,
        moduloNome: m.nome,
        moduloCor: m.cor,
      }))
    ),
    [todosModulos]
  )

  function handleAddAtividade(moduloId: string, a: TemplateAtividade) {
    setAtividadesExtras(prev => ({
      ...prev,
      [moduloId]: [...(prev[moduloId] ?? []), a],
    }))
  }

  // Search across all entities
  const searchResults = useMemo(() => {
    if (!search.trim()) return null
    const q = search.toLowerCase()
    const ps = todosProjetos.filter(p => p.nome.toLowerCase().includes(q) || p.descricao.toLowerCase().includes(q))
    const ms = todosModulos.filter(m => m.nome.toLowerCase().includes(q) || m.descricao.toLowerCase().includes(q))
    const as = todasAtividades.filter(a => a.nome.toLowerCase().includes(q))
    return { projetos: ps, modulos: ms, atividades: as }
  }, [search, todosProjetos, todosModulos, todasAtividades])

  const activeProjetoId = nav.view === "projeto-detail" ? nav.projetoId : undefined
  const activeModuloId = nav.view === "modulo-detail" ? nav.moduloId : undefined
  const activeProjeto = todosProjetos.find(p => p.id === activeProjetoId)
  const activeModulo = todosModulos.find(m => m.id === activeModuloId)

  const TAB_ITEMS = [
    { id: "overview", label: "Visão Geral" },
    { id: "projetos", label: "Projetos" },
    { id: "modulos", label: "Módulos" },
  ] as const

  const activeTab = nav.view === "projeto-detail" ? "projetos" : nav.view === "modulo-detail" ? "modulos" : nav.view

  return (
    <div className="flex flex-col h-full bg-[#F5F5F7]">
      {/* Header */}
      <div className="bg-white border-b px-6 pt-5 pb-0 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#534AB7]/10 flex items-center justify-center">
              <Layers size={16} className="text-[#534AB7]" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground">Templates</h1>
              <p className="text-xs text-muted-foreground">Projetos, módulos e atividades reutilizáveis</p>
            </div>
          </div>

          <div className="relative w-64">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar projetos, módulos..."
              className="w-full h-8 pl-8 pr-3 rounded-lg border bg-background text-xs focus:outline-none focus:ring-1 focus:ring-[#534AB7]/40"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-0">
          {TAB_ITEMS.map(t => (
            <button key={t.id} onClick={() => setNav({ view: t.id as any })}
              className={cn(
                "px-4 h-9 text-xs font-semibold border-b-2 transition-all",
                activeTab === t.id
                  ? "border-[#534AB7] text-[#534AB7]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {/* Search results */}
        {searchResults && (
          <div className="space-y-4">
            <div className="text-xs text-muted-foreground">
              {searchResults.projetos.length + searchResults.modulos.length + searchResults.atividades.length} resultado(s) para &quot;{search}&quot;
            </div>
            {searchResults.projetos.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-muted-foreground mb-2">PROJETOS</div>
                {searchResults.projetos.map(p => (
                  <button key={p.id} onClick={() => { setSearch(""); setNav({ view: "projeto-detail", projetoId: p.id }) }}
                    className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border mb-1.5 hover:bg-muted/30 text-left transition-colors">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: p.cor }}>
                      <Layers size={12} />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{p.nome}</div>
                      <div className="text-xs text-muted-foreground">{p.categoria}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {searchResults.modulos.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-muted-foreground mb-2">MÓDULOS</div>
                {searchResults.modulos.map(m => (
                  <button key={m.id} onClick={() => { setSearch(""); setNav({ view: "modulo-detail", moduloId: m.id }) }}
                    className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border mb-1.5 hover:bg-muted/30 text-left transition-colors">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: m.cor }}>
                      <ModuloIcone icone={m.icone} cor={m.cor} size={12} />
                    </div>
                    <div className="text-sm font-medium">{m.nome}</div>
                  </button>
                ))}
              </div>
            )}
            {searchResults.atividades.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-muted-foreground mb-2">ATIVIDADES</div>
                {searchResults.atividades.map(a => (
                  <button key={a.id} onClick={() => { setSearch(""); setNav({ view: "modulo-detail", moduloId: a.moduloId }) }}
                    className="w-full flex items-center gap-3 p-3 bg-white rounded-xl border mb-1.5 hover:bg-muted/30 text-left transition-colors">
                    <span className={cn("px-2 py-0.5 rounded text-[10px] font-semibold shrink-0", TIPO_CORES[a.tipo])}>
                      {TIPO_LABELS[a.tipo]}
                    </span>
                    <div>
                      <div className="text-sm font-medium">{a.nome}</div>
                      <div className="text-xs text-muted-foreground">em {a.moduloNome}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {!searchResults && nav.view === "overview" && (
          <VisaoGeral
            projetos={todosProjetos} modulos={todosModulos}
            onNavigate={setNav}
            onNovoProjeto={() => setNovoProjeto(true)}
            onNovoModulo={() => setNovoModulo(true)}
          />
        )}
        {!searchResults && nav.view === "projetos" && (
          <ProjetosView
            projetos={todosProjetos} modulos={todosModulos}
            onNavigate={setNav}
            onNovoProjeto={() => setNovoProjeto(true)}
          />
        )}
        {!searchResults && nav.view === "modulos" && (
          <ModulosView
            modulos={todosModulos} projetos={todosProjetos}
            onNavigate={setNav}
            onNovoModulo={() => setNovoModulo(true)}
          />
        )}
        {!searchResults && nav.view === "projeto-detail" && activeProjeto && (
          <ProjetoDetail
            projeto={activeProjeto} modulos={todosModulos}
            onNavigate={setNav}
            onNovoModulo={() => setNovoModulo(true)}
          />
        )}
        {!searchResults && nav.view === "modulo-detail" && activeModulo && (
          <ModuloDetail
            modulo={activeModulo}
            projetos={todosProjetos}
            onNavigate={setNav}
            onSharedAction={m => setSharedDialog({ open: true, modulo: m })}
            todasAtividades={todasAtividades}
            onAddAtividade={handleAddAtividade}
          />
        )}
      </div>

      {/* Dialogs */}
      <NovoProjetoWizard
        open={novoProjeto}
        onClose={() => setNovoProjeto(false)}
        onSave={p => setExtraProjetos(prev => [...prev, p])}
        todosModulos={todosModulos}
        todasAtividades={todasAtividades}
        onModuloCreated={m => setExtraModulos(prev => [...prev, m])}
      />
      <NovoModuloWizard
        open={novoModulo}
        onClose={() => setNovoModulo(false)}
        onSave={m => setExtraModulos(prev => [...prev, m])}
        projetoId={activeProjetoId}
        todasAtividades={todasAtividades}
      />
      <SharedModuleDialog
        open={sharedDialog.open}
        modulo={sharedDialog.modulo}
        onClose={() => setSharedDialog({ open: false, modulo: null })}
        onConfirm={() => setSharedDialog({ open: false, modulo: null })}
      />
    </div>
  )
}
