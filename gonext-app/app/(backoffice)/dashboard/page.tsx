"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertTriangle, Plus, ChevronRight, ArrowUpRight, Building2 } from "lucide-react"
import { AcompanhamentoProjetos } from "@/components/dashboard/acompanhamento-projetos"
import { CronogramaGantt } from "@/components/cronograma-gantt"
import { fasesIniciais, parseDataBR } from "@/lib/cronograma"
import { empresasData } from "@/app/(backoffice)/empresas/[id]/_data"
import { NovaEmpresaWizard } from "@/components/empresa/nova-empresa-wizard"

const projetosAtraso = [
  { id: 1, empresa: "Plantar Agro",        indicador: "Diagnóstico de Governança", prazo: "05/06/2025", diasAtraso: 8  },
  { id: 3, empresa: "Grupo Farinha & Cia", indicador: "Avaliação de Compliance",   prazo: "01/06/2025", diasAtraso: 12 },
  { id: 6, empresa: "Distribuidora Norte", indicador: "Gestão de Riscos",          prazo: "10/06/2025", diasAtraso: 3  },
]

// Actividades mocadas por empresa — só empresa "1" tem dados reais de cronograma
const atividadesPorEmpresa: Record<string, typeof fasesIniciais> = {
  "1": fasesIniciais,
}

const EMPRESAS_OPCOES = Object.entries(empresasData).map(([id, e]) => ({ id, nome: e.nome }))

export default function DashboardPage() {
  const hoje = new Date()
  const [empresaId, setEmpresaId] = useState<string>("todas")
  const [wizardOpen, setWizardOpen] = useState(false)
  const empresaNome = empresaId === "todas" ? "todas" : (empresasData[empresaId]?.nome ?? "todas")

  const fases = empresaId === "todas"
    ? fasesIniciais
    : (atividadesPorEmpresa[empresaId] ?? [])

  const phaseStats = fases.map((f, idx) => ({
    faseNum: idx + 1,
    nome: f.nome,
    total: f.atividades.length,
    concluido: f.atividades.filter(a => a.concluida).length,
  }))
  const todasAtividades = fases.flatMap(f =>
    f.atividades.map(a => ({ ...a, faseId: f.id, fase: f.nome, empresaId }))
  )
  const emAtraso  = todasAtividades.filter(a => !a.concluida && parseDataBR(a.fim) < hoje)
  const previstas = todasAtividades.filter(a => !a.concluida && parseDataBR(a.inicio) <= hoje && parseDataBR(a.fim) >= hoje)

  return (
    <>
      <Topbar
        search
        searchPlaceholder="Buscar empresa, indicador ou projeto..."
        notificacoes={BACKOFFICE_NOTIFICACOES}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setWizardOpen(true)}>
              <Plus size={13} /> Nova Empresa
            </Button>
            <Button size="sm" asChild>
              <Link href="/indicadores"><Plus size={13} /> Novo Indicador</Link>
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto">

        <div className="mx-5 mt-5 rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #003D66 0%, #005C99 60%, #0077C2 100%)" }}>
          <div className="px-7 py-6">
            <h2 className="text-xl font-bold text-white mb-1">Olá, Helena</h2>
            <p className="text-sm text-white/70">Aqui está o panorama das suas atividades hoje.</p>
          </div>
        </div>

        <div className="p-5 space-y-5">

          {/* ── Filtro de empresa ── */}
          <div className="flex items-center gap-2">
            <Building2 size={14} className="text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground font-medium">Empresa:</span>
            <select
              value={empresaId}
              onChange={e => setEmpresaId(e.target.value)}
              className="h-8 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
            >
              <option value="todas">Todas as empresas</option>
              {EMPRESAS_OPCOES.map(e => (
                <option key={e.id} value={e.id}>{e.nome}</option>
              ))}
            </select>
          </div>

          {/* ── 3 cards ── */}
          <div className="grid grid-cols-3 gap-4">

            {/* Atividades previstas */}
            <Card className="p-5 h-56 flex flex-col overflow-hidden">
              <div className="flex items-center gap-1.5 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary/90">Atividades previstas</span>
              </div>
              {previstas.length === 0 ? (
                <p className="text-xs text-muted-foreground mt-2">Nenhuma atividade prevista.</p>
              ) : (
                <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
                  {previstas.map((a, i) => (
                    <Link key={i} href={`/empresas/${a.empresaId}?tab=projetos&view=plano&card=crono::${a.faseId}::${a.id}`}
                      className="group flex items-start gap-2.5 rounded-lg border border-[#EEEDFE] bg-[#F8F7FF] px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm hover:border-primary/30">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold leading-snug truncate">{a.nome}</p>
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">{a.fase}</p>
                        <span className="text-[11px] font-bold text-primary">até {a.fim}</span>
                      </div>
                      <ChevronRight size={14} className="shrink-0 mt-0.5 text-primary/30 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80" />
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            {/* Atividades em atraso */}
            <Card className={cn("p-5 h-56 flex flex-col overflow-hidden", emAtraso.length > 0 ? "border-red-200" : "")}>
              <div className="flex items-center gap-1.5 mb-3">
                <AlertTriangle size={13} className="text-red-500" />
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-red-500/90">Atividades em atraso</span>
              </div>
              {emAtraso.length === 0 ? (
                <p className="text-xs text-muted-foreground mt-2">Nenhuma atividade em atraso.</p>
              ) : (
                <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
                  {emAtraso.map((a, i) => (
                    <Link key={i} href={`/empresas/${a.empresaId}?tab=projetos&view=plano&card=crono::${a.faseId}::${a.id}`}
                      className="group flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm hover:border-red-300 hover:bg-red-100/70">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold leading-snug truncate">{a.nome}</p>
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">{a.fase}</p>
                        <span className="text-[11px] font-bold text-red-600">venceu {a.fim}</span>
                      </div>
                      <ChevronRight size={14} className="shrink-0 mt-0.5 text-red-400 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80" />
                    </Link>
                  ))}
                </div>
              )}
            </Card>

            {/* Projetos com pendências */}
            <Card className="p-5 h-56 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle size={13} className="text-amber-600" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-600/90">Projetos com pendências</span>
                </div>
                <Link href="/empresas" className="text-xs text-primary hover:underline flex items-center gap-0.5 font-medium">
                  Ver todos <ArrowUpRight size={11} />
                </Link>
              </div>
              {projetosAtraso.length === 0 ? (
                <p className="text-xs text-muted-foreground mt-2">Nenhum projeto com pendências.</p>
              ) : (
                <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
                  {projetosAtraso.map((p) => {
                    const isUrgente = p.diasAtraso >= 10
                    const isPendente = p.diasAtraso > 0 && p.diasAtraso < 10
                    return (
                      <Link key={p.empresa} href={`/empresas/${p.id}`}
                        className={cn(
                          "group flex items-start gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm",
                          isUrgente   ? "border-red-200 bg-red-50 hover:border-red-300 hover:bg-red-100/70"
                          : isPendente ? "border-amber-200 bg-amber-50 hover:border-amber-300 hover:bg-amber-100/70"
                          : "border-border bg-muted/20 hover:border-border/80 hover:bg-muted/40"
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold leading-snug truncate">{p.empresa}</p>
                          <p className="text-[11px] text-muted-foreground truncate mt-0.5">{p.indicador}</p>
                          <span className={cn("text-[11px] font-bold", isUrgente ? "text-red-600" : isPendente ? "text-amber-700" : "text-muted-foreground")}>
                            +{p.diasAtraso}d em atraso
                          </span>
                        </div>
                        <ChevronRight size={14} className={cn(
                          "shrink-0 mt-0.5 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80",
                          isUrgente ? "text-red-500" : isPendente ? "text-amber-600" : "text-muted-foreground"
                        )} />
                      </Link>
                    )
                  })}
                </div>
              )}
            </Card>

          </div>

          {/* ── Cronograma de Fases — só aparece quando uma empresa é selecionada ── */}
          {empresaId !== "todas" && fases.length > 0 && (
            <CronogramaGantt
              title={`Cronograma de Fases — ${empresasData[empresaId]?.nome ?? ""}`}
              phaseStats={phaseStats}
            />
          )}

          {/* ── Acompanhamento de projetos ── */}
          <AcompanhamentoProjetos empresaFiltro={empresaNome} />

        </div>
      </div>

      <NovaEmpresaWizard
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        onSave={() => setWizardOpen(false)}
      />
    </>
  )
}
