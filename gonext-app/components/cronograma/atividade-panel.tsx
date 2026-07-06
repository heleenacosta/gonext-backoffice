"use client"
import {
  Video, CheckCircle2, RefreshCw, PlayCircle, X, ExternalLink,
  FileAudio, FileCheck, FileText, Download, CalendarClock, ArrowRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { AtividadeCronograma, HistoricoItem } from "@/lib/cronograma-cliente"

const TIPO_CONFIG = {
  reuniao:   { icon: Video,        cor: "text-blue-600",  bg: "bg-blue-50",  label: "Reunião online" },
  realizado: { icon: CheckCircle2, cor: "text-green-600", bg: "bg-green-50", label: "Concluído"      },
  remarcado: { icon: RefreshCw,    cor: "text-amber-600", bg: "bg-amber-50", label: "Remarcado"      },
  iniciado:  { icon: PlayCircle,   cor: "text-gray-400",  bg: "bg-gray-50",  label: "Iniciado"       },
}

function HistoricoRow({ item }: { item: HistoricoItem }) {
  const cfg = TIPO_CONFIG[item.tipo]
  const Icon = cfg.icon

  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-full shrink-0", cfg.bg)}>
          <Icon size={14} className={cfg.cor} />
        </div>
        <div className="w-px flex-1 bg-border mt-1" />
      </div>

      <div className="flex-1 pb-6 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">{item.data}</span>
          <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full", cfg.bg, cfg.cor)}>
            {cfg.label}
          </span>
        </div>

        <p className="text-sm font-semibold leading-tight">{item.titulo}</p>

        {item.descricao && (
          <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">{item.descricao}</p>
        )}

        {item.remarcado && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground">
            <span className="line-through text-red-400">{item.remarcado.de}</span>
            <ArrowRight size={11} className="shrink-0" />
            <span className="font-semibold text-foreground">{item.remarcado.para}</span>
            {item.remarcado.motivo && <span>· {item.remarcado.motivo}</span>}
          </div>
        )}

        {item.reuniao && (
          <div className="mt-3 space-y-2.5">
            {item.reuniao.participantes && (
              <p className="text-[11px] text-muted-foreground">
                {item.reuniao.participantes.join(" · ")}
                {item.reuniao.duracao && (
                  <span className="ml-2 text-muted-foreground/60">({item.reuniao.duracao})</span>
                )}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {item.reuniao.linkGravacao && (
                <a href={item.reuniao.linkGravacao}
                  className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100 transition-colors">
                  <Video size={12} /> Gravação <ExternalLink size={10} className="opacity-50" />
                </a>
              )}
              {item.reuniao.linkTranscricao && (
                <a href={item.reuniao.linkTranscricao}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-muted transition-colors">
                  <FileAudio size={12} /> Transcrição <ExternalLink size={10} className="opacity-50" />
                </a>
              )}
              {item.reuniao.linkDocumento && (
                <a href={item.reuniao.linkDocumento}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-muted transition-colors">
                  <FileCheck size={12} /> Ata / Documento <ExternalLink size={10} className="opacity-50" />
                </a>
              )}
            </div>
          </div>
        )}

        {item.documento && (
          <div className="mt-2">
            <a href="#"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-muted transition-colors">
              <FileText size={12} /> {item.documento.nome} <Download size={10} className="opacity-50" />
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export function AtividadePanel({
  atividade,
  onClose,
}: {
  atividade: AtividadeCronograma
  onClose: () => void
}) {
  return (
    <div className="border-t border-border bg-background">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/20">
        <div className="flex items-center gap-2">
          <CalendarClock size={14} className="text-primary" />
          <div>
            <p className="text-sm font-semibold">{atividade.label}</p>
            <p className="text-[11px] text-muted-foreground">
              {atividade.historico.length} evento{atividade.historico.length !== 1 ? "s" : ""} · clique em outra atividade para trocar
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
        >
          <X size={14} />
        </button>
      </div>

      <div className="px-6 pt-5 max-h-96 overflow-y-auto">
        {atividade.historico.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">Nenhum registro para esta atividade.</p>
        ) : (
          atividade.historico.map((item, i) => <HistoricoRow key={i} item={item} />)
        )}
      </div>
    </div>
  )
}
