import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  AlertTriangle, Plus, Building2,
  ArrowUpRight, Clock, Bell, ChevronRight,
} from "lucide-react"
import { AcompanhamentoProjetos } from "@/components/dashboard/acompanhamento-projetos"

// ── Data ────────────────────────────────────────────────────────
const projetosAtraso = [
  { id: 1, empresa: "Plantar Agro",        iniciais: "PA", indicador: "Diagnóstico de Governança", prazo: "05/06/2025", diasAtraso: 8,  motivo: "Indicador aguardando respostas" },
  { id: 3, empresa: "Grupo Farinha & Cia", iniciais: "GF", indicador: "Avaliação de Compliance",  prazo: "01/06/2025", diasAtraso: 12, motivo: "Reunião cancelada" },
  { id: 6, empresa: "Distribuidora Norte", iniciais: "DN", indicador: "Gestão de Riscos",          prazo: "10/06/2025", diasAtraso: 3,  motivo: "Aguardando retorno do consultor" },
]

export default function DashboardPage() {
  return (
    <>
      <Topbar
        search
        searchPlaceholder="Buscar empresa, indicador ou projeto..."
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

          {/* ── 3 stat cards ───────────────────────────────────── */}
          <div className="grid grid-cols-3 gap-3">

            {/* Empresas ativas */}
            <Link href="/empresas">
              <Card className="p-5 hover:border-[#CECBF6] hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#EEEDFE] flex items-center justify-center">
                    <Building2 size={18} className="text-[#534AB7]" />
                  </div>
                  <ArrowUpRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-4xl font-bold text-foreground leading-none mb-2">8</p>
                <p className="text-sm font-medium text-foreground mb-1">Empresas Ativas</p>
                <p className="text-[11px] text-[#3B6D11] font-medium">+2 adicionadas este mês</p>
              </Card>
            </Link>

            {/* Indicadores em atraso */}
            <Link href="/indicadores">
              <Card className="p-5 border-amber-200 hover:border-amber-300 hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <Bell size={18} className="text-amber-600" />
                  </div>
                  <Badge variant="amber">Pendentes</Badge>
                </div>
                <p className="text-4xl font-bold text-foreground leading-none mb-2">4</p>
                <p className="text-sm font-medium text-foreground mb-1">Indicadores Aguardando</p>
                <p className="text-[11px] text-amber-700 font-medium">Respondentes não enviaram</p>
              </Card>
            </Link>

            {/* Projetos em atraso */}
            <Link href="#projetos-atraso">
              <Card className="p-5 border-red-200 hover:border-red-300 hover:shadow-sm transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FCEBEB] flex items-center justify-center">
                    <AlertTriangle size={18} className="text-[#A32D2D]" />
                  </div>
                  <Badge variant="red">Alerta</Badge>
                </div>
                <p className="text-4xl font-bold text-foreground leading-none mb-2">3</p>
                <p className="text-sm font-medium text-foreground mb-1">Projetos em Atraso</p>
                <p className="text-[11px] text-[#A32D2D] font-medium">Prazo vencido — ação necessária</p>
              </Card>
            </Link>

          </div>

          {/* ── Projetos em atraso ─────────────────────────────── */}
          <div id="projetos-atraso" className="scroll-mt-4">
            <Card className="overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#FCEBEB] flex items-center justify-center">
                    <AlertTriangle size={11} className="text-[#A32D2D]" />
                  </div>
                  <span className="text-sm font-semibold">Projetos em Atraso</span>
                  <Badge variant="red">{projetosAtraso.length}</Badge>
                </div>
                <Link href="/empresas" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                  Ver todos <ArrowUpRight size={11} />
                </Link>
              </div>
              <div className="divide-y divide-border">
                {projetosAtraso.map((p) => (
                  <Link key={p.empresa} href={`/empresas/${p.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-accent/30 cursor-pointer transition-colors group">
                    <div className="w-8 h-8 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
                      <span className="text-[9px] font-bold text-[#534AB7]">{p.iniciais}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{p.empresa}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{p.indicador}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Clock size={10} className="shrink-0 text-amber-500" />
                        <span className="text-[10px] text-amber-700">{p.motivo}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-muted-foreground">Prazo</p>
                      <p className="text-[11px] font-semibold text-[#A32D2D]">{p.prazo}</p>
                    </div>
                    <Badge variant="red" className="text-[10px] shrink-0">+{p.diasAtraso}d</Badge>
                    <ChevronRight size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
                  </Link>
                ))}
              </div>
              <div className="px-5 py-3 bg-amber-50 border-t border-amber-100">
                <p className="text-[11px] text-amber-700">
                  <AlertTriangle size={11} className="inline mr-1" />
                  Esses projetos estão com prazo vencido e precisam de atenção imediata do consultor responsável.
                </p>
              </div>
            </Card>
          </div>

          {/* ── Acompanhamento de projetos ─────────────────────── */}
          <AcompanhamentoProjetos />
        </div>
      </div>
    </>
  )
}
