import { cn } from "@/lib/utils"

type StatusCompetencia = "Em andamento" | "Concluído" | "Planejado"

const competencias = [
  { nome: "Gestão de Conflitos Familiares", progresso: 72, status: "Em andamento" as StatusCompetencia, mentor: "Dr. André Camargo" },
  { nome: "Liderança em Governança Corporativa", progresso: 85, status: "Em andamento" as StatusCompetencia, mentor: "Carlos Mendes" },
  { nome: "ESG e Sustentabilidade Empresarial", progresso: 40, status: "Em andamento" as StatusCompetencia, mentor: "Profa. Lucia Ferreira" },
  { nome: "Comunicação Institucional", progresso: 100, status: "Concluído" as StatusCompetencia, mentor: "—" },
  { nome: "Planejamento Sucessório Avançado", progresso: 0, status: "Planejado" as StatusCompetencia, mentor: "Dr. André Camargo" },
]

const objetivos = [
  { objetivo: "Concluir revisão do PDGC 2026-2028 com aprovação unânime do Conselho", prazo: "jul 2026", status: "Em andamento" },
  { objetivo: "Implementar programa Academia de Herdeiros para 3ª e 4ª gerações", prazo: "set 2026", status: "Em andamento" },
  { objetivo: "Publicar Relatório ESG 2025 com asseguração externa", prazo: "jun 2026", status: "Em andamento" },
  { objetivo: "Concluir due diligence e integração LogVia S.A.", prazo: "ago 2026", status: "Atrasado" },
  { objetivo: "Estruturar comitê de compliance e riscos do Conselho", prazo: "dez 2026", status: "Planejado" },
]

const historico = [
  { periodo: "2025", nota: "Excelente", destaques: "Liderança na aquisição de Campos Frios S.A., reestruturação do Conselho Consultivo" },
  { periodo: "2024", nota: "Muito Bom", destaques: "Implantação do Comitê de Sucessão, aprovação do Acordo de Família v2" },
  { periodo: "2023", nota: "Muito Bom", destaques: "Certificação em Governança pelo IBGC, presidência do Conselho de Herdeiros" },
  { periodo: "2022", nota: "Bom", destaques: "Primeiro ano como Presidente do Conselho, adaptação ao novo Regimento" },
]

const statusClass: Record<StatusCompetencia, string> = {
  "Em andamento": "text-foreground",
  "Concluído": "text-muted-foreground",
  "Planejado": "text-muted-foreground/60",
}

const statusObjClass: Record<string, string> = {
  "Em andamento": "text-foreground",
  "Atrasado": "text-red-600",
  "Planejado": "text-muted-foreground/60",
  "Concluído": "text-muted-foreground",
}

function ProgressBar({ value, status }: { value: number; status: StatusCompetencia }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-border relative">
        <div
          className={cn(
            "absolute left-0 top-0 h-full transition-all",
            status === "Concluído" ? "bg-muted-foreground" : "bg-primary"
          )}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="w-8 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
        {value}%
      </span>
    </div>
  )
}

export function PDIPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Plano de Desenvolvimento Individual</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Eduardo Vianello Neto · Presidente do Conselho · Ciclo 2026
          </p>
        </div>
        <button className="text-sm text-primary hover:underline">Editar plano</button>
      </div>

      {/* Competências */}
      <section className="space-y-5">
        <h2 className="text-sm font-medium tracking-tight">Competências em desenvolvimento</h2>
        <div className="space-y-5 border-t border-border pt-4">
          {competencias.map((c) => (
            <div key={c.nome} className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-1.5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm">{c.nome}</span>
                <span className={cn("shrink-0 text-xs", statusClass[c.status])}>
                  {c.status}
                </span>
              </div>
              <span className="row-span-2 self-center text-xs text-muted-foreground whitespace-nowrap">
                {c.mentor !== "—" ? `Mentor: ${c.mentor}` : ""}
              </span>
              <ProgressBar value={c.progresso} status={c.status} />
            </div>
          ))}
        </div>
      </section>

      {/* Objetivos */}
      <section className="space-y-5">
        <h2 className="text-sm font-medium tracking-tight">Objetivos do ciclo 2026</h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-2.5 pr-4 font-normal">Objetivo</th>
              <th className="py-2.5 pr-4 font-normal whitespace-nowrap">Prazo</th>
              <th className="py-2.5 font-normal">Status</th>
            </tr>
          </thead>
          <tbody>
            {objetivos.map((o) => (
              <tr
                key={o.objetivo}
                className="border-b border-border transition-colors hover:bg-muted/40"
              >
                <td className="py-3.5 pr-4 text-sm leading-snug">{o.objetivo}</td>
                <td className="py-3.5 pr-4 text-sm text-muted-foreground tabular-nums whitespace-nowrap">
                  {o.prazo}
                </td>
                <td className={cn("py-3.5 text-xs", statusObjClass[o.status])}>
                  {o.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Histórico */}
      <section className="space-y-5">
        <h2 className="text-sm font-medium tracking-tight">Histórico de avaliações</h2>
        <div className="divide-y divide-border border-t border-border">
          {historico.map((h) => (
            <div
              key={h.periodo}
              className="flex items-start gap-8 py-4 transition-colors hover:bg-muted/40"
            >
              <div className="w-12 shrink-0">
                <span className="text-sm tabular-nums text-muted-foreground">{h.periodo}</span>
              </div>
              <div className="w-24 shrink-0">
                <span className="text-sm font-medium">{h.nota}</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{h.destaques}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Nota do mentor */}
      <section className="space-y-3 border-t border-border pt-8">
        <h2 className="text-sm font-medium tracking-tight">Nota do mentor</h2>
        <blockquote className="border-l-2 border-primary/30 pl-4 text-sm text-muted-foreground leading-relaxed italic max-w-2xl">
          "Eduardo demonstra maturidade crescente na condução de temas sensíveis junto à família controladora.
          O principal ponto de desenvolvimento para o ciclo 2026 é o avanço na integração da LogVia e a
          estruturação do programa de formação para a 4ª geração."
        </blockquote>
        <p className="text-xs text-muted-foreground pl-4">Dr. André Camargo · maio 2026</p>
      </section>
    </div>
  )
}
