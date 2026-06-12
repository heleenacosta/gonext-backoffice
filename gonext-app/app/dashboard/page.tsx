import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  AlertTriangle, Plus, Building2,
  Layers, ArrowUpRight, Clock, Bell, ChevronRight,
  Users,
} from "lucide-react"
import { scoreColor, scoreBg } from "@/lib/score"
import { AcompanhamentoProjetos } from "@/components/dashboard/acompanhamento-projetos"

// ── Data ────────────────────────────────────────────────────────
const projetosAtraso = [
  { id: 1, empresa: "Plantar Agro",        iniciais: "PA", setor: "Agronegócio", indicador: "Diagnóstico de Governança", prazo: "05/06/2025", diasAtraso: 8,  responsavel: "Júlia M.",    etapas: 6, etapasTotal: 8 },
  { id: 3, empresa: "Grupo Farinha & Cia", iniciais: "GF", setor: "Alimentação", indicador: "Avaliação de Compliance",  prazo: "01/06/2025", diasAtraso: 12, responsavel: "Ana Paula S.", etapas: 3, etapasTotal: 8 },
  { id: 6, empresa: "Distribuidora Norte", iniciais: "DN", setor: "Logística",   indicador: "Gestão de Riscos",          prazo: "10/06/2025", diasAtraso: 3,  responsavel: "Paulo C.",    etapas: 7, etapasTotal: 8 },
]

const indicadoresPendentes = [
  { id: 4, empresa: "Metalúrgica Santos",  iniciais: "MS", indicador: "Maturidade ESG",             pendentes: 4, total: 5, prazo: "20/06/2025" },
  { id: 2, empresa: "TechBr Soluções",     iniciais: "TS", indicador: "Auditoria Interna",           pendentes: 2, total: 4, prazo: "25/06/2025" },
  { id: 5, empresa: "Farmácias Bem Estar", iniciais: "FB", indicador: "Prontidão Sucessória",        pendentes: 3, total: 5, prazo: "30/06/2025" },
  { id: 7, empresa: "Casa China",          iniciais: "CC", indicador: "Diagnóstico de Governança",   pendentes: 1, total: 5, prazo: "15/06/2025" },
]

const empresasAtivas = [
  { id: 1, nome: "Plantar Agro",        iniciais: "PA", setor: "Agronegócio", projetos: 3, score: 78, atividade: "2d atrás" },
  { id: 2, nome: "TechBr Soluções",     iniciais: "TS", setor: "Tecnologia",  projetos: 1, score: 92, atividade: "hoje"     },
  { id: 7, nome: "Casa China",          iniciais: "CC", setor: "Varejo",      projetos: 1, score: 88, atividade: "hoje"     },
  { id: 4, nome: "Metalúrgica Santos",  iniciais: "MS", setor: "Indústria",   projetos: 4, score: 61, atividade: "3d atrás" },
  { id: 5, nome: "Farmácias Bem Estar", iniciais: "FB", setor: "Saúde",       projetos: 2, score: 83, atividade: "ontem"    },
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
            <div className="flex items-center justify-between mb-3">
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

            {/* Alerta banner */}
            <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 mb-3">
              <AlertTriangle size={13} className="shrink-0 text-amber-500" />
              <span>Esses projetos estão com prazo vencido e precisam de atenção imediata do consultor responsável.</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {projetosAtraso.map((p) => (
                <Link key={p.empresa} href={`/empresas/${p.id}`} className="block">
                <Card className="p-4 border-red-100 hover:border-red-200 hover:shadow-sm transition-all cursor-pointer h-full">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
                        <span className="text-[9px] font-bold text-[#534AB7]">{p.iniciais}</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold leading-snug">{p.empresa}</p>
                        <p className="text-[10px] text-muted-foreground">{p.setor}</p>
                      </div>
                    </div>
                    <Badge variant="red" className="text-[10px]">+{p.diasAtraso}d</Badge>
                  </div>

                  <p className="text-[11px] text-muted-foreground mb-3 leading-snug">{p.indicador}</p>

                  <div className="space-y-1.5 text-[11px] text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Clock size={10} className="shrink-0" />
                      <span>Prazo: <span className="text-[#A32D2D] font-semibold">{p.prazo}</span></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users size={10} className="shrink-0" />
                      <span>Responsável: {p.responsavel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Layers size={10} className="shrink-0" />
                      <span>{p.etapas}/{p.etapasTotal} etapas concluídas</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="h-1.5 rounded-full bg-[#FCEBEB] overflow-hidden">
                      <div className="h-full rounded-full bg-[#E24B4A]" style={{ width: `${(p.etapas / p.etapasTotal) * 100}%` }} />
                    </div>
                  </div>
                </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* ── Two-column section ─────────────────────────────── */}
          <div className="grid grid-cols-2 gap-4">

            {/* Indicadores pendentes de resposta */}
            <Card className="overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center">
                    <Bell size={11} className="text-amber-600" />
                  </div>
                  <span className="text-sm font-semibold">Indicadores Aguardando Resposta</span>
                  <Badge variant="amber">{indicadoresPendentes.length}</Badge>
                </div>
                <Link href="/indicadores" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                  Ver todos <ArrowUpRight size={11} />
                </Link>
              </div>
              <div className="divide-y divide-border">
                {indicadoresPendentes.map((ind) => (
                  <Link key={ind.empresa} href={`/empresas/${ind.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-accent/30 cursor-pointer transition-colors group">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <span className="text-[9px] font-bold text-secondary-foreground">{ind.iniciais}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{ind.empresa}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{ind.indicador}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1 rounded-full bg-border overflow-hidden">
                          <div className="h-full rounded-full bg-amber-400" style={{ width: `${((ind.total - ind.pendentes) / ind.total) * 100}%` }} />
                        </div>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                          {ind.total - ind.pendentes}/{ind.total} responderam
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-muted-foreground">Prazo</p>
                      <p className="text-[11px] font-semibold text-foreground">{ind.prazo}</p>
                    </div>
                    <ChevronRight size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
                  </Link>
                ))}
              </div>
              <div className="px-5 py-3 bg-amber-50 border-t border-amber-100">
                <p className="text-[11px] text-amber-700">
                  <AlertTriangle size={11} className="inline mr-1" />
                  Notifique os respondentes para garantir o andamento dos projetos.
                </p>
              </div>
            </Card>

            {/* Empresas ativas */}
            <Card className="overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center">
                    <Building2 size={11} className="text-[#534AB7]" />
                  </div>
                  <span className="text-sm font-semibold">Empresas Ativas</span>
                </div>
                <Link href="/empresas" className="text-xs text-primary hover:underline flex items-center gap-0.5">
                  Ver todas <ArrowUpRight size={11} />
                </Link>
              </div>
              <div className="divide-y divide-border">
                {empresasAtivas.map((e) => (
                  <Link key={e.nome} href={`/empresas/${e.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-accent/30 transition-colors group">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <span className="text-[9px] font-bold text-secondary-foreground">{e.iniciais}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{e.nome}</p>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                        <span>{e.setor}</span>
                        <span>·</span>
                        <Layers size={9} />
                        <span>{e.projetos} projeto{e.projetos !== 1 ? "s" : ""}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-muted-foreground">{e.atividade}</span>
                      <div
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                        style={{ color: scoreColor(e.score), background: scoreBg(e.score) }}
                      >
                        {e.score}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="px-5 py-3 border-t border-border">
                <Link href="/empresas" className="text-xs text-primary hover:underline flex items-center gap-1">
                  <Plus size={11} /> Adicionar nova empresa
                </Link>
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
