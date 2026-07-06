"use client"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ChevronRight, ClipboardList, Calendar, Layers } from "lucide-react"
import { PROJETOS_CLIENTE } from "@/lib/projetos-cliente"

// Projetos cliente mapeados à nova hierarquia
const PROJETOS_CLIENTE_HIERARQUIA = [
  {
    id: "1",
    nome: "Governança Corporativa",
    descricao: "Diagnóstico · Plano Diretor · Órgãos de Governança",
    cor: "#003D66",
    progresso: 48,
    modulos: 5,
    status: "Em andamento",
    prazo: "Dez 2026",
    pendentes: 2,
  },
  {
    id: "2",
    nome: "Governança Familiar",
    descricao: "Diagnóstico Familiar · Protocolo Familiar · Conselhos",
    cor: "#534AB7",
    progresso: 22,
    modulos: 5,
    status: "Em andamento",
    prazo: "Dez 2026",
    pendentes: 1,
  },
  {
    id: "3",
    nome: "Programa de Sucessão",
    descricao: "Diagnóstico de Maturidade · Assessment · PDI",
    cor: "#0F6E56",
    progresso: 12,
    modulos: 3,
    status: "Em andamento",
    prazo: "Dez 2026",
    pendentes: 0,
  },
]

const totalPendentes = PROJETOS_CLIENTE_HIERARQUIA.reduce((acc, p) => acc + p.pendentes, 0)
const progressoGeral = Math.round(PROJETOS_CLIENTE_HIERARQUIA.reduce((acc, p) => acc + p.progresso, 0) / PROJETOS_CLIENTE_HIERARQUIA.length)

export default function ClienteProjetosPage() {
  return (
    <>
      <Topbar title="Projetos" userName="Carlos Souza" userRole="Plantar Agro" userInitials="CS" />

      <div className="flex-1 overflow-y-auto p-5 space-y-4">

        {/* Resumo geral */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Progresso geral", value: `${progressoGeral}%`, sub: "da empresa" },
            { label: "Projetos ativos", value: PROJETOS_CLIENTE_HIERARQUIA.length, sub: "em andamento" },
            { label: "Pendências", value: totalPendentes, sub: "aguardando você" },
          ].map(({ label, value, sub }) => (
            <Card key={label} className="p-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold text-foreground leading-none my-1">{value}</p>
              <p className="text-[10px] text-muted-foreground">{sub}</p>
            </Card>
          ))}
        </div>

        {/* Lista de projetos */}
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {PROJETOS_CLIENTE_HIERARQUIA.map(p => (
              <Link
                key={p.id}
                href={`/cliente/projetos/${p.id}`}
                className="group flex items-center gap-4 px-5 py-4 hover:bg-accent/30 transition-all duration-150 ease-out"
              >
                {/* Progress ring */}
                <div className="relative w-10 h-10 shrink-0">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-muted/30" />
                    <circle
                      cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeWidth="2.5"
                      strokeDasharray={`${p.progresso * 0.942} 94.2`}
                      strokeLinecap="round"
                      style={{ color: p.cor }}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold" style={{ color: p.cor }}>
                    {p.progresso}%
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold truncate">{p.nome}</p>
                    <Badge variant="default" className="text-[10px] shrink-0">Em andamento</Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{p.descricao}</p>
                </div>

                {/* Meta */}
                <div className="hidden sm:flex items-center gap-5 shrink-0 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Layers size={11} />
                    {p.modulos} módulos
                  </span>
                  {p.pendentes > 0 && (
                    <span className="flex items-center gap-1.5 text-amber-600 font-medium">
                      <ClipboardList size={11} />
                      {p.pendentes} pendente{p.pendentes !== 1 ? "s" : ""}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Calendar size={11} />
                    {p.prazo}
                  </span>
                </div>

                <ChevronRight
                  size={14}
                  className="shrink-0 text-muted-foreground opacity-30 group-hover:opacity-80 group-hover:translate-x-0.5 transition-all duration-150"
                />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
