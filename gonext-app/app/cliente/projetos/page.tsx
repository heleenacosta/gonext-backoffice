"use client"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ChevronRight, ClipboardList, Calendar, TrendingUp } from "lucide-react"
import { PROJETOS_CLIENTE } from "@/lib/projetos-cliente"

const totalFormulariosPendentes = PROJETOS_CLIENTE.reduce(
  (acc, p) => acc + p.formularios.filter((f) => f.status !== "Respondido").length, 0
)
const progressoGeral = Math.round(
  PROJETOS_CLIENTE.reduce((acc, p) => acc + p.progresso, 0) / PROJETOS_CLIENTE.length
)

const statusVariant = (s: string): "green" | "amber" | "default" =>
  s === "Concluído" ? "green" : s === "Aguardando você" ? "amber" : "default"

export default function ClienteProjetosPage() {
  return (
    <>
      <Topbar title="Projetos" userName="Carlos Souza" userRole="Plantar Agro" userInitials="CS" />

      <div className="flex-1 overflow-y-auto p-5">
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            <Link
              href="/cliente/projetos/1"
              className="group flex items-center gap-4 px-5 py-4 hover:bg-accent/30 transition-all duration-150 ease-out hover:translate-x-0.5"
            >
              {/* Progress ring indicator */}
              <div className="relative w-10 h-10 shrink-0">
                <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-muted/30" />
                  <circle
                    cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="2.5"
                    strokeDasharray={`${progressoGeral * 0.942} 94.2`}
                    strokeLinecap="round"
                    className="text-primary"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-primary">
                  {progressoGeral}%
                </span>
              </div>

              {/* Main info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-semibold truncate">Plantar Agro 2026</p>
                  <Badge variant="amber" className="text-[10px] shrink-0">Em andamento</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground truncate">
                  Diagnóstico de Governança · Compliance · ESG
                </p>
              </div>

              {/* Meta */}
              <div className="hidden sm:flex items-center gap-5 shrink-0 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <ClipboardList size={11} />
                  {totalFormulariosPendentes} pendente{totalFormulariosPendentes !== 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar size={11} />
                  10/07/2026
                </span>
              </div>

              <ChevronRight
                size={14}
                className="shrink-0 text-muted-foreground opacity-30 group-hover:opacity-80 group-hover:translate-x-0.5 transition-all duration-150"
              />
            </Link>
          </div>
        </Card>
      </div>
    </>
  )
}
