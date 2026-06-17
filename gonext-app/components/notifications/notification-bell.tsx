"use client"
import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Bell, FileText, FolderOpen, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Notificacao {
  id: number
  tipo: "formulario" | "documento" | "atualizacao"
  titulo: string
  desc: string
  href: string
  naoLida: boolean
  quando: string
}

const ICONS = {
  formulario: FileText,
  documento: FolderOpen,
  atualizacao: RefreshCw,
}

export function NotificationBell({ notificacoes }: { notificacoes: Notificacao[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const naoLidas = notificacoes.filter((n) => n.naoLida).length

  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "relative flex h-8 w-8 items-center justify-center rounded-lg border border-border transition-colors",
          open ? "bg-accent border-primary/30" : "hover:bg-accent"
        )}
      >
        <Bell size={15} className="text-foreground" />
        {naoLidas > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            {naoLidas}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 z-50 w-80 rounded-xl border border-border bg-card shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="text-sm font-semibold">Notificações</span>
            {naoLidas > 0 && (
              <span className="text-[10px] text-muted-foreground">
                {naoLidas} não lida{naoLidas !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* List */}
          <div className="divide-y divide-border max-h-72 overflow-y-auto">
            {notificacoes.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Sem notificações
              </div>
            ) : (
              notificacoes.map((n) => {
                const Icon = ICONS[n.tipo]
                return (
                  <Link
                    key={n.id}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-accent/40 transition-colors"
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                        n.naoLida
                          ? "bg-[#003D66]/10 text-[#003D66]"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon size={13} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-[13px] leading-tight", n.naoLida ? "font-semibold" : "font-medium")}>
                        {n.titulo}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                        {n.desc}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">{n.quando}</p>
                    </div>
                    {n.naoLida && (
                      <span className="mt-2 h-2 w-2 rounded-full bg-[#003D66] shrink-0" />
                    )}
                  </Link>
                )
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-border bg-muted/20">
            <Link
              href="/cliente/familia/notificacoes"
              onClick={() => setOpen(false)}
              className="text-xs text-primary hover:underline"
            >
              Ver todas as notificações →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
