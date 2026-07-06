"use client"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ChevronRight, ChevronLeft, CheckCircle2, Clock, Circle,
  FileText, PenLine, ScrollText, Package, ListChecks,
  User, Calendar, AlertTriangle,
} from "lucide-react"
import { MODULOS_POR_PROJETO, type Modulo, type Produto, type AtividadeModulo } from "./_data"

// ── Status helpers ───────────────────────────────────────────────────
const STATUS_MODULO: Record<string, { label: string; dot: string; badge: string }> = {
  concluido:    { label: "Concluído",    dot: "bg-[#639922]", badge: "bg-green-50 text-green-700 border-green-200" },
  em_andamento: { label: "Em andamento", dot: "bg-[#534AB7]", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  pendente:     { label: "Pendente",     dot: "bg-border",    badge: "bg-muted text-muted-foreground border-border" },
}

const STATUS_ATIVIDADE: Record<string, { label: string; Icon: typeof CheckCircle2; cls: string }> = {
  concluido: { label: "Concluída", Icon: CheckCircle2, cls: "text-[#639922]" },
  andamento: { label: "Em andamento", Icon: Clock, cls: "text-[#534AB7]" },
  atrasada:  { label: "Atrasada", Icon: AlertTriangle, cls: "text-amber-500" },
  pendente:  { label: "Pendente", Icon: Circle, cls: "text-muted-foreground/40" },
}

const TIPO_ICON: Record<string, typeof FileText> = {
  assinatura: PenLine,
  ata:        ScrollText,
  documento:  FileText,
  atividade:  ListChecks,
}

const TIPO_LABEL: Record<string, string> = {
  assinatura: "Assinatura", ata: "Ata", documento: "Documento", atividade: "Atividade",
}

// ── AtividadeRow ────────────────────────────────────────────────────
function AtividadeRow({ a }: { a: AtividadeModulo }) {
  const s = STATUS_ATIVIDADE[a.status] ?? STATUS_ATIVIDADE.pendente
  const Icon = s.Icon
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent/20 transition-colors group">
      <Icon size={13} className={cn("shrink-0", s.cls)} />
      <p className={cn("flex-1 text-xs", a.status === "concluido" && "line-through text-muted-foreground/60")}>
        {a.nome}
      </p>
      <span className="text-[10px] text-muted-foreground">{a.prazo}</span>
      <span className="text-[10px] text-muted-foreground/60 hidden group-hover:inline">{a.responsavel}</span>
    </div>
  )
}

// ── ProdutoCard ─────────────────────────────────────────────────────
function ProdutoCard({ produto, cor }: { produto: Produto; cor: string }) {
  const [open, setOpen] = useState(false)
  const Icon = TIPO_ICON[produto.tipo] ?? FileText
  const concluidas = produto.atividades.filter(a => a.status === "concluido").length
  const s = STATUS_MODULO[produto.status === "concluido" ? "concluido" : produto.status === "em_andamento" ? "em_andamento" : "pendente"]

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/20 transition-colors text-left"
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${cor}15` }}>
          <Icon size={14} style={{ color: cor }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold truncate">{produto.nome}</p>
          <p className="text-[10px] text-muted-foreground">{TIPO_LABEL[produto.tipo]} · {concluidas}/{produto.atividades.length} atividades</p>
        </div>
        <div className="shrink-0 flex items-center gap-2">
          <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full border font-medium", s.badge)}>
            {s.label}
          </span>
          {produto.atividades.length > 0 && (
            <ChevronRight size={12} className={cn("text-muted-foreground transition-transform", open && "rotate-90")} />
          )}
        </div>
      </button>

      {open && produto.atividades.length > 0 && (
        <div className="border-t border-border bg-muted/30">
          {produto.atividades.map(a => <AtividadeRow key={a.id} a={a} />)}
        </div>
      )}
    </div>
  )
}

// ── ModuloDetail ─────────────────────────────────────────────────────
function ModuloDetail({ modulo, cor, onBack }: { modulo: Modulo; cor: string; onBack: () => void }) {
  const s = STATUS_MODULO[modulo.status]
  const totalAtividades = modulo.produtos.reduce((sum, p) => sum + p.atividades.length, 0)
  const concluidasAtiv  = modulo.produtos.reduce((sum, p) => sum + p.atividades.filter(a => a.status === "concluido").length, 0)

  return (
    <div className="flex flex-col h-full">
      {/* Breadcrumb */}
      <div className="px-5 py-3 border-b border-border bg-card flex items-center gap-2.5 shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft size={14} /> Módulos
        </button>
        <span className="text-muted-foreground text-xs">/</span>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0" style={{ backgroundColor: `${cor}18` }}>
            <Package size={11} style={{ color: cor }} />
          </div>
          <p className="text-sm font-semibold">{modulo.nome}</p>
        </div>
        <span className={cn("text-[10px] px-2 py-0.5 rounded-full border font-semibold", s.badge)}>
          {s.label}
        </span>
        {modulo.opcional && (
          <span className="text-[9px] px-1.5 py-0.5 rounded border font-medium bg-amber-50 text-amber-600 border-amber-200">
            Opcional
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {/* Stats row */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: "Produtos", value: modulo.produtos.length, sub: "neste módulo" },
            { label: "Atividades", value: totalAtividades, sub: "no total" },
            { label: "Concluídas", value: concluidasAtiv, sub: "atividades" },
            { label: "Progresso", value: `${modulo.progresso}%`, sub: "do módulo" },
          ].map(({ label, value, sub }) => (
            <Card key={label} className="p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">{label}</p>
              <p className="text-xl font-bold leading-none" style={{ color: cor }}>{value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>
            </Card>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Progresso do módulo</span>
            <span className="font-semibold" style={{ color: cor }}>{modulo.progresso}%</span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{ width: `${modulo.progresso}%`, backgroundColor: cor }} />
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground mb-6">{modulo.descricao}</p>

        {/* Produtos */}
        <div>
          <p className="text-sm font-semibold mb-3">
            Produtos ({modulo.produtos.length})
          </p>
          {modulo.produtos.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground/50 text-sm border border-dashed border-border rounded-xl">
              Nenhum produto cadastrado neste módulo ainda.
            </div>
          ) : (
            <div className="space-y-2">
              {modulo.produtos.map(p => (
                <ProdutoCard key={p.id} produto={p} cor={cor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── ModuloCard ───────────────────────────────────────────────────────
function ModuloCard({ modulo, cor, onClick }: { modulo: Modulo; cor: string; onClick: () => void }) {
  const s = STATUS_MODULO[modulo.status]
  const totalAtiv = modulo.produtos.reduce((sum, p) => sum + p.atividades.length, 0)
  const concluidas = modulo.produtos.reduce((sum, p) => sum + p.atividades.filter(a => a.status === "concluido").length, 0)
  const proxEntrega = modulo.produtos
    .flatMap(p => p.atividades)
    .filter(a => a.status !== "concluido" && a.prazo !== "Recorrente")
    .sort((a, b) => {
      const parse = (d: string) => { const [day, m, y] = d.split("/"); return new Date(`${y}-${m}-${day}`).getTime() }
      return parse(a.prazo) - parse(b.prazo)
    })[0]?.prazo ?? null

  return (
    <button type="button" onClick={onClick} className="text-left group w-full">
      <Card
        className="p-5 transition-all duration-150 hover:shadow-md h-full flex flex-col"
        style={{ borderColor: "transparent" }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = `${cor}35`)}
        onMouseLeave={e => (e.currentTarget.style.borderColor = "transparent")}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${cor}15` }}>
            <Package size={16} style={{ color: cor }} />
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={cn("text-[10px] px-2 py-0.5 rounded-full border font-semibold", s.badge)}>
              {s.label}
            </span>
            {modulo.opcional && (
              <span className="text-[9px] px-1.5 py-0.5 rounded border font-medium bg-amber-50 text-amber-600 border-amber-200">
                Opcional
              </span>
            )}
          </div>
        </div>

        <p className="text-sm font-bold leading-tight mb-1">{modulo.nome}</p>
        <p className="text-[11px] text-muted-foreground leading-snug flex-1 mb-3">{modulo.descricao}</p>

        {/* Meta */}
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <Package size={9} /> {modulo.produtos.length} produto{modulo.produtos.length !== 1 ? "s" : ""}
          </span>
          <span className="flex items-center gap-1">
            <ListChecks size={9} /> {concluidas}/{totalAtiv} atividades
          </span>
          {proxEntrega && (
            <span className="flex items-center gap-1">
              <Calendar size={9} /> {proxEntrega}
            </span>
          )}
        </div>

        {/* Progress */}
        <div className="pt-3 border-t border-border">
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
            <span>Progresso</span>
            <span className="font-semibold" style={{ color: cor }}>{modulo.progresso}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden mb-2">
            <div className="h-full rounded-full" style={{ width: `${modulo.progresso}%`, backgroundColor: cor }} />
          </div>
          <div className="flex items-center justify-end gap-1 text-[10px] font-semibold" style={{ color: cor }}>
            Ver módulo <ChevronRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </Card>
    </button>
  )
}

// ── ModulosView (exported) ───────────────────────────────────────────
export function ModulosView({ projetoId, cor }: { projetoId: string; cor: string }) {
  const [selectedModulo, setSelectedModulo] = useState<string | null>(null)
  const modulos = MODULOS_POR_PROJETO[projetoId] ?? []

  if (selectedModulo) {
    const modulo = modulos.find(m => m.id === selectedModulo)
    if (modulo) {
      return <ModuloDetail modulo={modulo} cor={cor} onBack={() => setSelectedModulo(null)} />
    }
  }

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-base font-semibold">Módulos</p>
          <p className="text-xs text-muted-foreground">
            {modulos.length} módulo{modulos.length !== 1 ? "s" : ""} · clique para ver produtos e atividades
          </p>
        </div>
      </div>

      {modulos.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground/50 text-sm border border-dashed border-border rounded-xl">
          Nenhum módulo configurado para este projeto.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {modulos.map(m => (
            <ModuloCard key={m.id} modulo={m} cor={cor} onClick={() => setSelectedModulo(m.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
