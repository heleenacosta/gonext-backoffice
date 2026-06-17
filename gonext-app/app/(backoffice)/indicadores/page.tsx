"use client"
import { useState, type FormEvent } from "react"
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
import { Plus, Search, Eye, Edit, Trash2, Database, Layers, List, Briefcase, Building2, Users2 } from "lucide-react"

// ── Banco de Perguntas (modelo compartilhado com o editor de indicadores) ──
type PerguntaBanco = {
  id: string
  tema: "Gestão" | "Propriedade" | "Família"
  subtema: string
  peso: number
  texto: string
}

const temaInfo: Record<PerguntaBanco["tema"], { cor: string; bg: string; icon: typeof Briefcase }> = {
  "Gestão":      { cor: "#003D66", bg: "#E6F1FB", icon: Briefcase },
  "Propriedade": { cor: "#534AB7", bg: "#EEEDFE", icon: Building2 },
  "Família":     { cor: "#0F6E56", bg: "#E1F5EE", icon: Users2 },
}

const ESCALA = ["Não é feito", "É feito informalmente", "É feito formalmente", "É documentado e divulgado"]

const bancoPerguntasInicial: PerguntaBanco[] = [
  { id: "q1", tema: "Gestão", subtema: "Planejamento", peso: 2, texto: "A empresa possui um Planejamento Estratégico formalizado e atualizado anualmente?" },
  { id: "q2", tema: "Gestão", subtema: "Pessoas", peso: 1, texto: "A empresa possui um processo estruturado de avaliação de desempenho dos colaboradores?" },
  { id: "q3", tema: "Propriedade", subtema: "Conselho de Administração", peso: 3, texto: "A governança está estruturada com a instauração de Conselhos, calendário anual, pautas, registro de atas e encaminhamentos das decisões?" },
  { id: "q4", tema: "Família", subtema: "Princípios e Valores", peso: 2, texto: "A empresa possui princípios e valores definidos e conhecidos pelos membros da família empresária, gestores e colaboradores?" },
  { id: "b5", tema: "Propriedade", subtema: "Riscos e Compliance", peso: 3, texto: "A empresa possui um canal de denúncias e código de conduta formalizado e divulgado a todos os colaboradores?" },
  { id: "b6", tema: "Família", subtema: "Sucessão Familiar no Negócio", peso: 3, texto: "Existe um plano de sucessão formalizado para as posições-chave de gestão e propriedade?" },
  { id: "b7", tema: "Gestão", subtema: "Tecnologia", peso: 1, texto: "A empresa utiliza sistemas integrados de gestão (ERP) para apoiar a tomada de decisão?" },
]

const indicadoresIniciais = [
  {
    id: 1,
    nome: "Diagnóstico de Governança Corporativa",
    perguntas: 48,
    categoria: "Governança",
    criadoPor: "Helena Costa",
    criadoEm: "12/03/2025",
    usos: 14,
  },
  {
    id: 2,
    nome: "Avaliação de Compliance",
    perguntas: 32,
    categoria: "Compliance",
    criadoPor: "Lucas Mendes",
    criadoEm: "08/01/2025",
    usos: 8,
  },
  {
    id: 3,
    nome: "Maturidade ESG",
    perguntas: 56,
    categoria: "ESG",
    criadoPor: "Helena Costa",
    criadoEm: "22/04/2025",
    usos: 6,
  },
  {
    id: 4,
    nome: "Gestão de Riscos",
    perguntas: 40,
    categoria: "Riscos",
    criadoPor: "Ana Paula Silva",
    criadoEm: "15/02/2025",
    usos: 11,
  },
  {
    id: 5,
    nome: "Auditoria Interna",
    perguntas: 29,
    categoria: "Auditoria",
    criadoPor: "Lucas Mendes",
    criadoEm: "03/05/2025",
    usos: 5,
  },
  {
    id: 6,
    nome: "Prontidão Sucessória",
    perguntas: 35,
    categoria: "Governança",
    criadoPor: "Ana Paula Silva",
    criadoEm: "28/05/2025",
    usos: 3,
  },
]

const catVariant: Record<string, "default" | "green" | "amber" | "blue" | "teal" | "red" | "gray"> =
  {
    Governança: "default",
    Compliance: "blue",
    ESG: "teal",
    Riscos: "amber",
    Auditoria: "gray",
  }

function ListaIndicadores() {
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [indicadores, setIndicadores] = useState(indicadoresIniciais)
  const [excluindo, setExcluindo] = useState<(typeof indicadoresIniciais)[number] | null>(null)

  const filtered = indicadores.filter(
    (i) =>
      i.nome.toLowerCase().includes(search.toLowerCase()) ||
      i.categoria.toLowerCase().includes(search.toLowerCase())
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
          <Button size="sm">
            <Plus size={13} /> Criar Novo Indicador
          </Button>
        </Link>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted border-b border-border">
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
                  Indicador
                </th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
                  Categoria
                </th>
                <th className="text-center px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
                  Perguntas
                </th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
                  Criado por
                </th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
                  Data de criação
                </th>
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
                          {ind.criadoPor
                            .split(" ")
                            .map((w) => w[0])
                            .join("")}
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
                          <Link
                            href={`/indicadores/editor?id=${ind.id}&modo=visualizar`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 rounded hover:bg-info-bg text-neutral-400 hover:text-info transition-colors"
                          >
                            <Eye size={12} />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent>Visualizar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            href={`/indicadores/editor?id=${ind.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 rounded hover:bg-[#EEEDFE] text-neutral-400 hover:text-[#534AB7] transition-colors"
                          >
                            <Edit size={12} />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent>Editar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={(e) => { e.stopPropagation(); setExcluindo(ind) }}
                            className="p-1 rounded hover:bg-danger-bg text-neutral-400 hover:text-danger transition-colors"
                          >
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

function NovaPerguntaDialog({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: PerguntaBanco) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const tema = String(form.get("tema") ?? "") as PerguntaBanco["tema"]
    const subtema = String(form.get("subtema") ?? "").trim()
    const peso = Number(form.get("peso") ?? "1") || 1
    const texto = String(form.get("texto") ?? "").trim()

    if (!subtema || !texto) {
      setErro("Preencha o subtema e o texto da pergunta.")
      return
    }

    setErro(null)
    onSave({ id: `b${Date.now().toString(36)}`, tema, subtema, peso, texto })
    onOpenChange(false)
    e.currentTarget.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova pergunta</DialogTitle>
          <DialogDescription>Adicione uma pergunta ao banco para reutilizar em qualquer indicador.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Tema</label>
              <Select name="tema" defaultValue="Gestão">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(temaInfo).map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 col-span-2">
              <label className="text-[11px] font-semibold text-muted-foreground">Subtema</label>
              <Input name="subtema" placeholder="Ex: Planejamento" className="h-8 text-xs" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Peso</label>
            <Input name="peso" type="number" defaultValue="1" min="1" className="h-8 text-xs w-24" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Texto da pergunta</label>
            <textarea
              name="texto"
              className="w-full h-20 text-xs border border-input rounded-md px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#7F77DD] text-foreground"
              placeholder="Digite a pergunta..."
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Escala de respostas (padrão)</label>
            <div className="space-y-1">
              {ESCALA.map((label) => (
                <div key={label} className="text-[11px] text-muted-foreground bg-muted border border-border rounded-md px-2.5 py-1.5">{label}</div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Adicionar pergunta</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function BancoPerguntas() {
  const { toast } = useToast()
  const [perguntas, setPerguntas] = useState<PerguntaBanco[]>(bancoPerguntasInicial)
  const [filtroTema, setFiltroTema] = useState<"Todos" | PerguntaBanco["tema"]>("Todos")
  const [novaOpen, setNovaOpen] = useState(false)

  const filtradas = perguntas.filter((p) => filtroTema === "Todos" || p.tema === filtroTema)

  const handleSave = (data: PerguntaBanco) => {
    setPerguntas((prev) => [...prev, data])
    toast({ title: "Pergunta adicionada", description: "A pergunta foi salva no banco e já pode ser usada em qualquer indicador." })
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {(["Todos", ...Object.keys(temaInfo)] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFiltroTema(t as "Todos" | PerguntaBanco["tema"])}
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
        <Button size="sm" onClick={() => setNovaOpen(true)}>
          <Plus size={13} /> Adicionar Pergunta
        </Button>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Repositório central de perguntas reutilizáveis. Ao criar um novo indicador, arraste qualquer pergunta do banco para o fluxo.
      </p>

      <div className="grid grid-cols-3 gap-2.5">
        {filtradas.map((p) => {
          const info = temaInfo[p.tema]
          const Icon = info.icon
          return (
            <div
              key={p.id}
              className="rounded-lg border border-border bg-white p-3 hover:border-[#AFA9EC] hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className="w-5 h-5 rounded flex items-center justify-center shrink-0" style={{ background: info.bg }}>
                  <Icon size={10} style={{ color: info.cor }} />
                </div>
                <span className="text-[10px] font-semibold truncate" style={{ color: info.cor }}>{p.tema} · {p.subtema}</span>
                <Badge variant="gray" className="ml-auto text-[9px] px-1.5 shrink-0">Peso {p.peso}</Badge>
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug line-clamp-3">{p.texto}</p>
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

      <NovaPerguntaDialog open={novaOpen} onOpenChange={setNovaOpen} onSave={handleSave} />
    </div>
  )
}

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
        <Button size="sm">
          <Plus size={13} /> Começar do Zero
        </Button>
      </Link>
    </div>
  )
}

export default function IndicadoresPage() {
  return (
    <>
      <Topbar
        search
        notificacoes={BACKOFFICE_NOTIFICACOES}

        actions={
          <Link href="/indicadores/editor?novo=1">
            <Button size="sm">
              <Plus size={13} /> Novo Indicador
            </Button>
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
