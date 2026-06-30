"use client"
import { useState, useEffect, type FormEvent } from "react"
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
import {
  Plus, CheckCircle2, Clock, Paperclip, Calendar, Users,
  LayoutGrid, ChevronDown, ChevronRight, GripVertical, UserCircle,
  Pencil, Trash2, Eye, PenLine, ScrollText, Upload, FolderOpen,
  Folder, AlertTriangle, X, XCircle, MessageSquare, ListChecks, User, FileText,
  Send, Bell, Mail, MessageCircle, AlertCircle, Check, History, ArrowRight,
  Ban, UserX, RefreshCw, TrendingUp,
} from "lucide-react"
import {
  type Atividade, type Adendo, type Fase, acoesNecessarias, segmentosAtividade,
  fasesIniciais, parseDataBR, ATIVIDADE_STATUS_LABEL,
} from "@/lib/cronograma"
import {
  fasesDocumentos, usuariosIniciais, initials, reunioes,
  ENTREGA_TIPO_LABEL, ENTREGA_STATUS_LABEL, statusBar, statusLabel, statusVariant,
  CONSULTORES_INFO,
} from "./_data"
import type { Assinante } from "./_data"
import {
  useKanban, KANBAN_COLS_INITIAL, USUARIOS_PLANO, FASE_CORES, TIPO_LABEL,
  parseResponsavel, isCronoCard, buildKanbanCards,
} from "./_kanban-context"
import type { KanbanCard, KanbanCol, EstadoCard, KanbanComentario, KanbanSubtarefa, KanbanDocAnexo, DataAlteracao, HistoricoAcao } from "./_kanban-context"
import { syncAtividadeCliente } from "@/lib/atividades-cliente-store"

export function KanbanPlano({ initialCardId }: { initialCardId?: string | null }) {
  const { toast } = useToast()
  const { cards, setCards, cols, setCols, cronogramaFases, setCronogramaFases } = useKanban()

  const [selectedId, setSelectedId]               = useState<string | null>(null)
  const [panelTab, setPanelTab]                   = useState<"detalhes" | "documentos" | "comentarios" | "subtarefas">("documentos")
  const [filterFase, setFilterFase]               = useState<number | null>(null)
  const [novoComentario, setNovoComentario]       = useState("")
  const [novaSubtarefa, setNovaSubtarefa]         = useState("")

  // ── Novo card ────────────────────────────────────────────────────
  const [newCardColId, setNewCardColId]           = useState<string | null>(null)
  const [newCardTitulo, setNewCardTitulo]         = useState("")
  const [newCardFase, setNewCardFase]             = useState(fasesDocumentos[0]?.numero ?? 1)
  const [newCardTipo, setNewCardTipo]             = useState<KanbanCard["tipo"]>("atividade")
  const [newCardData, setNewCardData]             = useState("")
  const [newCardResponsaveis, setNewCardResponsaveis] = useState<{ nome: string; tipo: "cliente" | "backoffice" }[]>([])
  const [newCardRespInput, setNewCardRespInput]   = useState("")

  // ── Editar card ──────────────────────────────────────────────────
  const [editCardId, setEditCardId]               = useState<string | null>(null)
  const [editCardTitulo, setEditCardTitulo]       = useState("")
  const [editCardData, setEditCardData]           = useState("")
  const [editCardResponsaveis, setEditCardResponsaveis] = useState<{ nome: string; tipo: "cliente" | "backoffice" }[]>([])
  const [editCardRespInput, setEditCardRespInput] = useState("")
  const [editCardDataAnterior, setEditCardDataAnterior] = useState("")
  const [editCardMotivo, setEditCardMotivo]       = useState("")
  const [editCardEstado, setEditCardEstado]       = useState<EstadoCard | "">("")
  const [editCardJustificativa, setEditCardJustificativa] = useState("")
  const [editCardNovaDataRemarcada, setEditCardNovaDataRemarcada] = useState("")
  const [editCardEstadoRegistrado, setEditCardEstadoRegistrado] = useState(false)
  const [editCardConsultor, setEditCardConsultor] = useState(false)
  const [editCardConsultores, setEditCardConsultores] = useState<string[]>([])

  // ── Edição inline de entradas do histórico ───────────────────────
  const [editingHistId, setEditingHistId]                   = useState<string | null>(null)
  const [editingHistJustificativa, setEditingHistJustificativa] = useState("")
  const [editingHistDataNova, setEditingHistDataNova]       = useState("")

  // ── Painel lateral: add rápido de responsável ────────────────────
  const [panelRespInput, setPanelRespInput]       = useState("")

  // ── Novo status ──────────────────────────────────────────────────
  const [newStatusOpen, setNewStatusOpen]         = useState(false)
  const [newStatusLabel, setNewStatusLabel]       = useState("")
  const [newStatusColor, setNewStatusColor]       = useState("#8B5CF6")

  const [dragCardId,  setDragCardId]  = useState<string | null>(null)
  const [dragOverCol, setDragOverCol] = useState<string | null>(null)

  // Cards derivados do Cronograma (prefixo "crono::") — definidos antes do useEffect
  const cronoCards: KanbanCard[] = cronogramaFases.flatMap((fase, idx) =>
    fase.atividades.map(a => ({
      id: `crono::${fase.id}::${a.id}`,
      titulo: a.nome,
      fase: fase.nome,
      faseNum: idx + 1,
      tipo: "atividade" as const,
      status: a.concluida ? "concluido" : "pendente",
      dataEntrega: a.fim || undefined,
      comentarios: [],
      subtarefas: [],
      documentos: [],
      responsaveis: a.responsavel ? [a.responsavel] : [],
      dataAlteracoes: [],
      adendos: a.adendos,
    }))
  )

  const allCards = [...cards, ...cronoCards]

  const selected = selectedId ? allCards.find(c => c.id === selectedId) ?? null : null

  const isCronoCard = (id: string) => id.startsWith("crono::")

  // openEditCard — definido antes do useEffect para evitar referência antes da declaração
  const openEditCard = (card: KanbanCard) => {
    setEditCardId(card.id)
    setEditCardTitulo(card.titulo)
    setEditCardData(card.dataEntrega ?? "")
    setEditCardDataAnterior(card.dataEntrega ?? "")
    setEditCardResponsaveis(card.responsaveis ? [...card.responsaveis] : card.responsavel ? [card.responsavel] : [])
    setEditCardRespInput("")
    setEditCardMotivo("")
    setEditCardEstado(card.estado ?? "")
    setEditCardJustificativa("")
    setEditCardNovaDataRemarcada(card.dataEntrega ?? "")
    // Estado considerado "já registrado" se há um entry no histórico com esse estado
    const precisaRegistro: Array<EstadoCard | undefined> = ["remarcado", "cancelado_cliente", "cancelado_gonext"]
    setEditCardEstadoRegistrado(
      precisaRegistro.includes(card.estado) &&
      (card.historico ?? []).some(h => h.estado === card.estado)
    )
    setEditingHistId(null)
    const vinculados = card.consultoresVinculados ?? (card.consultorEnvolvido ? [] : [])
    setEditCardConsultores(vinculados)
    setEditCardConsultor(vinculados.length > 0)
  }

  // Auto-abrir card via URL param (vindo do dashboard)
  useEffect(() => {
    if (!initialCardId) return
    const card = allCards.find(c => c.id === initialCardId)
    if (!card) return
    setSelectedId(initialCardId)
    setPanelTab("detalhes")
    openEditCard(card)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCardId])

  const updateCard = (id: string, patch: Partial<KanbanCard>) => {
    if (isCronoCard(id)) return // crono cards são read-only nos campos (status via moveCard)
    setCards(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c))
  }

  const updateCronoCardExtra = (id: string, patch: Partial<KanbanCard>) => {
    // Para comentários, subtarefas e documentos de cards de cronograma
    // guardamos em cards (com o mesmo id) para não poluir cronogramaFases
    setCards(prev => {
      const exists = prev.find(c => c.id === id)
      if (exists) return prev.map(c => c.id === id ? { ...c, ...patch } : c)
      // Cria uma entrada "extra" apenas com os dados mutáveis do painel
      const base = cronoCards.find(c => c.id === id)
      if (!base) return prev
      return [...prev, { ...base, ...patch }]
    })
  }

  const moveCard = (id: string, newStatus: string) => {
    if (isCronoCard(id)) {
      // Sincroniza de volta para cronogramaFases
      const [, faseId, atividadeId] = id.split("::")
      setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : {
        ...f,
        atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, concluida: newStatus === "concluido" }),
      }))
    } else {
      setCards(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c))
    }
    const col = cols.find(c => c.id === newStatus)
    toast({ title: "Status atualizado", description: `Movido para "${col?.label}"` })
  }

  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    setDragCardId(cardId)
    e.dataTransfer.effectAllowed = "move"
    // Pequeno delay para o ghost ficar bom
    setTimeout(() => setDragCardId(cardId), 0)
  }

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDragOverCol(colId)
  }

  const handleDrop = (e: React.DragEvent, colId: string) => {
    e.preventDefault()
    if (dragCardId && dragCardId !== colId) {
      const card = cards.find(c => c.id === dragCardId)
      if (card && card.status !== colId) {
        moveCard(dragCardId, colId)
      }
    }
    setDragCardId(null)
    setDragOverCol(null)
  }

  const handleDragEnd = () => {
    setDragCardId(null)
    setDragOverCol(null)
  }

  const addCard = () => {
    if (!newCardColId || !newCardTitulo.trim()) return
    const fase = fasesDocumentos.find(f => f.numero === newCardFase)
    const newCard: KanbanCard = {
      id: `card-${Date.now()}`,
      titulo: newCardTitulo.trim(),
      fase: fase?.nome ?? "",
      faseNum: newCardFase,
      tipo: newCardTipo,
      status: newCardColId,
      dataEntrega: newCardData || undefined,
      comentarios: [],
      subtarefas: [],
      documentos: [],
      responsaveis: [...newCardResponsaveis],
      dataAlteracoes: [],
    }
    setCards(prev => [...prev, newCard])
    setNewCardColId(null)
    setNewCardTitulo("")
    setNewCardData("")
    setNewCardResponsaveis([])
    setNewCardRespInput("")
    toast({ title: "Tarefa criada" })
  }

  const saveEditCard = () => {
    if (!editCardId) return
    const card = allCards.find(c => c.id === editCardId)
    if (!card) return
    const dateChanged = editCardData !== editCardDataAnterior

    // Validate mandatory justification — only if not already registered via "Registrar" button
    const estadosComJustificativa: Array<EstadoCard | ""> = ["cancelado_cliente", "cancelado_gonext", "remarcado"]
    if (estadosComJustificativa.includes(editCardEstado) && !editCardEstadoRegistrado) {
      if (!editCardJustificativa.trim()) {
        toast({ title: "Justificativa obrigatória", description: "Clique em 'Registrar' antes de salvar.", variant: "error" })
        return
      }
      if (editCardEstado === "remarcado" && !editCardNovaDataRemarcada) {
        toast({ title: "Nova data obrigatória", description: "Informe a nova data prevista para a remarcação.", variant: "error" })
        return
      }
    }

    const now = new Date()
    const hora = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    const today = now.toLocaleDateString("pt-BR")

    // Build audit history entries
    const novasAcoes: HistoricoAcao[] = []
    const actor = editCardResponsaveis.find(r => r.tipo === "backoffice")?.nome
      ?? editCardResponsaveis[0]?.nome
      ?? "Backoffice GoNext"

    const ESTADO_LABELS: Record<string, string> = {
      andamento: "Em andamento", concluido: "Concluído",
      cancelado_cliente: "Cancelado pelo Cliente", cancelado_gonext: "Cancelado pela GoNext",
      remarcado: "Remarcado",
    }

    if (editCardEstado && editCardEstado !== (card.estado ?? "")) {
      let descricao = ""
      if (editCardEstado === "remarcado") {
        const dataDestino = editCardNovaDataRemarcada
          ? new Date(editCardNovaDataRemarcada).toLocaleDateString("pt-BR")
          : ""
        descricao = `${actor} remarcou a atividade em ${today} às ${hora}`
          + (dataDestino ? `, alterando a data para ${dataDestino}` : "")
          + (editCardJustificativa ? `. Justificativa: ${editCardJustificativa}` : "")
      } else if (editCardEstado === "cancelado_cliente" || editCardEstado === "cancelado_gonext") {
        const quem = editCardEstado === "cancelado_cliente" ? "pelo Cliente" : "pela GoNext"
        descricao = `${actor} cancelou a atividade ${quem} em ${today} às ${hora}`
          + (editCardJustificativa ? `. Justificativa: ${editCardJustificativa}` : "")
      } else {
        descricao = `${actor} marcou como "${ESTADO_LABELS[editCardEstado]}" em ${today} às ${hora}`
      }
      novasAcoes.push({
        id: `hist-${Date.now()}-status`,
        tipo: "status",
        descricao,
        usuario: actor,
        data: today,
        hora,
        estado: editCardEstado as EstadoCard,
        justificativa: editCardJustificativa.trim() || undefined,
        dataAnterior: editCardEstado === "remarcado" ? (card.dataEntrega ?? undefined) : undefined,
        dataNova: editCardEstado === "remarcado" && editCardNovaDataRemarcada
          ? new Date(editCardNovaDataRemarcada).toLocaleDateString("pt-BR") : undefined,
      })
    }

    if (dateChanged && editCardDataAnterior && !isCronoCard(editCardId)) {
      novasAcoes.push({
        id: `hist-${Date.now()}-prazo`,
        tipo: "prazo",
        descricao: `${actor} alterou o prazo de ${editCardDataAnterior} para ${editCardData || "sem data"} em ${today} às ${hora}`,
        usuario: actor,
        data: today,
        hora,
        dataAnterior: editCardDataAnterior,
        dataNova: editCardData || undefined,
      })
    }

    if (isCronoCard(editCardId)) {
      const [, faseId, atividadeId] = editCardId.split("::")
      setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : ({
        ...f,
        atividades: f.atividades.map(a => {
          if (a.id !== atividadeId) return a
          const patch: Partial<Atividade> = {
            nome: editCardTitulo.trim() || a.nome,
            responsavel: editCardResponsaveis[0] ?? undefined,
          }
          if (dateChanged && editCardData) {
            patch.fim = editCardData
            if (editCardDataAnterior) {
              patch.adendos = [...a.adendos, {
                inicio: a.inicio,
                fim: editCardDataAnterior,
                motivo: editCardMotivo || "Remarcado",
                data: today,
              }]
            }
          }
          return { ...a, ...patch }
        }),
      })))
    } else {
      // For remarcado, use the explicitly provided new date if given
      const dataEntregaFinal = editCardEstado === "remarcado" && editCardNovaDataRemarcada
        ? new Date(editCardNovaDataRemarcada).toLocaleDateString("pt-BR")
        : (editCardData || undefined)

      const patch: Partial<KanbanCard> = {
        titulo: editCardTitulo.trim() || card.titulo,
        responsaveis: editCardResponsaveis,
        dataEntrega: dataEntregaFinal,
        estado: (editCardEstado as EstadoCard) || undefined,
        consultoresVinculados: editCardConsultores,
        consultorEnvolvido: editCardConsultores.length > 0,
        notificacaoConsultor: editCardConsultores.length > 0
          ? (card.notificacaoConsultor ?? { canais: ["email" as const, "whatsapp" as const], status: "nao_enviado" as const })
          : undefined,
      }
      if (dateChanged && editCardDataAnterior) {
        patch.dataAlteracoes = [...(card.dataAlteracoes ?? []), {
          dataAnterior: editCardDataAnterior,
          dataNova: editCardData,
          motivo: editCardMotivo || (editCardJustificativa.trim()) || "Remarcado",
          data: today,
        }]
      }
      if (novasAcoes.length > 0) {
        patch.historico = [...(card.historico ?? []), ...novasAcoes]
      }
      updateCard(editCardId, patch)

      // Sync to client view for each "cliente" responsável
      const clienteResps = editCardResponsaveis.filter(r => r.tipo === "cliente")
      if (clienteResps.length > 0) {
        const updatedCard = { ...card, ...patch }
        clienteResps.forEach(r => {
          syncAtividadeCliente(
            {
              id: updatedCard.id,
              titulo: updatedCard.titulo,
              fase: updatedCard.fase,
              tipo: updatedCard.tipo,
              status: updatedCard.status,
              dataEntrega: updatedCard.dataEntrega,
              documentos: updatedCard.documentos,
            },
            r.nome,
            // backoffice name — use first backoffice responsável or fallback
            editCardResponsaveis.find(r2 => r2.tipo === "backoffice")?.nome ?? "Backoffice GoNext",
          )
        })
        toast({
          title: "Cliente notificado",
          description: `${clienteResps.map(r => r.nome.split(" ")[0]).join(", ")} recebeu notificação por e-mail e WhatsApp.`,
          variant: "success",
        })
      } else {
        toast({ title: "Tarefa atualizada", variant: "info" })
      }
    }

    setEditCardId(null)
    setSelectedId(null)
  }

  // ── Registrar estado (cancelado / remarcado) imediatamente no card ──
  const handleRegistrarEstado = () => {
    if (!editCardId || !editCardEstado) return
    const card = allCards.find(c => c.id === editCardId)
    if (!card) return

    if (!editCardJustificativa.trim()) {
      toast({ title: "Justificativa obrigatória", description: "Preencha o motivo para registrar.", variant: "error" })
      return
    }
    if (editCardEstado === "remarcado" && !editCardNovaDataRemarcada) {
      toast({ title: "Nova data obrigatória", description: "Informe a nova data prevista.", variant: "error" })
      return
    }

    const now = new Date()
    const hora = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    const today = now.toLocaleDateString("pt-BR")
    const actor = editCardResponsaveis.find(r => r.tipo === "backoffice")?.nome ?? "Backoffice GoNext"

    let descricao = ""
    const dataDestino = editCardNovaDataRemarcada
      ? new Date(editCardNovaDataRemarcada).toLocaleDateString("pt-BR") : ""

    if (editCardEstado === "remarcado") {
      descricao = `${actor} remarcou a atividade em ${today} às ${hora}`
        + (dataDestino ? `, alterando a data para ${dataDestino}` : "")
        + `. Justificativa: ${editCardJustificativa.trim()}`
    } else if (editCardEstado === "cancelado_cliente") {
      descricao = `${actor} cancelou a atividade pelo Cliente em ${today} às ${hora}. Justificativa: ${editCardJustificativa.trim()}`
    } else {
      descricao = `${actor} cancelou a atividade pela GoNext em ${today} às ${hora}. Justificativa: ${editCardJustificativa.trim()}`
    }

    const novaAcao: HistoricoAcao = {
      id: `hist-${Date.now()}-status`,
      tipo: "status",
      descricao,
      usuario: actor,
      data: today,
      hora,
      estado: editCardEstado as EstadoCard,
      justificativa: editCardJustificativa.trim(),
      dataAnterior: editCardEstado === "remarcado" ? (card.dataEntrega ?? undefined) : undefined,
      dataNova: editCardEstado === "remarcado" ? dataDestino || undefined : undefined,
    }

    updateCard(editCardId, {
      estado: editCardEstado as EstadoCard,
      dataEntrega: editCardEstado === "remarcado" && dataDestino ? dataDestino : card.dataEntrega,
      historico: [...(card.historico ?? []), novaAcao],
    })

    setEditCardEstadoRegistrado(true)
    toast({ title: "Registrado no histórico", variant: "success" })
  }

  // ── Salvar edição de uma entrada do histórico ────────────────────
  const handleSalvarEdicaoHist = () => {
    if (!editCardId || !editingHistId) return
    const card = allCards.find(c => c.id === editCardId)
    if (!card) return

    updateCard(editCardId, {
      historico: (card.historico ?? []).map(h => {
        if (h.id !== editingHistId) return h
        const dataNovaFmt = editingHistDataNova
          ? new Date(editingHistDataNova).toLocaleDateString("pt-BR") : h.dataNova
        const just = editingHistJustificativa.trim() || h.justificativa || ""
        // Rebuild descrição mantendo o prefixo de autor/data, atualizando justificativa e data
        let newDesc = h.descricao
        if (h.estado === "remarcado" && dataNovaFmt && dataNovaFmt !== h.dataNova) {
          newDesc = newDesc.replace(
            /alterando a data para [^.]+/,
            `alterando a data para ${dataNovaFmt}`
          )
        }
        if (just && just !== h.justificativa) {
          newDesc = newDesc.replace(/Justificativa: .+$/, `Justificativa: ${just}`)
        }
        return { ...h, justificativa: just, dataNova: dataNovaFmt, descricao: newDesc }
      }),
    })

    setEditingHistId(null)
    toast({ title: "Histórico atualizado", variant: "success" })
  }

  const addStatus = () => {
    if (!newStatusLabel.trim()) return
    const id = newStatusLabel.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
    const lightBg = newStatusColor + "18"
    const lighterBg = newStatusColor + "10"
    setCols(prev => [...prev, { id, label: newStatusLabel.trim(), cor: newStatusColor, bg: lighterBg, headerBg: lightBg }])
    setNewStatusOpen(false)
    setNewStatusLabel("")
  }

  const visibleCards = filterFase ? allCards.filter(c => c.faseNum === filterFase) : allCards

  // Helpers para persistir comentários/subtarefas/docs em cards de cronograma
  const updateAnyCard = (id: string, patch: Partial<KanbanCard>) =>
    isCronoCard(id) ? updateCronoCardExtra(id, patch) : updateCard(id, patch)

  // Versão enriquecida do selected (mescla base crono + extras guardados em cards)
  const selectedEnriched = (() => {
    if (!selected) return null
    if (!isCronoCard(selected.id)) return selected
    const extra = cards.find(c => c.id === selected.id)
    // Para crono cards: busca responsavel e adendos diretamente de cronogramaFases
    const [, faseId, atividadeId] = selected.id.split("::")
    const atividade = cronogramaFases.find(f => f.id === faseId)?.atividades.find(a => a.id === atividadeId)
    const base = {
      ...selected,
      responsavel: atividade?.responsavel,
      adendos: atividade?.adendos ?? [],
    }
    return extra ? { ...base, comentarios: extra.comentarios, subtarefas: extra.subtarefas, documentos: extra.documentos, estado: extra.estado } : base
  })()

  const nextStatus  = (s: string) => { const idx = cols.findIndex(c => c.id === s); return cols[idx + 1]?.id ?? null }

  const tipoIcon = (tipo: string) => {
    if (tipo === "assinatura") return <PenLine size={11} className="text-[#534AB7]" />
    if (tipo === "ata")        return <ScrollText size={11} className="text-[#003D66]" />
    return <FileText size={11} className="text-muted-foreground" />
  }

  const STATUS_COLORS = ["#9CA3AF","#534AB7","#D97706","#3B7A14","#DC2626","#0891B2","#7C3AED","#B45309"]

  return (
    <>
    {/* ── Dialog: Nova tarefa ────────────────────────────────────── */}
    <Dialog open={!!newCardColId} onOpenChange={open => !open && setNewCardColId(null)}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-sm">Nova tarefa</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Título *</label>
            <Input
              value={newCardTitulo}
              onChange={e => setNewCardTitulo(e.target.value)}
              placeholder="Nome da tarefa..."
              className="h-8 text-xs"
              onKeyDown={e => e.key === "Enter" && addCard()}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Fase</label>
              <select
                value={newCardFase}
                onChange={e => setNewCardFase(Number(e.target.value))}
                className="w-full h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {fasesDocumentos.map(f => (
                  <option key={f.numero} value={f.numero}>F{f.numero} · {f.nome}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Tipo</label>
              <select
                value={newCardTipo}
                onChange={e => setNewCardTipo(e.target.value as KanbanCard["tipo"])}
                className="w-full h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="atividade">Atividade</option>
                <option value="documento">Documento</option>
                <option value="assinatura">Assinatura</option>
                <option value="ata">Ata</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Prazo (opcional)</label>
            <Input
              type="date"
              value={newCardData}
              onChange={e => setNewCardData(e.target.value)}
              className="h-8 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Responsáveis (opcional)</label>
            {newCardResponsaveis.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {newCardResponsaveis.map((resp, ri) => (
                  <span key={ri} className={cn(
                    "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                    resp.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                  )}>
                    <User size={9} /> {resp.nome}
                    <button type="button" onClick={() => setNewCardResponsaveis(prev => prev.filter((_, j) => j !== ri))} className="ml-0.5 font-bold hover:text-foreground">×</button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <select
                value={newCardRespInput}
                onChange={e => setNewCardRespInput(e.target.value)}
                className="flex-1 h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">— Adicionar responsável —</option>
                <optgroup label="Cliente">
                  {USUARIOS_PLANO.filter(u => u.tipo === "cliente" && !newCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                    <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                  ))}
                </optgroup>
                <optgroup label="Backoffice">
                  {USUARIOS_PLANO.filter(u => u.tipo === "backoffice" && !newCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                    <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                  ))}
                </optgroup>
              </select>
              <Button type="button" size="sm" variant="outline" className="h-8 px-3" disabled={!newCardRespInput}
                onClick={() => { const r = parseResponsavel(newCardRespInput); if (r) { setNewCardResponsaveis(prev => [...prev, r]); setNewCardRespInput("") } }}>
                <Plus size={12} />
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setNewCardColId(null)}>Cancelar</Button>
          <Button size="sm" disabled={!newCardTitulo.trim()} onClick={addCard}>
            <Plus size={12} /> Criar tarefa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* ── Modal unificado: visualizar + editar tarefa ──────────────── */}
    {(() => {
      const dateChanged = editCardData !== editCardDataAnterior
      const closeModal = () => { setSelectedId(null); setEditCardId(null) }
      if (!selectedEnriched) return null
      return (
        <Dialog open={!!selectedId} onOpenChange={open => !open && closeModal()}>
          <DialogContent className="sm:max-w-[900px] p-0 gap-0 overflow-hidden flex flex-col max-h-[88vh]">
            <DialogTitle className="sr-only">{editCardTitulo || "Detalhes do card"}</DialogTitle>

            {/* ── Header: título editável ────────────────────────── */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0">
              <input
                value={editCardTitulo}
                onChange={e => setEditCardTitulo(e.target.value)}
                className="flex-1 text-base font-semibold bg-transparent border-0 outline-none focus:ring-0 placeholder:text-muted-foreground/50 min-w-0"
                placeholder="Título da tarefa"
              />
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
                <X size={18} />
              </button>
            </div>

            {/* ── Body: coluna esquerda (campos) + direita (tabs) ── */}
            <div className="flex flex-1 min-h-0">

              {/* Esquerda: campos editáveis */}
              <div className="w-[280px] border-r border-border shrink-0 overflow-y-auto">
                <div className="p-5 space-y-5">

                  {/* Fase + Tipo */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-12 shrink-0">Fase</span>
                      <span
                        className="inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: `${FASE_CORES[selectedEnriched.faseNum]}15`, color: FASE_CORES[selectedEnriched.faseNum] }}
                      >
                        {selectedEnriched.faseNum}. {selectedEnriched.fase}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-12 shrink-0">Tipo</span>
                      <div className="flex items-center gap-1">
                        {tipoIcon(selectedEnriched.tipo)}
                        <span className="text-[11px]">{TIPO_LABEL[selectedEnriched.tipo]}</span>
                      </div>
                    </div>
                  </div>

                  {/* Coluna (mover card — efeito imediato) */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Coluna</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {cols.map(col => {
                        const isActive = selectedEnriched.status === col.id
                        return (
                          <button
                            key={col.id}
                            onClick={() => moveCard(selectedEnriched.id, col.id)}
                            className={cn(
                              "px-2.5 h-6 rounded-full text-[10px] font-semibold transition-all border",
                              isActive ? "text-white border-transparent" : "bg-card border-border hover:border-current"
                            )}
                            style={isActive ? { background: col.cor } : { color: col.cor }}
                          >
                            {col.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Prazo */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Prazo</label>
                    <Input
                      type="date"
                      value={editCardData}
                      onChange={e => setEditCardData(e.target.value)}
                      className="h-8 text-xs"
                    />
                    {dateChanged && (
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 space-y-1.5 mt-1">
                        <div className="flex items-center gap-1.5 text-[10px] text-amber-700 font-semibold">
                          <Clock size={10} /> Data alterada — informe o motivo
                        </div>
                        <textarea
                          value={editCardMotivo}
                          onChange={e => setEditCardMotivo(e.target.value)}
                          placeholder="Motivo da remarcação..."
                          className="w-full text-xs rounded-md border border-amber-300 bg-white px-2.5 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-amber-400/50"
                          rows={2}
                        />
                      </div>
                    )}
                  </div>

                  {/* Status da atividade */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Status</span>
                    <div className="grid grid-cols-2 gap-1.5 mt-1">
                      {([
                        { est: "andamento",        label: "Em andamento",           icon: <TrendingUp size={11} />,  cls: "border-blue-300 bg-blue-50 text-blue-700",    activeCls: "border-blue-500 bg-blue-100 text-blue-800 ring-1 ring-blue-400" },
                        { est: "concluido",        label: "Concluído",              icon: <CheckCircle2 size={11} />, cls: "border-green-300 bg-green-50 text-green-700", activeCls: "border-green-500 bg-green-100 text-green-800 ring-1 ring-green-400" },
                        { est: "remarcado",        label: "Remarcado",              icon: <RefreshCw size={11} />,   cls: "border-amber-300 bg-amber-50 text-amber-700", activeCls: "border-amber-500 bg-amber-100 text-amber-800 ring-1 ring-amber-400" },
                        { est: "cancelado_cliente", label: "Cancelado pelo Cliente", icon: <UserX size={11} />,       cls: "border-red-300 bg-red-50 text-red-700",       activeCls: "border-red-500 bg-red-100 text-red-800 ring-1 ring-red-400" },
                        { est: "cancelado_gonext",  label: "Cancelado pela GoNext",  icon: <Ban size={11} />,         cls: "border-red-300 bg-red-50 text-red-700",       activeCls: "border-red-500 bg-red-100 text-red-800 ring-1 ring-red-400" },
                      ] as const).map(({ est, label, icon, cls, activeCls }) => {
                        const isActive = editCardEstado === est
                        return (
                          <button
                            key={est}
                            type="button"
                            onClick={() => {
                              setEditCardEstado(isActive ? "" : est)
                              if (!isActive) { setEditCardJustificativa(""); setEditCardNovaDataRemarcada(editCardData) }
                            }}
                            className={cn(
                              "flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg border transition-all text-left",
                              isActive ? activeCls : cn("border-border text-muted-foreground hover:border-primary/30", cls.split(" ")[1])
                            )}
                          >
                            {icon} {label}
                          </button>
                        )
                      })}
                    </div>

                    {/* Conditional: Remarcado */}
                    {editCardEstado === "remarcado" && (
                      editCardEstadoRegistrado ? (
                        /* ── Success state ── */
                        <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 flex items-center justify-between mt-1">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 size={13} className="text-green-600 shrink-0" />
                            <div>
                              <p className="text-[11px] font-semibold text-green-700">Remarcação registrada</p>
                              <p className="text-[10px] text-green-600">Salvo no histórico de ações ↓</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="text-[10px] font-medium text-green-700 underline hover:no-underline shrink-0"
                            onClick={() => setEditCardEstadoRegistrado(false)}
                          >
                            Editar
                          </button>
                        </div>
                      ) : (
                        /* ── Form ── */
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-2.5 mt-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-700 uppercase tracking-wide">
                            <RefreshCw size={10} /> Remarcação
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold text-amber-800">Nova data prevista *</label>
                            <Input
                              type="date"
                              value={editCardNovaDataRemarcada}
                              onChange={e => setEditCardNovaDataRemarcada(e.target.value)}
                              className="h-7 text-xs border-amber-300 bg-white focus:ring-amber-400/40"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold text-amber-800">Justificativa *</label>
                            <textarea
                              value={editCardJustificativa}
                              onChange={e => setEditCardJustificativa(e.target.value)}
                              placeholder="Ex: Cliente solicitou adiamento, aguarda documento..."
                              rows={2}
                              className="w-full text-xs rounded-md border border-amber-300 bg-white px-2.5 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-amber-400/50"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleRegistrarEstado}
                            disabled={!editCardJustificativa.trim() || !editCardNovaDataRemarcada}
                            className="w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-3 py-1.5 transition-colors"
                          >
                            <Check size={12} /> Registrar Remarcação
                          </button>
                        </div>
                      )
                    )}

                    {/* Conditional: Cancelado */}
                    {(editCardEstado === "cancelado_cliente" || editCardEstado === "cancelado_gonext") && (
                      editCardEstadoRegistrado ? (
                        /* ── Success state ── */
                        <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 flex items-center justify-between mt-1">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 size={13} className="text-green-600 shrink-0" />
                            <div>
                              <p className="text-[11px] font-semibold text-green-700">Cancelamento registrado</p>
                              <p className="text-[10px] text-green-600">Salvo no histórico de ações ↓</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="text-[10px] font-medium text-green-700 underline hover:no-underline shrink-0"
                            onClick={() => setEditCardEstadoRegistrado(false)}
                          >
                            Editar
                          </button>
                        </div>
                      ) : (
                        /* ── Form ── */
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-2 mt-1">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-red-700 uppercase tracking-wide">
                            <Ban size={10} /> Justificativa do cancelamento *
                          </div>
                          <textarea
                            value={editCardJustificativa}
                            onChange={e => setEditCardJustificativa(e.target.value)}
                            placeholder={
                              editCardEstado === "cancelado_cliente"
                                ? "Ex: Cliente optou por não prosseguir com esta etapa..."
                                : "Ex: Escopo alterado, atividade absorvida por outra entrega..."
                            }
                            rows={3}
                            className="w-full text-xs rounded-md border border-red-300 bg-white px-2.5 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-red-400/50"
                          />
                          <button
                            type="button"
                            onClick={handleRegistrarEstado}
                            disabled={!editCardJustificativa.trim()}
                            className="w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-3 py-1.5 transition-colors"
                          >
                            <Check size={12} /> Confirmar Cancelamento
                          </button>
                        </div>
                      )
                    )}
                  </div>

                  {/* Responsáveis */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Responsáveis</span>
                    {editCardResponsaveis.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {editCardResponsaveis.map((resp, ri) => (
                          <span key={ri} className={cn(
                            "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                            resp.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                          )}>
                            <User size={9} /> {resp.nome}
                            {resp.tipo === "cliente" && <span className="text-[10px] opacity-60">· Cliente</span>}
                            <button type="button" onClick={() => setEditCardResponsaveis(prev => prev.filter((_, j) => j !== ri))} className="ml-0.5 opacity-50 hover:opacity-100">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-1.5 mt-1">
                      <select
                        value={editCardRespInput}
                        onChange={e => setEditCardRespInput(e.target.value)}
                        className="flex-1 h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="">— Adicionar —</option>
                        <optgroup label="Cliente">
                          {USUARIOS_PLANO.filter(u => u.tipo === "cliente" && !editCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                            <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Backoffice">
                          {USUARIOS_PLANO.filter(u => u.tipo === "backoffice" && !editCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                            <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                          ))}
                        </optgroup>
                      </select>
                      <Button type="button" size="sm" variant="outline" className="h-8 px-2.5 shrink-0" disabled={!editCardRespInput}
                        onClick={() => { const r = parseResponsavel(editCardRespInput); if (r) { setEditCardResponsaveis(prev => [...prev, r]); setEditCardRespInput("") } }}>
                        <Plus size={12} />
                      </Button>
                    </div>
                  </div>

                  {/* Consultor — multi-select */}
                  {!isCronoCard(editCardId ?? "") && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Consultores vinculados</span>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.keys(CONSULTORES_INFO).map(nome => {
                          const selected = editCardConsultores.includes(nome)
                          return (
                            <button
                              key={nome}
                              type="button"
                              onClick={() => {
                                setEditCardConsultores(prev =>
                                  prev.includes(nome) ? prev.filter(n => n !== nome) : [...prev, nome]
                                )
                              }}
                              className={cn(
                                "text-[10px] font-medium px-2 py-0.5 rounded-full border transition-colors",
                                selected
                                  ? "bg-[#534AB7] text-white border-[#534AB7]"
                                  : "bg-transparent text-muted-foreground border-border hover:border-[#534AB7]/60 hover:text-[#534AB7]"
                              )}
                            >
                              {nome.split(" ")[0]} {nome.split(" ").slice(-1)[0]}
                            </button>
                          )
                        })}
                      </div>
                      {editCardConsultores.length === 0 && (
                        <p className="text-[9px] text-muted-foreground/50">Nenhum consultor selecionado</p>
                      )}
                    </div>
                  )}

                  {/* Histórico de Ações */}
                  {(() => {
                    const ESTADO_HIST_LABELS: Record<string, string> = {
                      andamento: "Em andamento", concluido: "Concluído",
                      cancelado_cliente: "Cancelado pelo Cliente", cancelado_gonext: "Cancelado pela GoNext",
                      remarcado: "Remarcado",
                    }
                    const TIPO_ICON_HIST: Record<string, React.ReactNode> = {
                      status:      <CheckCircle2 size={10} />,
                      prazo:       <Calendar size={10} />,
                      responsavel: <User size={10} />,
                      comentario:  <MessageSquare size={10} />,
                    }
                    const ESTADO_COR_HIST: Record<string, string> = {
                      andamento: "text-blue-700 bg-blue-50 border-blue-200",
                      concluido: "text-green-700 bg-green-50 border-green-200",
                      cancelado_cliente: "text-red-700 bg-red-50 border-red-200",
                      cancelado_gonext: "text-red-700 bg-red-50 border-red-200",
                      remarcado: "text-amber-700 bg-amber-50 border-amber-200",
                    }

                    // Merge typed historico + legacy dataAlteracoes + legacy adendos
                    const typedHistory: HistoricoAcao[] = selectedEnriched.historico ?? []
                    const legacyAlt: HistoricoAcao[] = (selectedEnriched.dataAlteracoes ?? []).map((alt, i) => ({
                      id: `legacy-alt-${i}`,
                      tipo: "prazo" as const,
                      descricao: `Prazo alterado de ${alt.dataAnterior || "—"} para ${alt.dataNova || "—"}${alt.motivo ? `. Motivo: ${alt.motivo}` : ""}`,
                      usuario: "Backoffice",
                      data: alt.data,
                      hora: "",
                      dataAnterior: alt.dataAnterior,
                      dataNova: alt.dataNova,
                    }))
                    const legacyAdendo: HistoricoAcao[] = (selectedEnriched.adendos ?? []).map((ad, i) => ({
                      id: `legacy-adendo-${i}`,
                      tipo: "prazo" as const,
                      descricao: `Remarcado em ${ad.data}${ad.motivo ? `. Motivo: ${ad.motivo}` : ""}`,
                      usuario: "Backoffice",
                      data: ad.data,
                      hora: "",
                    }))

                    const allHistory = [...typedHistory, ...legacyAlt, ...legacyAdendo]
                    if (allHistory.length === 0) return null

                    const canEdit = (h: HistoricoAcao) =>
                      !!h.estado && ["remarcado", "cancelado_cliente", "cancelado_gonext"].includes(h.estado)
                      && !h.id.startsWith("legacy-")

                    return (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5">
                          <History size={11} className="text-muted-foreground" />
                          <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Histórico de Ações</span>
                          <span className="text-[10px] text-muted-foreground/50">· {allHistory.length}</span>
                        </div>

                        {/* Timeline */}
                        <div className="relative pl-3 space-y-0">
                          <div className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />

                          {allHistory.map((h, i) => {
                            const isEditing = editingHistId === h.id

                            return (
                              <div key={h.id ?? i} className="relative pl-4 pb-3 last:pb-0 group/hist">
                                {/* Timeline dot */}
                                <div className={cn(
                                  "absolute left-[-1px] top-[5px] w-3 h-3 rounded-full border-2 border-background",
                                  h.estado
                                    ? ESTADO_COR_HIST[h.estado]?.split(" ")[0]?.replace("text-", "bg-") ?? "bg-muted"
                                    : h.tipo === "prazo" ? "bg-amber-400" : "bg-[#534AB7]"
                                )} />

                                <div className={cn(
                                  "rounded-lg border bg-card px-3 py-2.5 space-y-1.5 transition-colors",
                                  isEditing ? "border-[#534AB7]/30 bg-[#FAFAFE]" : "border-border"
                                )}>
                                  {!isEditing ? (
                                    <>
                                      {/* Badge (estado) OR description text (legacy) */}
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                          {h.estado ? (
                                            <span className={cn(
                                              "inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                                              ESTADO_COR_HIST[h.estado] ?? "bg-muted text-muted-foreground border-border"
                                            )}>
                                              {ESTADO_HIST_LABELS[h.estado] ?? h.estado}
                                            </span>
                                          ) : (
                                            <p className="text-[11px] text-foreground/80 leading-snug">{h.descricao}</p>
                                          )}
                                        </div>
                                        {canEdit(h) && (
                                          <button
                                            type="button"
                                            title="Editar este registro"
                                            onClick={() => {
                                              setEditingHistId(h.id)
                                              setEditingHistJustificativa(h.justificativa ?? "")
                                              setEditingHistDataNova(
                                                h.dataNova
                                                  ? (() => {
                                                      const [d, m, y] = h.dataNova.split("/")
                                                      return `${y}-${m}-${d}`
                                                    })()
                                                  : ""
                                              )
                                            }}
                                            className="opacity-0 group-hover/hist:opacity-100 transition-opacity p-0.5 rounded hover:bg-accent shrink-0 mt-0.5"
                                          >
                                            <Pencil size={9} className="text-muted-foreground" />
                                          </button>
                                        )}
                                      </div>

                                      {/* Date range */}
                                      {h.dataAnterior && h.dataNova && (
                                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1">
                                          <span>{h.dataAnterior}</span>
                                          <ArrowRight size={9} />
                                          <span className="font-semibold text-foreground">{h.dataNova}</span>
                                        </div>
                                      )}

                                      {/* Justificativa */}
                                      {h.justificativa && (
                                        <div className="flex items-start gap-1 text-[10px] text-muted-foreground italic mt-1">
                                          <MessageSquare size={9} className="shrink-0 mt-0.5" />
                                          <span>&ldquo;{h.justificativa}&rdquo;</span>
                                        </div>
                                      )}

                                      {/* Footer: user · date */}
                                      <div className="flex items-center gap-1 text-[9px] text-muted-foreground/50 pt-1 border-t border-border/40 mt-1">
                                        <User size={8} />
                                        <span>{h.usuario}</span>
                                        {h.data && (
                                          <>
                                            <span className="mx-0.5">·</span>
                                            <span>{h.data}{h.hora ? ` às ${h.hora}` : ""}</span>
                                          </>
                                        )}
                                      </div>
                                    </>
                                  ) : (
                                    /* ── Inline edit form ── */
                                    <div className="space-y-2.5">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-[#534AB7] uppercase tracking-wide flex items-center gap-1">
                                          <Pencil size={9} /> Editando registro
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => setEditingHistId(null)}
                                          className="text-muted-foreground hover:text-foreground"
                                        >
                                          <X size={12} />
                                        </button>
                                      </div>

                                      {/* Nova data — só para remarcado */}
                                      {h.estado === "remarcado" && (
                                        <div className="space-y-1">
                                          <label className="text-[10px] font-semibold text-muted-foreground">Nova data</label>
                                          <Input
                                            type="date"
                                            value={editingHistDataNova}
                                            onChange={e => setEditingHistDataNova(e.target.value)}
                                            className="h-7 text-xs"
                                          />
                                        </div>
                                      )}

                                      <div className="space-y-1">
                                        <label className="text-[10px] font-semibold text-muted-foreground">Justificativa</label>
                                        <textarea
                                          value={editingHistJustificativa}
                                          onChange={e => setEditingHistJustificativa(e.target.value)}
                                          rows={2}
                                          className="w-full text-xs rounded-md border border-border bg-white px-2.5 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-[#534AB7]/30"
                                        />
                                      </div>

                                      <div className="flex items-center gap-2 pt-0.5">
                                        <button
                                          type="button"
                                          onClick={handleSalvarEdicaoHist}
                                          className="flex-1 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-white bg-[#534AB7] hover:bg-[#4840a0] rounded-lg px-3 py-1.5 transition-colors"
                                        >
                                          <Check size={11} /> Salvar alteração
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setEditingHistId(null)}
                                          className="text-[11px] font-medium text-muted-foreground hover:text-foreground border border-border rounded-lg px-3 py-1.5 transition-colors"
                                        >
                                          Cancelar
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })()}

                  {/* Signatários */}
                  {selectedEnriched.assinantes && selectedEnriched.assinantes.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Signatários</span>
                      {selectedEnriched.assinantes.map((a, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shrink-0">
                              <span className="text-[10px] font-bold">{initials(a.nome).slice(0,1)}</span>
                            </div>
                            <div>
                              <p className="text-[11px] font-semibold leading-tight">{a.nome}</p>
                              <p className="text-[10px] text-muted-foreground">{a.cargo}</p>
                            </div>
                          </div>
                          {a.assinado
                            ? <span className="flex items-center gap-1 text-[10px] text-[#3B7A14]"><CheckCircle2 size={11} /> {a.data ?? "✓"}</span>
                            : <span className="flex items-center gap-1 text-[10px] text-amber-600"><Clock size={10} /> Pendente</span>
                          }
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              </div>

              {/* Direita: tabs */}
              <div className="flex-1 flex flex-col min-w-0 min-h-0">

                {/* Tab bar */}
                <div className="flex border-b border-border shrink-0">
                  {(["documentos", "comentarios", "subtarefas"] as const).map(t => {
                    const labels = { documentos: "Documentos", comentarios: "Comentários", subtarefas: "Subtarefas" }
                    return (
                      <button
                        key={t}
                        onClick={() => setPanelTab(t)}
                        className={cn(
                          "flex-1 py-3 text-[11px] font-medium transition-colors",
                          panelTab === t ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {labels[t]}
                      </button>
                    )
                  })}
                </div>

                {/* Tab content (scrollable) */}
                <div className="flex-1 overflow-y-auto">

                  {/* Documentos */}
                  {panelTab === "documentos" && (
                    <div className="p-5 space-y-2">
                      {selectedEnriched.documentos.length === 0 && (
                        <div className="py-10 text-center">
                          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-2.5">
                            <Paperclip size={16} className="text-muted-foreground" />
                          </div>
                          <p className="text-xs text-muted-foreground">Nenhum documento anexado</p>
                        </div>
                      )}
                      {selectedEnriched.documentos.map(d => (
                        <div key={d.id} className="flex items-center gap-2.5 rounded-lg border border-border p-2.5 group hover:bg-accent/20 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                            <FileText size={13} className="text-[#185FA5]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-medium truncate">{d.nome}</p>
                            <p className="text-[10px] text-muted-foreground">{d.data}</p>
                          </div>
                          <Button size="sm" variant="ghost" className="h-7 text-xs opacity-0 group-hover:opacity-100 px-2"><Eye size={11} /></Button>
                        </div>
                      ))}
                      <Button size="sm" variant="outline" className="w-full mt-2"
                        onClick={() => {
                          updateAnyCard(selectedEnriched.id, {
                            documentos: [...selectedEnriched.documentos, {
                              id: Math.random().toString(36).slice(2),
                              nome: `Documento_${selectedEnriched.documentos.length + 1}.pdf`,
                              data: new Date().toLocaleDateString("pt-BR"),
                            }],
                          })
                          toast({ title: "Documento adicionado" })
                        }}
                      >
                        <Upload size={12} /> Adicionar documento
                      </Button>
                    </div>
                  )}

                  {/* Comentários */}
                  {panelTab === "comentarios" && (
                    <div className="p-5 space-y-3">
                      {selectedEnriched.comentarios.length === 0 && (
                        <p className="text-xs text-muted-foreground py-6 text-center">Nenhum comentário ainda</p>
                      )}
                      {selectedEnriched.comentarios.map(c => (
                        <div key={c.id} className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                              <span className="text-[10px] font-bold text-[#534AB7]">{initials(c.autor).slice(0, 1)}</span>
                            </div>
                            <span className="text-[10px] font-semibold">{c.autor}</span>
                            <span className="text-[10px] text-muted-foreground">{c.data}</span>
                          </div>
                          <div className="ml-[26px] rounded-xl bg-secondary/60 px-3 py-2">
                            <p className="text-[11px] leading-relaxed">{c.texto}</p>
                          </div>
                        </div>
                      ))}
                      <div className="space-y-2 pt-1">
                        <textarea
                          value={novoComentario}
                          onChange={e => setNovoComentario(e.target.value)}
                          placeholder="Escreva um comentário..."
                          className="w-full text-xs rounded-xl border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                          rows={3}
                        />
                        <Button size="sm" className="w-full" disabled={!novoComentario.trim()}
                          onClick={() => {
                            updateAnyCard(selectedEnriched.id, {
                              comentarios: [...selectedEnriched.comentarios, {
                                id: Math.random().toString(36).slice(2),
                                autor: "Helena Costa",
                                texto: novoComentario.trim(),
                                data: new Date().toLocaleDateString("pt-BR"),
                              }],
                            })
                            setNovoComentario("")
                          }}
                        >Comentar</Button>
                      </div>
                    </div>
                  )}

                  {/* Subtarefas */}
                  {panelTab === "subtarefas" && (
                    <div className="p-5 space-y-2.5">
                      {selectedEnriched.subtarefas.length > 0 && (
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-muted-foreground">
                            {selectedEnriched.subtarefas.filter(s => s.concluida).length}/{selectedEnriched.subtarefas.length} concluídas
                          </span>
                          <div className="h-1.5 w-24 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full rounded-full bg-[#3B7A14] transition-all"
                              style={{ width: `${(selectedEnriched.subtarefas.filter(s => s.concluida).length / selectedEnriched.subtarefas.length) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                      {selectedEnriched.subtarefas.length === 0 && (
                        <p className="text-xs text-muted-foreground py-6 text-center">Nenhuma subtarefa ainda</p>
                      )}
                      {selectedEnriched.subtarefas.map(s => (
                        <div key={s.id} className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 group hover:bg-accent/20 transition-colors">
                          <button
                            onClick={() => updateAnyCard(selectedEnriched.id, {
                              subtarefas: selectedEnriched.subtarefas.map(st => st.id === s.id ? { ...st, concluida: !st.concluida } : st)
                            })}
                            className={cn(
                              "w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-all",
                              s.concluida ? "bg-[#3B7A14] border-[#3B7A14]" : "border-border hover:border-primary"
                            )}
                          >
                            {s.concluida && <CheckCircle2 size={10} className="text-white" />}
                          </button>
                          <span className={cn("text-xs flex-1", s.concluida && "line-through text-muted-foreground")}>{s.nome}</span>
                        </div>
                      ))}
                      {(() => {
                        const [novaSubtarefa, setNovaSubtarefa] = [novoComentario, setNovoComentario]
                        return null // subtarefa input uses its own add below
                      })()}
                      <div className="flex gap-2 pt-1">
                        <Input
                          placeholder="Nova subtarefa..."
                          className="h-8 text-xs flex-1"
                          id="nova-subtarefa-modal"
                          onKeyDown={e => {
                            if (e.key === "Enter") {
                              const input = e.currentTarget
                              const val = input.value.trim()
                              if (!val) return
                              updateAnyCard(selectedEnriched.id, {
                                subtarefas: [...selectedEnriched.subtarefas, {
                                  id: Math.random().toString(36).slice(2), nome: val, concluida: false
                                }]
                              })
                              input.value = ""
                            }
                          }}
                        />
                        <Button size="sm" variant="outline" className="h-8 px-2.5"
                          onClick={() => {
                            const input = document.getElementById("nova-subtarefa-modal") as HTMLInputElement
                            const val = input?.value.trim()
                            if (!val) return
                            updateAnyCard(selectedEnriched.id, {
                              subtarefas: [...selectedEnriched.subtarefas, {
                                id: Math.random().toString(36).slice(2), nome: val, concluida: false
                              }]
                            })
                            input.value = ""
                          }}
                        ><Plus size={12} /></Button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* ── Footer: salvar ─────────────────────────────────── */}
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-border shrink-0 bg-muted/20">
              <Button variant="outline" size="sm" onClick={closeModal}>Cancelar</Button>
              <Button
                size="sm"
                disabled={!editCardTitulo.trim() || (dateChanged && !editCardMotivo.trim())}
                onClick={saveEditCard}
              >
                Salvar alterações
              </Button>
            </div>

          </DialogContent>
        </Dialog>
      )
    })()}

    {/* ── Dialog: Novo status ────────────────────────────────────── */}
    <Dialog open={newStatusOpen} onOpenChange={setNewStatusOpen}>
      <DialogContent className="sm:max-w-[340px]">
        <DialogHeader>
          <DialogTitle className="text-sm">Novo status</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Nome</label>
            <Input
              value={newStatusLabel}
              onChange={e => setNewStatusLabel(e.target.value)}
              placeholder="Ex: Em revisão..."
              className="h-8 text-xs"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Cor</label>
            <div className="flex gap-2 flex-wrap">
              {STATUS_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setNewStatusColor(c)}
                  className={cn("w-7 h-7 rounded-full transition-all", newStatusColor === c ? "ring-2 ring-offset-2 ring-foreground/30 scale-110" : "hover:scale-105")}
                  style={{ background: c }}
                />
              ))}
              <input
                type="color"
                value={newStatusColor}
                onChange={e => setNewStatusColor(e.target.value)}
                className="w-7 h-7 rounded-full cursor-pointer border-0 p-0 bg-transparent"
                title="Cor personalizada"
              />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-5 px-2.5 rounded-full text-[10px] font-semibold text-white flex items-center" style={{ background: newStatusColor }}>
                {newStatusLabel || "Preview"}
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setNewStatusOpen(false)}>Cancelar</Button>
          <Button size="sm" disabled={!newStatusLabel.trim()} onClick={addStatus}>
            <Plus size={12} /> Criar status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <div className="flex flex-col">
      {/* ── Filter bar ──────────────────────────────────────────── */}
      <div className="px-5 py-2.5 border-b border-border bg-card flex items-center gap-2 flex-wrap shrink-0">
        <button
          onClick={() => setFilterFase(null)}
          className={cn(
            "px-3 h-7 rounded-full text-xs font-medium transition-all duration-150",
            filterFase === null ? "bg-primary text-white" : "bg-secondary text-muted-foreground hover:text-foreground"
          )}
        >
          Todas as fases
        </button>
        {fasesDocumentos.map(f => (
          <button
            key={f.numero}
            onClick={() => setFilterFase(filterFase === f.numero ? null : f.numero)}
            className={cn(
              "px-3 h-7 rounded-full text-xs font-medium transition-all duration-150 border",
              filterFase === f.numero
                ? "text-white border-transparent"
                : "bg-card text-muted-foreground hover:text-foreground border-border"
            )}
            style={filterFase === f.numero ? { background: FASE_CORES[f.numero] } : {}}
          >
            F{f.numero} · {f.nome}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground shrink-0">
          {cols.map(col => {
            const n = visibleCards.filter(c => c.status === col.id).length
            return (
              <span key={col.id} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: col.cor }} />
                {n}
              </span>
            )
          })}
          <button
            onClick={() => setNewStatusOpen(true)}
            className="ml-1 flex items-center gap-1 text-[11px] text-primary hover:underline transition-colors"
          >
            <Plus size={11} /> Status
          </button>
        </div>
      </div>

      {/* ── Board + side panel ──────────────────────────────────── */}
      <div className="flex overflow-hidden" style={{ minHeight: 640 }}>

        {/* Board */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden bg-secondary/20">
          <div className="flex gap-3 p-5 items-start min-w-max h-full">
            {cols.map(col => {
              const colCards = visibleCards.filter(c => c.status === col.id)
              const isDragTarget = dragOverCol === col.id && dragCardId !== null
              return (
                <div
                  key={col.id}
                  className="w-[272px] flex flex-col"
                  style={{ maxHeight: 580 }}
                  onDragOver={e => handleDragOver(e, col.id)}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={e => handleDrop(e, col.id)}
                >
                  {/* Column header */}
                  <div
                    className={cn(
                      "flex items-center justify-between px-3.5 py-2.5 rounded-xl mb-2.5 shrink-0 transition-all duration-150",
                      isDragTarget && "ring-2 ring-offset-1"
                    )}
                    style={{
                      background: isDragTarget ? `${col.cor}20` : col.headerBg,
                      ...(isDragTarget ? { ringColor: col.cor } : {}),
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: col.cor }} />
                      <span className="text-xs font-semibold" style={{ color: col.cor }}>{col.label}</span>
                    </div>
                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ background: col.cor }}>
                      {colCards.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div
                    className={cn(
                      "flex-1 overflow-y-auto space-y-2.5 pb-2 pr-0.5 rounded-xl transition-all duration-150",
                      isDragTarget && "bg-primary/5 ring-2 ring-dashed ring-primary/30"
                    )}
                  >
                    {colCards.map(card => {
                      const faseColor = FASE_CORES[card.faseNum] ?? "#666"
                      const next = nextStatus(card.status)
                      const nextLabel = next ? cols.find(c => c.id === next)?.label : null
                      const isSelected = selectedId === card.id
                      const isDragging = dragCardId === card.id

                      return (
                        <div
                          key={card.id}
                          draggable
                          onDragStart={e => handleDragStart(e, card.id)}
                          onDragEnd={handleDragEnd}
                          onClick={() => { setSelectedId(card.id); setPanelTab("documentos"); openEditCard(card) }}
                          className={cn(
                            "group relative rounded-xl border bg-card p-3.5 cursor-grab active:cursor-grabbing select-none",
                            "transition-all duration-150",
                            isDragging && "opacity-40 scale-95 shadow-none",
                            !isDragging && isSelected
                              ? "border-primary/50 ring-2 ring-primary/20 shadow-sm"
                              : "border-border hover:border-[#CECBF6] hover:shadow-md"
                          )}
                        >
                          {/* Fase badge + hover action */}
                          <div className="flex items-center justify-between mb-2.5 gap-1">
                            <span
                              className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full truncate max-w-[160px]"
                              style={{ background: `${faseColor}15`, color: faseColor }}
                            >
                              F{card.faseNum} · {card.fase}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {next && (
                                <button
                                  onClick={e => { e.stopPropagation(); moveCard(card.id, next) }}
                                  className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 text-[10px] font-semibold text-primary hover:underline transition-opacity"
                                >
                                  → {nextLabel}
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Title */}
                          <p className="text-xs font-semibold leading-snug mb-1.5">{card.titulo}</p>

                          {/* Prazo – visível direto no card */}
                          {card.dataEntrega && (
                            <div className="flex items-center gap-1 mb-2.5">
                              <Calendar size={9} className="text-muted-foreground shrink-0" />
                              <span className="text-[10px] font-medium text-muted-foreground">Prazo: {card.dataEntrega}</span>
                            </div>
                          )}

                          {/* Subtarefas inline */}
                          {card.subtarefas.length > 0 && (
                            <div className="mb-2.5 space-y-1.5">
                              {/* Progress bar */}
                              {card.subtarefas.length > 1 && (
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="flex-1 h-1 rounded-full bg-border overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[#3B7A14] transition-all"
                                      style={{ width: `${(card.subtarefas.filter(s=>s.concluida).length / card.subtarefas.length)*100}%` }}
                                    />
                                  </div>
                                  <span className="text-[10px] text-muted-foreground shrink-0">
                                    {card.subtarefas.filter(s=>s.concluida).length}/{card.subtarefas.length}
                                  </span>
                                </div>
                              )}
                              {card.subtarefas.slice(0, 3).map(s => (
                                <div
                                  key={s.id}
                                  className="flex items-center gap-1.5"
                                  onClick={e => {
                                    e.stopPropagation()
                                    updateCard(card.id, {
                                      subtarefas: card.subtarefas.map(st => st.id === s.id ? { ...st, concluida: !st.concluida } : st)
                                    })
                                  }}
                                >
                                  <div className={cn(
                                    "w-3.5 h-3.5 rounded border shrink-0 flex items-center justify-center cursor-pointer transition-all",
                                    s.concluida ? "bg-[#3B7A14] border-[#3B7A14]" : "border-border hover:border-primary"
                                  )}>
                                    {s.concluida && <CheckCircle2 size={9} className="text-white" />}
                                  </div>
                                  <span className={cn("text-[10px] leading-tight cursor-pointer", s.concluida && "line-through text-muted-foreground")}>
                                    {s.nome}
                                  </span>
                                </div>
                              ))}
                              {card.subtarefas.length > 3 && (
                                <p className="text-[10px] text-muted-foreground pl-5">+{card.subtarefas.length - 3} mais</p>
                              )}
                            </div>
                          )}

                          {/* Status – selecionável direto no card fechado */}
                          <div className="mb-2" onClick={e => e.stopPropagation()}>
                            {(() => {
                              const ESTADO_CFG: Record<EstadoCard, { label: string; cls: string }> = {
                                andamento:         { label: "Em andamento",           cls: "bg-blue-50 text-blue-700 border-blue-200" },
                                concluido:         { label: "Concluído",              cls: "bg-green-50 text-green-700 border-green-200" },
                                cancelado_cliente: { label: "Cancelado (Cliente)",    cls: "bg-red-50 text-red-700 border-red-200" },
                                cancelado_gonext:  { label: "Cancelado (GoNext)",     cls: "bg-red-50 text-red-700 border-red-200" },
                                remarcado:         { label: "Remarcado",              cls: "bg-amber-50 text-amber-700 border-amber-200" },
                              }
                              const activeCls = card.estado
                                ? ESTADO_CFG[card.estado].cls
                                : "bg-muted/50 text-muted-foreground border-border/50"
                              return (
                                <select
                                  value={card.estado ?? ""}
                                  onChange={e => {
                                    e.stopPropagation()
                                    updateCard(card.id, { estado: (e.target.value as EstadoCard) || undefined })
                                  }}
                                  className={cn(
                                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border cursor-pointer appearance-none max-w-full",
                                    activeCls
                                  )}
                                >
                                  <option value="">— status —</option>
                                  <option value="andamento">Em andamento</option>
                                  <option value="concluido">Concluído</option>
                                  <option value="remarcado">Remarcado</option>
                                  <option value="cancelado_cliente">Cancelado (Cliente)</option>
                                  <option value="cancelado_gonext">Cancelado (GoNext)</option>
                                </select>
                              )
                            })()}
                          </div>

                          {/* Responsáveis */}
                          {(card.responsaveis?.length > 0 || card.responsavel) && (
                            <div className="mb-2 flex flex-wrap gap-1">
                              {(card.responsaveis?.length > 0 ? card.responsaveis : card.responsavel ? [card.responsavel] : []).map((resp, ri) => (
                                <span key={ri} className={cn(
                                  "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                                  resp.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                                )}>
                                  <User size={9} /> {resp.nome}
                                  {resp.tipo === "cliente" && <span className="opacity-60 text-[10px]">Cliente</span>}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1.5">
                              {tipoIcon(card.tipo)}
                              <span className="text-[10px] text-muted-foreground">{TIPO_LABEL[card.tipo]}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              {card.comentarios.length > 0 && (
                                <span className="flex items-center gap-0.5 text-[10px]">
                                  <MessageSquare size={10} /> {card.comentarios.length}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Assinantes */}
                          {card.assinantes && card.assinantes.length > 0 && (
                            <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-border/60">
                              <div className="flex -space-x-1.5 shrink-0">
                                {card.assinantes.slice(0, 4).map((a, i) => (
                                  <div
                                    key={i}
                                    className={cn(
                                      "w-5 h-5 rounded-full border-[1.5px] border-card flex items-center justify-center text-[10px] font-bold shrink-0",
                                      a.assinado ? "bg-[#DCFCE7] text-[#3B7A14]" : "bg-secondary text-secondary-foreground"
                                    )}
                                  >
                                    {initials(a.nome).slice(0, 1)}
                                  </div>
                                ))}
                              </div>
                              <span className="text-[10px] text-muted-foreground">
                                {card.assinantes.filter(a => a.assinado).length}/{card.assinantes.length} assinaram
                              </span>
                            </div>
                          )}
                        </div>
                      )
                    })}

                    {/* Empty column */}
                    {colCards.length === 0 && (
                      <div
                        className="rounded-xl border border-dashed border-border/60 py-8 text-center cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all"
                        onClick={() => setNewCardColId(col.id)}
                      >
                        <p className="text-[11px] text-muted-foreground">Nenhum item</p>
                      </div>
                    )}

                    {/* Add card button */}
                    <button
                      onClick={() => setNewCardColId(col.id)}
                      className="w-full flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] text-muted-foreground hover:text-primary hover:bg-primary/5 border border-dashed border-border/50 hover:border-primary/30 transition-all mt-1"
                    >
                      <Plus size={12} /> Nova tarefa
                    </button>
                  </div>
                </div>
              )
            })}

            {/* ── Add new status column ─────────────────────────── */}
            <div className="w-[200px] shrink-0">
              <button
                onClick={() => setNewStatusOpen(true)}
                className="w-full h-12 rounded-xl border-2 border-dashed border-border/40 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-primary transition-all flex items-center justify-center gap-2"
              >
                <Plus size={13} /> Novo status
              </button>
            </div>
          </div>
        </div>

        {/* side panel removed – card details now live in the unified modal above */}
        {false && selectedEnriched && (
          <div className="w-[300px] border-l border-border bg-card flex flex-col overflow-hidden shrink-0">

            {/* Panel header */}
            <div className="px-4 pt-4 pb-3 border-b border-border shrink-0">
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-sm font-semibold leading-snug flex-1">{selectedEnriched!.titulo}</p>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditCard(selectedEnriched!)}
                    className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    title="Editar tarefa"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => setSelectedId(null)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Status pills */}
              <div className="flex flex-wrap gap-1.5">
                {cols.map(col => {
                  const isActive = selectedEnriched!.status === col.id
                  return (
                    <button
                      key={col.id}
                      onClick={() => { moveCard(selectedEnriched!.id, col.id) }}
                      className={cn(
                        "px-2.5 h-6 rounded-full text-[10px] font-semibold transition-all duration-150 border",
                        isActive ? "text-white border-transparent" : "bg-card border-border hover:border-current"
                      )}
                      style={isActive ? { background: col.cor } : { color: col.cor }}
                    >
                      {col.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Panel sub-tabs */}
            <div className="flex border-b border-border shrink-0">
              {(["detalhes", "documentos", "comentarios", "subtarefas"] as const).map(t => {
                const labels: Record<typeof t, string> = {
                  detalhes: "Detalhes", documentos: "Docs",
                  comentarios: "Chat", subtarefas: "Tarefas",
                }
                return (
                  <button
                    key={t}
                    onClick={() => setPanelTab(t)}
                    className={cn(
                      "flex-1 py-2 text-[11px] font-medium transition-colors",
                      panelTab === t
                        ? "border-b-2 border-primary text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {labels[t]}
                  </button>
                )
              })}
            </div>

            {/* Panel body */}
            <div className="flex-1 overflow-y-auto">

              {/* ── Detalhes ──────────────────────────────────────── */}
              {panelTab === "detalhes" && (
                <div className="p-4 space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0 mt-0.5">Fase</span>
                      <span
                        className="inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: `${FASE_CORES[selectedEnriched!.faseNum]}15`, color: FASE_CORES[selectedEnriched!.faseNum] }}
                      >
                        {selectedEnriched!.faseNum}. {selectedEnriched!.fase}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0">Tipo</span>
                      <div className="flex items-center gap-1">
                        {tipoIcon(selectedEnriched!.tipo)}
                        <span className="text-[11px]">{TIPO_LABEL[selectedEnriched!.tipo]}</span>
                      </div>
                    </div>
                    {selectedEnriched!.dataEntrega && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0">Prazo</span>
                        <span className="text-[11px]">{selectedEnriched!.dataEntrega}</span>
                      </div>
                    )}
                    {selectedEnriched!.estado && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0">Estado</span>
                        {(() => {
                          const ec: Record<EstadoCard, { label: string; cls: string }> = {
                            andamento:         { label: "Em andamento",           cls: "bg-blue-50 text-blue-700 border border-blue-200" },
                            concluido:         { label: "Concluído",              cls: "bg-green-50 text-green-700 border border-green-200" },
                            cancelado_cliente: { label: "Cancelado pelo Cliente", cls: "bg-red-50 text-red-700 border border-red-200" },
                            cancelado_gonext:  { label: "Cancelado pela GoNext",  cls: "bg-red-50 text-red-700 border border-red-200" },
                            remarcado:         { label: "Remarcado",              cls: "bg-amber-50 text-amber-700 border border-amber-200" },
                          }
                          const cfg = ec[selectedEnriched!.estado!]
                          return <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", cfg.cls)}>{cfg.label}</span>
                        })()}
                      </div>
                    )}
                    {/* Responsáveis – sempre visível com acionável rápido */}
                    {(() => {
                      const currentResps = selectedEnriched!.responsaveis?.length > 0
                        ? selectedEnriched!.responsaveis
                        : selectedEnriched!.responsavel ? [selectedEnriched!.responsavel] : []
                      const available = USUARIOS_PLANO.filter(u => !currentResps.some(r => r!.nome === u.nome))
                      return (
                        <div className="flex items-start gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0 mt-1">Resp.</span>
                          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                            {currentResps.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {currentResps.map((resp, ri) => (
                                  <span key={ri} className={cn(
                                    "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                                    resp!.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                                  )}>
                                    <User size={9} /> {resp!.nome}
                                    {resp!.tipo === "cliente" && <span className="text-[10px] opacity-60">· Cliente</span>}
                                    <button
                                      className="ml-0.5 opacity-40 hover:opacity-100 transition-opacity leading-none"
                                      onClick={() => {
                                        if (isCronoCard(selectedEnriched!.id)) {
                                          const [, faseId, atividadeId] = selectedEnriched!.id.split("::")
                                          setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : ({
                                            ...f,
                                            atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, responsavel: undefined })
                                          })))
                                        } else {
                                          setCards(prev => prev.map(c => c.id !== selectedEnriched!.id ? c : {
                                            ...c,
                                            responsaveis: (c.responsaveis ?? []).filter(r => r!.nome !== resp!.nome)
                                          }))
                                        }
                                      }}
                                    >×</button>
                                  </span>
                                ))}
                              </div>
                            )}
                            {available.length > 0 && (
                              <div className="flex items-center gap-1">
                                <select
                                  value={panelRespInput}
                                  onChange={e => setPanelRespInput(e.target.value)}
                                  className="text-[10px] border border-border rounded px-1.5 py-0.5 bg-background text-foreground flex-1 min-w-0 cursor-pointer"
                                >
                                  <option value="">+ adicionar responsável…</option>
                                  {available.map(u => (
                                    <option key={u.nome} value={`${u.nome}|${u.tipo}`}>
                                      {u.nome}{u.tipo === "cliente" ? " (cliente)" : " (backoffice)"}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  disabled={!panelRespInput}
                                  onClick={() => {
                                    const resp = parseResponsavel(panelRespInput)
                                    if (!resp) return
                                    if (isCronoCard(selectedEnriched!.id)) {
                                      const [, faseId, atividadeId] = selectedEnriched!.id.split("::")
                                      setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : ({
                                        ...f,
                                        atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, responsavel: resp })
                                      })))
                                    } else {
                                      setCards(prev => prev.map(c => c.id !== selectedEnriched!.id ? c : {
                                        ...c,
                                        responsaveis: [...(c.responsaveis ?? []), resp]
                                      }))
                                    }
                                    setPanelRespInput("")
                                  }}
                                  className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-primary text-white disabled:opacity-30 shrink-0 transition-opacity"
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })()}
                  </div>

                  {/* ── Consultor ── */}
                  {!isCronoCard(selectedEnriched!.id) && (
                    <div className="space-y-1.5 py-0.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Consultores</span>
                        {selectedEnriched!.consultorEnvolvido && (
                          <button
                            className="flex items-center gap-1 text-[10px] font-medium text-[#534AB7] hover:underline shrink-0"
                            onClick={() => {
                              if (!selectedEnriched!.notificacaoConsultor || selectedEnriched!.notificacaoConsultor.status === "nao_enviado") {
                                const now = new Date()
                                const enviadoEm = now.toLocaleDateString("pt-BR") + " " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
                                setCards(prev => prev.map(c => c.id !== selectedEnriched!.id ? c : {
                                  ...c,
                                  notificacaoConsultor: { ...c.notificacaoConsultor!, status: "enviado", enviadoEm },
                                }))
                                toast({ title: "Consultores notificados", description: `Notificação sobre "${selectedEnriched!.titulo}" enviada.`, variant: "success" })
                              }
                            }}
                          >
                            {selectedEnriched!.notificacaoConsultor?.status === "enviado"
                              ? <><Check size={9} className="text-green-600" /> <span className="text-green-600">Notificado</span></>
                              : <><Send size={9} /> Notificar</>
                            }
                          </button>
                        )}
                      </div>
                      {(selectedEnriched!.consultoresVinculados ?? []).length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {(selectedEnriched!.consultoresVinculados ?? []).map(nome => (
                            <span key={nome} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#534AB7]/10 text-[#534AB7] border border-[#534AB7]/20">
                              {nome.split(" ")[0]} {nome.split(" ").slice(-1)[0]}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-muted-foreground/50 italic">Nenhum consultor vinculado</p>
                      )}
                    </div>
                  )}

                  {/* Histórico de remarcações */}
                  {(((selectedEnriched!.adendos ?? []).length > 0) ||
                    ((selectedEnriched!.dataAlteracoes ?? []).length > 0)) && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">
                        Histórico de Remarcações
                      </p>
                      <div className="space-y-1.5">
                        {/* Crono cards: adendos */}
                        {(selectedEnriched!.adendos ?? []).map((ad, i) => (
                          <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                            <div className="flex items-center gap-1 font-semibold mb-0.5">
                              <Clock size={9} /> Remarcado em {ad.data}
                            </div>
                            <p className="text-amber-700">Previsto: {ad.inicio || "—"} – {ad.fim || "—"}</p>
                            {ad.motivo && <p className="mt-0.5 italic">&ldquo;{ad.motivo}&rdquo;</p>}
                          </div>
                        ))}
                        {/* Cards normais: dataAlteracoes */}
                        {(selectedEnriched!.dataAlteracoes ?? []).map((alt, i) => (
                          <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                            <div className="flex items-center gap-1 font-semibold mb-0.5">
                              <Clock size={9} /> Remarcado em {alt.data}
                            </div>
                            <p className="text-amber-700">{alt.dataAnterior || "—"} → {alt.dataNova || "—"}</p>
                            {alt.motivo && <p className="mt-0.5 italic">&ldquo;{alt.motivo}&rdquo;</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedEnriched!.descricao && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-1.5">Descrição</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{selectedEnriched!.descricao}</p>
                    </div>
                  )}

                  {(selectedEnriched!.assinantes?.length ?? 0) > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2.5">Signatários</p>
                      <div className="space-y-2">
                        {(selectedEnriched!.assinantes ?? []).map((a, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shrink-0">
                                <span className="text-[10px] font-bold text-secondary-foreground">{initials(a.nome).slice(0,1)}</span>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold leading-tight">{a.nome}</p>
                                <p className="text-[10px] text-muted-foreground">{a.cargo}</p>
                              </div>
                            </div>
                            {a.assinado ? (
                              <div className="flex items-center gap-1 text-[#3B7A14] shrink-0">
                                <CheckCircle2 size={12} />
                                <span className="text-[10px]">{a.data ?? "✓"}</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-amber-600 shrink-0">
                                <Clock size={11} />
                                <span className="text-[10px]">Pendente</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ação principal */}
                  <div className="pt-2 border-t border-border space-y-2">
                      <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => { setPanelTab("comentarios") }}
                    >
                      <MessageSquare size={12} /> Adicionar comentário
                    </Button>
                  </div>
                </div>
              )}

              {/* ── Documentos ────────────────────────────────────── */}
              {panelTab === "documentos" && (
                <div className="p-4 space-y-2">
                  {selectedEnriched!.documentos.length === 0 && (
                    <div className="py-8 text-center">
                      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-2.5">
                        <Paperclip size={16} className="text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground">Nenhum documento anexado</p>
                    </div>
                  )}
                  {selectedEnriched!.documentos.map(d => (
                    <div key={d.id} className="flex items-center gap-2.5 rounded-lg border border-border p-2.5 group hover:bg-accent/20 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                        <FileText size={13} className="text-[#185FA5]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium truncate">{d.nome}</p>
                        <p className="text-[10px] text-muted-foreground">{d.data}</p>
                      </div>
                      <Button size="sm" variant="ghost" className="h-7 text-xs opacity-0 group-hover:opacity-100 px-2">
                        <Eye size={11} />
                      </Button>
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-1"
                    onClick={() => {
                      const nome = `Documento_${selectedEnriched!.documentos.length + 1}.pdf`
                      updateAnyCard(selectedEnriched!.id, {
                        documentos: [...selectedEnriched!.documentos, {
                          id: Math.random().toString(36).slice(2),
                          nome, data: new Date().toLocaleDateString("pt-BR"),
                        }],
                      })
                      toast({ title: "Documento adicionado" })
                    }}
                  >
                    <Upload size={12} /> Adicionar documento
                  </Button>
                </div>
              )}

              {/* ── Comentários ───────────────────────────────────── */}
              {panelTab === "comentarios" && (
                <div className="p-4 space-y-3">
                  {selectedEnriched!.comentarios.length === 0 && (
                    <p className="text-xs text-muted-foreground py-4 text-center">Nenhum comentário ainda</p>
                  )}
                  {selectedEnriched!.comentarios.map(c => (
                    <div key={c.id} className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-[#534AB7]">{initials(c.autor).slice(0, 1)}</span>
                        </div>
                        <span className="text-[10px] font-semibold">{c.autor}</span>
                        <span className="text-[10px] text-muted-foreground">{c.data}</span>
                      </div>
                      <div className="ml-[26px] rounded-xl bg-secondary/60 px-3 py-2">
                        <p className="text-[11px] leading-relaxed">{c.texto}</p>
                      </div>
                    </div>
                  ))}
                  <div className="space-y-2 pt-1">
                    <textarea
                      value={novoComentario}
                      onChange={e => setNovoComentario(e.target.value)}
                      placeholder="Escreva um comentário..."
                      className="w-full text-xs rounded-xl border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
                      rows={3}
                    />
                    <Button
                      size="sm"
                      className="w-full"
                      disabled={!novoComentario.trim()}
                      onClick={() => {
                        updateAnyCard(selectedEnriched!.id, {
                          comentarios: [...selectedEnriched!.comentarios, {
                            id: Math.random().toString(36).slice(2),
                            autor: "Helena Costa",
                            texto: novoComentario.trim(),
                            data: new Date().toLocaleDateString("pt-BR"),
                          }],
                        })
                        setNovoComentario("")
                      }}
                    >
                      Comentar
                    </Button>
                  </div>
                </div>
              )}

              {/* ── Subtarefas ─────────────────────────────────────── */}
              {panelTab === "subtarefas" && (
                <div className="p-4 space-y-2.5">
                  {selectedEnriched!.subtarefas.length > 0 && (
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-muted-foreground">
                        {selectedEnriched!.subtarefas.filter(s => s.concluida).length}/{selectedEnriched!.subtarefas.length} concluídas
                      </span>
                      <div className="h-1.5 w-24 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#3B7A14] transition-all"
                          style={{ width: `${(selectedEnriched!.subtarefas.filter(s => s.concluida).length / selectedEnriched!.subtarefas.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {selectedEnriched!.subtarefas.length === 0 && (
                    <p className="text-xs text-muted-foreground py-4 text-center">Nenhuma subtarefa ainda</p>
                  )}
                  {selectedEnriched!.subtarefas.map(s => (
                    <div key={s.id} className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 group hover:bg-accent/20 transition-colors">
                      <button
                        onClick={() => updateAnyCard(selectedEnriched!.id, {
                          subtarefas: selectedEnriched!.subtarefas.map(st => st.id === s.id ? { ...st, concluida: !st.concluida } : st),
                        })}
                        className={cn(
                          "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all",
                          s.concluida ? "bg-[#3B7A14] border-[#3B7A14]" : "border-border hover:border-primary"
                        )}
                      >
                        {s.concluida && <CheckCircle2 size={10} className="text-white" />}
                      </button>
                      <span className={cn("text-xs flex-1", s.concluida && "line-through text-muted-foreground")}>
                        {s.nome}
                      </span>
                      <button
                        onClick={() => updateAnyCard(selectedEnriched!.id, {
                          subtarefas: selectedEnriched!.subtarefas.filter(st => st.id !== s.id),
                        })}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-danger transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <Input
                      value={novaSubtarefa}
                      onChange={e => setNovaSubtarefa(e.target.value)}
                      placeholder="Nova subtarefa..."
                      className="h-8 text-xs flex-1"
                      onKeyDown={e => {
                        if (e.key === "Enter" && novaSubtarefa.trim()) {
                          updateAnyCard(selectedEnriched!.id, {
                            subtarefas: [...selectedEnriched!.subtarefas, {
                              id: Math.random().toString(36).slice(2),
                              nome: novaSubtarefa.trim(),
                              concluida: false,
                            }],
                          })
                          setNovaSubtarefa("")
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      disabled={!novaSubtarefa.trim()}
                      onClick={() => {
                        updateAnyCard(selectedEnriched!.id, {
                          subtarefas: [...selectedEnriched!.subtarefas, {
                            id: Math.random().toString(36).slice(2),
                            nome: novaSubtarefa.trim(),
                            concluida: false,
                          }],
                        })
                        setNovaSubtarefa("")
                      }}
                    >
                      <Plus size={13} />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  )
}

