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
import { Plus, Search, Archive, Pencil, X, Calendar, Briefcase } from "lucide-react"
import { cn } from "@/lib/utils"
import { getInitials } from "@/lib/score"
import {
  NovaEmpresaWizard, SETORES, TAG_LABEL, TAG_STYLE,
  type EmpresaTag, type Filial,
} from "@/components/empresa/nova-empresa-wizard"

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

// EmpresaFormDialog — delega para wizard ou edit dialog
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
