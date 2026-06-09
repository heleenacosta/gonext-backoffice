"use client"
import { useParams } from "next/navigation"
import { useState } from "react"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Plus, UserPlus, Bell, FileText, ChevronLeft,
  CheckCircle2, Clock, Paperclip, BarChart2, Calendar, Users,
} from "lucide-react"

// ── Mock data ──────────────────────────────────────────────────
const empresasData: Record<string, {
  nome: string; setor: string; consultor: string; inicio: string; fim: string; score: number
}> = {
  "1": { nome: "Plantar Agro",        setor: "Agronegócio", consultor: "Helena Costa",    inicio: "10/01/2025", fim: "30/09/2025", score: 78 },
  "2": { nome: "TechBr Soluções",     setor: "Tecnologia",  consultor: "Lucas Mendes",    inicio: "15/02/2025", fim: "15/08/2025", score: 92 },
  "3": { nome: "Grupo Farinha & Cia", setor: "Alimentação", consultor: "Ana Paula Silva", inicio: "01/03/2025", fim: "30/11/2025", score: 45 },
  "4": { nome: "Metalúrgica Santos",  setor: "Indústria",   consultor: "Lucas Mendes",    inicio: "20/01/2025", fim: "20/10/2025", score: 61 },
  "5": { nome: "Farmácias Bem Estar", setor: "Saúde",       consultor: "Helena Costa",    inicio: "05/03/2025", fim: "05/12/2025", score: 83 },
  "6": { nome: "Distribuidora Norte", setor: "Logística",   consultor: "Ana Paula Silva", inicio: "12/02/2025", fim: "12/09/2025", score: 57 },
  "7": { nome: "Casa China",          setor: "Varejo",      consultor: "Helena Costa",    inicio: "01/04/2025", fim: "31/10/2025", score: 88 },
  "8": { nome: "Agropecuária Verde",  setor: "Agronegócio", consultor: "Lucas Mendes",    inicio: "18/03/2025", fim: "18/12/2025", score: 70 },
}

const projetos = [
  { id: 1, nome: "Diagnóstico de Governança Corporativa", inicio: "Jan", fim: "Mar", status: "concluido",  progresso: 100 },
  { id: 2, nome: "Avaliação de Compliance",               inicio: "Mar", fim: "Jun", status: "andamento",  progresso: 65  },
  { id: 3, nome: "Maturidade ESG",                        inicio: "Jun", fim: "Set", status: "andamento",  progresso: 20  },
  { id: 4, nome: "Gestão de Riscos",                      inicio: "Set", fim: "Nov", status: "pendente",   progresso: 0   },
]

const meses = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"]
const mesIdx = (m: string) => meses.indexOf(m)

const historico = [
  { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "12/05/2025" },
  { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "14/05/2025" },
  { nome: "Roberto Farias",  cargo: "COO",         respondeu: false, data: null         },
  { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: false, data: null         },
  { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "10/05/2025" },
]

// Indicadores com data de criação e respondentes detalhados
const indicadores = [
  {
    id: 1,
    nome: "Diagnóstico de Governança",
    criacao: "12/03/2025",
    status: "andamento",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "20/04/2025", score: 74 },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "22/04/2025", score: 81 },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: false, data: null,         score: null },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: false, data: null,         score: null },
      { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "18/04/2025", score: 69 },
    ],
  },
  {
    id: 2,
    nome: "Avaliação de Compliance",
    criacao: "08/01/2025",
    status: "concluido",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "10/02/2025", score: 88 },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "11/02/2025", score: 92 },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: true,  data: "12/02/2025", score: 79 },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: true,  data: "13/02/2025", score: 85 },
      { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "14/02/2025", score: 91 },
    ],
  },
  {
    id: 3,
    nome: "Maturidade ESG",
    criacao: "22/04/2025",
    status: "pendente",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: false, data: null, score: null },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: false, data: null, score: null },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: false, data: null, score: null },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: false, data: null, score: null },
    ],
  },
]

const documentos = [
  { nome: "Contrato de Consultoria.pdf",  tamanho: "2.4 MB", data: "10/01/2025" },
  { nome: "Relatório Diagnóstico Q1.pdf", tamanho: "5.1 MB", data: "02/04/2025" },
  { nome: "Plano de Ação 2025.xlsx",      tamanho: "1.8 MB", data: "15/04/2025" },
  { nome: "Ata Reunião Kickoff.docx",     tamanho: "0.5 MB", data: "11/01/2025" },
]

const usuarios = [
  { nome: "Carlos Souza",    cargo: "CEO",         email: "carlos@empresa.com",   status: "ativo"    },
  { nome: "Mariana Lima",    cargo: "CFO",         email: "mariana@empresa.com",  status: "ativo"    },
  { nome: "Roberto Farias",  cargo: "COO",         email: "roberto@empresa.com",  status: "pendente" },
  { nome: "Patrícia Mendes", cargo: "Conselheira", email: "patricia@empresa.com", status: "pendente" },
  { nome: "André Costa",     cargo: "Diretor TI",  email: "andre@empresa.com",    status: "ativo"    },
]

// ── Helpers ─────────────────────────────────────────────────────
const statusBar   = (s: string) => s === "concluido" ? "bg-[#639922]" : s === "andamento" ? "bg-primary" : "bg-border"
const statusLabel = (s: string) => s === "concluido" ? "Concluído" : s === "andamento" ? "Em andamento" : "Pendente"
const statusVariant = (s: string): "green" | "default" | "gray" =>
  s === "concluido" ? "green" : s === "andamento" ? "default" : "gray"

const initials = (nome: string) => nome.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()

// ── Indicador detail (drilldown) ─────────────────────────────────
function IndicadorDetail({
  indicador,
  onBack,
}: {
  indicador: typeof indicadores[number]
  onBack: () => void
}) {
  const responderam = indicador.respondentes.filter(r => r.respondeu).length
  const total       = indicador.respondentes.length
  const concluido   = indicador.status === "concluido"

  return (
    <div className="p-5 space-y-4">
      {/* Back + header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft size={14} /> Voltar para Indicadores
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">{indicador.nome}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Criado em {indicador.criacao} · {responderam}/{total} responderam
          </p>
        </div>
        <Badge variant={statusVariant(indicador.status)}>{statusLabel(indicador.status)}</Badge>
      </div>

      {/* Respondentes */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Respondentes</p>
          <span className="text-xs text-muted-foreground">{responderam} de {total} concluíram</span>
        </div>
        <div className="divide-y divide-border">
          {indicador.respondentes.map((r, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-secondary-foreground">{initials(r.nome)}</span>
                </div>
                <div>
                  <p className="text-xs font-semibold">{r.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{r.cargo}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {r.respondeu ? (
                  <>
                    <div className="flex items-center gap-1.5 text-[#639922]">
                      <CheckCircle2 size={13} />
                      <span className="text-xs">{r.data}</span>
                    </div>
                    {/* Se concluído, mostra botão de resultado individual */}
                    {concluido && (
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5">
                        <BarChart2 size={11} />
                        Ver resultado ({r.score}/100)
                      </Button>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock size={13} />
                      <span className="text-xs">Pendente</span>
                    </div>
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                      <Bell size={11} /> Notificar
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Resultado geral — só aparece se concluído */}
      {concluido && (
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-sm font-semibold">Resultado Geral</p>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-4">
              {indicador.respondentes.filter(r => r.score !== null).map((r, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                    <span className="text-[10px] font-bold text-secondary-foreground">{initials(r.nome)}</span>
                  </div>
                  <div className={`text-xs font-bold ${
                    (r.score ?? 0) >= 80 ? "text-[#639922]"
                    : (r.score ?? 0) >= 60 ? "text-amber-600"
                    : "text-destructive"
                  }`}>
                    {r.score}
                  </div>
                  <div className="w-8 h-1.5 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${r.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

// ── Visão Geral ─────────────────────────────────────────────────
function VisaoGeral({ empresa }: { empresa: typeof empresasData[string] }) {
  return (
    <div className="p-5 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="grid grid-cols-3 gap-4 flex-1">
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Consultor</p>
            <p className="text-sm font-medium">{empresa.consultor}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Início do Projeto</p>
            <p className="text-sm font-medium">{empresa.inicio}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Previsão de Término</p>
            <p className="text-sm font-medium">{empresa.fim}</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button size="sm" variant="outline"><UserPlus size={13} /> Adicionar Usuário</Button>
          <Button size="sm"><Plus size={13} /> Novo Projeto</Button>
        </div>
      </div>

      {/* Gantt */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Andamento dos Projetos</p>
          <span className="text-xs text-muted-foreground">2025</span>
        </div>
        <div className="p-5">
          <div className="flex mb-3 pl-52">
            {meses.map((m) => (
              <div key={m} className="flex-1 text-[10px] text-muted-foreground text-center font-medium">{m}</div>
            ))}
          </div>
          <div className="space-y-2.5">
            {projetos.map((p) => {
              const start = mesIdx(p.inicio)
              const span  = mesIdx(p.fim) - start + 1
              return (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-52 shrink-0 flex items-center justify-between pr-3">
                    <span className="text-xs truncate">{p.nome}</span>
                    <Badge variant={statusVariant(p.status)} className="text-[9px] shrink-0 ml-1">
                      {statusLabel(p.status)}
                    </Badge>
                  </div>
                  <div className="flex-1 flex">
                    {meses.map((_, i) => (
                      <div key={i} className="flex-1 h-7 border-l border-dashed border-border/40 flex items-center">
                        {i === start && (
                          <div className="h-5 rounded-full relative overflow-hidden bg-secondary" style={{ width: `${span * 100}%` }}>
                            <div className={`h-full rounded-full ${statusBar(p.status)}`} style={{ width: `${p.progresso}%`, opacity: 0.85 }} />
                            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-primary">
                              {p.progresso > 0 ? `${p.progresso}%` : ""}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Histórico */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Histórico de Respostas</p>
          <span className="text-xs text-muted-foreground">
            {historico.filter(h => h.respondeu).length}/{historico.length} responderam
          </span>
        </div>
        <div className="divide-y divide-border">
          {historico.map((h, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-secondary-foreground">{initials(h.nome)}</span>
                </div>
                <div>
                  <p className="text-xs font-medium">{h.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{h.cargo}</p>
                </div>
              </div>
              {h.respondeu ? (
                <div className="flex items-center gap-1.5 text-[#639922]">
                  <CheckCircle2 size={13} />
                  <span className="text-xs">{h.data}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock size={13} />
                    <span className="text-xs">Pendente</span>
                  </div>
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1">
                    <Bell size={11} /> Notificar
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ── Projeto Tab ─────────────────────────────────────────────────
function ProjetoTab() {
  const [selectedIndicador, setSelectedIndicador] = useState<typeof indicadores[number] | null>(null)

  if (selectedIndicador) {
    return <IndicadorDetail indicador={selectedIndicador} onBack={() => setSelectedIndicador(null)} />
  }

  return (
    <div className="p-5 space-y-5">
      {/* Indicadores */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold">Indicadores</p>
          <Button size="sm" variant="outline"><Plus size={12} /> Vincular Indicador</Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {indicadores.map((ind) => {
            const responderam = ind.respondentes.filter(r => r.respondeu).length
            const total       = ind.respondentes.length
            const pct         = Math.round((responderam / total) * 100)
            return (
              <button
                key={ind.id}
                onClick={() => setSelectedIndicador(ind)}
                className="text-left group"
              >
                <Card className="p-4 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer group-hover:bg-accent/30">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <FileText size={13} className="text-secondary-foreground" />
                    </div>
                    <Badge variant={statusVariant(ind.status)} className="text-[10px]">
                      {statusLabel(ind.status)}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold leading-snug mb-3">{ind.nome}</p>
                  <div className="space-y-2">
                    {/* Data de criação */}
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Calendar size={11} />
                      Criado em {ind.criacao}
                    </div>
                    {/* Respondentes */}
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Users size={11} />
                      {responderam}/{total} respondentes
                    </div>
                    {/* Progress bar */}
                    <div className="pt-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Progresso</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-border overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            ind.status === "concluido" ? "bg-[#639922]" : "bg-primary"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      </div>

      {/* Documentos */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Documentos do Projeto</p>
          <Button size="sm" variant="outline"><Plus size={12} /> Adicionar</Button>
        </div>
        <div className="divide-y divide-border">
          {documentos.map((d, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3 group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                  <Paperclip size={13} className="text-[#185FA5]" />
                </div>
                <div>
                  <p className="text-xs font-medium">{d.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{d.tamanho} · {d.data}</p>
                </div>
              </div>
              <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 h-7 text-xs">
                Baixar
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ── Usuários Tab ─────────────────────────────────────────────────
function UsuariosTab() {
  return (
    <div className="p-5">
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Usuários da Empresa</p>
          <Button size="sm"><UserPlus size={13} /> Adicionar Usuário</Button>
        </div>
        <div className="divide-y divide-border">
          {usuarios.map((u, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-secondary-foreground">{initials(u.nome)}</span>
                </div>
                <div>
                  <p className="text-xs font-semibold">{u.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{u.cargo}</span>
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${u.status === "ativo" ? "bg-[#639922]" : "bg-amber-400"}`} />
                  <span className={`text-xs ${u.status === "ativo" ? "text-[#3B6D11]" : "text-amber-600"}`}>
                    {u.status === "ativo" ? "Ativo" : "Convite pendente"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────────
export default function EmpresaDetailPage() {
  const params  = useParams()
  const id      = String(params.id)
  const empresa = empresasData[id] ?? empresasData["1"]
  const ini     = initials(empresa.nome)

  return (
    <>
      <Topbar title={empresa.nome} breadcrumb={`Empresas / ${empresa.nome}`} />

      <div className="px-5 py-4 border-b border-border bg-card flex items-center gap-4 shrink-0">
        <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
          <span className="text-sm font-bold text-secondary-foreground">{ini}</span>
        </div>
        <div>
          <h2 className="text-base font-semibold">{empresa.nome}</h2>
          <p className="text-xs text-muted-foreground">{empresa.setor}</p>
        </div>
      </div>

      <Tabs defaultValue="visao" className="flex flex-col flex-1 overflow-hidden">
        <TabsList>
          <TabsTrigger value="visao">Visão Geral</TabsTrigger>
          <TabsTrigger value="projeto">Projeto</TabsTrigger>
          <TabsTrigger value="usuarios">Usuários</TabsTrigger>
        </TabsList>
        <TabsContent value="visao"    className="flex-1 overflow-auto"><VisaoGeral empresa={empresa} /></TabsContent>
        <TabsContent value="projeto"  className="flex-1 overflow-auto"><ProjetoTab /></TabsContent>
        <TabsContent value="usuarios" className="flex-1 overflow-auto"><UsuariosTab /></TabsContent>
      </Tabs>
    </>
  )
}
