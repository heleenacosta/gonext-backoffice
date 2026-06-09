"use client"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Send, Edit } from "lucide-react"

const respondentes = [
  { nome: "Roberto Almeida", cargo: "Sócio e Dir. Presidente", vinculo: "Membro da família", vinculoVariant: "default" as const, inicio: "04/06", conclusao: "04/06 14:32", status: "Concluído", statusVariant: "green" as const },
  { nome: "Carla Almeida", cargo: "Dir. Financeira", vinculo: "Membro da família", vinculoVariant: "default" as const, inicio: "04/06", conclusao: "05/06 09:14", status: "Concluído", statusVariant: "green" as const },
  { nome: "Carlos Moreira", cargo: "Dir. Operações", vinculo: "Exec. não familiar", vinculoVariant: "gray" as const, inicio: "05/06", conclusao: "05/06 17:48", status: "Concluído", statusVariant: "green" as const },
  { nome: "Ana Beatriz A.", cargo: "—", vinculo: "Herdeira", vinculoVariant: "amber" as const, inicio: "—", conclusao: "—", status: "Não abriu", statusVariant: "amber" as const },
  { nome: "Paulo Almeida", cargo: "—", vinculo: "Herdeiro", vinculoVariant: "amber" as const, inicio: "05/06", conclusao: "—", status: "Em andamento", statusVariant: "blue" as const },
]

export default function ProjetoDetalhePage() {
  return (
    <>
      <Topbar
        title="Plantar Agro Ltda."
        breadcrumb="Projetos › Plantar Agro"
        actions={
          <>
            <Badge variant="green" className="px-2.5 py-1 text-[11px]">Em andamento</Badge>
            <Button variant="secondary" size="sm"><Edit size={12} /> Editar</Button>
            <Button variant="purple" size="sm">Ver resultados</Button>
          </>
        }
      />

      {/* Project header */}
      <div className="bg-white border-b border-[#EEEEEE] px-5 py-3 shrink-0">
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#888]">
          <span>Indicador: <strong className="text-[#1A1A1A]">Maturidade de Governança</strong></span>
          <span>Consultor: <strong className="text-[#1A1A1A]">Júlia Mendes</strong></span>
          <span>Período: <strong className="text-[#1A1A1A]">03/06/2026 – 06/06/2026</strong></span>
          <span>Prazo: <strong className="text-[#A32D2D]">1 dia restante</strong></span>
          <span>Respostas: <strong className="text-[#1A1A1A]">3 de 5 (60%)</strong></span>
        </div>
      </div>

      <Tabs defaultValue="respondentes" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="shrink-0">
          <TabsTrigger value="geral">Visão Geral</TabsTrigger>
          <TabsTrigger value="respondentes">Respondentes</TabsTrigger>
          <TabsTrigger value="resultados">Resultados</TabsTrigger>
          <TabsTrigger value="consultor">Avaliação Consultor</TabsTrigger>
          <TabsTrigger value="documentos">Documentos</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="respondentes" className="flex flex-col overflow-hidden">
          {/* Filters */}
          <div className="flex items-center gap-2 px-4 py-2.5 bg-[#F8F8FC] border-b border-[#EEEEEE] shrink-0">
            <Input placeholder="Buscar respondente..." className="w-48" />
            <select className="h-8 px-2 border border-[#D5D5E0] rounded-md text-xs text-[#555] bg-white focus:outline-none focus:ring-1 focus:ring-[#7F77DD]">
              <option>Todos os status</option>
              <option>Concluído</option>
              <option>Em andamento</option>
              <option>Não abriu</option>
            </select>
            <Button variant="secondary" size="sm" className="ml-auto">
              <Send size={12} /> Reenviar pendentes (2)
            </Button>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[#F8F8FC] border-b border-[#EEEEEE]">
                  {["Nome", "Cargo", "Vínculo familiar", "Início", "Conclusão", "Status", "Ação"].map((h) => (
                    <th key={h} className="text-left px-4 py-2 text-[10px] font-bold text-[#888] uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {respondentes.map((r, i) => (
                  <tr key={r.nome} className={`border-b border-[#F5F5F8] hover:bg-[#FAFAFA] ${i % 2 !== 0 ? "bg-[#FAFAFA]" : ""}`}>
                    <td className="px-4 py-2.5 font-semibold text-[#1A1A1A]">{r.nome}</td>
                    <td className="px-4 py-2.5 text-[#555]">{r.cargo}</td>
                    <td className="px-4 py-2.5"><Badge variant={r.vinculoVariant}>{r.vinculo}</Badge></td>
                    <td className="px-4 py-2.5 text-[#555]">{r.inicio}</td>
                    <td className="px-4 py-2.5 text-[#555]">{r.conclusao}</td>
                    <td className="px-4 py-2.5"><Badge variant={r.statusVariant}>{r.status}</Badge></td>
                    <td className="px-4 py-2.5">
                      {r.status !== "Concluído"
                        ? <Button size="sm" className="h-6 text-[10px] px-2">Reenviar</Button>
                        : <Button variant="secondary" size="sm" className="h-6 text-[10px] px-2">Ver resp.</Button>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="geral">
          <div className="p-5 text-sm text-[#888]">Visão geral do projeto — progresso, indicadores vinculados, próximos passos.</div>
        </TabsContent>
        <TabsContent value="resultados">
          <div className="p-5 text-sm text-[#888]">Acesse o módulo de Análise para ver os resultados consolidados.</div>
        </TabsContent>
        <TabsContent value="consultor">
          <div className="p-5 text-sm text-[#888]">Formulário de avaliação do consultor + transcrições Tactiq integradas.</div>
        </TabsContent>
        <TabsContent value="documentos">
          <div className="p-5 text-sm text-[#888]">Upload de atas, apresentações e documentos do projeto.</div>
        </TabsContent>
        <TabsContent value="historico">
          <div className="p-5 text-sm text-[#888]">Diagnósticos anteriores desta empresa e comparativo de evolução.</div>
        </TabsContent>
      </Tabs>
    </>
  )
}
