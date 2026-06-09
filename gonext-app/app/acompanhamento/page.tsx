import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Download, Send } from "lucide-react"

const projetos = [
  { empresa: "Plantar Agro", indicador: "Maturidade de Gov.", consultor: "Júlia", pct: 60, respondentes: "3/5", prazo: "06/06 · 1d", prazoUrgente: true, status: "Em andamento", statusVariant: "green" as const },
  { empresa: "Casa China", indicador: "Maturidade de Gov.", consultor: "Júlia", pct: 100, respondentes: "5/5", prazo: "08/06 · 3d", prazoUrgente: false, status: "Aguardando análise", statusVariant: "default" as const },
  { empresa: "Família Bezerra", indicador: "Prontidão Sucessor", consultor: "Paulo", pct: 0, respondentes: "0/4", prazo: "20/06 · 15d", prazoUrgente: false, status: "Convites enviados", statusVariant: "amber" as const },
  { empresa: "Grupo Tavares", indicador: "Maturidade de Gov.", consultor: "Bruna", pct: 33, respondentes: "2/6", prazo: "30/06 · 25d", prazoUrgente: false, status: "Em andamento", statusVariant: "green" as const },
  { empresa: "NH Agropecuária", indicador: "Maturidade de Gov.", consultor: "Júlia", pct: 0, respondentes: "0/8", prazo: "15/07 · 40d", prazoUrgente: false, status: "Aguardando início", statusVariant: "gray" as const },
]

const detalhes = [
  { nome: "Roberto Almeida", role: "Sócio · Membro da família", status: "Concluído — 04/06", statusVariant: "green" as const },
  { nome: "Carla Almeida", role: "Dir. Financeira · Família", status: "Concluído — 05/06", statusVariant: "green" as const },
  { nome: "Carlos Moreira", role: "Dir. Operações · Exec.", status: "Concluído — 05/06", statusVariant: "green" as const },
  { nome: "Ana Beatriz A.", role: "— · Herdeira", status: "Não abriu", statusVariant: "amber" as const },
  { nome: "Paulo Almeida", role: "— · Herdeiro", status: "Em andamento", statusVariant: "blue" as const },
]

export default function AcompanhamentoPage() {
  return (
    <>
      <Topbar
        title="Acompanhamento de Respostas"
        breadcrumb="Comunicação · Tempo real"
        actions={
          <>
            <Button variant="secondary" size="sm"><Download size={12} /> Exportar</Button>
            <Button size="sm"><Send size={12} /> Reenviar selecionados</Button>
          </>
        }
      />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Filters */}
        <div className="flex items-center gap-2 bg-white rounded-lg border border-[#E8E8F0] px-4 py-2.5">
          <Input placeholder="Buscar empresa ou projeto..." className="w-56" />
          <select className="h-8 px-2 border border-[#D5D5E0] rounded-md text-xs text-[#555] bg-white focus:outline-none">
            <option>Todos os status</option><option>Em andamento</option><option>Concluído</option><option>Atrasado</option>
          </select>
          <select className="h-8 px-2 border border-[#D5D5E0] rounded-md text-xs text-[#555] bg-white focus:outline-none">
            <option>Todos os consultores</option><option>Júlia</option><option>Paulo</option><option>Bruna</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-[#E8E8F0] overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F8F8FC] border-b border-[#EEEEEE]">
                {["Empresa", "Indicador", "Consultor", "Progresso", "Prazo", "Status", "Ação"].map((h) => (
                  <th key={h} className="text-left px-4 py-2 text-[10px] font-bold text-[#888] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projetos.map((p, i) => (
                <tr key={p.empresa} className={`border-b border-[#F5F5F8] hover:bg-[#FAFAFA] cursor-pointer ${i % 2 !== 0 ? "bg-[#FAFAFA]" : ""}`}>
                  <td className="px-4 py-3 font-semibold text-[#1A1A1A]">{p.empresa}</td>
                  <td className="px-4 py-3 text-[#555]">{p.indicador}</td>
                  <td className="px-4 py-3 text-[#555]">{p.consultor}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-[#EEEEEE] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${p.pct}%`, background: p.pct === 100 ? "#0F6E56" : "#2C2B7A" }}
                        />
                      </div>
                      <span className="text-[#555]">{p.respondentes}</span>
                    </div>
                  </td>
                  <td className={`px-4 py-3 font-medium ${p.prazoUrgente ? "text-[#A32D2D]" : "text-[#555]"}`}>{p.prazo}</td>
                  <td className="px-4 py-3"><Badge variant={p.statusVariant}>{p.status}</Badge></td>
                  <td className="px-4 py-3">
                    {p.status === "Aguardando análise"
                      ? <Button variant="purple" size="sm" className="h-6 text-[10px] px-2">Ver resultado</Button>
                      : <Button variant="secondary" size="sm" className="h-6 text-[10px] px-2">Reenviar</Button>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detail card */}
        <Card>
          <CardHeader>
            <CardTitle>Detalhe — Plantar Agro · respondentes</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-3 gap-3 p-4 pt-0">
            {detalhes.map((d) => (
              <div key={d.nome} className="bg-[#F8F8FC] border border-[#E8E8F0] rounded-lg p-3">
                <p className="text-xs font-semibold text-[#1A1A1A]">{d.nome}</p>
                <p className="text-[11px] text-[#888] mt-0.5">{d.role}</p>
                <div className="mt-2">
                  <Badge variant={d.statusVariant} className="text-[10px]">{d.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
