import { useState, type ReactNode } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

/* ----------------------------------------------------------------
   Vocabulário visual da plataforma de governança.
   Minimalismo estruturado: hierarquia clara, status escaneáveis,
   sem ruído. Tons suaves, nunca saturados.
------------------------------------------------------------------ */

type Tone = "positive" | "warning" | "danger" | "neutral" | "info"

const toneClass: Record<Tone, string> = {
  positive: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/15",
  danger: "bg-red-50 text-red-700 ring-red-600/15",
  info: "bg-sky-50 text-sky-700 ring-sky-600/15",
  neutral: "bg-muted text-muted-foreground ring-border",
}

const statusToTone: Record<string, Tone> = {
  Assinado: "positive",
  Assinada: "positive",
  Aprovada: "positive",
  Concluída: "positive",
  Concluído: "positive",
  Atual: "positive",
  Ativo: "positive",
  Ativa: "positive",
  "Pendente assinatura": "warning",
  Pendente: "warning",
  "Em revisão": "warning",
  "Em andamento": "info",
  Agendada: "info",
  Planejado: "neutral",
  Privado: "neutral",
  Cancelada: "danger",
  Atrasada: "danger",
  Atrasado: "danger",
}

export function StatusPill({ status, tone }: { status: string; tone?: Tone }) {
  const t = tone ?? statusToTone[status] ?? "neutral"
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        toneClass[t]
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", {
          "bg-emerald-500": t === "positive",
          "bg-amber-500": t === "warning",
          "bg-red-500": t === "danger",
          "bg-sky-500": t === "info",
          "bg-muted-foreground/40": t === "neutral",
        })}
      />
      {status}
    </span>
  )
}

/* Avatar de pessoa com iniciais derivadas do nome. */
export function initials(name: string) {
  const clean = name.replace(/^(Dr\.|Dra\.|Prof\.|Profa\.)\s+/i, "")
  const parts = clean.split(" ").filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function PersonAvatar({
  name,
  size = "sm",
}: {
  name: string
  size?: "sm" | "md"
}) {
  return (
    <Avatar className={cn(size === "sm" ? "h-7 w-7" : "h-9 w-9")}>
      <AvatarFallback
        className={cn(
          "bg-primary/8 font-medium text-primary",
          size === "sm" ? "text-[10px]" : "text-xs"
        )}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

/* Cabeçalho de página padrão. */
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0 pt-0.5">{action}</div>}
    </div>
  )
}

/* Bloco de seção com título e divisória. */
export function Section({
  title,
  meta,
  children,
}: {
  title: string
  meta?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[13px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {title}
        </h2>
        {meta}
      </div>
      {children}
    </section>
  )
}

/* Cartão de métrica para o dashboard. */
export function StatTile({
  value,
  label,
  hint,
}: {
  value: string
  label: string
  hint?: string
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-4">
      <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 text-[13px] text-foreground">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/* Toggle real, acessível, com animação. */
export function Switch({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn((v) => !v)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        on ? "bg-primary" : "bg-muted-foreground/25"
      )}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200",
          on ? "translate-x-4" : "translate-x-0.5"
        )}
      />
    </button>
  )
}

/* Link de ação discreto com "+" opcional. */
export function ActionLink({
  children,
  plus,
}: {
  children: ReactNode
  plus?: boolean
}) {
  return (
    <button className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/75">
      {plus && <span className="text-base leading-none">+</span>}
      {children}
    </button>
  )
}
