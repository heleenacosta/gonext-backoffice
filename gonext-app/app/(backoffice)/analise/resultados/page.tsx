"use client"
import { useState } from "react"
import { Topbar } from "@/components/layout/topbar"
import { BACKOFFICE_NOTIFICACOES } from "@/lib/backoffice-notificacoes"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog"
import { useToast, EmptyState } from "@/components/ui/toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, TrendingUp, TrendingDown, Minus, History } from "lucide-react"

const RESPONDENTE_OPCOES = ["Todos os respondentes", "Família", "Executivos", "Herdeiros"]

const scores = [
  { tema: "Gestão", score: 2.2, pct: 73 },
  { tema: "Família", score: 1.5, pct: 50 },
  { tema: "Governança", score: 1.6, pct: 53 },
  { tema: "Sociedade", score: 1.3, pct: 43 },
]

const insights = [
  {
    title: "Pontos críticos", icon: TrendingDown, color: "#A32D2D", bg: "#FCEBEB", items: [
      "Planejamento Sucessório — nota 0,8 · maior divergência",
      "Políticas formais de família — nota 1,0 · percepção uniforme",
      "Conselho de Sócios — nota 1,1 · baixa ritualização",
    ]
  },
  {
    title: "Pontos fortes", icon: TrendingUp, color: "#3B6D11", bg: "#EAF3DE", items: [
      "Gestão Operacional — nota 2,6 · forte alinhamento",
      "Processos e tecnologia — nota 2,4 · percepção positiva unânime",
      "Comprometimento familiar — nota 2,2",
    ]
  },
  {
    title: "Alinhamento vs. divergência", icon: Minus, color: "#185FA5", bg: "#E6F1FB", items: [
      "Maior alinhamento: Gestão Operacional (todos 2,4–2,8)",
      "Maior divergência: Sucessão — sócios 1,5 vs herdeiros 0,3",
      "Herdeiros consistentemente mais críticos em Governança",
    ]
  },
  {
    title: "Recomendações IA", icon: TrendingUp, color: "#534AB7", bg: "#EEEDFE", items: [
      "Estruturar Conselho de Sócios com regimento e agenda",
      "Criar Fórum Familiar para diálogo geracional",
      "Iniciar plano de sucessão com critérios formais",
    ]
  },
]

const avaliacaoConsultor = [
  { tema: "Gestão", consultor: 2.0, respondentes: 2.2 },
  { tema: "Família", consultor: 1.2, respondentes: 1.5 },
  { tema: "Governança", consultor: 1.4, respondentes: 1.6 },
  { tema: "Sociedade", consultor: 1.1, respondentes: 1.3 },
]

const respondentesPorGrupo: Record<string, { nome: string; cargo: string; score: number }[]> = {
  "Família": [
    { nome: "Roberto Almeida", cargo: "Sócio e Dir. Presidente", score: 64 },
    { nome: "Carla Almeida", cargo: "Dir. Financeira", score: 58 },
  ],
  "Executivos": [
    { nome: "Carlos Moreira", cargo: "Dir. Operações", score: 71 },
  ],
  "Herdeiros": [],
}

export default function ResultadosPage() {
  const { toast } = useToast()
  const [respondenteFiltro, setRespondenteFiltro] = useState("Todos os respondentes")
  const [compararOpen, setCompararOpen] = useState(false)

  const handleExportarPdf = () => {
    toast({ title: "Exportando PDF", description: "Use a janela de impressão para salvar o relatório como PDF." })
    setTimeout(() => window.print(), 300)
  }

  return (
    <>
      <Topbar
        title="Resultados — Casa China Comércio"
        notificacoes={BACKOFFICE_NOTIFICACOES}

        actions={
          <>
            <Select value={respondenteFiltro} onValueChange={setRespondenteFiltro}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RESPONDENTE_OPCOES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="secondary" size="sm" onClick={handleExportarPdf}><Download size={12} /> Exportar PDF</Button>
            <Button variant="default" size="sm" onClick={() => setCompararOpen(true)}>Comparar com anterior</Button>
          </>
        }
      />

      <Tabs defaultValue="consolidado" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="shrink-0">
          <TabsTrigger value="consolidado">Consolidado</TabsTrigger>
          <TabsTrigger value="respondentes">Por respondente</TabsTrigger>
          <TabsTrigger value="consultor">Avaliação Consultor</TabsTrigger>
          <TabsTrigger value="comparativo">Comparativo</TabsTrigger>
        </TabsList>

        <TabsContent value="consolidado" className="overflow-y-auto">
          <div className="p-4 space-y-4">
            {/* Score hero */}
            <div className="bg-[#2C2B7A] rounded-xl p-5 flex items-center gap-6">
              <div className="shrink-0">
                <p className="text-5xl font-bold text-white leading-none">1,8</p>
                <p className="text-xs text-[#BEB9F8] mt-1.5">Score geral / 3,0</p>
                <p className="text-[11px] text-[#AFA9EC] mt-1">5 respondentes · Concluído 05/06</p>
              </div>
              <div className="flex-1 space-y-2">
                {scores.map((s) => (
                  <div key={s.tema} className="flex items-center gap-3">
                    <span className="text-xs text-[#BEB9F8] w-24 shrink-0">{s.tema}</span>
                    <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                      <div className="h-full bg-[#7F77DD] rounded-full" style={{ width: `${s.pct}%` }} />
                    </div>
                    <span className="text-xs text-white w-8 text-right shrink-0">{s.score}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Insights grid */}
            <div className="grid grid-cols-2 gap-3">
              {insights.map((ins) => {
                const Icon = ins.icon
                return (
                  <Card key={ins.title}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-1.5">
                        <Icon size={13} style={{ color: ins.color }} />
                        {ins.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 px-5 pb-4 space-y-1.5">
                      {ins.items.map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#444]">
                          <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: ins.color }} />
                          {item}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="respondentes" className="overflow-y-auto">
          <div className="p-5">
            {respondenteFiltro === "Todos os respondentes" ? (
              <p className="text-sm text-muted-foreground">Respostas individuais comparadas por pergunta e tema.</p>
            ) : (() => {
              const lista = respondentesPorGrupo[respondenteFiltro] ?? []
              return lista.length === 0 ? (
                <EmptyState
                  title="Nenhum respondente neste grupo"
                  description={`Não há respondentes do grupo "${respondenteFiltro}" com respostas registradas neste diagnóstico.`}
                />
              ) : (
                <div className="space-y-2">
                  {lista.map((r) => (
                    <div key={r.nome} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                      <div>
                        <p className="text-xs font-semibold text-foreground">{r.nome}</p>
                        <p className="text-[11px] text-muted-foreground">{r.cargo}</p>
                      </div>
                      <span className="text-sm font-semibold text-[#534AB7]">{r.score}/100</span>
                    </div>
                  ))}
                </div>
              )
            })()}
          </div>
        </TabsContent>
        <TabsContent value="consultor" className="overflow-y-auto">
          <div className="p-5 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Avaliação do Consultor x Média dos Respondentes</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 px-5 pb-5 space-y-4">
                {avaliacaoConsultor.map((a) => (
                  <div key={a.tema} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{a.tema}</span>
                      <span className="text-muted-foreground">
                        Consultor <span className="font-semibold text-[#534AB7]">{a.consultor.toFixed(1)}</span>
                        {"  ·  "}
                        Respondentes <span className="font-semibold text-[#0F6E56]">{a.respondentes.toFixed(1)}</span>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 bg-[#EEEDFE] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#534AB7]" style={{ width: `${(a.consultor / 3) * 100}%` }} />
                      </div>
                      <div className="h-1.5 bg-[#E1F5EE] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#0F6E56]" style={{ width: `${(a.respondentes / 3) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-4 pt-2 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#534AB7]" /> Avaliação do consultor
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#0F6E56]" /> Média dos respondentes
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Observações do consultor</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 px-5 pb-5">
                <p className="text-xs text-[#555] leading-relaxed">
                  A percepção do consultor está, em geral, alinhada com a média dos respondentes, com diferença mais
                  relevante no tema Família — os respondentes avaliam o tema de forma mais positiva do que a observação
                  em campo sugere. Recomenda-se aprofundar a conversa com a família sobre os pontos de Sucessão e
                  Conselho de Sócios na próxima sessão.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="comparativo" className="overflow-y-auto">
          <div className="p-5">
            <EmptyState
              icon={<History size={28} />}
              title="Nenhum diagnóstico anterior"
              description="Esta é a primeira avaliação registrada para Casa China Comércio. Quando um novo diagnóstico for concluído, a evolução do score por tema aparecerá aqui."
            />
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={compararOpen} onOpenChange={setCompararOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Comparar com avaliação anterior</DialogTitle>
            <DialogDescription>Evolução do score entre o diagnóstico atual e o anterior desta empresa.</DialogDescription>
          </DialogHeader>
          <EmptyState
            icon={<History size={28} />}
            title="Nenhuma avaliação anterior"
            description="Esta é a primeira avaliação registrada para Casa China Comércio. A comparação ficará disponível após o próximo diagnóstico."
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
