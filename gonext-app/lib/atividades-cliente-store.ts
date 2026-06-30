/**
 * Reactive singleton store for client-assigned activities.
 * Works across client-side route navigation (SPA) without a database.
 * Backoffice writes → client dashboard reads reactively.
 */

export type AtividadeClienteStatus =
  | "nova"        // just assigned, not yet seen
  | "em_andamento"
  | "aguardando_cliente"
  | "concluida"
  | "cancelada"

export type AtividadeClienteDoc = {
  id: string
  nome: string
  adicionadoEm: string
}

export type AtividadeCliente = {
  id: string          // same as KanbanCard id
  titulo: string
  fase: string
  tipo: string        // "ata" | "documento" | "atividade" | "assinatura"
  status: AtividadeClienteStatus
  dataEntrega?: string
  /** Who in the client team is the point of contact */
  clienteNome: string
  /** Backoffice person who assigned */
  backofficeNome: string
  documentos: AtividadeClienteDoc[]
  acaoNecessaria?: string  // what the client needs to do
  notificadoEm?: string
  concluidaEm?: string
  comentarios: { autor: string; texto: string; data: string }[]
}

// ── Initial mock data (pre-populated so client dashboard shows content) ──────

const MOCK_INICIAL: AtividadeCliente[] = [
  {
    id: "ativ-001",
    titulo: "PDGC — Protocolo Geral de Governança",
    fase: "Fase 2 · Instrumentos da Governança",
    tipo: "assinatura",
    status: "aguardando_cliente",
    dataEntrega: "30/07/2026",
    clienteNome: "Carlos Plantar",
    backofficeNome: "Helena Costa",
    documentos: [
      { id: "d1", nome: "PDGC_v3_final.pdf", adicionadoEm: "20/06/2026" },
      { id: "d2", nome: "Resumo_executivo.pdf", adicionadoEm: "20/06/2026" },
    ],
    acaoNecessaria: "Leia o documento e assine digitalmente até 30/07",
    notificadoEm: "20/06/2026 09:14",
    comentarios: [],
  },
  {
    id: "ativ-002",
    titulo: "Questionário de Maturidade — Propriedade",
    fase: "Fase 1 · Diagnóstico",
    tipo: "atividade",
    status: "nova",
    dataEntrega: "10/07/2026",
    clienteNome: "Ana Plantar",
    backofficeNome: "Ricardo Oliveira",
    documentos: [],
    acaoNecessaria: "Responda o questionário online antes do vencimento",
    notificadoEm: "28/06/2026 14:30",
    comentarios: [],
  },
  {
    id: "ativ-003",
    titulo: "Ata — Reunião de Alinhamento do Conselho",
    fase: "Fase 3 · Conselho de Administração",
    tipo: "ata",
    status: "em_andamento",
    dataEntrega: "15/07/2026",
    clienteNome: "Roberto Plantar",
    backofficeNome: "Helena Costa",
    documentos: [
      { id: "d3", nome: "Ata_reuniao_junho.pdf", adicionadoEm: "25/06/2026" },
    ],
    acaoNecessaria: "Revise e aprove a ata para publicação",
    notificadoEm: "25/06/2026 16:00",
    comentarios: [],
  },
]

// ── Store state ────────────────────────────────────────────────────────────────

let _store: AtividadeCliente[] = [...MOCK_INICIAL]
const _listeners = new Set<() => void>()

function notify() {
  _listeners.forEach(fn => fn())
}

// ── Public API ─────────────────────────────────────────────────────────────────

export function getAtividadesCliente(): AtividadeCliente[] {
  return _store
}

export function subscribe(fn: () => void): () => void {
  _listeners.add(fn)
  return () => _listeners.delete(fn)
}

/** Called by backoffice when saving a card with a "cliente" responsável. */
export function syncAtividadeCliente(
  card: {
    id: string
    titulo: string
    fase: string
    tipo: string
    status: string
    dataEntrega?: string
    documentos?: { id: string; nome: string; data: string }[]
  },
  clienteNome: string,
  backofficeNome: string,
) {
  const existing = _store.find(a => a.id === card.id)
  const now = new Date()
  const notificadoEm = now.toLocaleDateString("pt-BR") + " " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })

  if (existing) {
    // update existing — preserve status/comentarios, refresh metadata
    _store = _store.map(a => a.id !== card.id ? a : {
      ...a,
      titulo: card.titulo,
      fase: card.fase,
      tipo: card.tipo,
      dataEntrega: card.dataEntrega,
      clienteNome,
      backofficeNome,
      documentos: (card.documentos ?? []).map(d => ({ id: d.id, nome: d.nome, adicionadoEm: d.data })),
    })
  } else {
    // new assignment
    const novaAtividade: AtividadeCliente = {
      id: card.id,
      titulo: card.titulo,
      fase: card.fase,
      tipo: card.tipo,
      status: "nova",
      dataEntrega: card.dataEntrega,
      clienteNome,
      backofficeNome,
      documentos: (card.documentos ?? []).map(d => ({ id: d.id, nome: d.nome, adicionadoEm: d.data })),
      acaoNecessaria: acaoParaTipo(card.tipo),
      notificadoEm,
      comentarios: [],
    }
    _store = [novaAtividade, ..._store]
  }
  notify()
}

/** Called by client to update status (e.g. mark as concluída). */
export function updateAtividadeStatus(id: string, status: AtividadeClienteStatus, extra?: Partial<AtividadeCliente>) {
  _store = _store.map(a => a.id !== id ? a : {
    ...a,
    status,
    concluidaEm: status === "concluida" ? new Date().toLocaleDateString("pt-BR") : a.concluidaEm,
    ...extra,
  })
  notify()
}

/** Called by client to add a comment. */
export function addComentario(id: string, texto: string, autor: string) {
  const data = new Date().toLocaleDateString("pt-BR")
  _store = _store.map(a => a.id !== id ? a : {
    ...a,
    status: a.status === "nova" ? "em_andamento" : a.status,
    comentarios: [...a.comentarios, { autor, texto, data }],
  })
  notify()
}

function acaoParaTipo(tipo: string): string {
  if (tipo === "assinatura") return "Revise e assine o documento digitalmente"
  if (tipo === "ata")        return "Revise e aprove a ata para publicação"
  if (tipo === "documento")  return "Leia o documento e confirme o recebimento"
  return "Conclua esta atividade e sinalize o backoffice"
}
