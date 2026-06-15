"use client"
import { useState } from "react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { GaugeChart } from "@/components/charts/gauge-chart"
import { UnidadesMap } from "@/components/maps/unidades-map"
import { nivelFromScore, type Unidade } from "@/lib/governanca"
import {
  Briefcase, FileText, FolderOpen, ArrowUpRight, ClipboardList, ChevronRight,
} from "lucide-react"

// ── Dados do cliente (Plantar Agro) ──────────────────────────────
const unidades: Unidade[] = [
  { uf: "MT", nome: "Plantar Agro — Matriz (MT)",  score: 72 },
  { uf: "BA", nome: "Plantar Agro — Filial Bahia", score: 58 },
  { uf: "GO", nome: "Plantar Agro — Filial Goiás", score: 45 },
  { uf: "MG", nome: "Plantar Agro — Filial MG",    score: 81 },
  { uf: "SP", nome: "Plantar Agro — Filial SP",    score: 64 },
]

const nivelGeral = Math.round(unidades.reduce((s, u) => s + u.score, 0) / unidades.length)

const projetosRecentes = [
  { id: 1, nome: "Diagnóstico de Governança", status: "Em andamento", progresso: 65, prazo: "10/07/2026" },
  { id: 2, nome: "Avaliação de Compliance",   status: "Aguardando você", progresso: 40, prazo: "20/06/2026" },
  { id: 3, nome: "Maturidade ESG",            status: "Concluído", progresso: 100, prazo: "—" },
]

const statusVariant = (s: string): "green" | "amber" | "default" =>
  s === "Concluído" ? "green" : s === "Aguardando você" ? "amber" : "default"

export default function ClienteDashboardPage() {
  const [selected, setSelected] = useState<Unidade | null>(null)
  const nivel = nivelFromScore(nivelGeral)

  return (
    <>
      <Topbar title="Dashboard" userName="Carlos Souza" userRole="Plantar Agro" userInitials="CS" />

      <div className="flex-1 overflow-y-auto">

        {/* ── Welcome banner ─────────────────────────────────── */}
        <div className="mx-5 mt-5 rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #003D66 0%, #005C99 60%, #0077C2 100%)" }}>
          <div className="px-7 py-6">
            <h2 className="text-xl font-bold text-white mb-1">Olá, Carlos</h2>
            <p className="text-sm text-white/70">Aqui está o panorama do diagnóstico de governança da Plantar Agro.</p>
          </div>
        </div>

        <div className="p-5 space-y-5">

          {/* ── Highlights ─────────────────────────────────────── */}
          <div className="grid grid-cols-3 gap-3">
            <Link href="/cliente/projetos">
              <Card className="p-5 hover:border-[#CECBF6] hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#EEEDFE] flex items-center justify-center">
                    <Briefcase size={18} className="text-[#534AB7]" />
                  </div>
                  <ArrowUpRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-4xl font-bold text-foreground leading-none mb-2">{projetosRecentes.length}</p>
                <p className="text-sm font-medium text-foreground mb-1">Projetos em Andamento</p>
                <p className="text-[11px] text-muted-foreground">Acompanhe o progresso de cada projeto</p>
              </Card>
            </Link>

            <Link href="/cliente/projetos">
              <Card className="p-5 border-amber-200 hover:border-amber-300 hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <ClipboardList size={18} className="text-amber-600" />
                  </div>
                  <Badge variant="amber">Pendente</Badge>
                </div>
                <p className="text-4xl font-bold text-foreground leading-none mb-2">1</p>
                <p className="text-sm font-medium text-foreground mb-1">Formulários Pendentes</p>
                <p className="text-[11px] text-amber-700 font-medium">Aguardando sua resposta</p>
              </Card>
            </Link>

            <Link href="/cliente/projetos">
              <Card className="p-5 hover:border-[#CECBF6] hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F1FB] flex items-center justify-center">
                    <FolderOpen size={18} className="text-[#185FA5]" />
                  </div>
                  <ArrowUpRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-4xl font-bold text-foreground leading-none mb-2">4</p>
                <p className="text-sm font-medium text-foreground mb-1">Documentos Disponíveis</p>
                <p className="text-[11px] text-muted-foreground">Relatórios, contratos e atas</p>
              </Card>
            </Link>
          </div>

          {/* ── Nível de governança + Mapa ──────────────────────── */}
          <div className="grid grid-cols-2 gap-5">
            <Card className="overflow-hidden">
              <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Nível de Governança Atual</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">Média entre todas as unidades</p>
                </div>
                <Badge variant="gray">{nivel.nome}</Badge>
              </div>
              <div className="p-5">
                <GaugeChart pct={nivelGeral} />
              </div>
            </Card>

            <UnidadesMap
              unidades={unidades}
              selected={selected}
              onSelect={setSelected}
              title="Unidades pelo Brasil"
              subtitle="Nível de governança por unidade — clique para selecionar"
            />
          </div>

          {/* ── Projetos recentes ───────────────────────────────── */}
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-muted-foreground" />
                <span className="text-sm font-semibold">Projetos Recentes</span>
              </div>
              <Link href="/cliente/projetos" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                Ver todos <ArrowUpRight size={11} />
              </Link>
            </div>
            <div className="divide-y divide-border">
              {projetosRecentes.map((p) => (
                <Link key={p.id} href={`/cliente/projetos/${p.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-accent/30 cursor-pointer transition-colors group">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{p.nome}</p>
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden mt-2 max-w-xs">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${p.progresso}%` }} />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] text-muted-foreground">Prazo</p>
                    <p className="text-[11px] font-semibold">{p.prazo}</p>
                  </div>
                  <Badge variant={statusVariant(p.status)} className="text-[10px] shrink-0">{p.status}</Badge>
                  <ChevronRight size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
