"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GaugeChart } from "@/components/charts/gauge-chart"
import { GanttChart } from "@/components/charts/gantt-chart"
import { AtividadePanel } from "@/components/cronograma/atividade-panel"
import { NotificationBell, type Notificacao } from "@/components/notifications/notification-bell"
import { nivelFromScore } from "@/lib/governanca"
import {
  ChevronRight,
  Calendar, CalendarDays, Users, BookOpen, Clock, TrendingUp, CalendarClock,
  Mic, FileText, ExternalLink, Sparkles, GraduationCap, Video,
  MapPin, AlertCircle, Activity, CheckCircle2, MessageSquare, Paperclip,
  Send, ChevronDown, X, User, PenLine,
} from "lucide-react"
import {
  GANTT_CRONOGRAMA, MESES, ANO_BOUNDARIES, HOJE_IDX, HISTORICO_ATIVIDADES,
} from "@/lib/cronograma-cliente"
import {
  getAtividadesCliente, subscribe, updateAtividadeStatus, addComentario,
  type AtividadeCliente, type AtividadeClienteStatus,
} from "@/lib/atividades-cliente-store"

// ── Dados: Governança ──────────────────────────────────────────────
const nivelGeral = 64

// ── Dados: Notificações ────────────────────────────────────────────
const notificacoes: Notificacao[] = [
  {
    id: 1, tipo: "formulario",
    titulo: "Formulário pendente",
    desc: "Diagnóstico de Governança — Responda o formulário de entrevistas até 20/06",
    href: "/cliente/projetos/1", naoLida: true, quando: "Hoje, 09:14",
  },
  {
    id: 2, tipo: "documento",
    titulo: "Novo documento disponível",
    desc: "Relatório Parcial — Maturidade ESG foi publicado no seu projeto",
    href: "/cliente/projetos/3", naoLida: true, quando: "Ontem, 16:42",
  },
  {
    id: 3, tipo: "atualizacao",
    titulo: "Reunião remarcada",
    desc: "A reunião de alinhamento foi remarcada para 25/06/2026 às 14h",
    href: "/cliente/projetos/1", naoLida: false, quando: "15/06/2026",
  },
]

// ── Dados: Agenda & Família ────────────────────────────────────────

const proximaReuniao = {
  titulo: "Conselho de Família",
  tipo: "Reunião Ordinária",
  data: "25/06/2026",
  hora: "14h00",
  local: "Sede — São Paulo",
  diasRestantes: 8,
  confirmados: 5,
  total: 7,
}

const pendencias = [
  { texto: "PDGC — Protocolo Geral de Governança aguarda sua assinatura digital", contexto: "Fase 2 · Instrumentos da Governança", status: "Urgente", href: "/cliente/projetos/1" },
  { texto: "Questionário de Maturidade — Propriedade pendente de resposta", contexto: "Diagnóstico de Governança · Vence em 10/07/2026", status: "Pendente", href: "/cliente/projetos/1" },
  { texto: "Ata da reunião de maio aguarda sua aprovação", contexto: "Conselho de Família", status: "Em revisão", href: "/cliente/familia/reunioes" },
]

const pdiCompetencias = [
  { nome: "Gestão de Conflitos Familiares", progresso: 72 },
  { nome: "Liderança em Governança Corporativa", progresso: 85 },
  { nome: "ESG e Sustentabilidade Empresarial", progresso: 40 },
  { nome: "Planejamento Sucessório Avançado", progresso: 0 },
]

const pdiProgresso = Math.round(pdiCompetencias.reduce((s, c) => s + c.progresso, 0) / pdiCompetencias.length)

const atividadeRecente = [
  { initials: "PA", autor: "Dra. Patricia Alvarez", acao: "publicou a Ata da RO de Maio", quando: "há 2 dias" },
  { initials: "LF", autor: "Profa. Lucia Ferreira", acao: "atualizou o cronograma do Comitê ESG", quando: "há 4 dias" },
  { initials: "CM", autor: "Carlos Mendes", acao: "comentou na Política de Dividendos", quando: "há 5 dias" },
]

// ── Dados: Recursos para Evoluir ───────────────────────────────────
type RecursoTipo = "podcast" | "artigo" | "livro" | "webinar"

interface Recurso {
  tipo: RecursoTipo
  titulo: string
  desc: string
  meta: string
  href: string
}

const RECURSOS: Recurso[] = [
  {
    tipo: "podcast",
    titulo: "Governança familiar: estruturando o conselho nas próximas gerações",
    desc: "Eduardo Lima e convidados discutem modelos de conselho em empresas do agronegócio.",
    meta: "42 min",
    href: "#podcast-1",
  },
  {
    tipo: "artigo",
    titulo: "Os 5 pilares do protocolo societário que empresas familiares negligenciam",
    desc: "Análise com dados de 200+ empresas familiares brasileiras. Publicado pela GoNext.",
    meta: "8 min leitura",
    href: "#artigo-1",
  },
  {
    tipo: "livro",
    titulo: "A empresa familiar sustentável — governança, sucessão e longevidade",
    desc: "Indicado pela equipe GoNext. Base teórica de referência para o Protocolo Familiar.",
    meta: "Recomendado GoNext",
    href: "#livro-1",
  },
  {
    tipo: "webinar",
    titulo: "Como implementar um sistema de alçadas eficiente em empresas do agro",
    desc: "Gravação completa do webinar com Q&A. Acesso exclusivo para clientes GoNext.",
    meta: "1h 12min",
    href: "#webinar-1",
  },
]

const TIPO_RECURSO = {
  podcast: {
    label: "Podcast",
    icon: Mic,
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    cta: "Ouvir",
  },
  artigo: {
    label: "Artigo",
    icon: FileText,
    bg: "bg-[#E6F1FB]",
    text: "text-[#185FA5]",
    border: "border-[#b5d4f4]",
    cta: "Ler",
  },
  livro: {
    label: "Livro",
    icon: BookOpen,
    bg: "bg-[#EEEDFE]",
    text: "text-[#534AB7]",
    border: "border-[#AFA9EC]",
    cta: "Ver",
  },
  webinar: {
    label: "Webinar",
    icon: Video,
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
    cta: "Assistir",
  },
}

// ── Minhas Atividades ──────────────────────────────────────────────

const STATUS_CONFIG: Record<AtividadeClienteStatus, {
  label: string
  textColor: string
  bgColor: string
  borderColor: string
  accentColor: string   // left-border strip color (CSS hex)
  dotColor: string
}> = {
  nova:               { label: "Nova",          textColor: "text-[#534AB7]", bgColor: "bg-[#F3F2FD]", borderColor: "border-[#D4D0F7]", accentColor: "#534AB7", dotColor: "bg-[#534AB7]" },
  em_andamento:       { label: "Em andamento",  textColor: "text-[#003D66]", bgColor: "bg-[#E8F2FA]", borderColor: "border-[#B4D4ED]", accentColor: "#003D66", dotColor: "bg-[#003D66]" },
  aguardando_cliente: { label: "Aguarda você",  textColor: "text-amber-700", bgColor: "bg-amber-50",  borderColor: "border-amber-200", accentColor: "#D97706", dotColor: "bg-amber-500" },
  concluida:          { label: "Concluída",      textColor: "text-[#0F6E56]", bgColor: "bg-[#EAF5F2]", borderColor: "border-[#A8D8CC]", accentColor: "#0F6E56", dotColor: "bg-[#0F6E56]" },
  cancelada:          { label: "Cancelada",      textColor: "text-gray-400",  bgColor: "bg-gray-50",   borderColor: "border-gray-200",  accentColor: "#D1D5DB", dotColor: "bg-gray-300" },
}

const TIPO_META: Record<string, { icon: React.ReactNode; label: string; iconBg: string }> = {
  assinatura: { icon: <PenLine size={13} />,     label: "Assinatura",  iconBg: "text-[#534AB7] bg-[#EEEDFE]" },
  ata:        { icon: <FileText size={13} />,    label: "Ata",         iconBg: "text-[#003D66] bg-[#E0EBF5]" },
  documento:  { icon: <FileText size={13} />,    label: "Documento",   iconBg: "text-gray-500 bg-gray-100" },
  atividade:  { icon: <CheckCircle2 size={13} />, label: "Atividade",  iconBg: "text-[#0F6E56] bg-[#E6F3EF]" },
}

function urgenciaPrazo(dataEntrega?: string): "urgente" | "proximo" | "ok" | null {
  if (!dataEntrega) return null
  const [d, m, y] = dataEntrega.split("/").map(Number)
  const prazo = new Date(y, m - 1, d)
  const hoje = new Date()
  const diff = Math.ceil((prazo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
  if (diff <= 3)  return "urgente"
  if (diff <= 10) return "proximo"
  return "ok"
}

function AtividadeCard({ atividade, onUpdate }: {
  atividade: AtividadeCliente
  onUpdate: () => void
}) {
  const [expanded, setExpanded] = useState(atividade.status === "nova")
  const [comentando, setComentando] = useState(false)
  const [textoComentario, setTextoComentario] = useState("")

  const cfg = STATUS_CONFIG[atividade.status]
  const tipoMeta = TIPO_META[atividade.tipo] ?? TIPO_META.atividade
  const urg = urgenciaPrazo(atividade.dataEntrega)
  const isActive = atividade.status !== "concluida" && atividade.status !== "cancelada"
  const isNova = atividade.status === "nova"

  function handleConcluir() {
    updateAtividadeStatus(atividade.id, "concluida")
    onUpdate()
  }

  function handleEnviarComentario() {
    if (!textoComentario.trim()) return
    addComentario(atividade.id, textoComentario.trim(), "Você")
    setTextoComentario("")
    setComentando(false)
    onUpdate()
  }

  return (
    <div
      className={`rounded-xl border overflow-hidden transition-all duration-200 ${
        isNova
          ? "border-[#534AB7]/25 shadow-[0_2px_12px_rgba(83,74,183,0.08)]"
          : atividade.status === "concluida"
          ? "border-gray-100 opacity-75"
          : "border-border hover:border-gray-300 hover:shadow-sm"
      }`}
    >
      {/* ── Colored left accent strip ── */}
      <div className="flex">
        <div
          className="w-[3px] shrink-0 rounded-l-xl"
          style={{ background: cfg.accentColor }}
        />

        <div className="flex-1 min-w-0">
          {/* ── Header ── */}
          <div
            className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer select-none transition-colors ${
              isNova ? "bg-[#F8F7FE]" : expanded ? "bg-white" : "bg-white hover:bg-gray-50/80"
            }`}
            onClick={() => setExpanded(v => !v)}
          >
            {/* Tipo icon badge */}
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tipoMeta.iconBg}`}>
              {tipoMeta.icon}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                {isNova && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#534AB7] text-white tracking-wide uppercase">
                    Nova
                  </span>
                )}
                <p className={`text-[13px] font-semibold leading-snug truncate ${atividade.status === "concluida" ? "line-through text-muted-foreground" : "text-gray-900"}`}>
                  {atividade.titulo}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-muted-foreground">{atividade.fase}</span>
                {atividade.dataEntrega && (
                  <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                    urg === "urgente" ? "text-red-600" : urg === "proximo" ? "text-amber-600" : "text-gray-400"
                  }`}>
                    <span className="text-gray-300">·</span>
                    <Calendar size={9} />
                    {atividade.dataEntrega}
                    {urg === "urgente" && <span className="ml-0.5 px-1 py-px text-[9px] font-bold rounded bg-red-100 text-red-600 uppercase tracking-wide">Urgente</span>}
                    {urg === "proximo" && <span className="ml-0.5 px-1 py-px text-[9px] font-bold rounded bg-amber-100 text-amber-600 uppercase tracking-wide">Próximo</span>}
                  </span>
                )}
              </div>
            </div>

            {/* Status pill + chevron */}
            <div className="flex items-center gap-2 shrink-0">
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full border ${cfg.textColor} ${cfg.bgColor} ${cfg.borderColor}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotColor}`} />
                {cfg.label}
              </span>
              <ChevronDown
                size={14}
                className={`text-gray-400 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
              />
            </div>
          </div>

          {/* ── Expanded body ── */}
          {expanded && (
            <div className={`border-t px-4 py-4 space-y-4 ${isNova ? "border-[#534AB7]/10 bg-[#FAFAFE]" : "border-gray-100 bg-gray-50/50"}`}>

              {/* Ação necessária — destaque visual */}
              {atividade.acaoNecessaria && isActive && (
                <div className="relative flex items-start gap-3 rounded-lg border border-[#534AB7]/15 bg-white px-4 py-3 overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-lg bg-[#534AB7]" />
                  <AlertCircle size={14} className="text-[#534AB7] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-[#534AB7] uppercase tracking-widest mb-1">O que fazer</p>
                    <p className="text-[13px] text-gray-800 leading-relaxed">{atividade.acaoNecessaria}</p>
                  </div>
                </div>
              )}

              {/* Meta: responsável + backoffice + data */}
              <div className="flex items-center gap-1 flex-wrap">
                <div className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-gray-200 rounded-full px-2.5 py-1">
                  <User size={10} className="text-gray-400" />
                  <span className="text-gray-500">Para</span>
                  <span className="font-semibold text-gray-700">{atividade.clienteNome}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-[11px] bg-white border border-gray-200 rounded-full px-2.5 py-1">
                  <Send size={10} className="text-gray-400" />
                  <span className="text-gray-500">De</span>
                  <span className="font-semibold text-gray-700">{atividade.backofficeNome}</span>
                </div>
                {atividade.notificadoEm && (
                  <span className="text-[10px] text-gray-400 px-1">{atividade.notificadoEm}</span>
                )}
              </div>

              {/* Documentos */}
              {atividade.documentos.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Documentos · {atividade.documentos.length}
                  </p>
                  <div className="space-y-1.5">
                    {atividade.documentos.map(doc => (
                      <div
                        key={doc.id}
                        className="group flex items-center gap-2.5 rounded-lg border border-gray-200 bg-white px-3 py-2.5 hover:border-[#534AB7]/30 hover:bg-[#F8F7FE] transition-all cursor-pointer"
                      >
                        <div className="w-6 h-6 rounded bg-gray-100 group-hover:bg-[#EEEDFE] flex items-center justify-center shrink-0 transition-colors">
                          <Paperclip size={10} className="text-gray-500 group-hover:text-[#534AB7]" />
                        </div>
                        <span className="flex-1 text-[12px] font-medium text-gray-700 truncate">{doc.nome}</span>
                        <span className="text-[10px] text-gray-400 shrink-0">{doc.adicionadoEm}</span>
                        <ExternalLink size={10} className="text-gray-300 group-hover:text-[#534AB7] shrink-0 transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comentários */}
              {atividade.comentarios.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Comentários · {atividade.comentarios.length}
                  </p>
                  <div className="space-y-2">
                    {atividade.comentarios.map((c, i) => (
                      <div key={i} className="bg-white rounded-lg border border-gray-200 px-3 py-2.5">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center">
                              <span className="text-[8px] font-bold text-[#534AB7]">{c.autor[0]}</span>
                            </div>
                            <span className="text-[11px] font-semibold text-gray-700">{c.autor}</span>
                          </div>
                          <span className="text-[10px] text-gray-400">{c.data}</span>
                        </div>
                        <p className="text-[12px] text-gray-600 leading-relaxed pl-7">{c.texto}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Deixar comentário / CTAs */}
              {isActive && (
                comentando ? (
                  <div className="space-y-2">
                    <textarea
                      autoFocus
                      value={textoComentario}
                      onChange={e => setTextoComentario(e.target.value)}
                      placeholder="Escreva seu comentário..."
                      rows={3}
                      className="w-full text-[12px] rounded-lg border border-gray-200 bg-white px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-[#534AB7]/20 focus:border-[#534AB7]/40 transition-all placeholder:text-gray-400"
                    />
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setComentando(false)}
                        className="text-[12px] font-medium text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleEnviarComentario}
                        disabled={!textoComentario.trim()}
                        className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white bg-[#534AB7] hover:bg-[#4840a0] disabled:opacity-40 disabled:cursor-not-allowed px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Send size={11} /> Enviar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                    <button
                      onClick={handleConcluir}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold text-white bg-[#0F6E56] hover:bg-[#0a5742] rounded-lg px-3 py-2 transition-colors"
                    >
                      <CheckCircle2 size={13} /> Marcar como concluída
                    </button>
                    <button
                      onClick={() => setComentando(true)}
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-gray-600 hover:text-gray-900 border border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors"
                    >
                      <MessageSquare size={13} /> Comentar
                    </button>
                  </div>
                )
              )}

              {/* Concluída state */}
              {atividade.status === "concluida" && (
                <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                  <div className="w-5 h-5 rounded-full bg-[#E6F3EF] flex items-center justify-center">
                    <CheckCircle2 size={11} className="text-[#0F6E56]" />
                  </div>
                  <span className="text-[12px] font-medium text-[#0F6E56]">
                    Concluída{atividade.concluidaEm ? ` em ${atividade.concluidaEm}` : ""}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function MinhasAtividades() {
  const [atividades, setAtividades] = useState<AtividadeCliente[]>(getAtividadesCliente)
  const [filtro, setFiltro] = useState<"todas" | "pendentes" | "concluidas">("pendentes")

  useEffect(() => subscribe(() => setAtividades(getAtividadesCliente())), [])

  const novas     = atividades.filter(a => a.status === "nova").length
  const pendentes = atividades.filter(a => a.status !== "concluida" && a.status !== "cancelada")
  const concluidas = atividades.filter(a => a.status === "concluida")
  const exibir    = filtro === "todas" ? atividades : filtro === "concluidas" ? concluidas : pendentes

  if (atividades.length === 0) return null

  return (
    <div className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm bg-white">
      {/* ── Section header ── */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Icon cluster */}
          <div className="relative w-9 h-9 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#534AB7] flex items-center justify-center shadow-sm shadow-[#534AB7]/30">
              <Activity size={16} className="text-white" />
            </div>
            {novas > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-[8px] font-bold text-white">
                {novas}
              </span>
            )}
          </div>

          <div>
            <p className="text-[13px] font-bold text-gray-900 tracking-tight">Minhas Atividades</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {pendentes.length} pendente{pendentes.length !== 1 ? "s" : ""}
              {concluidas.length > 0 && ` · ${concluidas.length} concluída${concluidas.length !== 1 ? "s" : ""}`}
            </p>
          </div>
        </div>

        {/* Segmented filter */}
        <div className="flex items-center p-0.5 rounded-lg bg-gray-100/80 gap-0.5">
          {(["pendentes", "todas", "concluidas"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`text-[11px] font-medium px-3 py-1.5 rounded-md transition-all ${
                filtro === f
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {f === "pendentes" ? "Pendentes" : f === "concluidas" ? "Concluídas" : "Todas"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Activity list ── */}
      <div className="p-4 space-y-2.5">
        {exibir.length === 0 ? (
          <div className="py-10 text-center">
            <div className="w-10 h-10 rounded-full bg-[#E6F3EF] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={18} className="text-[#0F6E56]" />
            </div>
            <p className="text-[13px] font-semibold text-gray-700">Tudo em dia!</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Nenhuma atividade pendente no momento.</p>
          </div>
        ) : (
          exibir.map(a => (
            <AtividadeCard
              key={a.id}
              atividade={a}
              onUpdate={() => setAtividades(getAtividadesCliente())}
            />
          ))
        )}
      </div>
    </div>
  )
}

function RecursosSection({ nivelAtual, proxNivel }: { nivelAtual: string; proxNivel: string }) {
  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
            <Sparkles size={14} className="text-[#534AB7]" />
          </div>
          <div>
            <p className="text-sm font-semibold">Recursos para evoluir</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Selecionados pela GoNext para sua etapa — de {nivelAtual} para {proxNivel}
            </p>
          </div>
        </div>
        <a
          href="#"
          className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
        >
          <GraduationCap size={13} />
          Ver biblioteca completa
        </a>
      </div>

      {/* Progress strip */}
      <div className="px-5 py-3 border-b border-border bg-muted/10 flex items-center gap-3">
        <span className="text-[11px] font-semibold text-[#003D66]">{nivelAtual}</span>
        <div className="flex-1 relative h-1.5 rounded-full bg-secondary overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full rounded-full"
            style={{ width: "64%", background: "linear-gradient(90deg, #534AB7 0%, #003D66 100%)" }}
          />
        </div>
        <span className="text-[11px] font-semibold text-primary">{proxNivel} → 80%+</span>
      </div>

      {/* Cards — 2×2 */}
      <div className="p-4 grid grid-cols-2 gap-3">
        {RECURSOS.map((r) => {
          const cfg = TIPO_RECURSO[r.tipo]
          const Icon = cfg.icon
          return (
            <div
              key={r.href}
              className="flex flex-col gap-2.5 rounded-xl border border-border p-4 hover:border-border/80 hover:shadow-sm transition-all bg-card group"
            >
              {/* Chip */}
              <span className={`inline-flex items-center gap-1.5 self-start text-[10px] font-semibold px-2 py-1 rounded-full border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                <Icon size={11} />
                {cfg.label}
              </span>

              {/* Title + desc */}
              <div className="flex-1 min-h-0">
                <p className="text-[12px] font-semibold leading-snug line-clamp-3 mb-1">
                  {r.titulo}
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                  {r.desc}
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-1">
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock size={10} />
                  {r.meta}
                </span>
                <a
                  href={r.href}
                  className={`flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-colors ${cfg.bg} ${cfg.text} ${cfg.border} hover:opacity-80`}
                >
                  {cfg.cta}
                  <ExternalLink size={10} className="opacity-60" />
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

// ── Page ───────────────────────────────────────────────────────────
export default function ClienteDashboardPage() {
  const nivel = nivelFromScore(nivelGeral)

  const [selectedRowId, setSelectedRowId] = useState<string | null>(null)
  const handleRowClick = (rowId: string) => setSelectedRowId((prev) => prev === rowId ? null : rowId)
  const atividadeSelecionada = selectedRowId
    ? HISTORICO_ATIVIDADES.find((a) => a.id === selectedRowId) ?? null
    : null

  return (
    <>
      <Topbar
        title="Dashboard"
        userName="Carlos Souza"
        userRole="Plantar Agro"
        userInitials="CS"
        actions={<NotificationBell notificacoes={notificacoes} />}
      />

      <div className="flex-1 overflow-y-auto">

        {/* ── Welcome banner ────────────────────────────────────── */}
        <div
          className="mx-5 mt-5 rounded-xl overflow-hidden"
          style={{ background: "linear-gradient(135deg, #003D66 0%, #1a1a7e 60%, #2C2B7A 100%)" }}
        >
          <div className="px-7 py-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white mb-1">Olá, Carlos</h2>
              <p className="text-sm text-white/70">
                Governança corporativa e familiar — tudo em um lugar.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-5 text-white/80">
              <div className="text-center">
                <p className="text-2xl font-bold text-white tabular-nums">{nivelGeral}%</p>
                <p className="text-xs text-white/60 mt-0.5">Nível Governança</p>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center">
                <p className="text-2xl font-bold text-white tabular-nums">12</p>
                <p className="text-xs text-white/60 mt-0.5">Membros Família</p>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center">
                <p className="text-2xl font-bold text-white tabular-nums">{proximaReuniao.diasRestantes}d</p>
                <p className="text-xs text-white/60 mt-0.5">Dias p/ Reunião</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5">

          {/* ── Minhas Atividades ─────────────────────────────── */}
          <MinhasAtividades />

          {/* ── Agenda, Atenção & PDI ──────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

            {/* Próxima Reunião */}
            <Card className="h-full border-primary/15 flex flex-col overflow-hidden">
              {/* Header */}
              <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-primary/8">
                <div className="flex items-center gap-1.5">
                  <CalendarDays size={13} className="text-primary" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70">Próxima reunião</span>
                </div>
                <div className="flex items-center gap-1 bg-primary/8 px-2.5 py-1 rounded-full">
                  <Clock size={10} className="text-primary" />
                  <span className="text-[11px] font-bold text-primary">{proximaReuniao.diasRestantes} dias</span>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col gap-4">
                {/* Título + tipo */}
                <div>
                  <p className="text-base font-semibold leading-snug">{proximaReuniao.titulo}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{proximaReuniao.tipo}</p>
                </div>

                {/* Data em destaque */}
                <div className="flex items-stretch gap-3">
                  <div className="flex flex-col items-center justify-center rounded-xl bg-primary/8 px-4 py-2.5 min-w-[56px]">
                    <span className="text-2xl font-bold text-primary leading-none tabular-nums">25</span>
                    <span className="text-[10px] font-bold text-primary/60 uppercase tracking-wider mt-0.5">Jun</span>
                  </div>
                  <div className="flex flex-col justify-center gap-1.5">
                    <div className="flex items-center gap-1.5 text-[12px] font-medium text-foreground">
                      <Clock size={11} className="text-primary/50 shrink-0" />
                      {proximaReuniao.hora}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <MapPin size={11} className="text-muted-foreground/50 shrink-0" />
                      {proximaReuniao.local}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Users size={11} className="text-muted-foreground/50 shrink-0" />
                      <span>
                        <span className="font-semibold text-foreground">{proximaReuniao.confirmados}</span>
                        /{proximaReuniao.total} confirmados
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer: Adicionar ao calendário */}
              <div className="px-5 py-3 border-t border-border/60 flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground mr-auto">Adicionar ao calendário</span>
                <a
                  href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(proximaReuniao.titulo)}&dates=20260625T140000/20260625T160000&location=${encodeURIComponent(proximaReuniao.local)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-lg border border-border hover:bg-accent/50 transition-colors text-foreground/80"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 2v2M18 2v2M3 8h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 12l2.5 2.5L18 11" stroke="#4285F4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Google
                </a>
                <a
                  href={`https://outlook.live.com/calendar/0/action/compose?subject=${encodeURIComponent(proximaReuniao.titulo)}&startdt=2026-06-25T14:00:00&enddt=2026-06-25T16:00:00&location=${encodeURIComponent(proximaReuniao.local)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-lg border border-border hover:bg-accent/50 transition-colors text-foreground/80"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="2"/>
                    <path d="M8 4v16M2 10h6" stroke="#0078D4" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Outlook
                </a>
              </div>
            </Card>

            {/* Requer Atenção */}
            <Card className="p-5 h-full flex flex-col">
              <div className="flex items-center gap-1.5 mb-4">
                <AlertCircle size={13} className="text-amber-600" />
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-amber-600/80">Requer atenção</span>
              </div>
              <div className="flex-1 space-y-2.5">
                {pendencias.map((p, i) => {
                  const isUrgente = p.status === "Urgente"
                  const isPendente = p.status === "Pendente"
                  return (
                    <Link
                      key={i}
                      href={p.href}
                      className={`group flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 cursor-pointer
                        transition-all duration-150 ease-out
                        hover:translate-x-0.5 hover:shadow-sm
                        ${isUrgente
                          ? "border-red-200 bg-red-50 hover:border-red-300 hover:bg-red-100/70"
                          : isPendente
                          ? "border-amber-200 bg-amber-50 hover:border-amber-300 hover:bg-amber-100/70"
                          : "border-border bg-muted/20 hover:border-border/80 hover:bg-muted/40"
                        }`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-medium leading-snug mb-1">{p.texto}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-muted-foreground">{p.contexto}</span>
                          <span className={`text-[10px] font-semibold ${
                            isUrgente ? "text-red-600" : isPendente ? "text-amber-700" : "text-muted-foreground"
                          }`}>
                            {p.status}
                          </span>
                        </div>
                      </div>
                      <ChevronRight
                        size={14}
                        className={`shrink-0 mt-0.5 transition-all duration-150 ease-out
                          translate-x-0 opacity-30 group-hover:translate-x-1 group-hover:opacity-80
                          ${isUrgente ? "text-red-500" : isPendente ? "text-amber-600" : "text-muted-foreground"}`}
                      />
                    </Link>
                  )
                })}
              </div>
            </Card>

            {/* PDI em Destaque */}
            <Link href="/cliente/familia/pdi">
              <Card className="p-5 h-full border-primary/15 hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer group flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1.5">
                    <BookOpen size={13} className="text-primary" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70">Meu PDI · Ciclo 2026</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp size={11} className="text-green-600" />
                    <span className="text-[10px] text-green-700 font-semibold">em andamento</span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-4xl font-bold text-foreground leading-none tabular-nums">{pdiProgresso}%</p>
                  <p className="text-[11px] text-muted-foreground mt-1">progresso médio das competências</p>
                </div>

                <div className="flex-1 space-y-2.5">
                  {pdiCompetencias.map((c) => (
                    <div key={c.nome}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] text-muted-foreground leading-none truncate pr-2">{c.nome}</span>
                        <span className="text-[11px] font-semibold text-foreground tabular-nums shrink-0">{c.progresso}%</span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
                        <div
                          className={`h-full rounded-full ${c.progresso === 100 ? "bg-muted-foreground" : "bg-primary"}`}
                          style={{ width: `${c.progresso}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </Link>
          </div>

          {/* ── Gauge + Recursos (lado a lado) ────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

            {/* Gauge — 2 cols */}
            <div className="lg:col-span-2">
              <Card className="overflow-hidden h-full">
                <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">Nível de Governança</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Média entre todas as unidades</p>
                  </div>
                  <Badge variant="gray">{nivel.nome}</Badge>
                </div>
                <div className="p-5">
                  <GaugeChart pct={nivelGeral} />
                </div>
              </Card>
            </div>

            {/* Recursos — 3 cols */}
            <div className="lg:col-span-3">
              <RecursosSection nivelAtual={nivel.nome} proxNivel="Avançado" />
            </div>
          </div>

          {/* ── Plano de Trabalho (Gantt) ──────────────────────── */}
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-muted-foreground" />
                <div>
                  <span className="text-sm font-semibold">Plano de Trabalho</span>
                  <span className="ml-2 text-[11px] text-muted-foreground">Diagnóstico de Governança · Plantar Agro</span>
                </div>
              </div>
              <span className="text-[10px] font-medium text-[#003D66] bg-[#003D66]/8 px-2 py-0.5 rounded-full">
                mar 2025 – jun 2026
              </span>
            </div>
            {/* Instrução */}
            <div className="px-5 py-2.5 bg-muted/20 border-b border-border flex items-center gap-2">
              <CalendarClock size={12} className="text-muted-foreground shrink-0" />
              <p className="text-[11px] text-muted-foreground">
                Clique em uma atividade para ver reuniões, entregas e histórico.
              </p>
            </div>
            <GanttChart
              grupos={GANTT_CRONOGRAMA}
              meses={MESES}
              anoBoundaries={ANO_BOUNDARIES}
              hoje={HOJE_IDX}
              selectedRowId={selectedRowId}
              onRowClick={handleRowClick}
            />
          </Card>

          {/* ── Histórico da atividade selecionada ─────────────── */}
          {atividadeSelecionada && (
            <Card className="overflow-hidden">
              <AtividadePanel
                atividade={atividadeSelecionada}
                onClose={() => setSelectedRowId(null)}
              />
            </Card>
          )}
          {selectedRowId && !atividadeSelecionada && (
            <Card className="p-5 text-center">
              <p className="text-sm text-muted-foreground">Nenhum histórico disponível para esta atividade ainda.</p>
            </Card>
          )}

          {/* ── Atividade Recente ──────────────────────────────── */}
          <Card className="overflow-hidden">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity size={13} className="text-muted-foreground" />
                <p className="text-sm font-semibold">Atividade recente</p>
              </div>
              <Link href="/cliente/familia" className="text-[11px] font-medium text-primary hover:underline">
                Ver tudo
              </Link>
            </div>
            <div className="divide-y divide-border">
              {atividadeRecente.map((a, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-accent/20 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-[#EEEDFE] flex items-center justify-center text-[10px] font-bold text-[#534AB7] shrink-0">
                    {a.initials}
                  </div>
                  <p className="flex-1 text-[12px] leading-snug">
                    <span className="font-semibold">{a.autor}</span>{" "}
                    <span className="text-muted-foreground">{a.acao}</span>
                  </p>
                  <span className="text-[10px] text-muted-foreground shrink-0">{a.quando}</span>
                </div>
              ))}
            </div>
          </Card>

        </div>
      </div>
    </>
  )
}
