"use client"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ChevronRight, ClipboardList, FileText, Calendar, TrendingUp } from "lucide-react"
import { PROJETOS_CLIENTE } from "@/lib/projetos-cliente"

const totalFormulariosPendentes = PROJETOS_CLIENTE.reduce(
  (acc, p) => acc + p.formularios.filter((f) => f.status !== "Respondido").length, 0
)
const progressoGeral = Math.round(
  PROJETOS_CLIENTE.reduce((acc, p) => acc + p.progresso, 0) / PROJETOS_CLIENTE.length
)

export default function ClienteProjetosPage() {
  return (
    <>
      <Topbar title="Projetos" userName="Carlos Souza" userRole="Plantar Agro" userInitials="CS" />

      <div className="flex-1 overflow-y-auto p-5">
        <div className="max-w-xl">
          <Link href="/cliente/projetos/1">
            <Card className="p-6 hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer group">
              {/* Header */}
              <div className="flex items-start justify-between mb-5">
                <div className="w-11 h-11 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                  <FileText size={20} className="text-[#534AB7]" />
                </div>
                <Badge variant="amber">Em andamento</Badge>
              </div>

              {/* Title */}
              <p className="text-base font-semibold mb-1">Plantar Agro 2026</p>
              <p className="text-[12px] text-muted-foreground mb-5">
                Programa completo de governança corporativa e familiar — diagnóstico, compliance e ESG.
              </p>

              {/* Progress */}
              <div className="space-y-1.5 mb-5">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Progresso geral</span>
                  <span className="font-medium text-foreground">{progressoGeral}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressoGeral}%` }} />
                </div>
              </div>

              {/* Sub-projetos chips */}
              <div className="flex gap-2 flex-wrap mb-5">
                {PROJETOS_CLIENTE.map((p) => (
                  <span
                    key={p.id}
                    className={`text-[10px] font-medium px-2.5 py-1 rounded-full border ${
                      p.status === "Concluído"
                        ? "bg-green-50 border-green-200 text-green-700"
                        : p.status === "Aguardando você"
                        ? "bg-amber-50 border-amber-200 text-amber-700"
                        : "bg-primary/5 border-primary/20 text-primary/80"
                    }`}
                  >
                    {p.nome}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <ClipboardList size={12} />
                    {totalFormulariosPendentes} formulário(s) pendente(s)
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    Prazo: 10/07/2026
                  </span>
                </div>
                <ChevronRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </>
  )
}
