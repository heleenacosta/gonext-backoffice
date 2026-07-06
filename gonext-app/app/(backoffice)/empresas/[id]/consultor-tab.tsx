"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"
import { useKanban } from "./_kanban-context"
import {
  CONSULTORES_INFO,
  type Reuniao, type MaterialReuniao, type NotificacaoConsultor, type ReuniaoTipo,
} from "./_data"
import {
  Mail, MessageCircle, Plus, Paperclip, Trash2, Download, Send,
  Video, Users, MapPin, Calendar, Phone, Building2, ChevronDown, ChevronRight,
  Bell, BellOff, Check, AlertCircle, Clock, FileText, X,
} from "lucide-react"

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function initials(nome: string) {
  return nome.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
}

// ── Status de notificação ─────────────────────────────────────────────────────

function NotifBadge({ n }: { n?: NotificacaoConsultor }) {
  if (!n || n.status === "nao_enviado") {
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
        <AlertCircle size={9} /> Não notificada
      </span>
    )
  }
  if (n.status === "enviado") {
    return (
      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700">
        <Send size={9} /> Notificada · {n.enviadoEm}
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-50 border border-green-200 text-green-700">
      <Check size={9} /> Vista · {n.enviadoEm}
    </span>
  )
}

// ── Canal toggle ──────────────────────────────────────────────────────────────

function CanalToggle({
  canais, onChange,
}: {
  canais: ("email" | "whatsapp")[]
  onChange: (c: ("email" | "whatsapp")[]) => void
}) {
  const toggle = (c: "email" | "whatsapp") =>
    onChange(canais.includes(c) ? canais.filter(x => x !== c) : [...canais, c])

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => toggle("email")}
        className={`flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors ${
          canais.includes("email")
            ? "bg-[#003D66] border-[#003D66] text-white"
            : "border-border text-muted-foreground hover:border-[#003D66]/40"
        }`}
      >
        <Mail size={10} /> E-mail
      </button>
      <button
        onClick={() => toggle("whatsapp")}
        className={`flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors ${
          canais.includes("whatsapp")
            ? "bg-[#25D366] border-[#25D366] text-white"
            : "border-border text-muted-foreground hover:border-[#25D366]/40"
        }`}
      >
        <MessageCircle size={10} /> WhatsApp
      </button>
    </div>
  )
}

// ── Materiais section ─────────────────────────────────────────────────────────

function MateriaisSection({
  materiais,
  onAdd,
  onRemove,
  onNotificar,
  consultorNome,
  compact = false,
}: {
  materiais: MaterialReuniao[]
  onAdd: (files: FileList) => void
  onRemove: (id: string) => void
  onNotificar?: () => void
  consultorNome: string
  compact?: boolean
}) {
  const [isDragging, setIsDragging] = useState(false)
  const naoNotificados = materiais.filter(m => !m.notificado)

  function openPicker() {
    const input = document.createElement("input")
    input.type = "file"; input.multiple = true
    input.onchange = () => { if (input.files?.length) onAdd(input.files) }
    input.click()
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files.length) onAdd(e.dataTransfer.files)
  }

  return (
    <div
      className={`relative ${isDragging ? "ring-2 ring-[#534AB7] ring-offset-1 rounded-lg" : ""}`}
      onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 bg-[#EEEDFE]/80 rounded-lg flex items-center justify-center z-10 pointer-events-none">
          <p className="text-[11px] font-semibold text-[#534AB7]">Soltar para adicionar</p>
        </div>
      )}

      {materiais.length === 0 ? (
        <button
          onClick={openPicker}
          className="w-full py-4 rounded-lg border border-dashed border-border hover:border-[#534AB7]/40 hover:bg-[#EEEDFE]/20 transition-colors flex flex-col items-center gap-1.5 text-muted-foreground group"
        >
          <Paperclip size={16} className="group-hover:text-[#534AB7] transition-colors" />
          <span className="text-[11px]">Arraste arquivos ou <span className="text-[#534AB7] font-medium">clique para adicionar</span></span>
        </button>
      ) : (
        <div className="space-y-1">
          {materiais.map(m => (
            <div key={m.id} className="flex items-center gap-2 px-2.5 py-2 rounded-md border border-border bg-white hover:bg-secondary/40 group transition-colors">
              <FileText size={12} className="text-muted-foreground shrink-0" />
              <span className="text-[11px] font-medium text-foreground truncate flex-1">{m.nome}</span>
              <span className="text-[10px] text-muted-foreground shrink-0">{m.tamanho}</span>
              {!m.notificado && (
                <span className="text-[9px] px-1 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 shrink-0">Novo</span>
              )}
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                  <Download size={10} />
                </button>
                <button
                  onClick={() => onRemove(m.id)}
                  className="p-1 rounded hover:bg-danger-bg text-muted-foreground hover:text-danger transition-colors"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            </div>
          ))}

          {/* Ações de material */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={openPicker}
              className="text-[11px] text-[#534AB7] font-medium flex items-center gap-1 hover:underline underline-offset-2"
            >
              <Plus size={10} /> Adicionar arquivo
            </button>
            {naoNotificados.length > 0 && onNotificar && (
              <button
                onClick={onNotificar}
                className="ml-auto text-[11px] font-medium text-amber-700 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors"
              >
                <Bell size={9} />
                Notificar {consultorNome.split(" ")[0]} sobre {naoNotificados.length} novo{naoNotificados.length > 1 ? "s arquivo" : " arquivo"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Agendar reunião dialog ────────────────────────────────────────────────────

function NovaReuniaoDialog({
  open, onOpenChange, consultorNome, onSave,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  consultorNome: string
  onSave: (r: Reuniao) => void
}) {
  const [titulo, setTitulo] = useState("")
  const [data, setData] = useState("")
  const [horario, setHorario] = useState("")
  const [tipo, setTipo] = useState<ReuniaoTipo>("online")
  const [participantesInput, setParticipantesInput] = useState("")
  const [participantes, setParticipantes] = useState<string[]>([consultorNome])
  const [materiais, setMateriais] = useState<MaterialReuniao[]>([])
  const [canais, setCanais] = useState<("email" | "whatsapp")[]>(["email", "whatsapp"])
  const [notificarAuto, setNotificarAuto] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  function addParticipante() {
    const v = participantesInput.trim()
    if (!v || participantes.includes(v)) return
    setParticipantes(p => [...p, v])
    setParticipantesInput("")
  }

  function addFiles(files: FileList) {
    const novos: MaterialReuniao[] = Array.from(files).map((f, i) => ({
      id: `nr-${Date.now()}-${i}`,
      nome: f.name,
      tamanho: fmtFileSize(f.size),
      adicionadoEm: new Date().toLocaleDateString("pt-BR"),
      notificado: false,
    }))
    setMateriais(p => [...p, ...novos])
  }

  function reset() {
    setTitulo(""); setData(""); setHorario(""); setTipo("online")
    setParticipantesInput(""); setParticipantes([consultorNome])
    setMateriais([]); setCanais(["email", "whatsapp"]); setNotificarAuto(true); setErro(null)
  }

  function handleSave() {
    if (!titulo.trim()) { setErro("Preencha o título da reunião."); return }
    if (!data.trim())   { setErro("Informe a data da reunião."); return }
    setErro(null)
    const notif: NotificacaoConsultor = notificarAuto
      ? { canais, status: "enviado", enviadoEm: new Date().toLocaleDateString("pt-BR") + " " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) }
      : { canais, status: "nao_enviado" }
    onSave({
      titulo: titulo.trim(), data, horario, participantes, tipo, status: "agendada",
      remarcacoes: [], materiais, notificacaoConsultor: notif,
    })
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) reset(); onOpenChange(v) }}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Agendar reunião</DialogTitle>
          <DialogDescription>
            A reunião será vinculada ao consultor e ele receberá os materiais preparatórios.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3.5">
          {erro && (
            <div className="flex items-center gap-2 text-[11px] text-danger bg-danger-bg border border-danger/20 rounded-md px-3 py-2">
              <AlertCircle size={12} /> {erro}
            </div>
          )}

          {/* Título */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Título</label>
            <Input value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="Ex: Alinhamento de Governança" className="h-8 text-xs" />
          </div>

          {/* Data + Horário + Tipo */}
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1 col-span-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Data</label>
              <Input value={data} onChange={e => setData(e.target.value)} placeholder="DD/MM/AAAA" className="h-8 text-xs" />
            </div>
            <div className="space-y-1 col-span-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Horário</label>
              <Input value={horario} onChange={e => setHorario(e.target.value)} placeholder="HH:MM" className="h-8 text-xs" />
            </div>
            <div className="space-y-1 col-span-1">
              <label className="text-[11px] font-semibold text-muted-foreground">Tipo</label>
              <Select value={tipo} onValueChange={v => setTipo(v as ReuniaoTipo)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="presencial">Presencial</SelectItem>
                  <SelectItem value="visita">Visita</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Participantes */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground">Participantes</label>
            <div className="flex gap-1">
              <Input
                value={participantesInput}
                onChange={e => setParticipantesInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addParticipante() } }}
                placeholder="Nome do participante"
                className="h-8 text-xs flex-1"
              />
              <Button size="sm" variant="outline" onClick={addParticipante} className="h-8 px-2">
                <Plus size={12} />
              </Button>
            </div>
            {participantes.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {participantes.map(p => (
                  <span key={p} className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${p === consultorNome ? "bg-[#EEEDFE] border-[#AFA9EC] text-[#534AB7] font-medium" : "bg-muted border-border text-muted-foreground"}`}>
                    {p === consultorNome && <span className="text-[9px]">Consultor</span>}
                    {p !== consultorNome && (
                      <button onClick={() => setParticipantes(prev => prev.filter(x => x !== p))}>
                        <X size={9} />
                      </button>
                    )}
                    {p}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Materiais preparatórios */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground">Materiais preparatórios</label>
            <MateriaisSection
              materiais={materiais}
              onAdd={addFiles}
              onRemove={id => setMateriais(p => p.filter(m => m.id !== id))}
              consultorNome={consultorNome}
              compact
            />
          </div>

          {/* Notificação */}
          <div className="rounded-lg border border-border p-3 space-y-2.5">
            <div
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setNotificarAuto(v => !v)}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`rounded-full flex items-center transition-colors shrink-0 ${notificarAuto ? "bg-[#534AB7]" : "bg-neutral-300"}`}
                  style={{ width: 28, height: 16, position: "relative" }}
                >
                  <div className={`absolute w-3 h-3 rounded-full bg-white shadow transition-transform duration-150 ${notificarAuto ? "translate-x-3.5" : "translate-x-0.5"}`} />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-foreground">Notificar consultor ao agendar</p>
                  <p className="text-[10px] text-muted-foreground">Envio automático ao salvar a reunião</p>
                </div>
              </div>
              {notificarAuto ? <Bell size={12} className="text-[#534AB7]" /> : <BellOff size={12} className="text-muted-foreground" />}
            </div>

            {notificarAuto && (
              <div className="pl-9 space-y-1">
                <p className="text-[10px] text-muted-foreground">Canais de envio:</p>
                <CanalToggle canais={canais} onChange={setCanais} />
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => { reset(); onOpenChange(false) }}>Cancelar</Button>
          <Button size="sm" onClick={handleSave}>
            {notificarAuto ? <><Send size={12} /> Agendar e notificar</> : <><Calendar size={12} /> Agendar reunião</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Reunião card ──────────────────────────────────────────────────────────────

function ReuniaoCard({
  reuniao, onUpdate, consultorNome, index,
}: {
  reuniao: Reuniao
  onUpdate: (r: Reuniao) => void
  consultorNome: string
  index: number
}) {
  const { toast } = useToast()
  const [expanded, setExpanded] = useState(false)
  const [canais, setCanais] = useState<("email" | "whatsapp")[]>(
    reuniao.notificacaoConsultor?.canais ?? ["email", "whatsapp"]
  )

  const tipoConfig = {
    online:     { icon: <Video size={12} />,    label: "Online",     cor: "bg-blue-50 text-blue-700 border-blue-200" },
    presencial: { icon: <Users size={12} />,    label: "Presencial", cor: "bg-navy-50 text-[#003D66] border-blue-100" },
    visita:     { icon: <MapPin size={12} />,   label: "Visita",     cor: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  }
  const tc = tipoConfig[reuniao.tipo]
  const naoNotificado = !reuniao.notificacaoConsultor || reuniao.notificacaoConsultor.status === "nao_enviado"

  function handleNotificar() {
    const now = new Date()
    const enviadoEm = now.toLocaleDateString("pt-BR") + " " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    const canaisLabel = canais.map(c => c === "email" ? "e-mail" : "WhatsApp").join(" e ")
    onUpdate({
      ...reuniao,
      materiais: reuniao.materiais.map(m => ({ ...m, notificado: true })),
      notificacaoConsultor: { canais, status: "enviado", enviadoEm },
    })
    toast({ title: "Consultor notificado", description: `${consultorNome.split(" ")[0]} foi notificado via ${canaisLabel}.`, variant: "success" })
  }

  function handleAddMateriais(files: FileList) {
    const novos: MaterialReuniao[] = Array.from(files).map((f, i) => ({
      id: `m-${Date.now()}-${i}`,
      nome: f.name,
      tamanho: fmtFileSize(f.size),
      adicionadoEm: new Date().toLocaleDateString("pt-BR"),
      notificado: false,
    }))
    onUpdate({ ...reuniao, materiais: [...reuniao.materiais, ...novos] })
  }

  function handleNotificarMateriais() {
    const now = new Date()
    const enviadoEm = now.toLocaleDateString("pt-BR") + " " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    onUpdate({
      ...reuniao,
      materiais: reuniao.materiais.map(m => ({ ...m, notificado: true })),
      notificacaoConsultor: { canais, status: "enviado", enviadoEm },
    })
    toast({ title: "Materiais notificados", description: `${consultorNome.split(" ")[0]} foi avisado sobre os novos arquivos.`, variant: "success" })
  }

  return (
    <div className={`rounded-lg border transition-all ${reuniao.status === "agendada" ? "border-border bg-white" : "border-border bg-secondary/30"}`}>
      {/* Header da reunião */}
      <div
        className="flex items-start gap-3 p-3.5 cursor-pointer"
        onClick={() => setExpanded(v => !v)}
      >
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${reuniao.status === "agendada" ? "bg-[#EEEDFE]" : "bg-secondary"}`}>
          <span className={reuniao.status === "agendada" ? "text-[#534AB7]" : "text-muted-foreground"}>{tc.icon}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className={`text-xs font-semibold leading-tight ${reuniao.status === "realizada" ? "text-muted-foreground" : "text-foreground"}`}>
              {reuniao.titulo}
            </p>
            <div className="flex items-center gap-1 shrink-0">
              {reuniao.materiais.length > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted border border-border text-muted-foreground flex items-center gap-0.5">
                  <Paperclip size={8} /> {reuniao.materiais.length}
                </span>
              )}
              {expanded ? <ChevronDown size={12} className="text-muted-foreground" /> : <ChevronRight size={12} className="text-muted-foreground" />}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {(reuniao.data || reuniao.horario) && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Clock size={9} /> {reuniao.data}{reuniao.horario && ` · ${reuniao.horario}`}
              </span>
            )}
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${tc.cor}`}>{tc.label}</span>
            <NotifBadge n={reuniao.notificacaoConsultor} />
          </div>
        </div>
      </div>

      {/* Painel expandido */}
      {expanded && (
        <div className="px-3.5 pb-3.5 space-y-3 border-t border-border pt-3">
          {/* Participantes */}
          {reuniao.participantes.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {reuniao.participantes.map(p => (
                <span key={p} className={`text-[10px] px-1.5 py-0.5 rounded-full border ${p === consultorNome ? "bg-[#EEEDFE] border-[#AFA9EC] text-[#534AB7] font-medium" : "bg-muted border-border text-muted-foreground"}`}>
                  {p}
                </span>
              ))}
            </div>
          )}

          {/* Materiais */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
              <Paperclip size={10} /> Materiais preparatórios
            </p>
            <MateriaisSection
              materiais={reuniao.materiais}
              onAdd={handleAddMateriais}
              onRemove={id => onUpdate({ ...reuniao, materiais: reuniao.materiais.filter(m => m.id !== id) })}
              onNotificar={handleNotificarMateriais}
              consultorNome={consultorNome}
            />
          </div>

          {/* Notificação */}
          {reuniao.status === "agendada" && (
            <div className="rounded-lg border border-border p-3 space-y-2">
              <p className="text-[11px] font-semibold text-foreground flex items-center gap-1.5">
                <Bell size={11} /> Notificar consultor
              </p>
              <CanalToggle canais={canais} onChange={setCanais} />
              <Button
                size="sm"
                className="w-full"
                disabled={canais.length === 0}
                onClick={handleNotificar}
              >
                <Send size={12} />
                {naoNotificado ? "Notificar agora" : "Reenviar notificação"}
              </Button>
              {!naoNotificado && reuniao.notificacaoConsultor && (
                <p className="text-[10px] text-center text-muted-foreground">
                  Última notificação: {reuniao.notificacaoConsultor.enviadoEm}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Filtros de reuniões ───────────────────────────────────────────────────────

const FILTROS_REUNIAO = [
  { id: "canceladas",  label: "Canceladas" },
  { id: "remarcadas",  label: "Remarcadas" },
  { id: "presenciais", label: "Presenciais" },
  { id: "online",      label: "Online" },
  { id: "visitas",     label: "Visitas técnicas" },
] as const

// ── Consultor Tab ─────────────────────────────────────────────────────────────

export function ConsultorTab({ consultorNome }: { consultorNome: string }) {
  const { toast } = useToast()
  const { cards, setCards, reunioes, setReunioes } = useKanban()
  const [novaReuniaoOpen, setNovaReuniaoOpen] = useState(false)
  const [secaoAtividades, setSecaoAtividades] = useState(true)
  const [reunioFiltros, setReuniaoFiltros] = useState<string[]>([])

  const info = CONSULTORES_INFO[consultorNome] ?? { email: "—", whatsapp: "—", cargo: "Consultor de Governança" }
  const proximas   = reunioes.filter(r => r.status === "agendada")
  const realizadas = reunioes.filter(r => r.status === "realizada")

  const filtrarReunioes = (lista: Reuniao[]) => {
    if (reunioFiltros.length === 0) return lista
    return lista.filter(r =>
      reunioFiltros.some(f => {
        if (f === "canceladas")  return r.status === "cancelada"
        if (f === "remarcadas")  return (r.remarcacoes?.length ?? 0) > 0
        if (f === "presenciais") return r.tipo === "presencial"
        if (f === "online")      return r.tipo === "online"
        if (f === "visitas")     return r.tipo === "visita"
        return false
      })
    )
  }
  const toggleFiltro = (f: string) =>
    setReuniaoFiltros(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])

  const proximasFiltradas  = filtrarReunioes(proximas)
  const realizadasFiltradas = filtrarReunioes(realizadas)

  // Cards do Kanban vinculados a este consultor (novo campo) ou com legacy consultorEnvolvido
  const cardsConsultor = cards.filter(c =>
    c.consultoresVinculados?.includes(consultorNome) ?? c.consultorEnvolvido
  )
  // "ata" no Kanban = ata de reunião; exibe na seção de reuniões como "Do plano"
  const reunioesDoPlano = cardsConsultor.filter(c => c.tipo === "ata")
  // Demais atividades (não-ata) aparecem na seção "Atividades do plano"
  const atividadesConsultor = cardsConsultor.filter(c => c.tipo !== "ata")

  // Contagem de notificações pendentes (reuniões agendadas + cards não notificados)
  const pendentesReunioes = proximas.filter(r => !r.notificacaoConsultor || r.notificacaoConsultor.status === "nao_enviado").length
  const pendentesCards = reunioesDoPlano.filter(c => !c.notificacaoConsultor || c.notificacaoConsultor.status === "nao_enviado").length
  const pendentes = pendentesReunioes + pendentesCards

  function handleUpdateReuniao(index: number, updated: Reuniao) {
    setReunioes(prev => prev.map((r, i) => i === index ? updated : r))
  }

  function handleAddReuniao(r: Reuniao) {
    setReunioes(prev => [...prev, r])
    if (r.notificacaoConsultor?.status === "enviado") {
      toast({ title: "Reunião agendada e consultor notificado", description: `${consultorNome.split(" ")[0]} recebeu o convite via ${r.notificacaoConsultor.canais.map(c => c === "email" ? "e-mail" : "WhatsApp").join(" e ")}.`, variant: "success" })
    } else {
      toast({ title: "Reunião agendada", description: "Lembre-se de notificar o consultor quando estiver pronto." })
    }
  }

  return (
    <div className="p-5 space-y-5">

      {/* ── Perfil + Contato ── */}
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="p-5 flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
            <span className="text-lg font-bold text-[#534AB7]">{initials(consultorNome)}</span>
          </div>
          <div className="flex-1">
            <p className="text-base font-semibold">{consultorNome}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{info.cargo}</p>
            <div className="flex items-center gap-4 mt-3">
              <a href={`mailto:${info.email}`} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                <Mail size={12} /> {info.email}
              </a>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MessageCircle size={12} /> {info.whatsapp}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant="default" className="text-[10px]">Responsável</Badge>
            {pendentes > 0 && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 flex items-center gap-1">
                <Bell size={9} /> {pendentes} não notificada{pendentes > 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Reuniões ── */}
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Reuniões</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {proximas.length} próxima{proximas.length !== 1 ? "s" : ""} · {realizadas.length} realizada{realizadas.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button size="sm" onClick={() => setNovaReuniaoOpen(true)}>
            <Plus size={13} /> Agendar reunião
          </Button>
        </div>

        {/* Filtros */}
        {(proximas.length + realizadas.length) > 0 && (
          <div className="px-4 py-2 flex flex-wrap items-center gap-1.5 border-b border-border/60 bg-muted/20">
            <span className="text-[10px] text-muted-foreground font-medium shrink-0">Filtrar:</span>
            {FILTROS_REUNIAO.map(f => (
              <button
                key={f.id}
                onClick={() => toggleFiltro(f.id)}
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full border transition-colors ${
                  reunioFiltros.includes(f.id)
                    ? "bg-[#534AB7] border-[#534AB7] text-white"
                    : "border-border text-muted-foreground hover:border-[#534AB7]/40 hover:text-[#534AB7]"
                }`}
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

        <div className="p-4 space-y-3">
          {/* Próximas */}
          {proximasFiltradas.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Próximas</p>
              {proximasFiltradas.map((r, i) => {
                const globalIdx = reunioes.indexOf(r)
                return (
                  <ReuniaoCard
                    key={i}
                    index={globalIdx}
                    reuniao={r}
                    onUpdate={updated => handleUpdateReuniao(globalIdx, updated)}
                    consultorNome={consultorNome}
                  />
                )
              })}
            </div>
          )}

          {proximas.length === 0 && reunioesDoPlano.length === 0 && (
            <div className="py-6 text-center">
              <p className="text-xs text-muted-foreground">Nenhuma reunião agendada.</p>
              <button onClick={() => setNovaReuniaoOpen(true)} className="text-xs text-[#534AB7] font-medium mt-1 hover:underline">
                Agendar agora
              </button>
            </div>
          )}

          {/* ── Reuniões / visitas do plano (cards "ata" com consultorEnvolvido) ── */}
          {reunioesDoPlano.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <FileText size={10} /> Do plano
              </p>
              {reunioesDoPlano.map(card => {
                const statusCor = card.status === "concluido"
                  ? "bg-green-50 border-green-200 text-green-700"
                  : card.status === "a_fazer"
                  ? "bg-gray-50 border-gray-200 text-gray-600"
                  : "bg-[#EEEDFE] border-[#534AB7]/20 text-[#534AB7]"
                return (
                  <div key={card.id} className="rounded-lg border border-border p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold leading-snug">{card.titulo}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-[10px] text-muted-foreground">{card.fase}</span>
                          {card.dataEntrega && (
                            <>
                              <span className="text-[10px] text-muted-foreground/40">·</span>
                              <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                                <Calendar size={9} /> {card.dataEntrega}
                              </span>
                            </>
                          )}
                          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${statusCor}`}>
                            {card.status === "concluido" ? "Realizada" : card.status === "a_fazer" ? "Pendente" : "Em andamento"}
                          </span>
                        </div>
                      </div>
                      {/* Badge de notificação */}
                      <NotifBadge n={card.notificacaoConsultor} />
                    </div>
                    {/* Notificar se ainda não enviado */}
                    {(!card.notificacaoConsultor || card.notificacaoConsultor.status === "nao_enviado") && (
                      <button
                        className="flex items-center gap-1 text-[10px] font-medium text-[#534AB7] hover:underline"
                        onClick={() => {
                          const now = new Date()
                          const enviadoEm = now.toLocaleDateString("pt-BR") + " " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
                          setCards(prev => prev.map(c => c.id !== card.id ? c : {
                            ...c,
                            notificacaoConsultor: { canais: ["email", "whatsapp"], status: "enviado", enviadoEm },
                          }))
                          toast({ title: "Consultor notificado", description: `"${card.titulo}" compartilhado com ${consultorNome.split(" ")[0]}.`, variant: "success" })
                        }}
                      >
                        <Send size={9} /> Notificar consultor
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Realizadas (collapsible) */}
          {realizadasFiltradas.length > 0 && (
            <details className="group" open={false}>
              <summary className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground cursor-pointer list-none pt-2 border-t border-border">
                <ChevronRight size={12} className="group-open:rotate-90 transition-transform" />
                <span className="uppercase tracking-wide">Realizadas ({realizadasFiltradas.length})</span>
              </summary>
              <div className="space-y-2 mt-2">
                {realizadasFiltradas.map((r, i) => {
                  const globalIdx = reunioes.indexOf(r)
                  return (
                    <ReuniaoCard
                      key={i}
                      index={globalIdx}
                      reuniao={r}
                      onUpdate={updated => handleUpdateReuniao(globalIdx, updated)}
                      consultorNome={consultorNome}
                    />
                  )
                })}
              </div>
            </details>
          )}
          {reunioFiltros.length > 0 && proximasFiltradas.length === 0 && realizadasFiltradas.length === 0 && (
            <div className="py-6 text-center">
              <p className="text-xs text-muted-foreground">Nenhuma reunião corresponde aos filtros.</p>
              <button onClick={() => setReuniaoFiltros([])} className="text-xs text-[#534AB7] font-medium mt-1 hover:underline">
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Atividades do plano com consultor ── */}
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div
          className="px-5 py-3.5 border-b border-border flex items-center justify-between cursor-pointer"
          onClick={() => setSecaoAtividades(v => !v)}
        >
          <div>
            <p className="text-sm font-semibold">Atividades do plano</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {atividadesConsultor.length > 0
                ? `${atividadesConsultor.length} atividade${atividadesConsultor.length > 1 ? "s" : ""} com consultor vinculado`
                : "Nenhuma atividade vinculada ao consultor ainda"}
            </p>
          </div>
          {secaoAtividades ? <ChevronDown size={14} className="text-muted-foreground" /> : <ChevronRight size={14} className="text-muted-foreground" />}
        </div>

        {secaoAtividades && (
          <div className="divide-y divide-border">
            {atividadesConsultor.length === 0 ? (
              <div className="p-5 text-center">
                <p className="text-xs text-muted-foreground">
                  Ao vincular o consultor a uma atividade no Plano de Ação, ela aparecerá aqui.
                </p>
              </div>
            ) : (
              atividadesConsultor.map(card => {
                const notif = card.notificacaoConsultor
                const naoNotif = !notif || notif.status === "nao_enviado"
                return (
                  <div key={card.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-secondary/30 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{card.titulo}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-[10px] text-muted-foreground">{card.fase}</span>
                        {card.dataEntrega && (
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Clock size={9} /> {card.dataEntrega}
                          </span>
                        )}
                      </div>
                    </div>
                    <NotifBadge n={notif} />
                    {naoNotif && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-[11px] gap-1 shrink-0"
                        onClick={() => {
                          const now = new Date()
                          const enviadoEm = now.toLocaleDateString("pt-BR") + " " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
                          setCards(prev => prev.map(c => c.id === card.id
                            ? { ...c, notificacaoConsultor: { canais: ["email", "whatsapp"], status: "enviado", enviadoEm } }
                            : c
                          ))
                          toast({ title: "Consultor notificado", description: `${consultorNome.split(" ")[0]} foi notificado sobre "${card.titulo}".`, variant: "success" })
                        }}
                      >
                        <Send size={10} /> Notificar
                      </Button>
                    )}
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>

      <NovaReuniaoDialog
        open={novaReuniaoOpen}
        onOpenChange={setNovaReuniaoOpen}
        consultorNome={consultorNome}
        onSave={handleAddReuniao}
      />
    </div>
  )
}
