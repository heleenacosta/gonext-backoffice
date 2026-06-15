"use client"
import { useState, useEffect, type FormEvent } from "react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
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
import { Plus, Search, Archive, Layers, Clock, Pencil, X } from "lucide-react"
import { scoreColor, scoreBg, getInitials } from "@/lib/score"

const SETORES = ["Agronegócio", "Tecnologia", "Alimentação", "Indústria", "Saúde", "Logística", "Varejo", "Serviços"]

type Filial = {
  nome: string
  cnpj: string
}

type Empresa = {
  id: number
  nome: string
  cnpj: string
  setor: string
  projetos: number
  score: number
  ultimaAtividade: string
  filiais?: Filial[]
}

const empresasIniciais: Empresa[] = [
  { id: 1, nome: "Plantar Agro", cnpj: "12.345.678/0001-90", setor: "Agronegócio", projetos: 3, score: 78, ultimaAtividade: "2 dias atrás" },
  { id: 2, nome: "TechBr Soluções", cnpj: "23.456.789/0001-01", setor: "Tecnologia", projetos: 1, score: 92, ultimaAtividade: "hoje" },
  { id: 3, nome: "Grupo Farinha & Cia", cnpj: "34.567.890/0001-12", setor: "Alimentação", projetos: 2, score: 45, ultimaAtividade: "1 semana atrás" },
  { id: 4, nome: "Metalúrgica Santos", cnpj: "45.678.901/0001-23", setor: "Indústria", projetos: 4, score: 61, ultimaAtividade: "3 dias atrás" },
  { id: 5, nome: "Farmácias Bem Estar", cnpj: "56.789.012/0001-34", setor: "Saúde", projetos: 2, score: 83, ultimaAtividade: "ontem" },
  { id: 6, nome: "Distribuidora Norte", cnpj: "67.890.123/0001-45", setor: "Logística", projetos: 1, score: 57, ultimaAtividade: "5 dias atrás" },
  { id: 7, nome: "Casa China", cnpj: "78.901.234/0001-56", setor: "Varejo", projetos: 1, score: 88, ultimaAtividade: "hoje" },
  { id: 8, nome: "Agropecuária Verde", cnpj: "89.012.345/0001-67", setor: "Agronegócio", projetos: 2, score: 70, ultimaAtividade: "4 dias atrás" },
]

function EmpresaFormDialog({
  open, mode, empresa, onOpenChange, onSave,
}: {
  open: boolean
  mode: "novo" | "editar"
  empresa: Empresa | null
  onOpenChange: (open: boolean) => void
  onSave: (data: { nome: string; cnpj: string; setor: string; filiais: Filial[] }) => void
}) {
  const [erro, setErro] = useState<string | null>(null)
  const [filiais, setFiliais] = useState<Filial[]>(empresa?.filiais ?? [])

  // Re-sincroniza a lista de filiais sempre que o dialog é aberto
  useEffect(() => {
    if (open) setFiliais(empresa?.filiais ?? [])
  }, [open, empresa])

  const addFilial = () => setFiliais((prev) => [...prev, { nome: "", cnpj: "" }])
  const removeFilial = (i: number) => setFiliais((prev) => prev.filter((_, idx) => idx !== i))
  const updateFilial = (i: number, field: keyof Filial, value: string) =>
    setFiliais((prev) => prev.map((f, idx) => (idx === i ? { ...f, [field]: value } : f)))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("nome") ?? "").trim()
    const cnpj = String(form.get("cnpj") ?? "").trim()
    const setor = String(form.get("setor") ?? SETORES[0])

    if (!nome) {
      setErro("Informe o nome da empresa.")
      return
    }

    const filiaisValidas = filiais.filter((f) => f.nome.trim() || f.cnpj.trim())

    setErro(null)
    onSave({ nome, cnpj, setor, filiais: filiaisValidas })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "novo" ? "Nova empresa" : "Editar empresa"}</DialogTitle>
          <DialogDescription>
            {mode === "novo"
              ? "Cadastre uma nova empresa para iniciar o acompanhamento de governança."
              : "Atualize os dados cadastrais da empresa."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome da empresa</label>
            <Input name="nome" defaultValue={empresa?.nome} placeholder="Ex: Plantar Agro" className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">CNPJ (matriz)</label>
            <Input name="cnpj" defaultValue={empresa?.cnpj} placeholder="00.000.000/0001-00" className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Setor</label>
            <Select name="setor" defaultValue={empresa?.setor ?? SETORES[0]}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SETORES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Unidades / Filiais */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-muted-foreground">Unidades / Filiais</label>
              <Button type="button" variant="outline" size="sm" className="h-6 text-[11px] px-2" onClick={addFilial}>
                <Plus size={11} /> Adicionar unidade
              </Button>
            </div>

            {filiais.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">Nenhuma unidade adicional cadastrada.</p>
            ) : (
              <div className="space-y-2">
                {filiais.map((filial, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-md border border-border p-2">
                    <div className="flex-1 space-y-1.5">
                      <Input
                        value={filial.nome}
                        onChange={(e) => updateFilial(i, "nome", e.target.value)}
                        placeholder="Nome da unidade (Ex: Filial Bahia)"
                        className="h-8 text-xs"
                      />
                      <Input
                        value={filial.cnpj}
                        onChange={(e) => updateFilial(i, "cnpj", e.target.value)}
                        placeholder="00.000.000/0001-00"
                        className="h-8 text-xs"
                      />
                    </div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => removeFilial(i)}
                          className="p-1 mt-1 rounded hover:bg-danger-bg text-neutral-400 hover:text-danger transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>Remover unidade</TooltipContent>
                    </Tooltip>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">{mode === "novo" ? "Criar empresa" : "Salvar alterações"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function EmpresasPage() {
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [empresas, setEmpresas] = useState<Empresa[]>(empresasIniciais)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<"novo" | "editar">("novo")
  const [editando, setEditando] = useState<Empresa | null>(null)
  const [arquivando, setArquivando] = useState<Empresa | null>(null)

  const filtered = empresas.filter(
    (e) =>
      e.nome.toLowerCase().includes(search.toLowerCase()) ||
      e.setor.toLowerCase().includes(search.toLowerCase())
  )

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

  const handleSave = (data: { nome: string; cnpj: string; setor: string; filiais: Filial[] }) => {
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
      projetos: 0,
      score: 0,
      ultimaAtividade: "agora",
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
      <Topbar
        search

        actions={
          <Button size="sm" onClick={handleNovaEmpresa}>
            <Plus size={13} /> Nova Empresa
          </Button>
        }
      />

      <PageHeader
        title="Empresas"
        description="Acompanhe as empresas atendidas, seus projetos em andamento e o score de governança."
      >
        {/* Search + count */}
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
          <p className="text-xs text-muted-foreground">
            {filtered.length} empresa{filtered.length !== 1 ? "s" : ""} ativa{filtered.length !== 1 ? "s" : ""}
          </p>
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

                {/* Score bar */}
                <div className="flex-1 min-w-0 max-w-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-muted-foreground">Score de Governança</span>
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: scoreColor(empresa.score) }}
                    >
                      {empresa.score}/100
                    </span>
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ background: scoreBg(empresa.score) }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${empresa.score}%`,
                        background: scoreColor(empresa.score),
                      }}
                    />
                  </div>
                </div>

                {/* Meta: projetos + última atividade */}
                <div className="flex items-center gap-4 ml-auto shrink-0 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Layers size={12} />
                    <span>
                      {empresa.projetos} projeto{empresa.projetos !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 w-24">
                    <Clock size={12} />
                    <span>{empresa.ultimaAtividade}</span>
                  </div>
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
            <div className="py-12 text-center text-xs text-muted-foreground">
              Nenhuma empresa encontrada para &ldquo;{search}&rdquo;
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
