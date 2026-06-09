import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Download, TrendingUp, TrendingDown, Minus } from "lucide-react"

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

export default function ResultadosPage() {
  return (
    <>
      <Topbar
        title="Resultados — Casa China Comércio"
        breadcrumb="Análise › Casa China"
        actions={
          <>
            <select className="h-8 px-2 border border-[#D5D5E0] rounded-md text-xs text-[#555] bg-white focus:outline-none">
              <option>Todos os respondentes</option>
              <option>Família</option>
              <option>Executivos</option>
              <option>Herdeiros</option>
            </select>
            <Button variant="secondary" size="sm"><Download size={12} /> Exportar PDF</Button>
            <Button variant="purple" size="sm">Comparar com anterior</Button>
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

        <TabsContent value="respondentes">
          <div className="p-5 text-sm text-[#888]">Respostas individuais comparadas por pergunta e tema.</div>
        </TabsContent>
        <TabsContent value="consultor">
          <div className="p-5 text-sm text-[#888]">Score do consultor lado a lado com a média dos respondentes.</div>
        </TabsContent>
        <TabsContent value="comparativo">
          <div className="p-5 text-sm text-[#888]">Evolução temporal entre diagnósticos da mesma empresa.</div>
        </TabsContent>
      </Tabs>
    </>
  )
}
