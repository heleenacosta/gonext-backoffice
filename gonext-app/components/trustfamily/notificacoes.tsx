import { cn } from "@/lib/utils"
import { FileSignature, CalendarDays, ListChecks, MessageSquare, FolderPlus, CheckCircle2 } from "lucide-react"
import { PageHeader } from "@/components/governance"

type Tipo = "assinatura" | "reuniao" | "deliberacao" | "comunicado" | "documento" | "conclusao"

type Notificacao = {
  id: number
  tipo: Tipo
  texto: string
  quando: string
  lida: boolean
  urgente?: boolean
}

const notificacoes: Notificacao[] = [
  { id: 1, tipo: "assinatura", texto: "Acordo de Sócios v3 aguarda sua assinatura", quando: "há 2 dias", lida: false, urgente: true },
  { id: 2, tipo: "documento", texto: "Ata RO Maio disponível para revisão", quando: "há 3 dias", lida: false },
  { id: 3, tipo: "reuniao", texto: "Dr. André Camargo confirmou presença para 3 de junho", quando: "há 4 dias", lida: true },
  { id: 4, tipo: "deliberacao", texto: "Deliberação sobre due diligence LogVia está atrasada", quando: "há 5 dias", lida: false, urgente: true },
  { id: 5, tipo: "comunicado", texto: "Profa. Lucia Ferreira publicou atualização no Comitê ESG", quando: "há 6 dias", lida: true },
  { id: 6, tipo: "reuniao", texto: "Reunião Ordinária de Junho convocada para 3 jun, 14h", quando: "há 7 dias", lida: true },
  { id: 7, tipo: "reuniao", texto: "Carlos Mendes confirmou presença para 3 de junho", quando: "há 8 dias", lida: true },
  { id: 8, tipo: "conclusao", texto: "Relatório ESG 2025 assinado por todos os conselheiros", quando: "há 10 dias", lida: true },
  { id: 9, tipo: "documento", texto: "Novo documento adicionado ao Cofre: PDGC 2026-2028", quando: "há 12 dias", lida: true },
  { id: 10, tipo: "comunicado", texto: "Mariana Vianello Costa comentou na deliberação de Academia", quando: "há 15 dias", lida: true },
]

const tipoIcon: Record<Tipo, typeof FileSignature> = {
  assinatura: FileSignature,
  reuniao: CalendarDays,
  deliberacao: ListChecks,
  comunicado: MessageSquare,
  documento: FolderPlus,
  conclusao: CheckCircle2,
}

export function NotificacoesPage() {
  const naoLidas = notificacoes.filter((n) => !n.lida).length

  const urgentes = notificacoes.filter((n) => n.urgente).length

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <PageHeader
        title="Notificações"
        subtitle={`${naoLidas} não lidas, ${urgentes} requerem ação.`}
        action={
          <button className="text-sm font-medium text-primary transition-colors hover:text-primary/75">
            Marcar todas como lidas
          </button>
        }
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="overflow-hidden rounded-lg border border-border lg:col-span-2">
        {notificacoes.map((n, i) => {
          const Icon = tipoIcon[n.tipo]
          return (
            <div
              key={n.id}
              className={cn(
                "flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40",
                i > 0 && "border-t border-border",
                !n.lida && "bg-primary/[0.025]"
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                  n.urgente ? "bg-amber-50 text-amber-600" : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <p className={cn("flex-1 text-sm leading-snug", n.lida && "text-muted-foreground")}>
                {n.texto}
              </p>
              <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                <span className="text-xs text-muted-foreground">{n.quando}</span>
                {!n.lida && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
              </div>
            </div>
          )
        })}
        </div>

        <aside className="space-y-3">
          <div className="rounded-lg border border-border p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Resumo</p>
            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Não lidas</span>
                <span className="font-medium tabular-nums">{naoLidas}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Requerem ação</span>
                <span className="font-medium tabular-nums text-amber-600">{urgentes}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-medium tabular-nums">{notificacoes.length}</span>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-muted/20 p-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Notificações sobre assinaturas e prazos de deliberações têm prioridade e aparecem destacadas.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
