import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, ArrowUpRight, Bell } from "lucide-react"
import { acoesNecessarias, ATIVIDADE_STATUS_LABEL, type Fase } from "@/lib/cronograma"

type AcoesAtrasoProps = {
  empresa: string
  empresaId: number
  fases?: Fase[]
}

export function AcoesAtraso({ empresa, empresaId, fases }: AcoesAtrasoProps) {
  const acoes = acoesNecessarias(fases)

  if (acoes.length === 0) {
    return (
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border">
          <p className="text-sm font-semibold">Ações Necessárias</p>
        </div>
        <div className="px-5 py-6 text-center">
          <p className="text-xs text-muted-foreground">Nenhuma atividade atrasada ou que exija atenção em {empresa}.</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-[#FCEBEB] flex items-center justify-center">
            <AlertTriangle size={11} className="text-[#A32D2D]" />
          </div>
          <span className="text-sm font-semibold">Ações Necessárias</span>
          <Badge variant="red">{acoes.length}</Badge>
        </div>
        <Link href={`/empresas/${empresaId}`} className="text-xs text-primary hover:underline flex items-center gap-0.5">
          Ver cronograma <ArrowUpRight size={11} />
        </Link>
      </div>
      <div className="divide-y divide-border">
        {acoes.map((acao, i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-3">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{acao.atividade.nome}</p>
              <p className="text-[11px] text-muted-foreground truncate">{acao.fase}</p>
              {acao.atividade.comentario && (
                <p className="text-[11px] text-amber-700 mt-0.5">{acao.atividade.comentario}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] text-muted-foreground">Previsto</p>
              <p className="text-[11px] font-medium">{acao.segmento.inicio} – {acao.segmento.fim}</p>
            </div>
            <Badge variant={acao.status === "nao_realizado" ? "red" : "amber"} className="text-[10px] shrink-0">
              {ATIVIDADE_STATUS_LABEL[acao.status]}
            </Badge>
            <Button variant="secondary" size="sm" className="h-6 text-[11px] px-2 shrink-0">
              <Bell size={11} /> Notificar
            </Button>
          </div>
        ))}
      </div>
      <div className="px-5 py-3 bg-amber-50 border-t border-amber-100">
        <p className="text-[11px] text-amber-700">
          <AlertTriangle size={11} className="inline mr-1" />
          Essas atividades de {empresa} estão atrasadas ou próximas do prazo e podem exigir ação do consultor responsável.
        </p>
      </div>
    </Card>
  )
}
