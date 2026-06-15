"use client"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ChevronRight, ClipboardList, FileText } from "lucide-react"
import { PROJETOS_CLIENTE } from "@/lib/projetos-cliente"

const statusVariant = (s: string): "green" | "amber" | "default" =>
  s === "Concluído" ? "green" : s === "Aguardando você" ? "amber" : "default"

export default function ClienteProjetosPage() {
  return (
    <>
      <Topbar title="Projetos" userName="Carlos Souza" userRole="Plantar Agro" userInitials="CS" />

      <div className="flex-1 overflow-y-auto p-5">
        <div className="grid grid-cols-2 gap-4">
          {PROJETOS_CLIENTE.map((p) => (
            <Link key={p.id} href={`/cliente/projetos/${p.id}`}>
              <Card className="p-5 hover:border-[#CECBF6] hover:shadow-sm transition-all cursor-pointer group h-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEEDFE] flex items-center justify-center">
                    <FileText size={18} className="text-[#534AB7]" />
                  </div>
                  <Badge variant={statusVariant(p.status)}>{p.status}</Badge>
                </div>
                <p className="text-sm font-semibold mb-1">{p.nome}</p>
                <p className="text-[11px] text-muted-foreground mb-4">{p.descricao}</p>

                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Progresso</span>
                    <span>{p.progresso}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${p.progresso}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <ClipboardList size={12} />
                    {p.formularios.filter(f => f.status !== "Respondido").length} formulário(s) pendente(s)
                  </div>
                  <ChevronRight size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
