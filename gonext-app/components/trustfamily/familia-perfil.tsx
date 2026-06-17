"use client"
import { useParams } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { getMember, type FamilyActivity } from "@/data/family"
import { initials } from "@/components/governance"
import {
  ArrowLeft,
  Mail,
  FilePlus2,
  UserPlus,
  MoreHorizontal,
  User,
  AlignLeft,
  AtSign,
  MapPin,
  Building2,
  GitBranch,
  Clock,
  LayoutGrid,
  Sparkles,
  Calendar,
  Activity,
  CalendarDays,
  FileText,
  ListChecks,
  MessageSquare,
  Flag,
} from "lucide-react"

const tipoAccent: Record<string, string> = {
  Conselho: "bg-primary text-primary-foreground",
  Família: "bg-sky-100 text-sky-700",
  Falecido: "bg-muted text-muted-foreground",
  Cônjuge: "bg-muted text-muted-foreground",
}

const activityIcon: Record<FamilyActivity["tipo"], typeof FileText> = {
  reuniao: CalendarDays,
  documento: FileText,
  deliberacao: ListChecks,
  comunicado: MessageSquare,
  marco: Flag,
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof User
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" />
      <span className="w-24 shrink-0 text-sm text-muted-foreground">{label}</span>
      <span className="flex-1 text-sm">{children}</span>
    </div>
  )
}

function HighlightCard({
  icon: Icon,
  title,
  action,
  children,
  className,
}: {
  icon: typeof LayoutGrid
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-4 shadow-sm", className)}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Icon className="h-3.5 w-3.5" />
          {title}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

export function FamiliaPerfilPage() {
  const { id = "" } = useParams<{ id: string }>()
  const m = getMember(id)

  if (!m) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <p className="text-sm text-muted-foreground">Membro não encontrado.</p>
        <Link href="/cliente/familia/arvore-genealogica" className="mt-2 inline-block text-sm text-primary hover:underline">
          Voltar à árvore
        </Link>
      </div>
    )
  }

  const falecido = m.tipo === "Falecido"

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <Link
        href="/cliente/familia/arvore-genealogica"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Árvore Genealógica
      </Link>

      <div className="grid gap-6 lg:grid-cols-[330px_1fr]">
        {/* Coluna esquerda */}
        <aside className="space-y-6">
          <div>
            <div
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-2xl text-lg font-semibold",
                tipoAccent[m.tipo]
              )}
            >
              {initials(m.nome)}
            </div>
            <h1 className="mt-4 text-xl font-semibold tracking-tight">{m.nome}</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">{m.papel}</p>

            <div className="mt-4 flex items-center gap-2">
              <button
                disabled={falecido || !m.email}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40"
              >
                <Mail className="h-4 w-4" /> Enviar mensagem
              </button>
              {[FilePlus2, UserPlus, MoreHorizontal].map((Ic, i) => (
                <button
                  key={i}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted"
                >
                  <Ic className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Detalhes
            </p>
            <div className="divide-y divide-border">
              <DetailRow icon={User} label="Nome">{m.nome}</DetailRow>
              <DetailRow icon={AlignLeft} label="Papel">{m.papel}</DetailRow>
              <DetailRow icon={GitBranch} label="Vínculo">{m.vinculo}</DetailRow>
              {m.email && (
                <DetailRow icon={AtSign} label="E-mail">
                  <span className="rounded-md bg-primary/8 px-1.5 py-0.5 text-primary">{m.email}</span>
                </DetailRow>
              )}
              <DetailRow icon={MapPin} label="Local">{m.local}</DetailRow>
              <DetailRow icon={Building2} label="Empresa">Grupo Vianello S.A.</DetailRow>
              <DetailRow icon={Calendar} label="Nascimento">
                <span className="tabular-nums">
                  {m.nascimento}
                  {m.falecimento ? ` – ${m.falecimento}` : ""}
                </span>
              </DetailRow>
              {m.ultimaInteracao && !falecido && (
                <DetailRow icon={Clock} label="Última interação">{m.ultimaInteracao}</DetailRow>
              )}
            </div>
          </div>
        </aside>

        {/* Coluna direita */}
        <div className="rounded-xl border border-border bg-dotted p-5">
          <div className="mb-4 flex items-center gap-2">
            <LayoutGrid className="h-4 w-4 text-foreground" />
            <h2 className="text-base font-semibold tracking-tight">Destaques</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <HighlightCard
              icon={Sparkles}
              title="Resumo"
              className="sm:col-span-2"
              action={<Sparkles className="h-3.5 w-3.5 text-primary/60" />}
            >
              <p className="text-sm leading-relaxed">{m.resumo}</p>
            </HighlightCard>

            <HighlightCard icon={GitBranch} title="Geração">
              <p className="text-2xl font-semibold tracking-tight">{m.geracao}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{m.geracaoLabel}</p>
            </HighlightCard>

            <HighlightCard icon={Calendar} title="Próximo compromisso">
              {m.proximoCompromisso ? (
                <>
                  <p className="text-sm font-medium">{m.proximoCompromisso.titulo}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    {m.proximoCompromisso.data}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {falecido ? "In memoriam" : "Sem compromissos agendados"}
                </p>
              )}
            </HighlightCard>

            <HighlightCard icon={Building2} title="Empresa">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-primary-foreground">
                  GV
                </span>
                <div>
                  <p className="text-sm font-medium leading-tight">Grupo Vianello S.A.</p>
                  <p className="text-xs text-muted-foreground">Agronegócio e Logística</p>
                </div>
              </div>
            </HighlightCard>

            <HighlightCard icon={Activity} title="Papel na governança">
              <span
                className={cn(
                  "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
                  m.tipo === "Conselho"
                    ? "bg-primary/8 text-primary"
                    : m.tipo === "Família"
                    ? "bg-sky-50 text-sky-700"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {m.tipo === "Conselho" ? "Membro do Conselho" : m.tipo === "Família" ? "Acionista / Herdeiro" : "Geração anterior"}
              </span>
            </HighlightCard>
          </div>

          {/* Atividade */}
          <div className="mt-6 mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4 text-foreground" />
            <h2 className="text-base font-semibold tracking-tight">Atividade</h2>
          </div>

          {m.atividade.length > 0 ? (
            <div className="rounded-xl border border-border bg-card">
              {m.atividade.map((a, i) => {
                const Icon = activityIcon[a.tipo]
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3",
                      i > 0 && "border-t border-border"
                    )}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <p className="flex-1 text-sm">
                      <span className="font-medium">{m.nome.split(" ")[0]}</span>{" "}
                      <span className="text-muted-foreground">{a.texto}</span>
                    </p>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{a.quando}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-card/50 px-4 py-6 text-center text-sm text-muted-foreground">
              Sem atividade registrada.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
