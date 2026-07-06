"use client"
import { useState } from "react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { PageTabs as Tabs, PageTabsList as TabsList, PageTabsTrigger as TabsTrigger, PageTabsContent as TabsContent } from "@/components/ui/page-tabs"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast, InlineError } from "@/components/ui/toast"
import { Plus, Search, Eye, Edit, Trash2, Database, Layers, List, Briefcase, Building2, Users2, Paperclip, X, Check, CornerDownLeft } from "lucide-react"

// ── Types ─────────────────────────────────────────────────────────────────────

type TipoResposta = {
  id: string
  nome: string
  opcoes: string[]   // array vazio = Campo Aberto (texto livre)
}

type PerguntaBanco = {
  id: string
  tema: string
  subtema: string
  peso: number
  texto: string
  tipoRespostaIds: string[]   // multi-select
  permitirAnexo?: boolean
}

// ── Tema info ─────────────────────────────────────────────────────────────────

const TEMAS_INFO: Record<string, { cor: string; bg: string; icon: typeof Briefcase }> = {
  "Gestão":      { cor: "#003D66", bg: "#E6F1FB", icon: Briefcase },
  "Propriedade": { cor: "#534AB7", bg: "#EEEDFE", icon: Building2 },
  "Família":     { cor: "#0F6E56", bg: "#E1F5EE", icon: Users2 },
}

const TEMAS_FIXOS = Object.keys(TEMAS_INFO)

function getTemaInfo(tema: string) {
  return TEMAS_INFO[tema] ?? { cor: "#6B7280", bg: "#F3F4F6", icon: Briefcase }
}

// ── Dados iniciais ────────────────────────────────────────────────────────────

const TIPOS_RESPOSTA_INIT: TipoResposta[] = [
  {
    id: "escala-4",
    nome: "Escala de Maturidade (4 níveis)",
    opcoes: ["Não é feito", "É feito informalmente", "É feito formalmente", "É documentado e divulgado"],
  },
  {
    id: "campo-aberto",
    nome: "Campo Aberto",
    opcoes: [],
  },
]

const bancoPerguntasInicial: PerguntaBanco[] = [
  { id: "q1", tema: "Gestão",      subtema: "Planejamento",                peso: 2, tipoRespostaIds: ["escala-4"], texto: "A empresa possui um Planejamento Estratégico formalizado e atualizado anualmente?" },
  { id: "q2", tema: "Gestão",      subtema: "Pessoas",                     peso: 1, tipoRespostaIds: ["escala-4"], texto: "A empresa possui um processo estruturado de avaliação de desempenho dos colaboradores?" },
  { id: "q3", tema: "Propriedade", subtema: "Conselho de Administração",   peso: 3, tipoRespostaIds: ["escala-4"], texto: "A governança está estruturada com a instauração de Conselhos, calendário anual, pautas, registro de atas e encaminhamentos das decisões?" },
  { id: "q4", tema: "Família",     subtema: "Princípios e Valores",        peso: 2, tipoRespostaIds: ["escala-4"], texto: "A empresa possui princípios e valores definidos e conhecidos pelos membros da família empresária, gestores e colaboradores?" },
  { id: "b5", tema: "Propriedade", subtema: "Riscos e Compliance",         peso: 3, tipoRespostaIds: ["escala-4"], texto: "A empresa possui um canal de denúncias e código de conduta formalizado e divulgado a todos os colaboradores?" },
  { id: "b6", tema: "Família",     subtema: "Sucessão Familiar no Negócio",peso: 3, tipoRespostaIds: ["escala-4"], texto: "Existe um plano de sucessão formalizado para as posições-chave de gestão e propriedade?" },
  { id: "b7", tema: "Gestão",      subtema: "Tecnologia",                  peso: 1, tipoRespostaIds: ["escala-4"], texto: "A empresa utiliza sistemas integrados de gestão (ERP) para apoiar a tomada de decisão?" },
]

// Subtemas iniciais por tema (para sugestões)
const SUBTEMAS_INIT: Record<string, string[]> = {
  "Gestão":      ["Planejamento", "Pessoas", "Tecnologia"],
  "Propriedade": ["Conselho de Administração", "Riscos e Compliance"],
  "Família":     ["Princípios e Valores", "Sucessão Familiar no Negócio"],
}

const indicadoresIniciais = [
  { id: 1, nome: "Diagnóstico de Governança Corporativa", perguntas: 48, categoria: "Governança",  criadoPor: "Helena Costa",   criadoEm: "12/03/2025", usos: 14 },
  { id: 2, nome: "Avaliação de Compliance",               perguntas: 32, categoria: "Compliance",  criadoPor: "Lucas Mendes",   criadoEm: "08/01/2025", usos: 8  },
  { id: 3, nome: "Maturidade ESG",                        perguntas: 56, categoria: "ESG",         criadoPor: "Helena Costa",   criadoEm: "22/04/2025", usos: 6  },
  { id: 4, nome: "Gestão de Riscos",                      perguntas: 40, categoria: "Riscos",      criadoPor: "Ana Paula Silva", criadoEm: "15/02/2025", usos: 11 },
  { id: 5, nome: "Auditoria Interna",                     perguntas: 29, categoria: "Auditoria",   criadoPor: "Lucas Mendes",   criadoEm: "03/05/2025", usos: 5  },
  { id: 6, nome: "Prontidão Sucessória",                  perguntas: 35, categoria: "Governança",  criadoPor: "Ana Paula Silva", criadoEm: "28/05/2025", usos: 3  },
]

const catVariant: Record<string, "default" | "green" | "amber" | "blue" | "teal" | "red" | "gray"> = {
  Governança: "default", Compliance: "blue", ESG: "teal", Riscos: "amber", Auditoria: "gray",
}

// ── Lista de Indicadores ──────────────────────────────────────────────────────

function ListaIndicadores() {
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [indicadores, setIndicadores] = useState(indicadoresIniciais)
  const [excluindo, setExcluindo] = useState<(typeof indicadoresIniciais)[number] | null>(null)

  const filtered = indicadores.filter(
    (i) => i.nome.toLowerCase().includes(search.toLowerCase()) || i.categoria.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = (id: number) => {
    const ind = indicadores.find((i) => i.id === id)
    setIndicadores((prev) => prev.filter((i) => i.id !== id))
    if (ind) toast({ title: "Indicador excluído", description: `"${ind.nome}" foi removido do banco de indicadores.`, variant: "info" })
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar indicador ou categoria..."
            className="pl-8 h-8 text-xs border-border bg-white w-72"
          />
        </div>
        <Link href="/indicadores/editor?novo=1">
          <Button size="sm"><Plus size={13} /> Criar Novo Indicador</Button>
        </Link>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted border-b border-border">
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">Indicador</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">Categoria</th>
                <th className="text-center px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">Perguntas</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">Criado por</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">Data de criação</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((ind) => (
                <tr
                  key={ind.id}
                  onClick={() => { window.location.href = `/indicadores/editor?id=${ind.id}` }}
                  className="border-b border-border last:border-b-0 hover:bg-accent/30 transition-colors duration-100 cursor-pointer group"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-foreground leading-snug">{ind.nome}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={catVariant[ind.categoria] ?? "gray"}>{ind.categoria}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono text-muted-foreground">{ind.perguntas}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                        <span className="text-[8px] font-bold text-[#534AB7]">
                          {ind.criadoPor.split(" ").map((w) => w[0]).join("")}
                        </span>
                      </div>
                      <span className="text-muted-foreground">{ind.criadoPor.split(" ")[0]}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-muted-foreground font-mono">{ind.criadoEm}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link href={`/indicadores/editor?id=${ind.id}&modo=visualizar`} onClick={(e) => e.stopPropagation()} className="p-1 rounded hover:bg-info-bg text-neutral-400 hover:text-info transition-colors">
                            <Eye size={12} />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent>Visualizar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link href={`/indicadores/editor?id=${ind.id}`} onClick={(e) => e.stopPropagation()} className="p-1 rounded hover:bg-[#EEEDFE] text-neutral-400 hover:text-[#534AB7] transition-colors">
                            <Edit size={12} />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent>Editar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button onClick={(e) => { e.stopPropagation(); setExcluindo(ind) }} className="p-1 rounded hover:bg-danger-bg text-neutral-400 hover:text-danger transition-colors">
                            <Trash2 size={12} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Excluir</TooltipContent>
                      </Tooltip>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="py-10 text-center text-xs text-muted-foreground">
            Nenhum indicador encontrado para &ldquo;{search}&rdquo;
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!excluindo}
        onOpenChange={(v) => !v && setExcluindo(null)}
        title="Excluir indicador?"
        description={excluindo ? `"${excluindo.nome}" será removido do banco de indicadores. Essa ação não pode ser desfeita.` : undefined}
        confirmLabel="Excluir"
        variant="destructive"
        onConfirm={() => excluindo && handleDelete(excluindo.id)}
      />
    </div>
  )
}

// ── Nova Pergunta Dialog ──────────────────────────────────────────────────────

function NovaPerguntaDialog({
  open,
  onOpenChange,
  onSave,
  tiposResposta,
  onAddTipoResposta,
  temasCustom,
  onAddTema,
  subtemasCustom,
  onAddSubtema,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: PerguntaBanco) => void
  tiposResposta: TipoResposta[]
  onAddTipoResposta: (tipo: TipoResposta) => void
  temasCustom: string[]
  onAddTema: (tema: string) => void
  subtemasCustom: Record<string, string[]>
  onAddSubtema: (tema: string, subtema: string) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  // Tema
  const [tema, setTema] = useState("Gestão")
  const [criandoTema, setCriandoTema] = useState(false)
  const [novoTemaNome, setNovoTemaNome] = useState("")

  // Subtema
  const [subtema, setSubtema] = useState("")

  // Texto e peso
  const [texto, setTexto] = useState("")
  const [peso, setPeso] = useState(1)

  // Tipos de resposta (multi-select)
  const [tipoRespostaIds, setTipoRespostaIds] = useState<string[]>(["escala-4"])
  const [permitirAnexo, setPermitirAnexo] = useState(false)

  // Adicionar novo tipo
  const [addingTipo, setAddingTipo] = useState(false)
  const [novoTipoNome, setNovoTipoNome] = useState("")
  const [novoTipoOpcoes, setNovoTipoOpcoes] = useState("")

  const todosOsTemas = [...TEMAS_FIXOS, ...temasCustom]

  // Subtemas para o tema atual: fixos do banco + customizados
  const subtemasDoTema = [...new Set([...(SUBTEMAS_INIT[tema] ?? []), ...(subtemasCustom[tema] ?? [])])]

  // Algum tipo selecionado é Campo Aberto?
  const temCampoAberto = tipoRespostaIds.some(id => {
    const t = tiposResposta.find(t => t.id === id)
    return t?.opcoes.length === 0
  })

  function reset() {
    setErro(null)
    setTema("Gestão")
    setCriandoTema(false)
    setNovoTemaNome("")
    setSubtema("")
    setTexto("")
    setPeso(1)
    setTipoRespostaIds(["escala-4"])
    setPermitirAnexo(false)
    setAddingTipo(false)
    setNovoTipoNome("")
    setNovoTipoOpcoes("")
  }

  function handleConfirmNovoTema() {
    const t = novoTemaNome.trim()
    if (!t) return
    onAddTema(t)
    setTema(t)
    setCriandoTema(false)
    setNovoTemaNome("")
  }

  // Quando pressiona Enter no subtema: adiciona à lista e confirma a escolha
  function handleSubtemaKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      const val = subtema.trim()
      if (!val) return
      // Adiciona à lista persistente se ainda não existe
      const jaExiste = subtemasDoTema.some(s => s.toLowerCase() === val.toLowerCase())
      if (!jaExiste) {
        onAddSubtema(tema, val)
      }
      // O valor já está no input, só confirma visualmente
    }
  }

  function toggleTipo(id: string) {
    const tipo = tiposResposta.find(t => t.id === id)
    const ehCampoAberto = tipo?.opcoes.length === 0
    setTipoRespostaIds(prev => {
      if (prev.includes(id)) {
        // Remove; se era campo aberto, limpa permitirAnexo se não há outro campo aberto
        const novos = prev.filter(i => i !== id)
        if (ehCampoAberto) {
          const aindaTemCampo = novos.some(i => {
            const t = tiposResposta.find(t => t.id === i)
            return t?.opcoes.length === 0
          })
          if (!aindaTemCampo) setPermitirAnexo(false)
        }
        return novos
      } else {
        return [...prev, id]
      }
    })
  }

  function handleAddTipo() {
    const nome = novoTipoNome.trim()
    if (!nome) return
    const opcoes = novoTipoOpcoes.split("\n").map(s => s.trim()).filter(Boolean)
    const novo: TipoResposta = { id: `tipo-${Date.now().toString(36)}`, nome, opcoes }
    onAddTipoResposta(novo)
    // Auto-seleciona o novo tipo
    setTipoRespostaIds(prev => [...prev, novo.id])
    setAddingTipo(false)
    setNovoTipoNome("")
    setNovoTipoOpcoes("")
  }

  function handleSubmit() {
    if (!subtema.trim()) { setErro("Preencha o subtema."); return }
    if (!texto.trim())   { setErro("Preencha o texto da pergunta."); return }
    if (tipoRespostaIds.length === 0) { setErro("Selecione ao menos um tipo de resposta."); return }
    setErro(null)
    onSave({
      id: `b${Date.now().toString(36)}`,
      tema,
      subtema: subtema.trim(),
      peso,
      texto: texto.trim(),
      tipoRespostaIds,
      permitirAnexo: temCampoAberto ? permitirAnexo : undefined,
    })
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v) }}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nova pergunta</DialogTitle>
          <DialogDescription>Adicione uma pergunta ao banco para reutilizar em qualquer indicador.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {erro && <InlineError message={erro} />}

          {/* Tema + Subtema */}
          <div className="grid grid-cols-3 gap-2">
            {/* Tema */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Tema</label>
              {criandoTema ? (
                <div className="space-y-1">
                  <Input
                    autoFocus
                    value={novoTemaNome}
                    onChange={e => setNovoTemaNome(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") { e.preventDefault(); handleConfirmNovoTema() }
                      if (e.key === "Escape") { setCriandoTema(false); setNovoTemaNome("") }
                    }}
                    placeholder="Nome do tema"
                    className="h-8 text-xs"
                  />
                  <div className="flex gap-1">
                    <button
                      onClick={handleConfirmNovoTema}
                      className="flex-1 h-7 rounded bg-primary text-white text-[11px] font-semibold hover:bg-primary/90 flex items-center justify-center gap-1"
                    >
                      <Check size={11} /> Criar
                    </button>
                    <button
                      onClick={() => { setCriandoTema(false); setNovoTemaNome("") }}
                      className="px-2 h-7 rounded border border-border text-muted-foreground hover:bg-muted"
                    >
                      <X size={11} />
                    </button>
                  </div>
                </div>
              ) : (
                <Select
                  value={tema}
                  onValueChange={v => { if (v === "__NOVO__") setCriandoTema(true); else { setTema(v); setSubtema("") } }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {todosOsTemas.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    <div className="border-t border-border mt-1 pt-1">
                      <SelectItem value="__NOVO__" className="text-primary font-semibold">
                        <span className="flex items-center gap-1"><Plus size={11} /> Criar novo tema</span>
                      </SelectItem>
                    </div>
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Subtema */}
            <div className="space-y-1 col-span-2">
              <label className="text-[11px] font-semibold text-muted-foreground">Subtema</label>
              <div className="relative">
                <Input
                  value={subtema}
                  onChange={e => setSubtema(e.target.value)}
                  onKeyDown={handleSubtemaKeyDown}
                  list={`subtemas-list-${tema}`}
                  placeholder="Digite ou selecione um subtema"
                  className="h-8 text-xs pr-7"
                />
                {/* Hint de Enter */}
                {subtema.trim() && !subtemasDoTema.some(s => s.toLowerCase() === subtema.trim().toLowerCase()) && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[9px] text-muted-foreground/60 pointer-events-none">
                    <CornerDownLeft size={9} />
                  </div>
                )}
              </div>
              <datalist id={`subtemas-list-${tema}`}>
                {subtemasDoTema.map(s => <option key={s} value={s} />)}
              </datalist>

              {/* Chips de subtemas existentes */}
              {subtemasDoTema.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {subtemasDoTema.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSubtema(s)}
                      className={`text-[10px] px-1.5 py-0.5 rounded-full border transition-colors ${
                        subtema === s
                          ? "bg-primary/10 border-primary/30 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Indicação de novo subtema */}
              {subtema.trim() && !subtemasDoTema.some(s => s.toLowerCase() === subtema.trim().toLowerCase()) && (
                <p className="text-[10px] text-primary flex items-center gap-1">
                  <CornerDownLeft size={9} />
                  Pressione Enter para adicionar &ldquo;{subtema.trim()}&rdquo; à lista
                </p>
              )}
            </div>
          </div>

          {/* Texto da pergunta */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Texto da pergunta</label>
            <textarea
              value={texto}
              onChange={e => setTexto(e.target.value)}
              className="w-full h-20 text-xs border border-input rounded-md px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#7F77DD] text-foreground"
              placeholder="Digite a pergunta..."
            />
          </div>

          {/* Peso */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Peso</label>
            <Input
              type="number"
              value={peso}
              onChange={e => setPeso(Number(e.target.value) || 1)}
              min="1"
              className="h-8 text-xs w-24"
            />
          </div>

          {/* Escala de respostas — multi-select */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-muted-foreground">
                Escala de respostas
                <span className="ml-1 text-muted-foreground/60 font-normal">(selecione um ou mais)</span>
              </label>
              {tipoRespostaIds.length > 0 && (
                <span className="text-[10px] text-[#534AB7] font-semibold">
                  {tipoRespostaIds.length} selecionado{tipoRespostaIds.length > 1 ? "s" : ""}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              {tiposResposta.map(tipo => {
                const selected = tipoRespostaIds.includes(tipo.id)
                const ehCampoAberto = tipo.opcoes.length === 0
                return (
                  <div
                    key={tipo.id}
                    onClick={() => toggleTipo(tipo.id)}
                    className={`rounded-lg border p-3 cursor-pointer transition-all ${
                      selected ? "border-[#534AB7] bg-[#EEEDFE]/40" : "border-border bg-white hover:border-[#AFA9EC]"
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center gap-2">
                      {/* Checkbox */}
                      <div className={`w-3.5 h-3.5 rounded border-2 shrink-0 flex items-center justify-center transition-colors ${
                        selected ? "border-[#534AB7] bg-[#534AB7]" : "border-border bg-white"
                      }`}>
                        {selected && <Check size={8} className="text-white" strokeWidth={3} />}
                      </div>
                      {ehCampoAberto && <Paperclip size={11} className={selected ? "text-[#534AB7]" : "text-muted-foreground"} />}
                      <span className={`text-[11px] font-semibold ${selected ? "text-foreground" : "text-muted-foreground"}`}>
                        {tipo.nome}
                      </span>
                    </div>

                    {/* Preview quando selecionado */}
                    {selected && (
                      <div className="mt-2.5 ml-5">
                        {ehCampoAberto ? (
                          <div className="w-full h-8 rounded-md border border-dashed border-[#AFA9EC] bg-white flex items-center px-3">
                            <span className="text-[10px] text-muted-foreground italic">Campo de texto livre para o respondente</span>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {tipo.opcoes.map((op, i) => (
                              <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white border border-border text-muted-foreground">
                                {i + 1}. {op}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Toggle "Permitir anexos" — só visível quando Campo Aberto está entre os selecionados */}
            {temCampoAberto && (
              <div
                onClick={() => setPermitirAnexo(v => !v)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer select-none transition-colors border ${
                  permitirAnexo ? "bg-[#E6F1FB] border-[#B3D4F0]" : "bg-muted border-border"
                }`}
              >
                <div
                  className={`rounded-full flex items-center transition-colors shrink-0 ${permitirAnexo ? "bg-[#003D66]" : "bg-neutral-300"}`}
                  style={{ width: 28, height: 16, position: "relative" }}
                >
                  <div className={`absolute w-3 h-3 rounded-full bg-white shadow transition-transform duration-150 ${permitirAnexo ? "translate-x-3.5" : "translate-x-0.5"}`} />
                </div>
                <Paperclip size={11} className={permitirAnexo ? "text-[#003D66]" : "text-muted-foreground"} />
                <div>
                  <p className={`text-[11px] font-semibold ${permitirAnexo ? "text-[#003D66]" : "text-foreground"}`}>
                    Permitir envio de anexos
                  </p>
                  <p className="text-[10px] text-muted-foreground">Disponível apenas no Campo Aberto</p>
                </div>
              </div>
            )}

            {/* Adicionar novo tipo */}
            {addingTipo ? (
              <div className="rounded-lg border border-dashed border-[#AFA9EC] bg-[#EEEDFE]/20 p-3 space-y-2.5">
                <p className="text-[11px] font-semibold text-foreground">Novo tipo de resposta</p>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">Nome do tipo</label>
                  <Input
                    autoFocus
                    value={novoTipoNome}
                    onChange={e => setNovoTipoNome(e.target.value)}
                    placeholder="Ex: Escala Likert (5 níveis)"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-muted-foreground">
                    Opções — uma por linha
                    <span className="text-muted-foreground/60 ml-1">(vazio = Campo Aberto)</span>
                  </label>
                  <textarea
                    value={novoTipoOpcoes}
                    onChange={e => setNovoTipoOpcoes(e.target.value)}
                    placeholder={"Nunca\nRaramente\nÀs vezes\nFrequentemente\nSempre"}
                    className="w-full h-20 text-xs border border-input rounded-md px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#7F77DD]"
                  />
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" onClick={handleAddTipo} disabled={!novoTipoNome.trim()}>
                    Adicionar tipo
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setAddingTipo(false); setNovoTipoNome(""); setNovoTipoOpcoes("") }}>
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingTipo(true)}
                className="text-[11px] text-[#534AB7] font-semibold flex items-center gap-1 hover:underline underline-offset-2"
              >
                <Plus size={11} /> Adicionar novo tipo de resposta
              </button>
            )}
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" size="sm" onClick={() => { reset(); onOpenChange(false) }}>Cancelar</Button>
          <Button size="sm" onClick={handleSubmit}>Adicionar pergunta</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Banco de Perguntas ────────────────────────────────────────────────────────

function BancoPerguntas() {
  const { toast } = useToast()
  const [perguntas, setPerguntas] = useState<PerguntaBanco[]>(bancoPerguntasInicial)
  const [tiposResposta, setTiposResposta] = useState<TipoResposta[]>(TIPOS_RESPOSTA_INIT)
  const [temasCustom, setTemasCustom] = useState<string[]>([])
  // Subtemas customizados por tema, persistem entre criações de pergunta
  const [subtemasCustom, setSubtemasCustom] = useState<Record<string, string[]>>({})
  const [filtroTema, setFiltroTema] = useState<string>("Todos")
  const [novaOpen, setNovaOpen] = useState(false)

  const temasNoBanco = [...new Set(perguntas.map(p => p.tema))]
  const filtradas = perguntas.filter(p => filtroTema === "Todos" || p.tema === filtroTema)

  function handleAddSubtema(tema: string, subtema: string) {
    setSubtemasCustom(prev => {
      const atual = prev[tema] ?? []
      if (atual.includes(subtema)) return prev
      return { ...prev, [tema]: [...atual, subtema] }
    })
  }

  function handleSave(data: PerguntaBanco) {
    setPerguntas(prev => [...prev, data])
    toast({ title: "Pergunta adicionada", description: "A pergunta foi salva no banco e já pode ser usada em qualquer indicador." })
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(["Todos", ...temasNoBanco] as string[]).map(t => (
            <button
              key={t}
              onClick={() => setFiltroTema(t)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                filtroTema === t
                  ? "bg-[#534AB7] border-[#534AB7] text-white"
                  : "bg-white border-border text-muted-foreground hover:border-[#AFA9EC]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <Button size="sm" onClick={() => setNovaOpen(true)} className="shrink-0">
          <Plus size={13} /> Adicionar Pergunta
        </Button>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Repositório central de perguntas reutilizáveis. Ao criar um novo indicador, arraste qualquer pergunta do banco para o fluxo.
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        {filtradas.map(p => {
          const info = getTemaInfo(p.tema)
          const Icon = info.icon
          const tipos = p.tipoRespostaIds.map(id => tiposResposta.find(t => t.id === id)).filter(Boolean) as TipoResposta[]
          return (
            <div
              key={p.id}
              className="rounded-lg border border-border bg-white p-3 hover:border-[#AFA9EC] hover:shadow-sm transition-all flex flex-col gap-1.5"
            >
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded flex items-center justify-center shrink-0" style={{ background: info.bg }}>
                  <Icon size={10} style={{ color: info.cor }} />
                </div>
                <span className="text-[10px] font-semibold truncate" style={{ color: info.cor }}>
                  {p.tema} · {p.subtema}
                </span>
                <Badge variant="gray" className="ml-auto text-[9px] px-1.5 shrink-0">Peso {p.peso}</Badge>
              </div>

              <p className="text-[11px] text-muted-foreground leading-snug line-clamp-3">{p.texto}</p>

              <div className="flex items-center gap-1 flex-wrap pt-0.5">
                {tipos.map(tipo => (
                  <span key={tipo.id} className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted border border-border text-muted-foreground">
                    {tipo.opcoes.length === 0 ? "Campo aberto" : tipo.nome}
                  </span>
                ))}
                {p.permitirAnexo && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#E6F1FB] border border-[#B3D4F0] text-[#003D66] flex items-center gap-0.5">
                    <Paperclip size={8} /> Anexos
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {filtradas.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#F1EFE8] flex items-center justify-center mb-3">
            <Database size={20} className="text-[#888780]" />
          </div>
          <p className="text-sm font-semibold text-foreground mb-1">Nenhuma pergunta neste tema</p>
          <p className="text-xs text-muted-foreground max-w-xs">Selecione outro tema ou adicione uma nova pergunta ao banco.</p>
        </div>
      )}

      <NovaPerguntaDialog
        open={novaOpen}
        onOpenChange={setNovaOpen}
        onSave={handleSave}
        tiposResposta={tiposResposta}
        onAddTipoResposta={tipo => setTiposResposta(prev => [...prev, tipo])}
        temasCustom={temasCustom}
        onAddTema={tema => setTemasCustom(prev => [...prev, tema])}
        subtemasCustom={subtemasCustom}
        onAddSubtema={handleAddSubtema}
      />
    </div>
  )
}

// ── Criar Indicador ───────────────────────────────────────────────────────────

function CriarIndicador() {
  return (
    <div className="p-4 flex flex-col items-center justify-center py-20 text-center">
      <div className="w-12 h-12 rounded-xl bg-[#EEEDFE] flex items-center justify-center mb-3">
        <Layers size={20} className="text-[#534AB7]" />
      </div>
      <p className="text-sm font-semibold text-foreground mb-1">Criar Novo Indicador</p>
      <p className="text-xs text-muted-foreground max-w-xs mb-4">
        Configure perguntas, categorias e temas para um novo questionário de diagnóstico.
      </p>
      <Link href="/indicadores/editor?novo=1">
        <Button size="sm"><Plus size={13} /> Começar do Zero</Button>
      </Link>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function IndicadoresPage() {
  return (
    <>
      <Topbar
        search
        notificacoes={BACKOFFICE_NOTIFICACOES}
        actions={
          <Link href="/indicadores/editor?novo=1">
            <Button size="sm"><Plus size={13} /> Novo Indicador</Button>
          </Link>
        }
      />

      <div className="flex-1 overflow-y-auto p-4">
        <div className="rounded-xl border border-border bg-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-border">
            <h1 className="text-base font-semibold text-foreground">Indicadores</h1>
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
              Gerencie os questionários de diagnóstico, o banco de perguntas e crie novos indicadores.
            </p>
          </div>

          <Tabs defaultValue="lista" className="flex flex-col">
            <TabsList>
              <TabsTrigger value="lista"><List />Lista de Indicadores</TabsTrigger>
              <TabsTrigger value="banco"><Database />Banco de Perguntas</TabsTrigger>
              <TabsTrigger value="criar"><Layers />Criar Novo Indicador</TabsTrigger>
            </TabsList>
            <TabsContent value="lista"><ListaIndicadores /></TabsContent>
            <TabsContent value="banco"><BancoPerguntas /></TabsContent>
            <TabsContent value="criar"><CriarIndicador /></TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
