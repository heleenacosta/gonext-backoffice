import { PageHeader, PersonAvatar, ActionLink, Section } from "@/components/governance"

type Comunicado = {
  id: number
  autor: string
  cargo: string
  date: string
  titulo: string
  categoria: string
  texto: string
}

const comunicados: Comunicado[] = [
  {
    id: 1,
    autor: "Eduardo Vianello Neto",
    cargo: "Presidente do Conselho",
    date: "26 mai 2026",
    titulo: "Convocação: Reunião Ordinária de Junho",
    categoria: "Convocação",
    texto: "Convoco os senhores conselheiros para a Reunião Ordinária do dia 3 de junho, às 14h00, na sede em São Paulo. A pauta principal será a distribuição de resultados do exercício.",
  },
  {
    id: 2,
    autor: "Dra. Patricia Alvarez",
    cargo: "Secretária Geral",
    date: "20 mai 2026",
    titulo: "Ata da RO Maio disponível para assinatura",
    categoria: "Documentos",
    texto: "A ata da Reunião Ordinária de maio já se encontra no Cofre Organizacional, aguardando a assinatura digital de todos os conselheiros presentes.",
  },
  {
    id: 3,
    autor: "Profa. Lucia Ferreira",
    cargo: "Conselheira Independente",
    date: "15 mai 2026",
    titulo: "Atualização do cronograma ESG 2026",
    categoria: "ESG",
    texto: "Revisamos o cronograma de entregas do Comitê ESG para alinhar com o ciclo de publicação do relatório anual. As novas datas constam no documento anexo.",
  },
  {
    id: 4,
    autor: "Dr. André Camargo",
    cargo: "Conselheiro Independente",
    date: "10 mai 2026",
    titulo: "Proposta de revisão do Regimento do Conselho",
    categoria: "Governança",
    texto: "Submeto à apreciação dos colegas uma proposta de atualização do Regimento, contemplando o funcionamento dos comitês de assessoramento e os quóruns de deliberação.",
  },
  {
    id: 5,
    autor: "Eduardo Vianello Neto",
    cargo: "Presidente do Conselho",
    date: "2 mai 2026",
    titulo: "Resultados do 1º trimestre: visão consolidada",
    categoria: "Resultados",
    texto: "Compartilho a leitura consolidada do primeiro trimestre. O desempenho do agronegócio compensou a sazonalidade da operação logística, mantendo a margem dentro do planejado.",
  },
  {
    id: 6,
    autor: "Carlos Mendes",
    cargo: "Conselheiro Independente",
    date: "18 abr 2026",
    titulo: "Referências para a Política de Dividendos",
    categoria: "Financeiro",
    texto: "Reuni benchmarks de companhias comparáveis para embasar a discussão sobre a Política de Dividendos. O material auxilia na definição do payout sustentável para o grupo.",
  },
]

export function ComunicadosPage() {
  const categorias = Array.from(new Set(comunicados.map((c) => c.categoria)))

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <PageHeader
        title="Comunicados"
        subtitle="Mensagens do Conselho do Grupo Vianello."
        action={<ActionLink plus>Novo comunicado</ActionLink>}
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {comunicados.map((c) => (
            <article
              key={c.id}
              className="rounded-lg border border-border px-5 py-4 transition-colors hover:border-primary/30"
            >
              <div className="flex items-center gap-3">
                <PersonAvatar name={c.autor} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-tight">{c.autor}</p>
                  <p className="text-xs text-muted-foreground">{c.cargo}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{c.date}</span>
              </div>
              <h2 className="mt-3.5 text-[15px] font-medium tracking-tight">{c.titulo}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{c.texto}</p>
              <span className="mt-3 inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {c.categoria}
              </span>
            </article>
          ))}
        </div>

        <aside className="space-y-8">
          <Section title="Categorias">
            <div className="flex flex-wrap gap-2">
              {categorias.map((cat) => (
                <span
                  key={cat}
                  className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {cat}
                </span>
              ))}
            </div>
          </Section>

          <Section title="Fixado">
            <div className="rounded-lg border border-border bg-muted/20 px-4 py-3.5">
              <p className="text-sm font-medium">Calendário de reuniões 2026</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Datas das reuniões ordinárias e dos comitês do exercício, fixado pela Secretaria do Conselho.
              </p>
              <ActionLink>Abrir documento</ActionLink>
            </div>
          </Section>
        </aside>
      </div>
    </div>
  )
}
