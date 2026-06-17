"use client"
import { useState, type FormEvent } from "react"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast, InlineError } from "@/components/ui/toast"
import { Plus, Search, Pencil, Trash2 } from "lucide-react"
import { getInitials } from "@/lib/score"

type Operador = {
  id: number
  nome: string
  email: string
  whatsapp: string
  iniciais: string
  role: string
}

const operadoresIniciais: Operador[] = [
  { id: 1, nome: "Helena Costa",     email: "helena@gonext.com.br",   whatsapp: "(11) 98888-1001", iniciais: "HC", role: "Admin" },
  { id: 2, nome: "Lucas Mendes",     email: "lucas@gonext.com.br",    whatsapp: "(11) 98888-1002", iniciais: "LM", role: "Operador" },
  { id: 3, nome: "Ana Paula Silva",  email: "ana@gonext.com.br",      whatsapp: "(11) 98888-1003", iniciais: "AP", role: "Operador" },
  { id: 4, nome: "Rafael Torres",    email: "rafael@gonext.com.br",   whatsapp: "(11) 98888-1004", iniciais: "RT", role: "Visualizador" },
  { id: 5, nome: "Beatriz Almeida",  email: "beatriz@gonext.com.br",  whatsapp: "(11) 98888-1005", iniciais: "BA", role: "Operador" },
  { id: 6, nome: "Paulo Carvalho",   email: "paulo@gonext.com.br",    whatsapp: "(11) 98888-1006", iniciais: "PC", role: "Operador" },
]

const roleVariant: Record<string, "default" | "green" | "amber" | "blue" | "gray"> = {
  Admin: "default",
  Operador: "blue",
  Visualizador: "gray",
}

const PERFIS = ["Admin", "Operador", "Visualizador"]

const operadorVazio: Operador = { id: 0, nome: "", email: "", whatsapp: "", iniciais: "", role: "Operador" }

function EditOperadorDialog({
  operador, open, mode, onOpenChange, onSave,
}: {
  operador: Operador | null
  open: boolean
  mode: "edit" | "add"
  onOpenChange: (open: boolean) => void
  onSave: (data: Operador) => void
}) {
  const [erro, setErro] = useState<string | null>(null)
  const base = operador ?? operadorVazio

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("nome") ?? "").trim()
    const email = String(form.get("email") ?? "").trim()

    if (!nome || !email) {
      setErro("Preencha pelo menos nome e e-mail.")
      return
    }

    setErro(null)
    onSave({
      ...base,
      nome,
      email,
      whatsapp: String(form.get("whatsapp") ?? base.whatsapp),
      role: String(form.get("role") ?? base.role),
      iniciais: getInitials(nome),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "add" ? "Novo usuário" : "Editar operador"}</DialogTitle>
          <DialogDescription>
            {mode === "add" ? "Cadastre um novo usuário com acesso ao backoffice." : "Atualize os dados de acesso ao backoffice."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome</label>
            <Input name="nome" defaultValue={base.nome} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">E-mail</label>
            <Input name="email" type="email" defaultValue={base.email} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">WhatsApp</label>
            <Input name="whatsapp" defaultValue={base.whatsapp} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Perfil</label>
            <Select name="role" defaultValue={base.role}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERFIS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">{mode === "add" ? "Adicionar" : "Salvar"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function OperadoresPage() {
  const { toast } = useToast()
  const [search, setSearch] = useState("")
  const [operadores, setOperadores] = useState<Operador[]>(operadoresIniciais)
  const [editando, setEditando] = useState<Operador | null>(null)
  const [dialogMode, setDialogMode] = useState<"edit" | "add">("edit")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [excluindo, setExcluindo] = useState<Operador | null>(null)

  const filtered = operadores.filter(
    (o) =>
      o.nome.toLowerCase().includes(search.toLowerCase()) ||
      o.email.toLowerCase().includes(search.toLowerCase()) ||
      o.role.toLowerCase().includes(search.toLowerCase())
  )

  const handleEdit = (op: Operador) => {
    setEditando(op)
    setDialogMode("edit")
    setDialogOpen(true)
  }

  const handleAdd = () => {
    setEditando(null)
    setDialogMode("add")
    setDialogOpen(true)
  }

  const handleSave = (data: Operador) => {
    if (dialogMode === "add") {
      const novo = { ...data, id: Math.max(0, ...operadores.map((o) => o.id)) + 1 }
      setOperadores((prev) => [...prev, novo])
      toast({ title: "Usuário adicionado", description: `${novo.nome} agora tem acesso ao backoffice.` })
    } else {
      setOperadores((prev) => prev.map((o) => (o.id === data.id ? data : o)))
      toast({ title: "Operador atualizado", description: `Os dados de ${data.nome} foram salvos.` })
    }
  }

  const handleDelete = (id: number) => {
    const op = operadores.find((o) => o.id === id)
    setOperadores((prev) => prev.filter((o) => o.id !== id))
    if (op) toast({ title: "Operador removido", description: `${op.nome} perdeu o acesso ao backoffice.`, variant: "info" })
  }

  return (
    <>
      <Topbar
        search
        notificacoes={BACKOFFICE_NOTIFICACOES}

        actions={
          <Button size="sm" onClick={handleAdd}>
            <Plus size={13} /> Novo Usuário
          </Button>
        }
      />

      <PageHeader
        title="Operadores Backoffice"
        description="Gerencie os usuários administrativos com acesso ao backoffice da plataforma."
      >
        {/* Search + count */}
        <div className="flex items-center justify-between mb-3">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar operador, e-mail ou perfil..."
              className="pl-8 h-8 text-xs border-border bg-white w-72"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {filtered.length} operador{filtered.length !== 1 ? "es" : ""}
          </p>
        </div>

        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted border-b border-border">
                  {["Usuário", "E-mail", "Perfil", ""].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((op) => (
                  <tr
                    key={op.id}
                    className="border-b border-border last:border-b-0 hover:bg-accent/30 transition-colors duration-100 group"
                  >
                    {/* Usuário */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                          <span className="text-[9px] font-bold text-[#534AB7]">{op.iniciais}</span>
                        </div>
                        <span className="font-semibold text-foreground">{op.nome}</span>
                      </div>
                    </td>

                    {/* E-mail */}
                    <td className="px-4 py-3.5 text-muted-foreground">{op.email}</td>

                    {/* Perfil */}
                    <td className="px-4 py-3.5">
                      <Badge variant={roleVariant[op.role] ?? "gray"}>{op.role}</Badge>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => handleEdit(op)}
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
                              onClick={() => setExcluindo(op)}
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

            {filtered.length === 0 && (
              <div className="py-10 text-center text-xs text-muted-foreground">
                Nenhum operador encontrado para &ldquo;{search}&rdquo;
              </div>
            )}
          </div>
        </div>
      </PageHeader>

      <EditOperadorDialog
        operador={editando}
        mode={dialogMode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={!!excluindo}
        onOpenChange={(v) => !v && setExcluindo(null)}
        title="Excluir operador?"
        description={excluindo ? `${excluindo.nome} perderá o acesso ao backoffice. Essa ação não pode ser desfeita.` : undefined}
        confirmLabel="Excluir"
        variant="destructive"
        onConfirm={() => excluindo && handleDelete(excluindo.id)}
      />
    </>
  )
}
