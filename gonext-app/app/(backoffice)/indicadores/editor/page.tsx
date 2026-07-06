"use client"
import { Suspense, createContext, useCallback, useContext, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  ReactFlow, ReactFlowProvider, Background, Controls, MiniMap, Panel, Handle, Position,
  addEdge, MarkerType, ConnectionMode, useNodesState, useEdgesState, useReactFlow,
  type Node, type Edge, type NodeProps, type OnConnect,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Plus, X, Eye, Send, Briefcase, Building2, Users2, ArrowDown,
  SkipForward, Ban, Settings2, GripVertical, Flag,
} from "lucide-react"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast, EmptyState } from "@/components/ui/toast"

// ── Workflow do questionário ─────────────────────────────────────
type Rota =
  | { tipo: "proxima" }
  | { tipo: "pular"; destino: string }
  | { tipo: "encerrar" }

type Opcao = { label: string; rota: Rota }

type Pergunta = {
  id: string
  tema: "Gestão" | "Propriedade" | "Família"
  subtema: string
  peso: number
  texto: string
  opcoes: Opcao[]
}

const temaInfo: Record<Pergunta["tema"], { cor: string; bg: string; icon: typeof Briefcase }> = {
  "Gestão":      { cor: "#003D66", bg: "#E6F1FB", icon: Briefcase },
  "Propriedade": { cor: "#534AB7", bg: "#EEEDFE", icon: Building2 },
  "Família":     { cor: "#0F6E56", bg: "#E1F5EE", icon: Users2 },
}

const ESCALA = ["Não é feito", "É feito informalmente", "É feito formalmente", "É documentado e divulgado"]

const fluxo: Pergunta[] = [
  {
    id: "q1",
    tema: "Gestão", subtema: "Planejamento", peso: 2,
    texto: "A empresa possui um Planejamento Estratégico formalizado e atualizado anualmente?",
    opcoes: [
      ...ESCALA.map((label): Opcao => ({ label, rota: { tipo: "proxima" } })),
      { label: "Não se aplica", rota: { tipo: "pular", destino: "Propriedade" } },
    ],
  },
  {
    id: "q2",
    tema: "Gestão", subtema: "Pessoas", peso: 1,
    texto: "A empresa possui um processo estruturado de avaliação de desempenho dos colaboradores?",
    opcoes: ESCALA.map((label): Opcao => ({ label, rota: { tipo: "proxima" } })),
  },
  {
    id: "q3",
    tema: "Propriedade", subtema: "Conselho de Administração", peso: 3,
    texto: "A governança está estruturada com a instauração de Conselhos, calendário anual, pautas, registro de atas e encaminhamentos das decisões?",
    opcoes: [
      ...ESCALA.map((label): Opcao => ({ label, rota: { tipo: "proxima" } })),
      { label: "Não se aplica", rota: { tipo: "encerrar" } },
    ],
  },
  {
    id: "q4",
    tema: "Família", subtema: "Princípios e Valores", peso: 2,
    texto: "A empresa possui princípios e valores definidos e conhecidos pelos membros da família empresária, gestores e colaboradores?",
    opcoes: ESCALA.map((label): Opcao => ({ label, rota: { tipo: "proxima" } })),
  },
]

// Banco de perguntas já criadas, disponíveis para reutilização em qualquer fluxo
const bancoPerguntas: Pergunta[] = [
  ...fluxo,
  {
    id: "b5",
    tema: "Propriedade", subtema: "Riscos e Compliance", peso: 3,
    texto: "A empresa possui um canal de denúncias e código de conduta formalizado e divulgado a todos os colaboradores?",
    opcoes: [
      ...ESCALA.map((label): Opcao => ({ label, rota: { tipo: "proxima" } })),
      { label: "Não se aplica", rota: { tipo: "encerrar" } },
    ],
  },
  {
    id: "b6",
    tema: "Família", subtema: "Sucessão Familiar no Negócio", peso: 3,
    texto: "Existe um plano de sucessão formalizado para as posições-chave de gestão e propriedade?",
    opcoes: ESCALA.map((label): Opcao => ({ label, rota: { tipo: "proxima" } })),
  },
  {
    id: "b7",
    tema: "Gestão", subtema: "Tecnologia", peso: 1,
    texto: "A empresa utiliza sistemas integrados de gestão (ERP) para apoiar a tomada de decisão?",
    opcoes: ESCALA.map((label): Opcao => ({ label, rota: { tipo: "proxima" } })),
  },
]

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorContent />
    </Suspense>
  )
}

function EditorContent() {
  const params = useSearchParams()
  const isNovo = params.get("novo") === "1"
  const isVisualizar = params.get("modo") === "visualizar"

  const titulo = isNovo ? "Novo Indicador — Editor de Fluxo" : "Maturidade de Governança — Editor de Fluxo"

  return isNovo
    ? <EditorNovo titulo={titulo} isNovo={isNovo} isVisualizar={isVisualizar} />
    : <EditorFluxoExistente titulo={titulo} isNovo={isNovo} isVisualizar={isVisualizar} />
}

// ── Topbar + diálogos de Pré-visualizar / Publicar (compartilhado) ──
function EditorChrome({
  titulo, isNovo, isVisualizar, perguntas, children,
}: {
  titulo: string
  isNovo: boolean
  isVisualizar: boolean
  perguntas: PerguntaNodeT[]
  children: React.ReactNode
}) {
  const { toast } = useToast()
  const [previewOpen, setPreviewOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)

  const handlePublicar = () => {
    if (perguntas.length === 0) {
      toast({ title: "Não é possível publicar", description: "Adicione pelo menos uma pergunta ao fluxo antes de publicar.", variant: "error" })
      return
    }
    setPublishOpen(true)
  }

  return (
    <>
      <Topbar
        title={titulo}
        notificacoes={BACKOFFICE_NOTIFICACOES}
        actions={
          <>
            <Badge variant="gray" className="text-[11px] px-2.5 py-1">{isNovo ? "Novo" : "Rascunho"}</Badge>
            <Button variant="secondary" size="sm" onClick={() => setPreviewOpen(true)}><Eye size={13} /> Pré-visualizar</Button>
            {!isVisualizar && <Button size="sm" onClick={handlePublicar}><Send size={13} /> Publicar</Button>}
          </>
        }
      />

      {children}

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Pré-visualização do questionário</DialogTitle>
            <DialogDescription>Veja como as perguntas aparecerão para o respondente, na ordem do fluxo principal.</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-1">
            {perguntas.length === 0 ? (
              <EmptyState
                icon={<Eye size={28} />}
                title="Nenhuma pergunta no fluxo"
                description="Adicione perguntas ao board para vê-las na pré-visualização."
              />
            ) : (
              perguntas.map((p, i) => {
                const info = temaInfo[p.data.tema]
                return (
                  <div key={p.id} className="rounded-lg border border-border p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide mb-1" style={{ color: info.cor }}>
                      {i + 1}. {p.data.tema} · {p.data.subtema}
                    </p>
                    <p className="text-xs font-medium text-foreground mb-2">{p.data.texto}</p>
                    <div className="space-y-1">
                      {p.data.opcoes.map((o) => (
                        <div key={o.id} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <div className="w-3 h-3 rounded-full border border-border shrink-0" />
                          {o.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={publishOpen}
        onOpenChange={setPublishOpen}
        title="Publicar indicador?"
        description="O questionário ficará disponível para os respondentes do projeto. Você ainda poderá editar o fluxo depois."
        confirmLabel="Publicar"
        onConfirm={() => toast({ title: "Indicador publicado", description: "O questionário está disponível para os respondentes." })}
      />
    </>
  )
}

// ── Tipos do board (React Flow) ───────────────────────────────────
type OpcaoFluxo = { id: string; label: string }

type PerguntaNodeData = {
  tema: Pergunta["tema"]
  subtema: string
  peso: number
  texto: string
  opcoes: OpcaoFluxo[]
}
type EndpointData = { titulo: string; sub: string }

type PerguntaNodeT = Node<PerguntaNodeData, "pergunta">
type InicioNodeT = Node<EndpointData, "inicio">
type FimNodeT = Node<EndpointData, "fim">
type FlowNode = PerguntaNodeT | InicioNodeT | FimNodeT

const NOVO_CARD_W = 300
const NOVO_HEADER_H = 48
const NOVO_TEXTO_H = 46
const NOVO_OPT_H = 26
const NOVO_OPT_PAD = 10

// Converte o fluxo fixo (Pergunta[]) em nós/arestas do React Flow, com
// posições iniciais em grade e conexões equivalentes às rotas originais.
function fluxoParaFlow(): { nodes: FlowNode[]; edges: Edge[] } {
  const nodes: FlowNode[] = [
    { id: "inicio", type: "inicio", position: { x: 20, y: 160 }, data: { titulo: "Início do questionário", sub: `Maturidade de Governança · ${fluxo.length} perguntas` } },
    ...fluxo.map((p, i): PerguntaNodeT => ({
      id: p.id,
      type: "pergunta",
      position: { x: 360 + (i % 2) * 400, y: 40 + Math.floor(i / 2) * 320 },
      data: {
        tema: p.tema, subtema: p.subtema, peso: p.peso, texto: p.texto,
        opcoes: p.opcoes.map((o, oi) => ({ id: `${p.id}-o${oi}`, label: o.label })),
      },
    })),
    { id: "fim", type: "fim", position: { x: 360 + (Math.floor((fluxo.length - 1) / 2) + 1) * 400, y: 40 }, data: { titulo: "Fim do questionário", sub: "Calcula resultado por tema/subtema" } },
  ]

  const edges: Edge[] = []
  const edgeStyle = (cor: string, dashed: boolean) => ({ stroke: cor, strokeWidth: 2, strokeDasharray: dashed ? "5 4" : undefined })
  const arrow = (cor: string) => ({ type: MarkerType.ArrowClosed, color: cor })

  // início -> primeira pergunta
  if (fluxo[0]) {
    edges.push({ id: "e-inicio", source: "inicio", sourceHandle: "out", target: fluxo[0].id, targetHandle: "in", type: "smoothstep", style: edgeStyle("#534AB7", false), markerEnd: arrow("#534AB7") })
  }

  fluxo.forEach((p, i) => {
    // saída padrão -> próxima pergunta / fim
    const proximo = i < fluxo.length - 1 ? fluxo[i + 1].id : "fim"
    const corPadrao = proximo === "fim" ? "#639922" : "#534AB7"
    edges.push({ id: `e-${p.id}-padrao`, source: p.id, sourceHandle: "padrao", target: proximo, targetHandle: "in", type: "smoothstep", style: edgeStyle(corPadrao, false), markerEnd: arrow(corPadrao) })

    // opções com rota especial (pular / encerrar)
    p.opcoes.forEach((o, oi) => {
      if (o.rota.tipo === "encerrar") {
        edges.push({ id: `e-${p.id}-o${oi}`, source: p.id, sourceHandle: `opt-${p.id}-o${oi}`, target: "fim", targetHandle: "in", type: "smoothstep", style: edgeStyle("#639922", true), markerEnd: arrow("#639922") })
      } else if (o.rota.tipo === "pular") {
        const destino = fluxo.find((q) => q.tema === (o.rota as { tipo: "pular"; destino: string }).destino)
        if (destino) {
          edges.push({ id: `e-${p.id}-o${oi}`, source: p.id, sourceHandle: `opt-${p.id}-o${oi}`, target: destino.id, targetHandle: "in", type: "smoothstep", style: edgeStyle("#A87FE0", true), markerEnd: arrow("#A87FE0") })
        }
      }
    })
  })

  return { nodes, edges }
}


// ── Contexto com as ações compartilhadas pelos nós de pergunta ───
const FlowActions = createContext<{
  onOpen: (id: string) => void
  onRemove: (id: string) => void
  onReorder: (id: string, from: number, to: number) => void
  edges: Edge[]
}>({ onOpen: () => {}, onRemove: () => {}, onReorder: () => {}, edges: [] })

// ── Nó de pergunta (drag livre, handles de conexão, reorder) ─────
function PerguntaNode({ id, data, selected }: NodeProps<PerguntaNodeT>) {
  const info = temaInfo[data.tema]
  const Icon = info.icon
  const actions = useContext(FlowActions)
  const [dragOptId, setDragOptId] = useState<string | null>(null)

  return (
    <div
      className={`rounded-xl border bg-white shadow-sm select-none ${
        selected ? "border-[#534AB7] ring-2 ring-[#534AB7]/20" : "border-[#E0E0E8]"
      }`}
      style={{ width: NOVO_CARD_W }}
    >
      <Handle
        type="target" position={Position.Left} id="in"
        style={{ top: NOVO_HEADER_H / 2 }}
        className="!w-3 !h-3 !bg-white !border-2 !border-border"
      />

      <div className="px-3 py-2.5 flex items-center justify-between gap-1" style={{ height: NOVO_HEADER_H }}>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ background: info.bg }}>
            <Icon size={12} style={{ color: info.cor }} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-foreground truncate">{data.tema} · {data.subtema}</p>
            <p className="text-[10px] text-muted-foreground">Peso {data.peso}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0 nodrag">
          <Tooltip>
            <TooltipTrigger asChild>
              <button onClick={() => actions.onOpen(id)} className="p-1 rounded hover:bg-[#F5F5FA] text-neutral-400 hover:text-[#534AB7] transition-colors">
                <Settings2 size={12} />
              </button>
            </TooltipTrigger>
            <TooltipContent>Editar pergunta</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <button onClick={() => actions.onRemove(id)} className="p-1 rounded hover:bg-danger-bg text-neutral-400 hover:text-danger transition-colors">
                <X size={12} />
              </button>
            </TooltipTrigger>
            <TooltipContent>Remover pergunta</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <Handle
        type="source" position={Position.Right} id="padrao"
        style={{ top: NOVO_HEADER_H / 2 }}
        className="!w-4 !h-4 !bg-white !border-2 !border-[#534AB7]"
        title="Arraste para conectar a saída padrão"
      />

      <div className="px-3 pb-2" style={{ height: NOVO_TEXTO_H }}>
        <p className="text-[11px] text-[#444] leading-snug line-clamp-2">{data.texto}</p>
      </div>

      <div className="border-t border-[#F0F0F4] px-3 py-2.5" style={{ paddingTop: NOVO_OPT_PAD, paddingBottom: NOVO_OPT_PAD }}>
        {data.opcoes.map((o, i) => {
          const isNaoSeAplica = o.label === "Não se aplica"
          const sourceHandle = `opt-${o.id}`
          const rota = isNaoSeAplica ? actions.edges.find((e) => e.source === id && e.sourceHandle === sourceHandle) : undefined
          const temCondicao = !!rota
          const destinoFim = rota?.target === "fim"
          return (
          <div
            key={o.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              e.stopPropagation()
              if (dragOptId && dragOptId !== o.id) {
                const from = data.opcoes.findIndex((x) => x.id === dragOptId)
                const to = data.opcoes.findIndex((x) => x.id === o.id)
                if (from !== -1 && to !== -1) actions.onReorder(id, from, to)
              }
              setDragOptId(null)
            }}
            className={`nodrag flex items-center gap-2 rounded ${dragOptId === o.id ? "opacity-40" : ""}`}
            style={{ height: NOVO_OPT_H, position: "relative" }}
          >
            <span
              draggable
              onDragStart={(e) => { e.stopPropagation(); setDragOptId(o.id) }}
              onDragEnd={() => setDragOptId(null)}
              className="text-neutral-400 hover:text-muted-foreground cursor-grab active:cursor-grabbing shrink-0"
              title="Arraste para reordenar"
            >
              <GripVertical size={11} />
            </span>
            <div className="w-3.5 h-3.5 rounded-full border-2 border-border shrink-0" />
            <span className={`text-[11px] truncate flex-1 ${isNaoSeAplica ? "text-muted-foreground/60 italic" : "text-muted-foreground"}`}>{o.label}</span>
            {isNaoSeAplica && (
              <>
                {temCondicao && (
                  <span
                    className={`flex items-center gap-0.5 text-[9px] font-bold px-1 py-0.5 rounded shrink-0 ${
                      destinoFim ? "text-[#639922] bg-[#EAF3DE]" : "text-[#A87FE0] bg-[#F4EEFE]"
                    }`}
                    title={destinoFim ? "Esta resposta encerra o questionário" : "Esta resposta desvia o fluxo (caminho alternativo)"}
                  >
                    {destinoFim ? <Ban size={9} /> : <SkipForward size={9} />} se
                  </span>
                )}
                <Handle
                  type="source" position={Position.Right} id={sourceHandle}
                  className={`!w-3.5 !h-3.5 !bg-white !border-2 ${temCondicao ? "!border-[#A87FE0]" : "!border-[#C5C0F0]"}`}
                  title="Arraste para criar um caminho alternativo para 'Não se aplica'"
                />
              </>
            )}
          </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Nós de Início e Fim ────────────────────────────────────────────
function InicioNode({ data }: NodeProps<InicioNodeT>) {
  return (
    <div className="rounded-xl border border-[#E0E0E8] bg-white shadow-sm px-3 py-2.5 flex items-center gap-2" style={{ width: 220 }}>
      <div className="w-6 h-6 rounded-md bg-[#EEEDFE] flex items-center justify-center shrink-0">
        <Send size={11} className="text-[#534AB7]" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">{data.titulo}</p>
        <p className="text-[10px] text-muted-foreground truncate">{data.sub}</p>
      </div>
      <Handle type="source" position={Position.Right} id="out" className="!w-4 !h-4 !bg-white !border-2 !border-[#534AB7]" />
    </div>
  )
}

function FimNode({ data }: NodeProps<FimNodeT>) {
  return (
    <div className="rounded-xl border border-[#E0E0E8] bg-white shadow-sm px-3 py-2.5 flex items-center gap-2" style={{ width: 220 }}>
      <Handle type="target" position={Position.Left} id="in" className="!w-4 !h-4 !bg-white !border-2 !border-[#639922]" />
      <div className="w-6 h-6 rounded-md bg-[#EAF3DE] flex items-center justify-center shrink-0">
        <Flag size={11} className="text-[#639922]" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-foreground">{data.titulo}</p>
        <p className="text-[10px] text-muted-foreground truncate">{data.sub}</p>
      </div>
    </div>
  )
}

const nodeTypes = {
  pergunta: PerguntaNode,
  inicio: InicioNode,
  fim: FimNode,
}

// ── Estado compartilhado do board (nós, arestas, ações) ───────────
function useFlowBoard(initial: { nodes: FlowNode[]; edges: Edge[] }) {
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>(initial.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initial.edges)
  const [drawerNodeId, setDrawerNodeId] = useState<string | null>(null)

  const onOpen = useCallback((id: string) => setDrawerNodeId(id), [])

  const onRemove = useCallback((id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id))
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id))
    setDrawerNodeId((cur) => (cur === id ? null : cur))
  }, [setNodes, setEdges])

  const onReorder = useCallback((id: string, from: number, to: number) => {
    setNodes((nds) => nds.map((n) => {
      if (n.id !== id || n.type !== "pergunta" || from === to) return n
      const opcoes = [...n.data.opcoes]
      const [movida] = opcoes.splice(from, 1)
      opcoes.splice(to, 0, movida)
      return { ...n, data: { ...n.data, opcoes } }
    }))
  }, [setNodes])

  const onConnect: OnConnect = useCallback((connection) => {
    setEdges((eds) => {
      const isPadrao = connection.sourceHandle === "padrao" || connection.sourceHandle === "out"
      const targetIsFim = connection.target === "fim"
      const cor = targetIsFim && !isPadrao ? "#639922" : isPadrao ? "#534AB7" : "#A87FE0"
      const filtered = eds.filter((e) => !(e.source === connection.source && e.sourceHandle === connection.sourceHandle))
      return addEdge(
        {
          ...connection,
          type: "smoothstep",
          style: { stroke: cor, strokeWidth: 2, strokeDasharray: isPadrao ? undefined : "5 4" },
          markerEnd: { type: MarkerType.ArrowClosed, color: cor },
        },
        filtered
      )
    })
  }, [setEdges])

  // Define (ou remove) a rota condicional de uma opção de resposta a partir do
  // drawer — alternativa explícita ao "arrastar conector" no canvas.
  const setOptionRoute = useCallback((nodeId: string, sourceHandle: string, target: string | null) => {
    setEdges((eds) => {
      const filtered = eds.filter((e) => !(e.source === nodeId && e.sourceHandle === sourceHandle))
      if (!target) return filtered
      const cor = target === "fim" ? "#639922" : "#A87FE0"
      return addEdge(
        {
          id: `e-${sourceHandle}-${target}`,
          source: nodeId,
          sourceHandle,
          target,
          targetHandle: "in",
          type: "smoothstep",
          style: { stroke: cor, strokeWidth: 2, strokeDasharray: "5 4" },
          markerEnd: { type: MarkerType.ArrowClosed, color: cor },
        },
        filtered
      )
    })
  }, [setEdges])

  return {
    nodes, setNodes, onNodesChange,
    edges, setEdges, onEdgesChange, onConnect, setOptionRoute,
    drawerNodeId, setDrawerNodeId,
    onOpen, onRemove, onReorder,
  }
}

// ── Editor de fluxo existente (React Flow) ────────────────────────
type EditorChromeProps = { titulo: string; isNovo: boolean; isVisualizar: boolean }

function EditorFluxoExistente(props: EditorChromeProps) {
  return (
    <ReactFlowProvider>
      <EditorFluxoExistenteInner {...props} />
    </ReactFlowProvider>
  )
}

function EditorFluxoExistenteInner({ titulo, isNovo, isVisualizar }: EditorChromeProps) {
  const initial = useRef(fluxoParaFlow()).current
  const {
    nodes, setNodes, onNodesChange, edges, onEdgesChange, onConnect, setOptionRoute,
    drawerNodeId, setDrawerNodeId, onOpen, onRemove, onReorder,
  } = useFlowBoard(initial)

  const perguntas = nodes.filter((n): n is PerguntaNodeT => n.type === "pergunta")
  const drawerNode = perguntas.find((n) => n.id === drawerNodeId)

  return (
    <FlowActions.Provider value={{ onOpen, onRemove, onReorder, edges }}>
    <EditorChrome titulo={titulo} isNovo={isNovo} isVisualizar={isVisualizar} perguntas={perguntas}>
      <div className="flex flex-1 overflow-hidden relative">
        {/* Legenda / estrutura */}
        <aside className="w-48 bg-white border-r border-border flex flex-col p-3 shrink-0 overflow-y-auto">
          <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Temas</p>
          <div className="space-y-1.5 mb-4">
            {(Object.keys(temaInfo) as Pergunta["tema"][]).map((t) => {
              const Icon = temaInfo[t].icon
              const count = perguntas.filter((b) => b.data.tema === t).length
              return (
                <div key={t} className="flex items-center justify-between px-2 py-1.5 rounded-lg" style={{ background: temaInfo[t].bg }}>
                  <div className="flex items-center gap-1.5">
                    <Icon size={12} style={{ color: temaInfo[t].cor }} />
                    <span className="text-[11px] font-semibold" style={{ color: temaInfo[t].cor }}>{t}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{count} perg.</span>
                </div>
              )
            })}
          </div>

          <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Lógica de fluxo</p>
          <div className="space-y-2 px-1 mb-4">
            <div className="flex items-start gap-1.5 text-[10px] text-[#777]">
              <ArrowDown size={11} className="mt-0.5 shrink-0 text-muted-foreground" />
              <span>Saída padrão do bloco — fluxo principal</span>
            </div>
            <div className="flex items-start gap-1.5 text-[10px] text-[#777]">
              <SkipForward size={11} className="mt-0.5 shrink-0 text-[#534AB7]" />
              <span>Opção conectada a outra pergunta</span>
            </div>
            <div className="flex items-start gap-1.5 text-[10px] text-[#777]">
              <Ban size={11} className="mt-0.5 shrink-0 text-[#A32D2D]" />
              <span>Encerra o questionário</span>
            </div>
          </div>

          <div className="h-px bg-border mb-3" />

          <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Estrutura</p>
          <div className="space-y-3">
            {(Object.keys(temaInfo) as Pergunta["tema"][]).map((t) => (
              <div key={t}>
                <p className="text-[11px] font-semibold mb-1" style={{ color: temaInfo[t].cor }}>{t}</p>
                <div className="space-y-0.5 pl-2">
                  {perguntas.filter((b) => b.data.tema === t).map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setDrawerNodeId(b.id)}
                      className={`block w-full text-left text-[11px] px-1.5 py-1 rounded transition-colors truncate ${
                        drawerNodeId === b.id ? "bg-[#F0EFFE] text-[#534AB7] font-semibold" : "text-[#777] hover:bg-[#F5F5FA]"
                      }`}
                    >
                      ↳ {b.data.subtema}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="h-px bg-border my-3" />
          <div className="text-[10px] text-muted-foreground leading-relaxed px-0.5 space-y-1">
            <p>↳ Arraste qualquer bloco pelo corpo do card para movê-lo.</p>
            <p>↳ Arraste o círculo roxo (saída padrão) ou o de cada opção até outro bloco ou até <span className="font-semibold text-[#639922]">Fim</span> para conectar.</p>
            <p>↳ Arraste o ícone <GripVertical size={9} className="inline -mt-0.5" /> de cada opção para reordenar as respostas.</p>
          </div>
        </aside>

        {/* Canvas */}
        <div className={`flex-1 relative transition-all ${drawerNode ? "mr-[360px]" : ""}`}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            connectionMode={ConnectionMode.Loose}
            fitView
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={22} color="#E2E2EC" />
            <Controls />
            <MiniMap pannable zoomable className="!bg-white" />
          </ReactFlow>
        </div>

        {drawerNode && (
          <DrawerBloco
            node={drawerNode}
            perguntas={perguntas}
            edges={edges}
            onClose={() => setDrawerNodeId(null)}
            onUpdate={(data) => setNodes((nds) => nds.map((n) => (n.id === drawerNode.id && n.type === "pergunta" ? { ...n, data: { ...n.data, ...data } } : n)))}
            onSetRoute={(sourceHandle, target) => setOptionRoute(drawerNode.id, sourceHandle, target)}
          />
        )}
      </div>
    </EditorChrome>
    </FlowActions.Provider>
  )
}

// ── Editor de novo indicador (React Flow) ─────────────────────────
function EditorNovo(props: EditorChromeProps) {
  return (
    <ReactFlowProvider>
      <EditorNovoInner {...props} />
    </ReactFlowProvider>
  )
}

function EditorNovoInner({ titulo, isNovo, isVisualizar }: EditorChromeProps) {
  const {
    nodes, setNodes, onNodesChange, edges, onEdgesChange, onConnect, setOptionRoute,
    drawerNodeId, setDrawerNodeId, onOpen, onRemove, onReorder,
  } = useFlowBoard({
    nodes: [
      { id: "inicio", type: "inicio", position: { x: 20, y: 160 }, data: { titulo: "Início", sub: "Início do fluxo" } },
      { id: "fim", type: "fim", position: { x: 700, y: 160 }, data: { titulo: "Fim", sub: "Encerra o questionário" } },
    ],
    edges: [],
  })

  const [dragBancoId, setDragBancoId] = useState<string | null>(null)
  const { screenToFlowPosition } = useReactFlow()

  const perguntas = nodes.filter((n): n is PerguntaNodeT => n.type === "pergunta")
  const drawerNode = perguntas.find((n) => n.id === drawerNodeId)

  function addPerguntaNode(base: Pergunta, position: { x: number; y: number }) {
    const id = `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const novo: PerguntaNodeT = {
      id, type: "pergunta", position,
      data: {
        tema: base.tema, subtema: base.subtema, peso: base.peso, texto: base.texto,
        opcoes: base.opcoes.map((o, i) => ({ id: `${id}-o${i}`, label: o.label })),
      },
    }
    setNodes((nds) => [...nds, novo])
  }

  function novaPerguntaEmBranco() {
    const n = perguntas.length
    addPerguntaNode(
      {
        id: "novo",
        tema: "Gestão", subtema: "Nova pergunta", peso: 1,
        texto: "Digite o texto da pergunta...",
        opcoes: [
          { label: "Opção 1", rota: { tipo: "proxima" } },
          { label: "Opção 2", rota: { tipo: "proxima" } },
        ],
      },
      { x: 100 + (n % 3) * 380, y: 320 + Math.floor(n / 3) * 320 }
    )
  }

  function handleDropBanco(e: React.DragEvent) {
    e.preventDefault()
    if (!dragBancoId) return
    const base = bancoPerguntas.find((p) => p.id === dragBancoId)
    if (base) {
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY })
      addPerguntaNode(base, { x: position.x - NOVO_CARD_W / 2, y: position.y - 24 })
    }
    setDragBancoId(null)
  }

  return (
    <FlowActions.Provider value={{ onOpen, onRemove, onReorder, edges }}>
    <EditorChrome titulo={titulo} isNovo={isNovo} isVisualizar={isVisualizar} perguntas={perguntas}>
      <div className="flex flex-1 overflow-hidden relative">
        {/* Banco de perguntas */}
        <aside className="w-64 bg-white border-r border-border flex flex-col p-3 shrink-0 overflow-y-auto">
          <button
            onClick={novaPerguntaEmBranco}
            className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#534AB7] border border-dashed border-[#AFA9EC] bg-[#EEEDFE] py-2 rounded-md hover:bg-[#E4E1FC] hover:border-[#9C94E8] transition-colors mb-3"
          >
            <Plus size={11} /> Nova Pergunta
          </button>

          <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Banco de Perguntas</p>
          <p className="text-[10px] text-muted-foreground mb-3">Arraste uma pergunta para o board para adicioná-la ao fluxo.</p>
          <div className="space-y-2 mb-3">
            {bancoPerguntas.map((p) => {
              const info = temaInfo[p.tema]
              const Icon = info.icon
              return (
                <div
                  key={p.id}
                  draggable
                  onDragStart={() => setDragBancoId(p.id)}
                  onDragEnd={() => setDragBancoId(null)}
                  className="rounded-lg border border-[#E0E0E8] bg-white p-2.5 cursor-grab active:cursor-grabbing hover:border-[#AFA9EC] hover:shadow-sm transition-all"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="w-5 h-5 rounded flex items-center justify-center shrink-0" style={{ background: info.bg }}>
                      <Icon size={10} style={{ color: info.cor }} />
                    </div>
                    <span className="text-[10px] font-semibold truncate" style={{ color: info.cor }}>{p.tema} · {p.subtema}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">{p.texto}</p>
                </div>
              )
            })}
          </div>

          <div className="h-px bg-border my-3" />
          <div className="text-[10px] text-muted-foreground leading-relaxed px-0.5 space-y-1">
            <p>↳ Arraste qualquer bloco pelo corpo do card para movê-lo.</p>
            <p>↳ Arraste o círculo roxo (saída padrão) ou o de cada opção até o próximo bloco ou até <span className="font-semibold text-[#639922]">Fim</span> para conectar.</p>
            <p>↳ Arraste o ícone <GripVertical size={9} className="inline -mt-0.5" /> de cada opção para reordenar as respostas.</p>
          </div>
        </aside>

        {/* Board */}
        <div
          className={`flex-1 relative transition-all ${drawerNode ? "mr-[360px]" : ""}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropBanco}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            connectionMode={ConnectionMode.Loose}
            fitView
            proOptions={{ hideAttribution: true }}
          >
            <Background gap={22} color="#E2E2EC" />
            <Controls />
            <MiniMap pannable zoomable className="!bg-white" />

            <Panel position="top-right">
              <Button size="sm" onClick={novaPerguntaEmBranco}>
                <Plus size={13} /> Nova Pergunta
              </Button>
            </Panel>

            {perguntas.length === 0 && (
              <Panel position="top-center">
                <div className="rounded-xl border-2 border-dashed border-border bg-white py-10 px-6 mt-16 text-center" style={{ width: 460 }}>
                  <div className="w-10 h-10 rounded-full bg-[#EEEDFE] flex items-center justify-center mb-2 mx-auto">
                    <Plus size={18} className="text-[#534AB7]" />
                  </div>
                  <p className="text-xs font-semibold text-foreground mb-1">Comece o seu fluxo</p>
                  <p className="text-[11px] text-muted-foreground mb-3 max-w-xs mx-auto">
                    Arraste uma pergunta do banco ao lado, ou clique em &quot;Nova Pergunta&quot;.
                  </p>
                </div>
              </Panel>
            )}
          </ReactFlow>
        </div>

        {drawerNode && (
          <DrawerBloco
            node={drawerNode}
            perguntas={perguntas}
            edges={edges}
            onClose={() => setDrawerNodeId(null)}
            onUpdate={(data) => setNodes((nds) => nds.map((n) => (n.id === drawerNode.id && n.type === "pergunta" ? { ...n, data: { ...n.data, ...data } } : n)))}
            onSetRoute={(sourceHandle, target) => setOptionRoute(drawerNode.id, sourceHandle, target)}
          />
        )}
      </div>
    </EditorChrome>
    </FlowActions.Provider>
  )
}

// ── Drawer de edição de pergunta (compartilhado) ──────────────────
function DrawerBloco({
  node, perguntas, edges, onClose, onUpdate, onSetRoute,
}: {
  node: PerguntaNodeT
  perguntas: PerguntaNodeT[]
  edges: Edge[]
  onClose: () => void
  onUpdate: (data: Partial<PerguntaNodeData>) => void
  onSetRoute: (sourceHandle: string, target: string | null) => void
}) {
  const bloco = node.data

  // Para cada opção, encontra o destino atualmente conectado (se houver)
  const destinoDaOpcao = (sourceHandle: string) =>
    edges.find((e) => e.source === node.id && e.sourceHandle === sourceHandle)?.target ?? ""

  const destinosDisponiveis = perguntas.filter((p) => p.id !== node.id)

  return (
    <div className="fixed right-0 top-14 bottom-0 w-[360px] bg-white border-l border-[#E0E0E8] flex flex-col z-30 shadow-lg">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between shrink-0">
        <div>
          <p className="text-sm font-semibold text-foreground">Editar pergunta</p>
          <p className="text-[11px] text-muted-foreground">{bloco.tema} › {bloco.subtema}</p>
        </div>
        <button onClick={onClose} className="text-[#AAA] hover:text-foreground transition-colors">
          <X size={15} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground">Texto da pergunta</label>
          <textarea
            className="w-full h-20 text-xs border border-border rounded-md px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#7F77DD] text-foreground"
            defaultValue={bloco.texto}
            onBlur={(e) => onUpdate({ texto: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-muted-foreground">Tema</label>
            <Select
              defaultValue={bloco.tema}
              onValueChange={(v) => onUpdate({ tema: v as Pergunta["tema"] })}
            >
              <SelectTrigger className="w-full" size="sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(temaInfo).map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 col-span-1">
            <label className="text-[10px] font-semibold text-muted-foreground">Peso</label>
            <Input defaultValue={String(bloco.peso)} className="h-8 text-xs" onBlur={(e) => onUpdate({ peso: Number(e.target.value) || 0 })} />
          </div>
          <div className="space-y-1 col-span-1">
            <label className="text-[10px] font-semibold text-muted-foreground">Subtema</label>
            <Input defaultValue={bloco.subtema} className="h-8 text-xs" onBlur={(e) => onUpdate({ subtema: e.target.value })} />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 mb-1">
            <Settings2 size={12} className="text-[#534AB7]" />
            <label className="text-[11px] font-semibold text-muted-foreground">Respostas</label>
          </div>
          <p className="text-[10px] text-muted-foreground mb-2">
            Todas as respostas seguem o fluxo padrão. Apenas &quot;Não se aplica&quot; pode criar um caminho alternativo — use o select abaixo ou arraste o conector roxo desta opção no canvas até outro bloco ou até &quot;Fim&quot;.
          </p>
          <div className="space-y-2">
            {bloco.opcoes.map((o, i) => {
              const isNaoSeAplica = o.label === "Não se aplica"
              const sourceHandle = `opt-${o.id}`
              const destino = destinoDaOpcao(sourceHandle)
              return (
                <div key={o.id} className={`rounded-lg border p-2.5 space-y-1.5 ${isNaoSeAplica ? "border-[#C5C0F0] bg-[#F9F8FF]" : "border-border bg-muted"}`}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border-2 border-border shrink-0" />
                    <Input
                      defaultValue={o.label}
                      className="h-7 text-xs bg-white flex-1"
                      onBlur={(e) => {
                        const opcoes = bloco.opcoes.map((op, oi) => (oi === i ? { ...op, label: e.target.value } : op))
                        onUpdate({ opcoes })
                      }}
                    />
                  </div>
                  {isNaoSeAplica && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <SkipForward size={11} className="text-[#A87FE0] shrink-0" />
                      <label className="text-[10px] text-muted-foreground shrink-0">Se selecionada, ir para</label>
                      <Select
                        value={destino || "default"}
                        onValueChange={(v) => onSetRoute(sourceHandle, v === "default" ? null : v)}
                      >
                        <SelectTrigger className="flex-1 min-w-0" size="sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="default">Fluxo padrão (próximo bloco)</SelectItem>
                          <SelectItem value="fim">Encerrar questionário</SelectItem>
                          {destinosDisponiveis.map((p) => (
                            <SelectItem key={p.id} value={p.id}>{p.data.tema} · {p.data.subtema}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <button
            onClick={() => onUpdate({ opcoes: [...bloco.opcoes, { id: `${node.id}-o${Date.now().toString(36)}`, label: "Nova opção" }] })}
            className="flex items-center gap-1.5 text-[11px] text-neutral-400 border border-dashed border-border px-3 py-1.5 rounded-md hover:text-[#534AB7] hover:border-[#AFA9EC] hover:bg-[#EEEDFE] transition-colors mt-2 w-full justify-center"
          >
            <Plus size={10} /> Adicionar opção de resposta
          </button>
        </div>
      </div>

      <div className="p-3 border-t border-border flex justify-end gap-2 shrink-0">
        <Button variant="secondary" size="sm" onClick={onClose}>Cancelar</Button>
        <Button size="sm" onClick={onClose}>Salvar pergunta</Button>
      </div>
    </div>
  )
}
