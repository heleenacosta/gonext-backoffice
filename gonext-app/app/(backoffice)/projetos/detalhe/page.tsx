"use client"
import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { useToast, InlineError, EmptyState } from "@/components/ui/toast"
import { Send, Edit, Plus, FileText, Paperclip, History, Clock3 } from "lucide-react"

type ProjetoInfo = {
  empresa: string
  indicador: string
  consultor: string
  periodo: string
  prazo: string
}

const projetoInicial: ProjetoInfo = {
  empresa: "Plantar Agro Ltda.",
  indicador: "Maturidade de Governança",
  consultor: "Júlia Mendes",
  periodo: "03/06/2026 – 06/06/2026",
  prazo: "1 dia restante",
}

function NovoProjetoDialog({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: { empresa: string; indicador: string; consultor: string }) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const empresa = String(form.get("empresa") ?? "").trim()
    const indicador = String(form.get("indicador") ?? "").trim()
    const consultor = String(form.get("consultor") ?? "").trim()

    if (!empresa || !indicador || !consultor) {
      setErro("Preencha empresa, indicador e consultor.")
      return
    }

    setErro(null)
    onSave({ empresa, indicador, consultor })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo projeto</DialogTitle>
          <DialogDescription>Crie um novo diagnóstico de governança para uma empresa.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Empresa</label>
            <Input name="empresa" placeholder="Nome da empresa" className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Indicador</label>
            <Input name="indicador" placeholder="Ex: Maturidade de Governança" className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Consultor</label>
            <Input name="consultor" placeholder="Nome do consultor responsável" className="h-8 text-xs" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Criar projeto</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function EditarProjetoDialog({
  projeto, open, onOpenChange, onSave,
}: {
  projeto: ProjetoInfo
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: ProjetoInfo) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const empresa = String(form.get("empresa") ?? "").trim()
    const indicador = String(form.get("indicador") ?? "").trim()
    const consultor = String(form.get("consultor") ?? "").trim()
    const periodo = String(form.get("periodo") ?? "").trim()
    const prazo = String(form.get("prazo") ?? "").trim()

    if (!empresa || !indicador || !consultor || !periodo) {
      setErro("Preencha todos os campos obrigatórios.")
      return
    }

    setErro(null)
    onSave({ empresa, indicador, consultor, periodo, prazo })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar projeto</DialogTitle>
          <DialogDescription>Atualize as informações gerais deste projeto.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Empresa</label>
            <Input name="empresa" defaultValue={projeto.empresa} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Indicador</label>
            <Input name="indicador" defaultValue={projeto.indicador} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Consultor</label>
            <Input name="consultor" defaultValue={projeto.consultor} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Período</label>
            <Input name="periodo" defaultValue={projeto.periodo} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Prazo</label>
            <Input name="prazo" defaultValue={projeto.prazo} className="h-8 text-xs" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const documentosIniciais = [
  { nome: "Contrato de Consultoria.pdf", tamanho: "2.4 MB", data: "10/01/2025" },
  { nome: "Ata Reunião Kickoff.docx", tamanho: "0.5 MB", data: "11/01/2025" },
]

const proximosPassos = [
  "Concluir respostas pendentes (Ana Beatriz e Paulo Almeida)",
  "Consolidar resultados e gerar relatório de diagnóstico",
  "Agendar devolutiva com a família e diretoria",
]

const avaliacaoConsultorTemas = [
  { tema: "Gestão", consultor: 2.0, respondentes: 2.2 },
  { tema: "Família", consultor: 1.2, respondentes: 1.5 },
  { tema: "Governança", consultor: 1.4, respondentes: 1.6 },
]

function AdicionarDocumentoDialog({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (nome: string) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("nome") ?? "").trim()
    if (!nome) {
      setErro("Informe o nome do arquivo.")
      return
    }
    setErro(null)
    onSave(nome)
    onOpenChange(false)
    e.currentTarget.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar documento</DialogTitle>
          <DialogDescription>Anexe um documento a este projeto.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome do arquivo</label>
            <Input name="nome" placeholder="Ex: Apresentação Devolutiva.pptx" className="h-8 text-xs" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Adicionar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

const respondentes = [
  { nome: "Roberto Almeida", cargo: "Sócio e Dir. Presidente", vinculo: "Membro da família", vinculoVariant: "default" as const, inicio: "04/06", conclusao: "04/06 14:32", status: "Concluído", statusVariant: "green" as const },
  { nome: "Carla Almeida", cargo: "Dir. Financeira", vinculo: "Membro da família", vinculoVariant: "default" as const, inicio: "04/06", conclusao: "05/06 09:14", status: "Concluído", statusVariant: "green" as const },
  { nome: "Carlos Moreira", cargo: "Dir. Operações", vinculo: "Exec. não familiar", vinculoVariant: "gray" as const, inicio: "05/06", conclusao: "05/06 17:48", status: "Concluído", statusVariant: "green" as const },
  { nome: "Ana Beatriz A.", cargo: "—", vinculo: "Herdeira", vinculoVariant: "amber" as const, inicio: "—", conclusao: "—", status: "Não abriu", statusVariant: "amber" as const },
  { nome: "Paulo Almeida", cargo: "—", vinculo: "Herdeiro", vinculoVariant: "amber" as const, inicio: "05/06", conclusao: "—", status: "Em andamento", statusVariant: "blue" as const },
]

export default function ProjetoDetalhePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [projeto, setProjeto] = useState<ProjetoInfo>(projetoInicial)
  const [novoProjetoOpen, setNovoProjetoOpen] = useState(false)
  const [editarOpen, setEditarOpen] = useState(false)
  const [reenviarOpen, setReenviarOpen] = useState(false)
  const [pendentes, setPendentes] = useState(2)
  const [docs, setDocs] = useState(documentosIniciais)
  const [adicionarDocOpen, setAdicionarDocOpen] = useState(false)

  const handleNovoProjeto = (data: { empresa: string; indicador: string; consultor: string }) => {
    toast({ title: "Projeto criado", description: `Novo diagnóstico para ${data.empresa} foi criado.` })
  }

  const handleEditarProjeto = (data: ProjetoInfo) => {
    setProjeto(data)
    toast({ title: "Projeto atualizado", description: "As informações do projeto foram salvas." })
  }

  const handleReenviarPendentes = () => {
    toast({ title: "Lembretes enviados", description: `Reenviado o questionário para ${pendentes} respondente(s) pendente(s).`, variant: "info" })
    setPendentes(0)
  }

  const handleReenviarUm = (nome: string) => {
    toast({ title: "Lembrete enviado", description: `Reenviado o questionário para ${nome}.`, variant: "info" })
  }

  const handleVerResposta = (nome: string) => {
    router.push("/analise/resultados")
  }

  const handleAdicionarDoc = (nome: string) => {
    setDocs((prev) => [...prev, { nome, tamanho: "—", data: new Date().toLocaleDateString("pt-BR") }])
    toast({ title: "Documento adicionado", description: `"${nome}" foi anexado ao projeto.` })
  }

  const handleBaixarDoc = (nome: string) => {
    toast({ title: "Download iniciado", description: `Baixando "${nome}"...`, variant: "info" })
  }

  return (
    <>
      <Topbar
        search
        notificacoes={BACKOFFICE_NOTIFICACOES}

        actions={
          <>
            <Button size="sm" onClick={() => setNovoProjetoOpen(true)}>
              <Plus size={13} /> Novo Projeto
            </Button>
            <Badge variant="green" className="px-2.5 py-1 text-[11px]">Em andamento</Badge>
            <Button variant="secondary" size="sm" onClick={() => setEditarOpen(true)}><Edit size={12} /> Editar</Button>
            <Button variant="default" size="sm" onClick={() => router.push("/analise/resultados")}>Ver resultados</Button>
          </>
        }
      />

      <div className="flex-1 overflow-hidden p-4 flex flex-col">
        <div className="rounded-xl border border-border bg-card overflow-hidden flex flex-col flex-1">
          {/* Project header */}
          <div className="px-5 py-4 border-b border-border shrink-0">
            <h1 className="text-base font-semibold text-foreground mb-2">{projeto.empresa}</h1>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
              <span>Indicador: <strong className="text-foreground">{projeto.indicador}</strong></span>
              <span>Consultor: <strong className="text-foreground">{projeto.consultor}</strong></span>
              <span>Período: <strong className="text-foreground">{projeto.periodo}</strong></span>
              <span>Prazo: <strong className="text-[#A32D2D]">{projeto.prazo}</strong></span>
              <span>Respostas: <strong className="text-foreground">3 de 5 (60%)</strong></span>
            </div>
          </div>

      <Tabs defaultValue="respondentes" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="shrink-0">
          <TabsTrigger value="geral">Visão Geral</TabsTrigger>
          <TabsTrigger value="respondentes">Respondentes</TabsTrigger>
          <TabsTrigger value="resultados">Resultados</TabsTrigger>
          <TabsTrigger value="consultor">Avaliação Consultor</TabsTrigger>
          <TabsTrigger value="documentos">Documentos</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="respondentes" className="flex flex-col overflow-hidden">
          {/* Filters */}
          <div className="flex items-center gap-2 px-4 py-2.5 bg-muted border-b border-border shrink-0">
            <Input placeholder="Buscar respondente..." className="w-48" />
            <Select defaultValue="todos-status">
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos-status">Todos os status</SelectItem>
                <SelectItem value="concluido">Concluído</SelectItem>
                <SelectItem value="em-andamento">Em andamento</SelectItem>
                <SelectItem value="nao-abriu">Não abriu</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="secondary"
              size="sm"
              className="ml-auto"
              disabled={pendentes === 0}
              onClick={() => setReenviarOpen(true)}
            >
              <Send size={12} /> Reenviar pendentes ({pendentes})
            </Button>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="bg-muted border-b border-border">
                  {["Nome", "Cargo", "Vínculo familiar", "Início", "Conclusão", "Status", "Ação"].map((h) => (
                    <th key={h} className="text-left px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {respondentes.map((r) => (
                  <tr key={r.nome} className="border-b border-border last:border-b-0 hover:bg-accent/30 transition-colors duration-100">
                    <td className="px-4 py-3 font-semibold text-foreground">{r.nome}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.cargo}</td>
                    <td className="px-4 py-3"><Badge variant={r.vinculoVariant}>{r.vinculo}</Badge></td>
                    <td className="px-4 py-3 text-muted-foreground">{r.inicio}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.conclusao}</td>
                    <td className="px-4 py-3"><Badge variant={r.statusVariant}>{r.status}</Badge></td>
                    <td className="px-4 py-3">
                      {r.status !== "Concluído"
                        ? <Button size="sm" className="h-6 text-[10px] px-2" onClick={() => handleReenviarUm(r.nome)}>Reenviar</Button>
                        : <Button variant="secondary" size="sm" className="h-6 text-[10px] px-2" onClick={() => handleVerResposta(r.nome)}>Ver resp.</Button>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="geral" className="overflow-y-auto">
          <div className="p-5 space-y-4">
            <Card>
              <div className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold">Progresso geral</p>
                  <span className="text-xs font-semibold text-[#534AB7]">60%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-[#534AB7]" style={{ width: "60%" }} />
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">3 de 5 respondentes concluíram o questionário · prazo: {projeto.prazo}</p>
              </div>
            </Card>

            <Card>
              <div className="p-5">
                <p className="text-sm font-semibold mb-3">Indicador vinculado</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                    <FileText size={15} className="text-secondary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{projeto.indicador}</p>
                    <p className="text-[11px] text-muted-foreground">Consultor responsável: {projeto.consultor}</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <div className="p-5">
                <p className="text-sm font-semibold mb-3">Próximos passos</p>
                <div className="space-y-2">
                  {proximosPassos.map((passo, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-[#444]">
                      <Clock3 size={13} className="text-[#BA7517] mt-0.5 shrink-0" />
                      {passo}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="resultados">
          <div className="p-5 text-sm text-muted-foreground">Acesse o módulo de Análise para ver os resultados consolidados.</div>
        </TabsContent>
        <TabsContent value="consultor" className="overflow-y-auto">
          <div className="p-5 space-y-4">
            <Card>
              <div className="p-5 space-y-4">
                <p className="text-sm font-semibold">Avaliação do Consultor x Média dos Respondentes</p>
                {avaliacaoConsultorTemas.map((a) => (
                  <div key={a.tema} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{a.tema}</span>
                      <span className="text-muted-foreground">
                        Consultor <span className="font-semibold text-[#534AB7]">{a.consultor.toFixed(1)}</span>
                        {"  ·  "}
                        Respondentes <span className="font-semibold text-[#0F6E56]">{a.respondentes.toFixed(1)}</span>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 bg-[#EEEDFE] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#534AB7]" style={{ width: `${(a.consultor / 3) * 100}%` }} />
                      </div>
                      <div className="h-1.5 bg-[#E1F5EE] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#0F6E56]" style={{ width: `${(a.respondentes / 3) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => router.push("/analise/resultados")}>Ver avaliação completa</Button>
              </div>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="documentos" className="overflow-y-auto">
          <div className="p-5">
            <Card className="overflow-hidden">
              <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                <p className="text-sm font-semibold">Documentos do Projeto</p>
                <Button size="sm" variant="outline" onClick={() => setAdicionarDocOpen(true)}><Plus size={12} /> Adicionar</Button>
              </div>
              <div className="divide-y divide-border">
                {docs.map((d, i) => (
                  <div key={i} className="flex items-center justify-between px-5 py-3 group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                        <Paperclip size={13} className="text-[#185FA5]" />
                      </div>
                      <div>
                        <p className="text-xs font-medium">{d.nome}</p>
                        <p className="text-[11px] text-muted-foreground">{d.tamanho} · {d.data}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 h-7 text-xs" onClick={() => handleBaixarDoc(d.nome)}>
                      Baixar
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="historico" className="overflow-y-auto">
          <div className="p-5">
            <EmptyState
              icon={<History size={28} />}
              title="Nenhum diagnóstico anterior"
              description="Esta é a primeira avaliação registrada para esta empresa. Quando um novo diagnóstico for concluído, o histórico de evolução aparecerá aqui."
            />
          </div>
        </TabsContent>
      </Tabs>
        </div>
      </div>

      <NovoProjetoDialog open={novoProjetoOpen} onOpenChange={setNovoProjetoOpen} onSave={handleNovoProjeto} />

      <EditarProjetoDialog projeto={projeto} open={editarOpen} onOpenChange={setEditarOpen} onSave={handleEditarProjeto} />

      <ConfirmDialog
        open={reenviarOpen}
        onOpenChange={setReenviarOpen}
        title="Reenviar pendentes?"
        description={`Um lembrete será enviado por e-mail/WhatsApp para ${pendentes} respondente(s) que ainda não concluíram o questionário.`}
        confirmLabel="Reenviar"
        onConfirm={handleReenviarPendentes}
      />

      <AdicionarDocumentoDialog open={adicionarDocOpen} onOpenChange={setAdicionarDocOpen} onSave={handleAdicionarDoc} />
    </>
  )
}
