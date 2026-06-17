"use client"

import { useState } from "react"
import { CheckCircle2, Circle, Clock, ChevronDown, FileText, ScrollText, PenLine } from "lucide-react"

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

export function PlanoFases({ fases }: { fases: FasePlano[] }) {
  const faseAtual = fases.find((f) => f.status === "em_andamento")
  const concluidas = fases.filter((f) => f.status === "concluido").length
  const pct = Math.round((concluidas / fases.length) * 100)

  const [expandida, setExpandida] = useState<number | null>(faseAtual?.numero ?? null)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Plano de Trabalho</p>
        <p className="text-[11px] text-muted-foreground">
          {concluidas}/{fases.length} fases concluídas
          {faseAtual && (
            <> · <span className="font-semibold text-[#534AB7]">Fase atual: {faseAtual.nome}</span></>
          )}
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-1 rounded-full bg-muted mb-4 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#534AB7] transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Phases */}
      <div className="flex items-start gap-1.5">
        {fases.map((fase, i) => {
          const isLast      = i === fases.length - 1
          const isConcluido = fase.status === "concluido"
          const isAtual     = fase.status === "em_andamento"
          const isExpanded  = expandida === fase.numero
          const canExpand   = fase.entregas.length > 0

          return (
            <div key={fase.numero} className="flex items-start flex-1 min-w-0">
              <div className="flex-1 min-w-0">
                {/* Phase card */}
                <button
                  onClick={() => canExpand && setExpandida(isExpanded ? null : fase.numero)}
                  className={`w-full text-left rounded-xl border px-3 py-2.5 transition-all duration-150
                    ${isConcluido
                      ? "border-[#B7DCA0] bg-[#F0F9E8] hover:shadow-sm"
                      : isAtual
                        ? "border-[#CECBF6] bg-[#F5F3FF] shadow-sm ring-1 ring-[#CECBF6]/60"
                        : "border-border bg-muted/20 opacity-60"}
                    ${canExpand ? "cursor-pointer" : "cursor-default"}`}
                >
                  {/* Number + chevron */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shrink-0 leading-none
                      ${isConcluido ? "bg-[#639922] text-white"
                        : isAtual  ? "bg-[#534AB7] text-white"
                        :            "bg-border    text-muted-foreground"}`}>
                      {isConcluido ? "✓" : fase.numero}
                    </span>
                    {canExpand && (
                      <ChevronDown
                        size={11}
                        className={`text-muted-foreground transition-transform duration-150 ${isExpanded ? "rotate-180" : ""}`}
                      />
                    )}
                  </div>

                  {/* Name */}
                  <p className={`text-[10px] font-semibold leading-snug mb-1.5
                    ${isConcluido ? "text-[#3B6D11]"
                      : isAtual  ? "text-[#3D3587]"
                      :            "text-muted-foreground"}`}>
                    {fase.nome}
                  </p>

                  {/* Status badge */}
                  <span className={`inline-flex items-center gap-1 text-[8.5px] font-bold px-1.5 py-0.5 rounded-full border leading-none
                    ${isConcluido ? "text-[#3B6D11] bg-[#E8F5D6] border-[#B7DCA0]"
                      : isAtual  ? "text-[#534AB7] bg-[#EEEDFE] border-[#CECBF6]"
                      :            "text-muted-foreground bg-secondary border-border"}`}>
                    {isConcluido ? <CheckCircle2 size={8} />
                      : isAtual ? <Clock size={8} />
                      :           <Circle size={8} />}
                    {isConcluido ? "Concluído" : isAtual ? "Em andamento" : "Pendente"}
                  </span>
                </button>

                {/* Entregas expandidas */}
                {isExpanded && fase.entregas.length > 0 && (
                  <div className="mt-1.5 space-y-1">
                    {fase.entregas.map((e, ei) => {
                      const Icon  = e.tipo ? TIPO_ICON[e.tipo]  : FileText
                      const label = e.tipo ? TIPO_LABEL[e.tipo] : "Documento"
                      const style = ENTREGA_STATUS_STYLE[e.status ?? "pendente"]
                      return (
                        <div key={ei} className={`flex items-start gap-1.5 rounded-lg border px-2 py-1.5 ${style}`}>
                          <Icon size={9} className="mt-0.5 shrink-0 opacity-70" />
                          <div className="min-w-0">
                            <p className="text-[9.5px] font-medium leading-snug">{e.nome}</p>
                            <p className="text-[8.5px] opacity-60 mt-0.5">{label}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Connector */}
              {!isLast && (
                <div className={`w-1.5 h-px mt-5 shrink-0 ${isConcluido ? "bg-[#B7DCA0]" : "bg-border"}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
