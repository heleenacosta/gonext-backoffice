"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, User } from "lucide-react"
import { cn } from "@/lib/utils"

export function ViewSwitcher() {
  const pathname = usePathname()
  const isCliente = pathname.startsWith("/cliente")

  return (
    <div className="mx-3 mb-4">
      <p className="text-[9px] font-semibold text-muted-foreground uppercase tracking-widest mb-1.5 px-1">
        Visão
      </p>
      <div className="flex rounded-lg border border-border bg-muted/40 p-0.5 gap-0.5">
        <Link
          href="/dashboard"
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 h-7 rounded-md text-[11px] font-medium transition-all duration-150",
            !isCliente
              ? "bg-white shadow-sm text-[#003D66] border border-border/60"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <LayoutDashboard size={11} className="shrink-0" />
          Backoffice
        </Link>
        <Link
          href="/cliente/dashboard"
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 h-7 rounded-md text-[11px] font-medium transition-all duration-150",
            isCliente
              ? "bg-white shadow-sm text-[#003D66] border border-border/60"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <User size={11} className="shrink-0" />
          Cliente
        </Link>
      </div>
    </div>
  )
}
