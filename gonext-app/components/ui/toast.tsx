"use client"

import * as React from "react"
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react"
import { cn } from "@/lib/utils"

type ToastVariant = "success" | "error" | "info"

type ToastItem = {
  id: number
  title: string
  description?: string
  variant: ToastVariant
}

type ToastContextValue = {
  toast: (opts: { title: string; description?: string; variant?: ToastVariant }) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) throw new Error("useToast deve ser usado dentro de <ToastProvider />")
  return ctx
}

const variantStyles: Record<ToastVariant, { icon: React.ReactNode; className: string }> = {
  success: {
    icon: <CheckCircle2 size={16} className="text-[#0F6E56]" />,
    className: "border-[#CFE9DD] bg-[#F1F9F5]",
  },
  error: {
    icon: <XCircle size={16} className="text-[#A32D2D]" />,
    className: "border-[#F5C9C9] bg-[#FCEBEB]",
  },
  info: {
    icon: <Info size={16} className="text-[#534AB7]" />,
    className: "border-[#DCD9F7] bg-[#F4F3FD]",
  },
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([])

  const toast = React.useCallback(
    ({ title, description, variant = "success" }: { title: string; description?: string; variant?: ToastVariant }) => {
      const id = Date.now() + Math.random()
      setItems((prev) => [...prev, { id, title, description, variant }])
      setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== id))
      }, 4000)
    },
    []
  )

  const dismiss = (id: number) => setItems((prev) => prev.filter((t) => t.id !== id))

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-80">
        {items.map((t) => {
          const v = variantStyles[t.variant]
          return (
            <div
              key={t.id}
              className={cn(
                "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 shadow-lg animate-in slide-in-from-bottom-2 fade-in",
                v.className
              )}
            >
              <div className="mt-0.5 shrink-0">{v.icon}</div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground">{t.title}</p>
                {t.description && <p className="text-[11px] text-muted-foreground mt-0.5">{t.description}</p>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={13} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      {icon && <div className="mb-3 text-muted-foreground/50">{icon}</div>}
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="text-xs text-muted-foreground mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function InlineError({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-[#F5C9C9] bg-[#FCEBEB] px-3 py-2">
      <AlertTriangle size={13} className="text-[#A32D2D] shrink-0" />
      <p className="text-xs text-[#A32D2D]">{message}</p>
    </div>
  )
}
