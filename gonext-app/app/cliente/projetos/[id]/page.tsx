"use client"
import { useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"
import { PageTabs as Tabs, PageTabsList as TabsList, PageTabsTrigger as TabsTrigger, PageTabsContent as TabsContent } from "@/components/ui/page-tabs"
import {
  ChevronLeft, ClipboardList, FileText, Download, CheckCircle2, Clock,
} from "lucide-react"
import { PROJETOS_CLIENTE, type FormularioCliente } from "@/lib/projetos-cliente"

const ESCALA = ["Não atende", "Atende parcialmente", "Atende", "Atende totalmente"]

const statusVariant = (s: string): "green" | "amber" | "default" =>
  s === "Concluído" ? "green" : s === "Aguardando você" ? "amber" : "default"

function ResponderFormularioDialog({
  formulario, open, onOpenChange, onSubmit,
}: {
  formulario: FormularioCliente | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: () => void
}) {
  const [respostas, setRespostas] = useState<Record<number, number>>({})

  if (!formulario) return null

  const handleSubmit = () => {
    onSubmit()
    setRespostas({})
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{formulario.nome}</DialogTitle>
          <DialogDescription>{formulario.descricao}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {formulario.perguntas.map((pergunta, i) => (
            <div key={i} className="space-y-2">
              <p className="text-sm font-medium">{i + 1}. {pergunta}</p>
              <div className="grid grid-cols-2 gap-2">
                {ESCALA.map((opcao, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setRespostas((r) => ({ ...r, [i]: idx }))}
                    className={`rounded-lg border px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                      respostas[i] === idx
                        ? "border-primary bg-primary/5 text-primary font-semibold"
                        : "border-border hover:bg-accent/30"
                    }`}
                  >
                    {opcao}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button
            type="button"
            size="sm"
            disabled={Object.keys(respostas).length < formulario.perguntas.length}
            onClick={handleSubmit}
          >
            Enviar respostas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function ClienteProjetoDetailPage() {
  const params = useParams()
  const id = String(params.id)
  const projeto = PROJETOS_CLIENTE.find((p) => String(p.id) === id) ?? PROJETOS_CLIENTE[0]
  const { toast } = useToast()

  const [formularios, setFormularios] = useState(projeto.formularios)
  const [selecionado, setSelecionado] = useState<FormularioCliente | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const abrirFormulario = (f: FormularioCliente) => {
    setSelecionado(f)
    setDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!selecionado) return
    setFormularios((prev) => prev.map((f) => f.id === selecionado.id ? { ...f, status: "Respondido" } : f))
    setDialogOpen(false)
    toast({ title: "Respostas enviadas", description: `O formulário "${selecionado.nome}" foi respondido com sucesso.` })
  }

  return (
    <>
      <div className="px-5 py-4 border-b border-border bg-card flex items-center gap-4 shrink-0">
        <Link href="/cliente/projetos" className="text-muted-foreground hover:text-foreground">
          <ChevronLeft size={18} />
        </Link>
        <div>
          <h2 className="text-base font-semibold">{projeto.nome}</h2>
          <p className="text-xs text-muted-foreground">{projeto.descricao}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Prazo</p>
            <p className="text-sm font-medium">{projeto.prazo}</p>
          </div>
          <Badge variant={statusVariant(projeto.status)}>{projeto.status}</Badge>
        </div>
      </div>

      <Tabs defaultValue="formularios" className="flex flex-col flex-1 overflow-hidden">
        <TabsList>
          <TabsTrigger value="formularios"><ClipboardList />Formulários</TabsTrigger>
          <TabsTrigger value="documentos"><FileText />Documentos</TabsTrigger>
        </TabsList>

        <TabsContent value="formularios">
          <div className="p-5 space-y-3 max-w-2xl">
            {formularios.map((f) => (
              <Card key={f.id} className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
                  <ClipboardList size={16} className="text-[#534AB7]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{f.nome}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{f.descricao}</p>
                </div>
                {f.status === "Respondido" ? (
                  <Badge variant="green" className="shrink-0"><CheckCircle2 size={11} />Respondido</Badge>
                ) : (
                  <>
                    <Badge variant="amber" className="shrink-0"><Clock size={11} />Pendente</Badge>
                    <Button size="sm" onClick={() => abrirFormulario(f)}>Responder</Button>
                  </>
                )}
              </Card>
            ))}
            {formularios.length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhum formulário disponível para este projeto.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="documentos">
          <div className="p-5 max-w-2xl">
            <Card className="overflow-hidden">
              <div className="divide-y divide-border">
                {projeto.documentos.map((d) => (
                  <div key={d.nome} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-9 h-9 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                      <FileText size={16} className="text-[#185FA5]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{d.nome}</p>
                      <p className="text-[11px] text-muted-foreground">{d.tamanho} · {d.data}</p>
                    </div>
                    <Button size="sm" variant="outline"><Download size={13} />Baixar</Button>
                  </div>
                ))}
                {projeto.documentos.length === 0 && (
                  <p className="text-sm text-muted-foreground px-5 py-4">Nenhum documento disponível para este projeto.</p>
                )}
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <ResponderFormularioDialog
        formulario={selecionado}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
      />
    </>
  )
}
