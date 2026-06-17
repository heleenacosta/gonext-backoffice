"use client"

import { useState } from "react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select"
import {
  AlertTriangle, Plus, Building2,
  ArrowUpRight, Bell, ChevronRight, Filter,
} from "lucide-react"
import { AcompanhamentoProjetos, projetos } from "@/components/dashboard/acompanhamento-projetos"
import { AcoesAtraso } from "@/components/dashboard/acoes-atraso"
import { CronogramaGantt } from "@/components/cronograma-gantt"
import { fasesIniciais } from "@/lib/cronograma"

// ── Data ────────────────────────────────────────────────────────
const projetosAtraso = [
  { id: 1, empresa: "Plantar Agro",        iniciais: "PA", indicador: "Diagnóstico de Governança", prazo: "05/06/2025", diasAtraso: 8,  motivo: "Indicador aguardando respostas" },
  { id: 3, empresa: "Grupo Farinha & Cia", iniciais: "GF", indicador: "Avaliação de Compliance",  prazo: "01/06/2025", diasAtraso: 12, motivo: "Reunião cancelada" },
  { id: 6, empresa: "Distribuidora Norte", iniciais: "DN", indicador: "Gestão de Riscos",          prazo: "10/06/2025", diasAtraso: 3,  motivo: "Aguardando retorno do consultor" },
]

const TODAS = "todas"

// Lista de empresas disponíveis para o filtro (união das empresas presentes nos dados do dashboard)
const empresasFiltro = Array.from(new Set([...projetosAtraso.map((p) => p.empresa), ...projetos.map((p) => p.empresa)])).sort()

export default function DashboardPage() {
  const [empresaFiltro, setEmpresaFiltro] = useState<string>(TODAS)
  const filtrando = empresaFiltro !== TODAS

  const atrasoFiltrado = filtrando ? projetosAtraso.filter((p) => p.empresa === empresaFiltro) : projetosAtraso
  const projetosDaEmpresa = filtrando ? projetos.filter((p) => p.empresa === empresaFiltro) : projetos
  const empresaId = filtrando
    ? (projetos.find((p) => p.empresa === empresaFiltro)?.id ?? projetosAtraso.find((p) => p.empresa === empresaFiltro)?.id ?? 1)
    : 1
  const indicadoresAguardando = filtrando
    ? projetosDaEmpresa.filter((p) => {
        const [respondidos, total] = p.progresso.split("/").map(Number)
        return respondidos < total
      }).length
    : 4

  return (
    <>
      <Topbar
        search
        searchPlaceholder="Buscar empresa, indicador ou projeto..."
        notificacoes={BACKOFFICE_NOTIFICACOES}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/empresas"><Plus size={13} /> Nova Empresa</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/indicadores"><Plus size={13} /> Novo Indicador</Link>
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto">

        {/* ── Welcome banner ─────────────────────────────────── */}
        <div className="mx-5 mt-5 rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #003D66 0%, #005C99 60%, #0077C2 100%)" }}>
          <div className="px-7 py-6">
            <h2 className="text-xl font-bold text-white mb-1">Olá, Helena</h2>
            <p className="text-sm text-white/70">Aqui está o panorama das suas empresas hoje.</p>
          </div>
        </div>

        <div className="p-5 space-y-5">

          {/* ── Filtro de empresa/projeto ───────────────────────── */}
          <div className="flex items-center gap-2">
            <Filter size={13} className="text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Visualizando:</span>
            <Select value={empresaFiltro} onValueChange={setEmpresaFiltro}>
              <SelectTrigger className="w-64" size="sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TODAS}>Visão geral (todas as empresas)</SelectItem>
                {empresasFiltro.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filtrando && (
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={() => setEmpresaFiltro(TODAS)}>
                Limpar filtro
              </Button>
            )}
          </div>

          {/* ── 3 stat cards ───────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {/* Empresas ativas */}
            <Link href="/empresas">
              <Card className="p-5 h-56 hover:border-[#CECBF6] hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                    <Building2 size={18} className="text-[#534AB7]" />
                  </div>
                  <ArrowUpRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {filtrando ? (
                  <>
                    <p className="text-lg font-bold text-foreground leading-tight mb-1.5 truncate">{empresaFiltro}</p>
                    <p className="text-sm font-medium text-foreground mb-1">Empresa selecionada</p>
                    <p className="text-xs text-muted-foreground font-medium">Clique para ver os detalhes</p>
                  </>
                ) : (
                  <>
                    <p className="text-4xl font-bold text-foreground leading-none mb-1.5 tabular-nums">8</p>
                    <p className="text-sm font-medium text-foreground mb-1">Empresas Ativas</p>
                    <p className="text-xs text-[#3B6D11] font-medium">+2 adicionadas este mês</p>
                  </>
                )}
              </Card>
            </Link>

            {/* Indicadores em atraso */}
            <Link href="/indicadores">
              <Card className="p-5 h-56 border-amber-200 hover:border-amber-300 hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                    <Bell size={18} className="text-amber-600" />
                  </div>
                  <Badge variant="amber">Pendentes</Badge>
                </div>
                <p className="text-4xl font-bold text-foreground leading-none mb-1.5 tabular-nums">{indicadoresAguardando}</p>
                <p className="text-sm font-medium text-foreground mb-1">Indicadores Aguardando</p>
                <p className="text-xs text-amber-700 font-medium">Respondentes não enviaram</p>
              </Card>
            </Link>

            {/* Requer Atenção */}
            <Card className="p-5 h-56 flex flex-col overflow-hidden sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <AlertTriangle size={13} className="text-amber-600" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-600/90">Requer atenção</span>
                </div>
                <Link href="/empresas" className="text-xs text-primary hover:underline flex items-center gap-0.5 font-medium">
                  Ver todos <ArrowUpRight size={11} />
                </Link>
              </div>
              {atrasoFiltrado.length === 0 ? (
                <p className="text-xs text-muted-foreground mt-2">Nenhum projeto em atraso.</p>
              ) : (
                <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
                  {atrasoFiltrado.map((p) => {
                    const isUrgente = p.diasAtraso >= 10
                    const isPendente = p.diasAtraso > 0 && p.diasAtraso < 10
                    return (
                      <Link
                        key={p.empresa}
                        href={`/empresas/${p.id}`}
                        className={`group flex items-start gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer
                          transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm
                          ${isUrgente
                            ? "border-red-200 bg-red-50 hover:border-red-300 hover:bg-red-100/70"
                            : isPendente
                            ? "border-amber-200 bg-amber-50 hover:border-amber-300 hover:bg-amber-100/70"
                            : "border-border bg-muted/20 hover:border-border/80 hover:bg-muted/40"
                          }`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold leading-snug truncate">{p.empresa}</p>
                          <p className="text-[11px] text-muted-foreground truncate mt-0.5">{p.indicador}</p>
                          <span className={`text-[11px] font-bold ${
                            isUrgente ? "text-red-600" : isPendente ? "text-amber-700" : "text-muted-foreground"
                          }`}>+{p.diasAtraso}d em atraso</span>
                        </div>
                        <ChevronRight
                          size={14}
                          className={`shrink-0 mt-0.5 transition-all duration-150 ease-out
                            translate-x-0 opacity-30 group-hover:translate-x-1 group-hover:opacity-80
                            ${isUrgente ? "text-red-500" : isPendente ? "text-amber-600" : "text-muted-foreground"}`}
                        />
                      </Link>
                    )
                  })}
                </div>
              )}
            </Card>

          </div>

          {/* ── Visão geral do cronograma e ações necessárias ──── */}
          {filtrando && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
              <CronogramaGantt fases={fasesIniciais} title={`Cronograma — ${empresaFiltro}`} />
              <AcoesAtraso empresa={empresaFiltro} empresaId={empresaId} fases={fasesIniciais} />
            </div>
          )}

          {/* ── Acompanhamento de projetos ─────────────────────── */}
          <AcompanhamentoProjetos empresaFiltro={empresaFiltro} />
        </div>
      </div>
    </>
  )
}
