"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { EmptyState, useToast } from "@/components/ui/toast"
import { ArrowUpRight, Download, ListChecks, Send } from "lucide-react"
import Link from "next/link"

export const projetos = [
  { id: 1,  empresa: "Plantar Agro",    atividade: "Indicador de Governança", consultor: "Júlia", pct: 60,  progresso: "3/5",        prazo: "06/06 · 1d",  prazoUrgente: true,  status: "Em andamento",        statusVariant: "green"   as const },
  { id: 7,  empresa: "Casa China",      atividade: "Indicador de ESG",        consultor: "Júlia", pct: 100, progresso: "5/5",        prazo: "08/06 · 3d",  prazoUrgente: false, status: "Aguardando análise",  statusVariant: "default" as const },
  { id: 8,  empresa: "Família Bezerra", atividade: "Indicador de Sucessão",   consultor: "Paulo", pct: 0,   progresso: "0/4",        prazo: "20/06 · 15d", prazoUrgente: false, status: "Convites enviados",   statusVariant: "amber"   as const },
  { id: 9,  empresa: "Grupo Tavares",   atividade: "Assessment",              consultor: "Bruna", pct: 33,  progresso: "1/3",        prazo: "30/06 · 25d", prazoUrgente: false, status: "Em andamento",        statusVariant: "green"   as const },
  { id: 10, empresa: "NH Agropecuária", atividade: "Assinatura de documento", consultor: "Júlia", pct: 0,   progresso: "2 pendentes",prazo: "15/07 · 40d", prazoUrgente: false, status: "Aguardando assinatura",statusVariant: "amber"  as const },
  { id: 2,  empresa: "TechBr Soluções", atividade: "PDI",                     consultor: "Paulo", pct: 0,   progresso: "—",          prazo: "01/08 · 45d", prazoUrgente: false, status: "Aguardando início",   statusVariant: "gray"    as const },
]

const detalhesPorEmpresa: Record<string, { nome: string; role: string; status: string; statusVariant: "green" | "amber" | "blue" | "gray" }[]> = {
  "Plantar Agro": [
    { nome: "Roberto Almeida", role: "Sócio · Membro da família", status: "Concluído — 04/06", statusVariant: "green" },
    { nome: "Carla Almeida", role: "Dir. Financeira · Família", status: "Concluído — 05/06", statusVariant: "green" },
    { nome: "Carlos Moreira", role: "Dir. Operações · Exec.", status: "Concluído — 05/06", statusVariant: "green" },
    { nome: "Ana Beatriz A.", role: "— · Herdeira", status: "Não abriu", statusVariant: "amber" },
    { nome: "Paulo Almeida", role: "— · Herdeiro", status: "Em andamento", statusVariant: "blue" },
  ],
}

export function AcompanhamentoProjetos({ empresaFiltro = "todas" }: { empresaFiltro?: string }) {
  const { toast } = useToast()
  const router = useRouter()
  const [selecionados, setSelecionados] = useState<string[]>([])
  const [reenviarOpen, setReenviarOpen] = useState(false)
  const [detalheEmpresa, setDetalheEmpresa] = useState(projetos[0].empresa)

  const projetosFiltrados = empresaFiltro === "todas" ? projetos : projetos.filter((p) => p.empresa === empresaFiltro)
  const detalheAtual = projetosFiltrados.some((p) => p.empresa === detalheEmpresa)
    ? detalheEmpresa
    : (projetosFiltrados[0]?.empresa ?? detalheEmpresa)
  const detalhes = detalhesPorEmpresa[detalheAtual] ?? []

  const toggle = (empresa: string) => {
    setSelecionados((prev) => prev.includes(empresa) ? prev.filter((e) => e !== empresa) : [...prev, empresa])
  }

  const toggleAll = () => {
    setSelecionados((prev) => prev.length === projetosFiltrados.length ? [] : projetosFiltrados.map((p) => p.empresa))
  }

  const handleExportar = () => {
    const header = ["Empresa", "Atividade", "Consultor", "Progresso", "Detalhe", "Prazo", "Status"]
    const rows = projetosFiltrados.map((p) => [p.empresa, p.atividade, p.consultor, `${p.pct}%`, p.progresso, p.prazo, p.status])
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "acompanhamento.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast({ title: "Exportação concluída", description: "O arquivo acompanhamento.csv foi baixado." })
  }

  const handleReenviarSelecionados = () => {
    toast({ title: "Lembretes enviados", description: `Reenviado o questionário para os respondentes pendentes de ${selecionados.length} projeto(s).`, variant: "info" })
    setSelecionados([])
  }

  const handleReenviarUm = (empresa: string) => {
    toast({ title: "Lembrete enviado", description: `Reenviado o questionário para os respondentes pendentes de ${empresa}.`, variant: "info" })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center">
            <ListChecks size={11} className="text-[#534AB7]" />
          </div>
          <span className="text-sm font-semibold">Acompanhamento de Projetos</span>
          <Badge variant="gray">{projetosFiltrados.length}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportar}><Download size={12} /> Exportar</Button>
          <Button size="sm" disabled={selecionados.length === 0} onClick={() => setReenviarOpen(true)}>
            <Send size={12} /> Reenviar selecionados{selecionados.length > 0 ? ` (${selecionados.length})` : ""}
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        {projetosFiltrados.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="Nenhum projeto encontrado"
              description={`Não há projetos em acompanhamento para ${empresaFiltro}.`}
            />
          </div>
        ) : (
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-muted border-b border-border">
              <th className="px-4 py-2 w-8">
                <input type="checkbox" checked={selecionados.length === projetosFiltrados.length && projetosFiltrados.length > 0} onChange={toggleAll} className="accent-[#534AB7]" />
              </th>
              {["Empresa", "Atividade", "Consultor", "Progresso", "Prazo", "Status", "Ação"].map((h) => (
                <th key={h} className="text-left px-4 py-2 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projetosFiltrados.map((p) => (
              <tr
                key={p.empresa}
                onClick={() => { setDetalheEmpresa(p.empresa); router.push(`/empresas/${p.id}`) }}
                className={`group border-b border-border last:border-b-0 cursor-pointer
                  transition-all duration-150 ease-out
                  hover:translate-x-0.5 hover:shadow-sm hover:bg-[#F5F3FF]/50 hover:border-[#CECBF6]
                  ${detalheAtual === p.empresa ? "bg-accent/40" : ""}`}
              >
                <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" checked={selecionados.includes(p.empresa)} onChange={() => toggle(p.empresa)} className="accent-[#534AB7]" />
                </td>
                <td className="px-4 py-3.5 font-semibold text-foreground">
                  <div className="flex items-center gap-2">
                    {p.empresa}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-muted-foreground">{p.atividade}</td>
                <td className="px-4 py-3.5 text-muted-foreground">{p.consultor}</td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${p.pct}%`, background: p.pct === 100 ? "var(--color-success)" : "var(--primary)" }}
                      />
                    </div>
                    <span className="text-muted-foreground">{p.progresso}</span>
                  </div>
                </td>
                <td className={`px-4 py-3.5 font-medium ${p.prazoUrgente ? "text-danger" : "text-muted-foreground"}`}>{p.prazo}</td>
                <td className="px-4 py-3.5"><Badge variant={p.statusVariant}>{p.status}</Badge></td>
                <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                  {p.status === "Aguardando análise"
                    ? <Button variant="default" size="sm" className="h-6 text-[11px] px-2" onClick={() => router.push("/analise/resultados")}>Ver resultado</Button>
                    : p.status === "Aguardando assinatura"
                      ? <Button variant="secondary" size="sm" className="h-6 text-[11px] px-2" onClick={() => handleReenviarUm(p.empresa)}>Notificar signatário</Button>
                      : p.status === "Aguardando início"
                        ? <Button variant="secondary" size="sm" className="h-6 text-[11px] px-2" onClick={() => handleReenviarUm(p.empresa)}>Iniciar</Button>
                        : p.progresso.startsWith("0/")
                          ? <Button variant="secondary" size="sm" className="h-6 text-[11px] px-2" onClick={() => handleReenviarUm(p.empresa)}>Enviar convites</Button>
                          : <Button variant="secondary" size="sm" className="h-6 text-[11px] px-2" onClick={() => handleReenviarUm(p.empresa)}>Reenviar lembrete</Button>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        )}
      </div>

      {/* Detail card */}
      {projetosFiltrados.length > 0 && (
      <Card className="mt-3">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Detalhe — {detalheAtual} · respondentes</CardTitle>
          <Link href={`/empresas/${projetos.find((p) => p.empresa === detalheAtual)?.id ?? 1}`} className="text-xs text-primary hover:underline flex items-center gap-0.5">
            Ver empresa <ArrowUpRight size={11} />
          </Link>
        </CardHeader>
        {detalhes.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 p-4 pt-0">
            {detalhes.map((d) => (
              <div key={d.nome} className="bg-muted border border-border rounded-lg p-3">
                <p className="text-xs font-semibold text-foreground">{d.nome}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{d.role}</p>
                <div className="mt-2">
                  <Badge variant={d.statusVariant} className="text-[11px]">{d.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-4 pb-4">
            <EmptyState
              title="Sem detalhamento por respondente"
              description="Esta empresa ainda não possui respondentes cadastrados para este projeto."
            />
          </div>
        )}
      </Card>
      )}

      <ConfirmDialog
        open={reenviarOpen}
        onOpenChange={setReenviarOpen}
        title="Reenviar selecionados?"
        description={`Um lembrete será enviado para os respondentes pendentes de ${selecionados.length} projeto(s) selecionado(s).`}
        confirmLabel="Reenviar"
        onConfirm={handleReenviarSelecionados}
      />
    </div>
  )
}
