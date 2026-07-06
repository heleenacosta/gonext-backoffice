"use client"
import { useState, type FormEvent } from "react"
import { useParams } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast, InlineError } from "@/components/ui/toast"
import { PageTabs as Tabs, PageTabsList as TabsList, PageTabsTrigger as TabsTrigger, PageTabsContent as TabsContent } from "@/components/ui/page-tabs"
import {
  Plus, CheckCircle2, Clock, Calendar, CalendarDays, ChevronDown, ChevronRight,
  GripVertical, Video, MapPin, Pencil, Trash2, AlertTriangle,
  Bell, FileText, Circle, Link2, MessageSquare, Paperclip,
  User, UserCircle, Users, XCircle,
} from "lucide-react"
import {
  type Atividade, type Fase, fasesIniciais, acoesNecessarias, segmentosAtividade,
  parseDataBR, ATIVIDADE_STATUS_LABEL,
} from "@/lib/cronograma"
import { PlanoFases, type FasePlano } from "@/components/cronograma/plano-fases"
import {
  initials, reunioes as reunioesIniciais, empresasData, fasesDocumentos,
} from "./_data"
import type { Reuniao, ReuniaoTipo, ReuniaoRemarcacao } from "./_data"
import { useKanban, parseResponsavel, USUARIOS_PLANO } from "./_kanban-context"
import type { KanbanCard } from "./_kanban-context"

const FILTROS_REUNIAO = [
  { id: "canceladas",  label: "Canceladas" },
  { id: "remarcadas",  label: "Remarcadas" },
  { id: "presenciais", label: "Presenciais" },
  { id: "online",      label: "Online" },
  { id: "visitas",     label: "Visitas técnicas" },
] as const

function RemarcarForm({
  inicio, fim, onCancel, onConfirm,
}: {
  inicio: string
  fim: string
  onCancel: () => void
  onConfirm: (inicio: string, fim: string, motivo: string) => void
}) {
  const [novoInicio, setNovoInicio] = useState(inicio)
  const [novoFim, setNovoFim] = useState(fim)
  const [motivo, setMotivo] = useState("")

  return (
    <div className="pl-7 pt-2 space-y-2">
      <p className="text-[10px] font-semibold text-amber-700">
        Remarcar atividade — o período previsto atual ({inicio || "—"} – {fim || "—"}) será mantido como adendo
      </p>
      <div className="flex items-center gap-2">
        <Input value={novoInicio} onChange={(ev) => setNovoInicio(ev.target.value)} placeholder="Novo início (dd/mm/aaaa)" className="h-7 text-xs w-36" />
        <Input value={novoFim} onChange={(ev) => setNovoFim(ev.target.value)} placeholder="Novo fim (dd/mm/aaaa)" className="h-7 text-xs w-36" />
      </div>
      <Input
        value={motivo}
        onChange={(ev) => setMotivo(ev.target.value)}
        placeholder="Motivo (ex: cliente cancelou, reunião remarcada...)"
        className="h-7 text-xs"
      />
      <div className="flex items-center gap-2">
        <Button size="sm" className="h-7 text-xs" onClick={() => onConfirm(novoInicio, novoFim, motivo)}>Confirmar remarcação</Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  )
}

type ProjetoSeletor = { id: string; nome: string; cor: string }

export function CronogramaTab({ projetos }: { projetos?: ProjetoSeletor[] }) {
  const { toast } = useToast()
  const params = useParams()
  const empresaId = String(params.id)
  const empresaAtual = empresasData[empresaId]
  const isNova = empresaAtual?.novo === true
  const [projetoSelecionado, setProjetoSelecionado] = useState<string>(
    () => projetos?.[0]?.id ?? ""
  )

  // Fases compartilhadas com o Kanban via contexto
  const { cronogramaFases: fases, setCronogramaFases: setFases } = useKanban()
  const [reunioesState, setReunioesState] = useState<Reuniao[]>(() => reunioesIniciais.map(r => ({ ...r })))
  const [editFase, setEditFase] = useState<string | null>(null)
  const [editAtividade, setEditAtividade] = useState<string | null>(null)
  const [remarcando, setRemarcando] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState<{ faseId: string; atividadeId: string } | null>(null)

  // ── Dialog: Nova/Editar Reunião ──────────────────────────────────
  const [reuniaoDialogOpen, setReuniaoDialogOpen]     = useState(false)
  const [reuniaoDialogEditIdx, setReuniaoDialogEditIdx] = useState<number | null>(null)
  const [rdTitulo, setRdTitulo]                       = useState("")
  const [rdData, setRdData]                           = useState("")
  const [rdHorario, setRdHorario]                     = useState("")
  const [rdTipo, setRdTipo]                           = useState<ReuniaoTipo>("online")
  const [rdParticipantes, setRdParticipantes]         = useState<string[]>([])
  const [rdParticipanteInput, setRdParticipanteInput] = useState("")
  const [rdAtividade, setRdAtividade]                 = useState("")

  // ── Dialog: Remarcar ─────────────────────────────────────────────
  const [remarcarIdx, setRemarcarIdx]   = useState<number | null>(null)
  const [rmDataNova, setRmDataNova]     = useState("")
  const [rmHorarioNovo, setRmHorarioNovo] = useState("")
  const [rmMotivo, setRmMotivo]         = useState("")

  // ── Dialog: Cancelar ─────────────────────────────────────────────
  const [cancelarIdx, setCancelarIdx]   = useState<number | null>(null)
  const [clMotivo, setClMotivo]         = useState("")
  const [clResponsavel, setClResponsavel] = useState<"cliente" | "gonext">("cliente")

  const novoId = () => Math.random().toString(36).slice(2, 9)

  const addFase = () => {
    const id = novoId()
    setFases(prev => [...prev, { id, nome: `Nova fase ${prev.length + 1}`, atividades: [] }])
    setEditFase(id)
  }

  const renameFase = (faseId: string, nome: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : { ...f, nome }))
  }

  const removeFase = (faseId: string) => {
    setFases(prev => prev.filter(f => f.id !== faseId))
    toast({ title: "Fase removida", variant: "info" })
  }

  const addAtividade = (faseId: string) => {
    const id = novoId()
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: [...f.atividades, { id, nome: "Nova atividade", inicio: "", fim: "", concluida: false, adendos: [] }],
    }))
    setEditAtividade(id)
  }

  const updateAtividade = (faseId: string, atividadeId: string, patch: Partial<Atividade>) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, ...patch }),
    }))
  }

  const toggleConcluida = (faseId: string, atividadeId: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, concluida: !a.concluida }),
    }))
  }

  const removeAtividade = (faseId: string, atividadeId: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.filter(a => a.id !== atividadeId),
    }))
    setExcluindo(null)
    setEditAtividade(null)
  }

  // Remarcar: preserva o período previsto anterior como adendo e aplica as novas datas
  const confirmarRemarcacao = (faseId: string, atividadeId: string, novoInicio: string, novoFim: string, motivo: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.map(a => a.id !== atividadeId ? a : {
        ...a,
        adendos: [...a.adendos, { inicio: a.inicio, fim: a.fim, motivo: motivo || "Remarcado", data: new Date().toLocaleDateString("pt-BR") }],
        inicio: novoInicio,
        fim: novoFim,
        comentario: motivo || a.comentario,
      }),
    }))
    setRemarcando(null)
    toast({ title: "Atividade remarcada", description: "O período previsto anterior foi mantido como adendo.", variant: "info" })
  }

  const updateReuniao = (i: number, patch: Partial<Reuniao>) => {
    setReunioesState(prev => prev.map((r, idx) => idx !== i ? r : { ...r, ...patch }))
  }

  const removeReuniao = (i: number) => {
    setReunioesState(prev => prev.filter((_, idx) => idx !== i))
  }

  const openNovaReuniaoDialog = () => {
    setReuniaoDialogEditIdx(null)
    setRdTitulo(""); setRdData(""); setRdHorario(""); setRdTipo("online")
    setRdParticipantes([]); setRdParticipanteInput(""); setRdAtividade("")
    setReuniaoDialogOpen(true)
  }

  const openEditReuniaoDialog = (i: number) => {
    const r = reunioesState[i]
    setReuniaoDialogEditIdx(i)
    setRdTitulo(r.titulo); setRdData(r.data); setRdHorario(r.horario)
    setRdTipo(r.tipo); setRdParticipantes([...r.participantes])
    setRdAtividade(r.atividadeVinculadaId ?? ""); setRdParticipanteInput("")
    setReuniaoDialogOpen(true)
  }

  const saveReuniaoDialog = () => {
    const base: Reuniao = {
      titulo: rdTitulo.trim() || "Nova reunião",
      data: rdData, horario: rdHorario,
      participantes: rdParticipantes,
      status: "agendada", tipo: rdTipo,
      atividadeVinculadaId: rdAtividade || undefined,
      remarcacoes: [],
      materiais: [],
    }
    if (reuniaoDialogEditIdx !== null) {
      setReunioesState(prev => prev.map((r, i) => i !== reuniaoDialogEditIdx ? r : {
        ...r, titulo: base.titulo, data: base.data, horario: base.horario,
        participantes: base.participantes, tipo: base.tipo,
        atividadeVinculadaId: base.atividadeVinculadaId,
      }))
      toast({ title: "Reunião atualizada", variant: "info" })
    } else {
      setReunioesState(prev => [...prev, base])
      toast({ title: "Reunião criada" })
    }
    setReuniaoDialogOpen(false)
  }

  const addParticipante = () => {
    const nome = rdParticipanteInput.trim()
    if (!nome) return
    setRdParticipantes(prev => [...prev, nome])
    setRdParticipanteInput("")
  }

  const openRemarcar = (i: number) => {
    const r = reunioesState[i]
    setRemarcarIdx(i); setRmDataNova(r.data); setRmHorarioNovo(r.horario); setRmMotivo("")
  }

  const saveRemarcar = () => {
    if (remarcarIdx === null) return
    const r = reunioesState[remarcarIdx]
    const hoje = new Date().toLocaleDateString("pt-BR")
    const reg: ReuniaoRemarcacao = {
      dataAnterior: r.data, horarioAnterior: r.horario,
      dataNova: rmDataNova, horarioNovo: rmHorarioNovo,
      motivo: rmMotivo, registradoEm: hoje,
    }
    setReunioesState(prev => prev.map((r, i) => i !== remarcarIdx ? r : {
      ...r, data: rmDataNova, horario: rmHorarioNovo,
      remarcacoes: [...r.remarcacoes, reg], status: "agendada",
    }))
    setRemarcarIdx(null)
    toast({ title: "Reunião remarcada", description: "Histórico registrado.", variant: "info" })
  }

  const saveCancelar = () => {
    if (cancelarIdx === null) return
    const hoje = new Date().toLocaleDateString("pt-BR")
    setReunioesState(prev => prev.map((r, i) => i !== cancelarIdx ? r : {
      ...r, status: "cancelada",
      cancelamento: { motivo: clMotivo, responsavel: clResponsavel, registradoEm: hoje },
    }))
    setCancelarIdx(null)
    toast({ title: "Reunião cancelada", description: "Cancelamento registrado com justificativa.", variant: "info" })
  }

  // alias para manter compatibilidade com botão "Nova reunião"
  const addReuniao = openNovaReuniaoDialog

  // ── Filtros de reuniões ──────────────────────────────────────────
  const [reunioFiltros, setReuniaoFiltros] = useState<string[]>([])
  const toggleFiltro = (f: string) =>
    setReuniaoFiltros(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])
  const reunioesFiltradas = reunioFiltros.length === 0
    ? reunioesState
    : reunioesState.filter(r =>
        reunioFiltros.some(f => {
          if (f === "canceladas")  return r.status === "cancelada"
          if (f === "remarcadas")  return r.remarcacoes.length > 0
          if (f === "presenciais") return r.tipo === "presencial"
          if (f === "online")      return r.tipo === "online"
          if (f === "visitas")     return r.tipo === "visita"
          return false
        })
      )

  const googleCalendarUrl = (r: Reuniao) =>
    `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(r.titulo)}&details=${encodeURIComponent(`Participantes: ${r.participantes.join(", ")}`)}`

  const outlookCalendarUrl = (r: Reuniao) =>
    `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(r.titulo)}&body=${encodeURIComponent(`Participantes: ${r.participantes.join(", ")}`)}&path=/calendar/action/compose&rru=addevent`

  if (isNova) {
    return (
      <div className="p-5 flex flex-col items-center justify-center min-h-[400px] text-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center">
          <CalendarDays size={28} className="text-muted-foreground" />
        </div>
        <div className="space-y-1.5 max-w-xs">
          <p className="text-base font-semibold">Nenhum cronograma criado ainda</p>
          <p className="text-sm text-muted-foreground">
            Este projeto foi iniciado agora. Crie o primeiro projeto e defina as fases e atividades do cronograma.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline">
            <FileText size={13} /> Usar modelo padrão
          </Button>
          <Button size="sm">
            <Plus size={13} /> Criar do zero
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Comece criando um projeto na aba <span className="font-semibold">Projeto</span> e depois volte aqui para montar o cronograma.
        </p>
      </div>
    )
  }

  const isTipoDocumentos = empresaAtual?.tipoDocumentos === true

  const fasesPlano: FasePlano[] = isTipoDocumentos
    ? fasesDocumentos.map((f) => ({
        numero: f.numero, nome: f.nome, status: f.status,
        entregas: f.entregas.map((e) => ({ nome: e.nome, tipo: e.tipo, status: e.status })),
      }))
    : [
        { numero: 1, nome: "Diagnóstico", status: "concluido",
          entregas: [
            { nome: "Diagnóstico de Governança Corporativa", tipo: "documento" as const, status: "concluido" as const },
            { nome: "Ata — Alinhamento de Expectativas", tipo: "ata" as const, status: "concluido" as const },
          ],
        },
        { numero: 2, nome: "Instrumentos da Governança", status: "em_andamento",
          entregas: [
            { nome: "PDGC — Protocolo Geral de Governança", tipo: "assinatura" as const, status: "aguardando_assinatura" as const },
            { nome: "Regimento Interno do CAD", tipo: "documento" as const, status: "em_andamento" as const },
          ],
        },
        { numero: 3, nome: "Conselho de Administração", status: "pendente",
          entregas: [
            { nome: "Sumário Executivo e Calendário Anual", tipo: "documento" as const, status: "pendente" as const },
            { nome: "Agenda Anual do Conselho", tipo: "documento" as const, status: "pendente" as const },
          ],
        },
        { numero: 4, nome: "Sucessão", status: "pendente",
          entregas: [
            { nome: "Assessment e PDI dos Herdeiros", tipo: "documento" as const, status: "pendente" as const },
            { nome: "Ata — Modelagem do Processo Sucessório", tipo: "ata" as const, status: "pendente" as const },
          ],
        },
        { numero: 5, nome: "Acompanhamento", status: "pendente",
          entregas: [
            { nome: "Atas das Reuniões do Conselho", tipo: "ata" as const, status: "pendente" as const },
            { nome: "Relatório de Performance e Metas", tipo: "documento" as const, status: "pendente" as const },
          ],
        },
      ]

  const projetoAtivo = projetos?.find(p => p.id === projetoSelecionado) ?? projetos?.[0]

  return (
    <div className="p-5 space-y-4">
      {/* Seletor de projeto */}
      {projetos && projetos.length > 1 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-semibold text-muted-foreground shrink-0">Projeto:</span>
          {projetos.map(p => (
            <button
              key={p.id}
              onClick={() => setProjetoSelecionado(p.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 h-7 rounded-full text-xs font-medium border transition-all duration-150",
                projetoSelecionado === p.id
                  ? "text-white border-transparent shadow-sm"
                  : "bg-background text-muted-foreground border-border hover:border-foreground/30"
              )}
              style={projetoSelecionado === p.id ? { backgroundColor: p.cor, borderColor: p.cor } : {}}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: projetoSelecionado === p.id ? "rgba(255,255,255,0.6)" : p.cor }}
              />
              {p.nome}
            </button>
          ))}
        </div>
      )}

      {/* Fases e atividades */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">
              Cronograma{projetoAtivo ? ` — ${projetoAtivo.nome}` : ""}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Fases e atividades previstas — clique no círculo para concluir</p>
          </div>
          <button
            onClick={addFase}
            className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline shrink-0"
          >
            <Plus size={11} /> Nova fase
          </button>
        </div>

        {fases.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-xs text-muted-foreground">
              Nenhuma fase cadastrada. Clique em &quot;Nova fase&quot; para começar a montar o cronograma do zero.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {fases.map((fase) => {
              const concluidas = fase.atividades.filter(a => a.concluida).length
              const editingFase = editFase === fase.id
              return (
                <div key={fase.id} className="px-5 py-4">
                  <div className="flex items-center justify-between mb-3 gap-2">
                    {editingFase ? (
                      <Input
                        defaultValue={fase.nome}
                        className="h-7 text-xs font-semibold flex-1 max-w-xs"
                        autoFocus
                        onBlur={(ev) => { renameFase(fase.id, ev.target.value || fase.nome); setEditFase(null) }}
                      />
                    ) : (
                      <p className="text-xs font-semibold">{fase.nome}</p>
                    )}
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-muted-foreground whitespace-nowrap">{concluidas}/{fase.atividades.length} concluídas</span>
                      <button
                        onClick={() => addAtividade(fase.id)}
                        className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline"
                      >
                        <Plus size={11} /> Atividade
                      </button>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => setEditFase(editingFase ? null : fase.id)}
                            className={`p-1 rounded ${editingFase ? "bg-[#EEEDFE] text-[#534AB7]" : "text-neutral-400 hover:bg-[#EEEDFE] hover:text-[#534AB7]"}`}
                          >
                            <Pencil size={12} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>{editingFase ? "Concluir edição" : "Renomear fase"}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => removeFase(fase.id)}
                            className="p-1 rounded text-neutral-400 hover:bg-danger-bg hover:text-danger"
                          >
                            <Trash2 size={12} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Excluir fase</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {fase.atividades.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground pl-1">Nenhuma atividade nesta fase ainda.</p>
                  ) : (
                    <div className="space-y-1">
                      {fase.atividades.map((a) => {
                        const editing = editAtividade === a.id
                        const remarcandoEsta = remarcando === a.id
                        return (
                          <div
                            key={a.id}
                            className={`-mx-2 px-2 py-1.5 rounded-lg transition-colors ${editing || remarcandoEsta ? "bg-[#FAFAFA]" : "hover:bg-[#FAFAFA]"}`}
                          >
                            <div className="flex items-center gap-3">
                              <button onClick={() => toggleConcluida(fase.id, a.id)} className="shrink-0">
                                {a.concluida ? (
                                  <CheckCircle2 size={15} className="text-[#639922]" />
                                ) : (
                                  <Circle size={15} className="text-border" />
                                )}
                              </button>

                              {editing ? (
                                <Input
                                  defaultValue={a.nome}
                                  className="h-7 text-xs flex-1"
                                  autoFocus
                                  onBlur={(ev) => updateAtividade(fase.id, a.id, { nome: ev.target.value || a.nome })}
                                />
                              ) : (
                                <span className={`text-xs flex-1 ${a.concluida ? "text-foreground" : "text-muted-foreground"}`}>{a.nome}</span>
                              )}

                              {editing ? (
                                <>
                                  <Input
                                    defaultValue={a.inicio}
                                    placeholder="Início (dd/mm/aaaa)"
                                    className="h-7 text-xs w-32"
                                    onBlur={(ev) => updateAtividade(fase.id, a.id, { inicio: ev.target.value })}
                                  />
                                  <Input
                                    defaultValue={a.fim}
                                    placeholder="Fim (dd/mm/aaaa)"
                                    className="h-7 text-xs w-32"
                                    onBlur={(ev) => updateAtividade(fase.id, a.id, { fim: ev.target.value })}
                                  />
                                </>
                              ) : (
                                <span className="text-[11px] text-muted-foreground shrink-0 flex items-center gap-1 whitespace-nowrap">
                                  <CalendarDays size={11} /> {a.inicio || "—"} – {a.fim || "—"}
                                </span>
                              )}

                              {a.concluida && <Badge variant="green" className="text-[10px] shrink-0">Concluída</Badge>}

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    onClick={() => setEditAtividade(editing ? null : a.id)}
                                    className={`p-1 rounded shrink-0 ${editing ? "bg-[#EEEDFE] text-[#534AB7]" : "text-neutral-400 hover:bg-[#EEEDFE] hover:text-[#534AB7]"}`}
                                  >
                                    <Pencil size={12} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>{editing ? "Concluir edição" : "Editar atividade"}</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    onClick={() => setRemarcando(remarcandoEsta ? null : a.id)}
                                    className={`p-1 rounded shrink-0 ${remarcandoEsta ? "bg-amber-100 text-amber-700" : "text-neutral-400 hover:bg-amber-100 hover:text-amber-700"}`}
                                  >
                                    <Clock size={12} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>Remarcar / cancelar</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    onClick={() => setExcluindo({ faseId: fase.id, atividadeId: a.id })}
                                    className="p-1 rounded shrink-0 text-neutral-400 hover:bg-danger-bg hover:text-danger"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>Excluir atividade</TooltipContent>
                              </Tooltip>
                            </div>

                            {editing && (
                              <div className="pl-7 pt-2 space-y-2">
                                <div>
                                  <label className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1">
                                    <User size={10} /> Responsável
                                  </label>
                                  <select
                                    defaultValue={a.responsavel ? `${a.responsavel.nome}|${a.responsavel.tipo}` : ""}
                                    onChange={ev => updateAtividade(fase.id, a.id, { responsavel: parseResponsavel(ev.target.value) })}
                                    className="w-full h-7 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
                                  >
                                    <option value="">— Nenhum —</option>
                                    <optgroup label="Cliente">
                                      {USUARIOS_PLANO.filter(u => u.tipo === "cliente").map(u => (
                                        <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                                      ))}
                                    </optgroup>
                                    <optgroup label="Backoffice">
                                      {USUARIOS_PLANO.filter(u => u.tipo === "backoffice").map(u => (
                                        <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                                      ))}
                                    </optgroup>
                                  </select>
                                </div>
                                <div>
                                  <label className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1">
                                    <MessageSquare size={10} /> Comentário
                                  </label>
                                  <textarea
                                    defaultValue={a.comentario ?? ""}
                                    placeholder="Adicionar comentário..."
                                    className="w-full text-xs rounded-lg border border-border bg-card px-3 py-1.5 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                                    rows={2}
                                    onBlur={(ev) => updateAtividade(fase.id, a.id, { comentario: ev.target.value || undefined })}
                                  />
                                </div>
                                <div className="flex gap-2 pt-1">
                                  <Button
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={() => setEditAtividade(null)}
                                  >
                                    <CheckCircle2 size={12} /> Confirmar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() => setEditAtividade(null)}
                                  >
                                    Fechar
                                  </Button>
                                </div>
                              </div>
                            )}
                            {!editing && (a.responsavel || a.comentario) && (
                              <div className="pl-7 pt-1.5 flex flex-wrap items-start gap-2">
                                {a.responsavel && (
                                  <span className={cn(
                                    "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                                    a.responsavel.tipo === "cliente"
                                      ? "bg-orange-50 text-orange-700 border border-orange-200"
                                      : "bg-secondary text-muted-foreground"
                                  )}>
                                    <User size={9} /> {a.responsavel.nome}
                                    {a.responsavel.tipo === "cliente" && <span className="opacity-60">· Cliente</span>}
                                  </span>
                                )}
                                {a.comentario && (
                                  <div className="flex items-start gap-1.5">
                                    <MessageSquare size={11} className="text-muted-foreground shrink-0 mt-0.5" />
                                    <p className="text-[11px] text-muted-foreground leading-relaxed">{a.comentario}</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {remarcandoEsta && (
                              <RemarcarForm
                                inicio={a.inicio}
                                fim={a.fim}
                                onCancel={() => setRemarcando(null)}
                                onConfirm={(novoInicio, novoFim, motivo) => confirmarRemarcacao(fase.id, a.id, novoInicio, novoFim, motivo)}
                              />
                            )}

                            {a.adendos.length > 0 && (
                              <div className="pl-7 pt-1.5 space-y-1">
                                {a.adendos.map((ad, ai) => (
                                  <div key={ai} className="flex items-center gap-1.5 text-[10px] text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-2 py-1 w-fit">
                                    <Clock size={10} />
                                    <span>
                                      Adendo — previsto inicialmente: {ad.inicio || "—"} – {ad.fim || "—"}{ad.motivo ? ` · ${ad.motivo}` : ""}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!excluindo}
        onOpenChange={(v) => !v && setExcluindo(null)}
        title="Excluir atividade?"
        description="Essa ação não pode ser desfeita."
        confirmLabel="Excluir"
        variant="destructive"
        onConfirm={() => excluindo && removeAtividade(excluindo.faseId, excluindo.atividadeId)}
      />

      {/* ── Dialogs de Reunião ───────────────────────────────────── */}

      {/* Dialog: Nova / Editar Reunião */}
      <Dialog open={reuniaoDialogOpen} onOpenChange={open => !open && setReuniaoDialogOpen(false)}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm">
              {reuniaoDialogEditIdx !== null ? "Editar reunião" : "Nova reunião"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Título *</label>
              <Input value={rdTitulo} onChange={e => setRdTitulo(e.target.value)} placeholder="Nome da reunião..." className="h-8 text-xs" autoFocus />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Data</label>
                <Input type="date" value={rdData} onChange={e => setRdData(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Horário</label>
                <Input type="time" value={rdHorario} onChange={e => setRdHorario(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Formato</label>
              <div className="flex gap-2">
                {(["online", "presencial", "visita"] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRdTipo(t)}
                    className={cn(
                      "flex-1 h-8 rounded-lg border text-xs font-medium transition-all",
                      rdTipo === t
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {t === "online" ? "🌐 Online" : t === "presencial" ? "🏢 Presencial" : "📍 Visita"}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Participantes</label>
              {rdParticipantes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {rdParticipantes.map((p, pi) => (
                    <span key={pi} className="inline-flex items-center gap-1 text-[11px] bg-secondary rounded-full px-2.5 py-0.5">
                      {p}
                      <button
                        type="button"
                        onClick={() => setRdParticipantes(prev => prev.filter((_, j) => j !== pi))}
                        className="text-muted-foreground hover:text-foreground ml-0.5 font-bold"
                      >×</button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  value={rdParticipanteInput}
                  onChange={e => setRdParticipanteInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addParticipante() } }}
                  placeholder="Nome do participante... Enter para adicionar"
                  className="h-8 text-xs flex-1"
                />
                <Button type="button" size="sm" variant="outline" className="h-8 px-3" disabled={!rdParticipanteInput.trim()} onClick={addParticipante}>
                  <Plus size={12} />
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Vincular atividade do cronograma (opcional)</label>
              <select
                value={rdAtividade}
                onChange={e => setRdAtividade(e.target.value)}
                className="w-full h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">— Nenhuma —</option>
                {fases.flatMap(fase => fase.atividades.map(a => (
                  <option key={`${fase.id}::${a.id}`} value={`${fase.id}::${a.id}`}>
                    {fase.nome} · {a.nome}
                  </option>
                )))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReuniaoDialogOpen(false)}>Cancelar</Button>
            <Button size="sm" disabled={!rdTitulo.trim()} onClick={saveReuniaoDialog}>
              {reuniaoDialogEditIdx !== null ? "Salvar alterações" : <><Plus size={12} /> Criar reunião</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Remarcar */}
      <Dialog open={remarcarIdx !== null} onOpenChange={open => !open && setRemarcarIdx(null)}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="text-sm">Remarcar reunião</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            {remarcarIdx !== null && reunioesState[remarcarIdx] && (
              <div className="text-[11px] text-muted-foreground bg-secondary rounded-lg px-3 py-2">
                Data atual: <span className="font-medium">{reunioesState[remarcarIdx].data || "—"}{reunioesState[remarcarIdx].horario ? ` às ${reunioesState[remarcarIdx].horario}` : ""}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Nova data</label>
                <Input type="date" value={rmDataNova} onChange={e => setRmDataNova(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Novo horário</label>
                <Input type="time" value={rmHorarioNovo} onChange={e => setRmHorarioNovo(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Motivo da remarcação *</label>
              <textarea
                value={rmMotivo}
                onChange={e => setRmMotivo(e.target.value)}
                placeholder="Descreva o motivo..."
                className="w-full text-xs rounded-lg border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                rows={2}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRemarcarIdx(null)}>Cancelar</Button>
            <Button size="sm" disabled={!rmMotivo.trim()} onClick={saveRemarcar}>
              <Clock size={12} /> Confirmar remarcação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Cancelar */}
      <Dialog open={cancelarIdx !== null} onOpenChange={open => !open && setCancelarIdx(null)}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="text-sm">Cancelar reunião</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Cancelado por</label>
              <div className="flex gap-2">
                {(["cliente", "gonext"] as const).map(resp => (
                  <button
                    key={resp}
                    type="button"
                    onClick={() => setClResponsavel(resp)}
                    className={cn(
                      "flex-1 h-9 rounded-lg border text-xs font-semibold transition-all",
                      clResponsavel === resp
                        ? "border-danger bg-danger-bg text-danger"
                        : "border-border text-muted-foreground hover:border-danger/40"
                    )}
                  >
                    {resp === "cliente" ? "Cliente" : "GoNext"}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Justificativa *</label>
              <textarea
                value={clMotivo}
                onChange={e => setClMotivo(e.target.value)}
                placeholder="Descreva o motivo do cancelamento..."
                className="w-full text-xs rounded-lg border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                rows={2}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCancelarIdx(null)}>Voltar</Button>
            <Button size="sm" variant="destructive" disabled={!clMotivo.trim()} onClick={saveCancelar}>
              <XCircle size={12} /> Confirmar cancelamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Reuniões e Visitas ──────────────────────────────────────── */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Reuniões e Visitas</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Registro de reuniões, histórico de remarcações e cancelamentos</p>
          </div>
          <button onClick={addReuniao} className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline shrink-0">
            <Plus size={11} /> Nova reunião
          </button>
        </div>

        {/* Filtros */}
        {reunioesState.length > 0 && (
          <div className="px-5 py-2.5 flex flex-wrap items-center gap-1.5 border-b border-border/60 bg-muted/20">
            <span className="text-[10px] text-muted-foreground font-medium shrink-0">Filtrar:</span>
            {FILTROS_REUNIAO.map(f => (
              <button
                key={f.id}
                onClick={() => toggleFiltro(f.id)}
                className={cn(
                  "text-[10px] font-medium px-2 py-0.5 rounded-full border transition-colors",
                  reunioFiltros.includes(f.id)
                    ? "bg-[#534AB7] border-[#534AB7] text-white"
                    : "border-border text-muted-foreground hover:border-[#534AB7]/40 hover:text-[#534AB7]"
                )}
              >
                {f.label}
              </button>
            ))}
            {reunioFiltros.length > 0 && (
              <button
                onClick={() => setReuniaoFiltros([])}
                className="text-[10px] text-muted-foreground hover:text-foreground underline ml-1"
              >
                Limpar
              </button>
            )}
          </div>
        )}

        {reunioesState.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-xs text-muted-foreground">Nenhuma reunião cadastrada.</p>
          </div>
        ) : reunioesFiltradas.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-xs text-muted-foreground">Nenhuma reunião corresponde aos filtros selecionados.</p>
            <button onClick={() => setReuniaoFiltros([])} className="text-xs text-[#534AB7] font-medium mt-1 hover:underline">
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {reunioesFiltradas.map((r, i) => {
              // Map back to original index for state updates
              const originalIdx = reunioesState.indexOf(r)
              const isCancelada = r.status === "cancelada"
              const isRealizada = r.status === "realizada"

              // Atividade vinculada
              let atividadeNome: string | undefined
              if (r.atividadeVinculadaId) {
                const [faseId, atividadeId] = r.atividadeVinculadaId.split("::")
                const fase = fases.find(f => f.id === faseId)
                const atv = fase?.atividades.find(a => a.id === atividadeId)
                if (atv) atividadeNome = `${fase?.nome} · ${atv.nome}`
              }

              return (
                <div key={i} className={cn("px-5 py-4 space-y-2.5", isCancelada && "opacity-60")}>
                  {/* Header */}
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                      r.tipo === "online" ? "bg-blue-50" : r.tipo === "presencial" ? "bg-purple-50" : "bg-green-50"
                    )}>
                      {r.tipo === "online"
                        ? <Video size={15} className="text-blue-600" />
                        : r.tipo === "visita"
                        ? <MapPin size={15} className="text-green-600" />
                        : <Users size={15} className="text-purple-600" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <p className="text-xs font-semibold">{r.titulo}</p>
                        {isCancelada ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-danger-bg text-danger border border-danger/20">
                            <XCircle size={9} /> Cancelada · {r.cancelamento?.responsavel === "cliente" ? "Cliente" : "GoNext"}
                          </span>
                        ) : isRealizada ? (
                          <Badge variant="green" className="text-[10px]">Realizada</Badge>
                        ) : (
                          <Badge variant="amber" className="text-[10px]">
                            {r.remarcacoes.length > 0 ? "Remarcada" : "Agendada"}
                          </Badge>
                        )}
                        <span className={cn(
                          "text-[10px] font-medium px-1.5 py-0.5 rounded-md",
                          r.tipo === "online" ? "bg-blue-50 text-blue-700" : r.tipo === "presencial" ? "bg-purple-50 text-purple-700" : "bg-green-50 text-green-700"
                        )}>
                          {r.tipo === "online" ? "Online" : r.tipo === "presencial" ? "Presencial" : "Visita"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <CalendarDays size={10} />
                        {r.data ? `${r.data}${r.horario ? ` às ${r.horario}` : ""}` : "Data não definida"}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      {!isCancelada && !isRealizada && (
                        <>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button onClick={() => openRemarcar(originalIdx)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-amber-50 hover:text-amber-700 transition-colors">
                                <Clock size={13} />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>Remarcar</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                onClick={() => { setCancelarIdx(originalIdx); setClMotivo(""); setClResponsavel("cliente") }}
                                className="p-1.5 rounded-lg text-muted-foreground hover:bg-danger-bg hover:text-danger transition-colors"
                              >
                                <XCircle size={13} />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>Cancelar reunião</TooltipContent>
                          </Tooltip>
                        </>
                      )}
                      {isRealizada && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => { updateReuniao(originalIdx, { documento: prompt("Link da gravação / transcrição / ata:") ?? undefined }) }}
                              className="p-1.5 rounded-lg text-muted-foreground hover:bg-secondary transition-colors"
                            >
                              <Paperclip size={13} />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Adicionar material</TooltipContent>
                        </Tooltip>
                      )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button onClick={() => openEditReuniaoDialog(originalIdx)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-[#EEEDFE] hover:text-[#534AB7] transition-colors">
                            <Pencil size={13} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Editar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button onClick={() => removeReuniao(originalIdx)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-danger-bg hover:text-danger transition-colors">
                            <Trash2 size={13} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Excluir</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Participantes */}
                  {r.participantes.length > 0 && (
                    <div className="pl-12 flex flex-wrap gap-1.5">
                      {r.participantes.map((p, pi) => (
                        <span key={pi} className="inline-flex items-center gap-1 text-[10px] bg-secondary rounded-full px-2.5 py-0.5 text-muted-foreground">
                          <UserCircle size={9} /> {p}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Atividade vinculada */}
                  {atividadeNome && (
                    <div className="pl-12">
                      <span className="inline-flex items-center gap-1 text-[10px] text-primary rounded-full px-2.5 py-0.5 border border-primary/20 bg-primary/5">
                        <Link2 size={9} /> {atividadeNome}
                      </span>
                    </div>
                  )}

                  {/* Cancelamento */}
                  {r.cancelamento && (
                    <div className="pl-12 rounded-lg bg-danger-bg border border-danger/20 px-3 py-2 text-[11px] text-danger space-y-0.5">
                      <p className="font-semibold">
                        Cancelado por {r.cancelamento.responsavel === "cliente" ? "Cliente" : "GoNext"} · {r.cancelamento.registradoEm}
                      </p>
                      <p className="text-danger/80">{r.cancelamento.motivo}</p>
                    </div>
                  )}

                  {/* Histórico de remarcações */}
                  {r.remarcacoes.length > 0 && (
                    <div className="pl-12 space-y-1.5">
                      {r.remarcacoes.map((rm, ri) => (
                        <div key={ri} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                          <div className="flex items-center gap-1 font-semibold mb-0.5">
                            <Clock size={9} /> Remarcado em {rm.registradoEm}
                          </div>
                          <p>
                            {rm.dataAnterior || "—"}{rm.horarioAnterior ? ` ${rm.horarioAnterior}` : ""}
                            {" → "}
                            {rm.dataNova || "—"}{rm.horarioNovo ? ` ${rm.horarioNovo}` : ""}
                          </p>
                          {rm.motivo && <p className="mt-0.5 italic">&ldquo;{rm.motivo}&rdquo;</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Material — realizada */}
                  {isRealizada && (
                    <div className="pl-12">
                      {r.documento ? (
                        <a href={r.documento} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-[11px] text-[#534AB7] hover:underline w-fit">
                          <Paperclip size={11} /> Ver gravação / transcrição / ata
                        </a>
                      ) : (
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                          <Paperclip size={11} /> Nenhum material vinculado
                        </span>
                      )}
                    </div>
                  )}

                  {/* Calendário — agendada */}
                  {!isRealizada && !isCancelada && (
                    <div className="pl-12 flex flex-wrap items-center gap-2">
                      <a href={googleCalendarUrl(r)} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] font-semibold border border-border rounded-md px-2 py-1 hover:bg-accent/30 transition-colors">
                        <CalendarDays size={11} /> Google Calendar
                      </a>
                      <a href={outlookCalendarUrl(r)} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] font-semibold border border-border rounded-md px-2 py-1 hover:bg-accent/30 transition-colors">
                        <CalendarDays size={11} /> Outlook
                      </a>
                      {r.notificado ? (
                        <Badge variant="green" className="text-[10px]"><Bell size={10} /> Participantes notificados</Badge>
                      ) : r.participantes.length > 0 ? (
                        <button onClick={() => updateReuniao(originalIdx, { notificado: true })}
                          className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline">
                          <Bell size={11} /> Notificar participantes
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}

