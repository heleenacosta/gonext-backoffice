"use client"

import { useState } from "react"
import {
  CheckCircle2, Circle, Clock, ChevronDown, FileText, ScrollText, PenLine,
  ChevronRight, X, Award, Building2, Users, Download, Pencil,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"

export type EntregaFase = {
  nome: string
  tipo?: "documento" | "ata" | "assinatura"
  status?: "pendente" | "em_andamento" | "concluido" | "aguardando_assinatura"
}

export type FasePlano = {
  numero: number
  nome: string
  status: "pendente" | "em_andamento" | "concluido"
  entregas: EntregaFase[]
}

const TIPO_ICON = { assinatura: PenLine, ata: ScrollText, documento: FileText }
const TIPO_LABEL = { assinatura: "Requer assinatura", ata: "Ata", documento: "Documento" }

const ENTREGA_STATUS_STYLE: Record<string, string> = {
  concluido:             "text-[#3B6D11]  border-[#B7DCA0] bg-[#E8F5D6]",
  em_andamento:          "text-[#534AB7]  border-[#CECBF6] bg-[#F5F3FF]",
  aguardando_assinatura: "text-amber-700  border-amber-200  bg-amber-50",
  pendente:              "text-muted-foreground border-border  bg-muted/30",
}

// ── Mock: dados do diagnóstico ──────────────────────────────────────────
const DIAGNOSTICO = {
  geral: 62,
  label: "Maturidade em Desenvolvimento",
  consultor: "Júlia Mendes",
  data: "28/03/2025",
  dimensoes: [
    {
      nome: "Gestão", score: 68, cor: "#534AB7",
      obs: "Estrutura de gestão parcialmente formalizada. Existem processos básicos, mas faltam políticas documentadas e indicadores de desempenho formais.",
    },
    {
      nome: "Propriedade", score: 55, cor: "#A87FE0",
      obs: "Acordo de sócios desatualizado. Ausência de regras claras para entrada e saída de sócios e política de distribuição de dividendos.",
    },
    {
      nome: "Família", score: 64, cor: "#7C6FD4",
      obs: "Protocolo familiar em elaboração. Comunicação familiar moderada, com reuniões informais regulares, mas sem agenda estruturada.",
    },
  ],
  parecer: "A empresa demonstra maturidade inicial em governança, com oportunidades claras de melhoria nas dimensões de Propriedade e Gestão. Recomenda-se priorizar a atualização do acordo de sócios e a implantação de indicadores de desempenho formais como próximos passos do projeto.",
}

// ── Modal: Diagnóstico ──────────────────────────────────────────────────
function DiagnosticoView() {
  return (
    <div className="space-y-5">
      {/* Score geral */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-[#F5F3FF] border border-[#CECBF6]">
        <div className="w-14 h-14 rounded-full bg-[#534AB7] flex items-center justify-center shrink-0">
          <span className="text-lg font-black text-white leading-none tabular-nums">{DIAGNOSTICO.geral}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-[#534AB7] font-bold uppercase tracking-wide">{DIAGNOSTICO.label}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Avaliado por <span className="font-semibold text-foreground">{DIAGNOSTICO.consultor}</span> · {DIAGNOSTICO.data}
          </p>
        </div>
        <div className="ml-auto shrink-0">
          <Award size={22} className="text-[#A87FE0]" />
        </div>
      </div>

      {/* Dimensões */}
      <div className="space-y-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Resultado por dimensão</p>
        {DIAGNOSTICO.dimensoes.map((d) => (
          <div key={d.nome} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{d.nome}</span>
              <span className="text-sm font-bold tabular-nums" style={{ color: d.cor }}>{d.score}/100</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${d.score}%`, backgroundColor: d.cor }}
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{d.obs}</p>
          </div>
        ))}
      </div>

      {/* Parecer do consultor */}
      <div className="rounded-xl border border-border bg-muted/20 p-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
          <Pencil size={11} /> Parecer do consultor
        </p>
        <p className="text-xs text-foreground leading-relaxed">{DIAGNOSTICO.parecer}</p>
      </div>

      <Button variant="outline" size="sm" className="w-full gap-2">
        <Download size={13} /> Baixar relatório completo
      </Button>
    </div>
  )
}

// ── Modal: Ata ──────────────────────────────────────────────────────────
function AtaView({ nome }: { nome: string }) {
  return (
    <div className="space-y-4">
      {/* Documento paper */}
      <div className="rounded-xl border border-border bg-white shadow-sm overflow-hidden">
        {/* Cabeçalho */}
        <div className="bg-[#F5F3FF] border-b border-[#CECBF6] px-5 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#534AB7] flex items-center justify-center shrink-0">
            <ScrollText size={15} className="text-white" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-[#3D3587] uppercase tracking-wide">GoNext — Governança Corporativa</p>
            <p className="text-[10px] text-muted-foreground">Documento oficial · Restrito</p>
          </div>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Título */}
          <div className="text-center border-b border-border pb-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Ata de Reunião</p>
            <p className="text-sm font-semibold mt-1">{nome}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><Clock size={10} />12 de março de 2025 · 14h00</span>
              <span className="flex items-center gap-1"><Building2 size={10} />Sede Plantar Agro — Uberaba, MG</span>
            </div>
          </div>

          {/* Participantes */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1.5">
              <Users size={10} /> Participantes
            </p>
            <div className="space-y-1">
              {["Carlos Mendes — Sócio Fundador", "Ana Mendes — Sócia", "Júlia Mendes — Consultora GoNext", "Rafael Lima — Facilitador"].map((p) => (
                <p key={p} className="text-xs text-foreground">· {p}</p>
              ))}
            </div>
          </div>

          {/* Conteúdo */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Pauta e deliberações</p>
            <div className="space-y-2 text-xs text-foreground leading-relaxed">
              <p><span className="font-semibold">1. Apresentação dos objetivos do projeto.</span> A consultora apresentou o escopo do projeto de Diagnóstico de Governança Corporativa, metodologia e cronograma previsto de 18 meses.</p>
              <p><span className="font-semibold">2. Alinhamento de expectativas.</span> Os sócios expressaram interesse prioritário na estruturação do processo sucessório e na formalização do acordo de sócios.</p>
              <p><span className="font-semibold">3. Customização do projeto.</span> Definido que o projeto incluirá as dimensões Gestão, Propriedade e Família, com ênfase em instrumentos de sucessão na Fase 4.</p>
              <p><span className="font-semibold">4. Próximos passos.</span> Aplicação dos questionários de diagnóstico até 25/03/2025. Próxima reunião agendada para 28/03/2025.</p>
            </div>
          </div>

          {/* Assinaturas */}
          <div className="border-t border-border pt-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Assinaturas</p>
            <div className="grid grid-cols-2 gap-4">
              {["Carlos Mendes", "Ana Mendes", "Júlia Mendes", "Rafael Lima"].map((nome) => (
                <div key={nome} className="text-center">
                  <div className="h-8 border-b border-foreground/20 mb-1" />
                  <p className="text-[9.5px] text-muted-foreground">{nome}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Button variant="outline" size="sm" className="w-full gap-2">
        <Download size={13} /> Baixar PDF
      </Button>
    </div>
  )
}

// ── Modal: Assinatura ──────────────────────────────────────────────────
function AssinaturaView({ nome, onAssinar }: { nome: string; onAssinar: () => void }) {
  const [assinado, setAssinado] = useState(false)

  if (assinado) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-3">
        <div className="w-14 h-14 rounded-full bg-[#E8F5D6] border border-[#B7DCA0] flex items-center justify-center">
          <CheckCircle2 size={28} className="text-[#639922]" />
        </div>
        <p className="text-sm font-semibold">Documento assinado com sucesso!</p>
        <p className="text-xs text-muted-foreground text-center leading-relaxed">
          Sua assinatura digital foi registrada. O consultor responsável será notificado.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Preview do documento */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5">
            <PenLine size={16} className="text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-semibold">{nome}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Versão 1.0 · Emitido em 15/05/2025</p>
            <p className="text-xs text-amber-700 font-medium mt-1.5">Aguardando sua assinatura digital</p>
          </div>
        </div>
      </div>

      {/* Resumo do documento */}
      <div className="space-y-2 text-xs text-foreground leading-relaxed border rounded-xl p-4 bg-muted/10">
        <p className="font-semibold text-sm mb-1">Sobre este documento</p>
        <p>O PDGC — Protocolo Geral de Governança Corporativa é o documento que formaliza as regras e princípios de governança acordados entre os sócios e a família Mendes.</p>
        <p>Ao assinar, você confirma que leu e concorda com os termos estabelecidos nas dimensões de Gestão, Propriedade e Família.</p>
      </div>

      <div className="rounded-lg border border-border bg-muted/10 px-4 py-3 flex items-center gap-2.5">
        <div className="flex-1">
          <p className="text-xs font-semibold">Assinante</p>
          <p className="text-xs text-muted-foreground">Carlos Mendes — Sócio Fundador</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-muted-foreground">Data</p>
          <p className="text-xs font-medium tabular-nums">{new Date().toLocaleDateString("pt-BR")}</p>
        </div>
      </div>

      <Button
        className="w-full gap-2"
        onClick={() => { setAssinado(true); onAssinar() }}
      >
        <PenLine size={14} /> Assinar digitalmente
      </Button>
    </div>
  )
}

// ── Componente principal ────────────────────────────────────────────────
export function PlanoFases({ fases }: { fases: FasePlano[] }) {
  const faseAtual = fases.find((f) => f.status === "em_andamento")
  const concluidas = fases.filter((f) => f.status === "concluido").length
  const pct = Math.round((concluidas / fases.length) * 100)

  const [expandida, setExpandida] = useState<number | null>(faseAtual?.numero ?? null)
  const [entregaSelecionada, setEntregaSelecionada] = useState<EntregaFase | null>(null)
  const { toast } = useToast()

  const handleAssinar = () => {
    toast({
      title: "Assinatura registrada",
      description: "O documento foi assinado com sucesso. O consultor será notificado.",
    })
  }

  const dialogTitle =
    entregaSelecionada?.tipo === "ata" ? "Ata de Reunião"
    : entregaSelecionada?.tipo === "assinatura" ? "Assinar Documento"
    : "Resultado do Diagnóstico"

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Plano de Trabalho</p>
        <p className="text-xs text-muted-foreground">
          <span className="tabular-nums">{concluidas}/{fases.length}</span> fases concluídas
          {faseAtual && (
            <> · <span className="font-semibold text-[#534AB7]">{faseAtual.nome}</span></>
          )}
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-muted mb-4 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#534AB7] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Phases — horizontal with overflow scroll on small viewports */}
      <div className="overflow-x-auto -mx-1 px-1 pb-1">
        <div className="flex items-start gap-1.5 min-w-max">
          {fases.map((fase, i) => {
            const isLast      = i === fases.length - 1
            const isConcluido = fase.status === "concluido"
            const isAtual     = fase.status === "em_andamento"
            const isExpanded  = expandida === fase.numero
            const canExpand   = fase.entregas.length > 0

            return (
              <div key={fase.numero} className="flex items-start">
                <div className="w-[160px] shrink-0">
                  {/* Phase card */}
                  <button
                    onClick={() => canExpand && setExpandida(isExpanded ? null : fase.numero)}
                    className={`w-full text-left rounded-xl border px-3 py-3 transition-all duration-150 ease-out
                      ${isConcluido
                        ? "border-[#B7DCA0] bg-[#F0F9E8] hover:-translate-y-0.5 hover:shadow-md hover:border-[#9DC87A]"
                        : isAtual
                          ? "border-[#CECBF6] bg-[#F5F3FF] shadow-sm ring-1 ring-[#CECBF6]/60 hover:-translate-y-0.5 hover:shadow-md hover:border-[#A87FE0]"
                          : "border-border bg-muted/20 opacity-55"}
                      ${canExpand ? "cursor-pointer" : "cursor-default"}`}
                  >
                    {/* Number + chevron */}
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shrink-0 leading-none
                        ${isConcluido ? "bg-[#639922] text-white"
                          : isAtual  ? "bg-[#534AB7] text-white"
                          :            "bg-muted-foreground/20 text-muted-foreground"}`}>
                        {isConcluido ? "✓" : fase.numero}
                      </span>
                      {canExpand && (
                        <ChevronDown
                          size={12}
                          className={`text-muted-foreground transition-transform duration-150 ${isExpanded ? "rotate-180" : ""}`}
                        />
                      )}
                    </div>

                    {/* Name */}
                    <p className={`text-[11px] font-semibold leading-snug mb-2
                      ${isConcluido ? "text-[#3B6D11]"
                        : isAtual  ? "text-[#3D3587]"
                        :            "text-muted-foreground"}`}>
                      {fase.nome}
                    </p>

                    {/* Status badge */}
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border leading-none
                      ${isConcluido ? "text-[#3B6D11] bg-[#E8F5D6] border-[#B7DCA0]"
                        : isAtual  ? "text-[#534AB7] bg-[#EEEDFE] border-[#CECBF6]"
                        :            "text-muted-foreground bg-secondary border-border"}`}>
                      {isConcluido ? <CheckCircle2 size={9} />
                        : isAtual ? <Clock size={9} />
                        :           <Circle size={9} />}
                      {isConcluido ? "Concluído" : isAtual ? "Em andamento" : "Pendente"}
                    </span>
                  </button>

                  {/* Entregas expandidas */}
                  {isExpanded && fase.entregas.length > 0 && (
                    <div className="mt-1.5 space-y-1.5">
                      {fase.entregas.map((e, ei) => {
                        const Icon  = e.tipo ? TIPO_ICON[e.tipo]  : FileText
                        const label = e.tipo ? TIPO_LABEL[e.tipo] : "Documento"
                        const style = ENTREGA_STATUS_STYLE[e.status ?? "pendente"]
                        const isClickable = e.status === "concluido" || e.status === "aguardando_assinatura"

                        return (
                          <button
                            key={ei}
                            onClick={() => isClickable && setEntregaSelecionada(e)}
                            className={`w-full flex items-start gap-2 rounded-lg border px-2.5 py-2 text-left ${style}
                              ${isClickable
                                ? "cursor-pointer hover:shadow-sm hover:-translate-y-px transition-all duration-150 ease-out"
                                : "cursor-default opacity-70"}`}
                          >
                            <Icon size={11} className="shrink-0 opacity-70 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-medium leading-snug">{e.nome}</p>
                              <p className="text-[10px] opacity-60 mt-0.5">{label}</p>
                            </div>
                            {isClickable && (
                              <ChevronRight size={10} className="shrink-0 opacity-40 mt-0.5" />
                            )}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Connector */}
                {!isLast && (
                  <div className={`w-2 h-0.5 mt-5 shrink-0 rounded-full mx-0.5 ${isConcluido ? "bg-[#B7DCA0]" : "bg-border"}`} />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Dialog */}
      <Dialog open={!!entregaSelecionada} onOpenChange={(open) => !open && setEntregaSelecionada(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            {entregaSelecionada && (
              <p className="text-[11px] text-muted-foreground pt-0.5">{entregaSelecionada.nome}</p>
            )}
          </DialogHeader>

          {entregaSelecionada?.tipo === "ata" && (
            <AtaView nome={entregaSelecionada.nome} />
          )}
          {entregaSelecionada?.tipo === "assinatura" && (
            <AssinaturaView nome={entregaSelecionada.nome} onAssinar={handleAssinar} />
          )}
          {(entregaSelecionada?.tipo === "documento" || !entregaSelecionada?.tipo) && (
            <DiagnosticoView />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
