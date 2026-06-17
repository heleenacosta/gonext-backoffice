import Link from "next/link"
import { cn } from "@/lib/utils"
import { PageHeader, ActionLink } from "@/components/governance"

type Tipo = "Conselho" | "Família" | "Falecido" | "Cônjuge"

interface Pessoa {
  id: string
  nome: string
  papel?: string
  nascimento?: string
  falecimento?: string
  tipo: Tipo
  atual?: boolean
}

interface Node {
  pessoas: Pessoa[]
  children?: Node[]
}

/* Linhagem da família Vianello, estruturada como árvore real. */
const arvore: Node = {
  pessoas: [
    { id: "giuseppe", nome: "Giuseppe Vianello", papel: "Fundador", nascimento: "1921", falecimento: "1991", tipo: "Falecido" },
    { id: "rosa", nome: "Rosa Benedetti Vianello", nascimento: "1925", falecimento: "2003", tipo: "Cônjuge" },
  ],
  children: [
    {
      pessoas: [
        { id: "marco", nome: "Marco Vianello", papel: "Ex-CEO", nascimento: "1948", falecimento: "2018", tipo: "Falecido" },
        { id: "lucia", nome: "Lucia Martins Vianello", nascimento: "1951", tipo: "Cônjuge" },
      ],
      children: [
        {
          pessoas: [{ id: "eduardo", nome: "Eduardo Vianello Neto", papel: "Presidente do Conselho", nascimento: "1974", tipo: "Conselho", atual: true }],
          children: [{ pessoas: [{ id: "nicolas", nome: "Nicolas Vianello", papel: "Conselho de Herdeiros", nascimento: "2001", tipo: "Família" }] }],
        },
        {
          pessoas: [{ id: "mariana", nome: "Mariana Vianello Costa", papel: "Conselheira", nascimento: "1977", tipo: "Conselho" }],
          children: [{ pessoas: [{ id: "valentina", nome: "Valentina Vianello Costa", nascimento: "2003", tipo: "Família" }] }],
        },
        {
          pessoas: [{ id: "rafael", nome: "Rafael Vianello", papel: "Conselheiro", nascimento: "1980", tipo: "Conselho" }],
          children: [{ pessoas: [{ id: "gabriel", nome: "Gabriel Vianello", nascimento: "2005", tipo: "Família" }] }],
        },
      ],
    },
    {
      pessoas: [{ id: "roberto", nome: "Roberto Vianello", papel: "Acionista", nascimento: "1953", tipo: "Família" }],
      children: [
        {
          pessoas: [{ id: "fernanda", nome: "Fernanda Vianello Assis", papel: "Acionista", nascimento: "1982", tipo: "Família" }],
          children: [{ pessoas: [{ id: "isabela", nome: "Isabela Vianello Assis", nascimento: "2008", tipo: "Família" }] }],
        },
      ],
    },
  ],
}

const geracoes = [
  { ordinal: "1ª", titulo: "Fundadores", desc: "Criaram a empresa e os valores que orientam a família." },
  { ordinal: "2ª", titulo: "Sucessores diretos", desc: "Expandiram o negócio e profissionalizaram a gestão." },
  { ordinal: "3ª", titulo: "Geração no comando", desc: "Lideram o Conselho e a governança formal hoje." },
  { ordinal: "4ª", titulo: "Herdeiros em formação", desc: "Preparam-se pela Academia de Herdeiros." },
]

const borderByTipo: Record<Tipo, string> = {
  Conselho: "border-primary/40 bg-primary/[0.04]",
  Família: "border-sky-300 bg-sky-50/40",
  Falecido: "border-dashed border-border bg-muted/30",
  Cônjuge: "border-dashed border-border bg-muted/30",
}

const dotByTipo: Record<Tipo, string> = {
  Conselho: "bg-primary",
  Família: "bg-sky-500",
  Falecido: "bg-muted-foreground/40",
  Cônjuge: "bg-muted-foreground/40",
}

function PersonCard({ p }: { p: Pessoa }) {
  return (
    <Link
      href={`/cliente/familia/perfil/${p.id}`}
      className={cn(
        "relative block w-[156px] rounded-lg border-2 px-3 py-2.5 text-center transition-all hover:-translate-y-0.5 hover:shadow-md",
        borderByTipo[p.tipo],
        p.atual && "ring-2 ring-primary ring-offset-2 ring-offset-background"
      )}
    >
      {p.atual && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-primary-foreground">
          Você
        </span>
      )}
      <p className="truncate text-[13px] font-medium leading-tight">{p.nome}</p>
      {p.papel ? (
        <p className="mt-0.5 flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
          <span className={cn("h-1.5 w-1.5 rounded-full", dotByTipo[p.tipo])} />
          {p.papel}
        </p>
      ) : (
        <p className="mt-0.5 text-[11px] text-muted-foreground">Familiar</p>
      )}
      <p className="text-[11px] text-muted-foreground tabular-nums">
        {p.nascimento}
        {p.falecimento ? ` – ${p.falecimento}` : ""}
      </p>
    </Link>
  )
}

function Couple({ pessoas }: { pessoas: Pessoa[] }) {
  if (pessoas.length === 1) return <PersonCard p={pessoas[0]} />
  return (
    <div className="flex items-center">
      <PersonCard p={pessoas[0]} />
      <div className="h-px w-5 bg-border" />
      <PersonCard p={pessoas[1]} />
    </div>
  )
}

/* Renderiza recursivamente, com conectores em estilo árvore genealógica. */
function TreeNode({ node }: { node: Node }) {
  return (
    <div className="flex flex-col items-center">
      <Couple pessoas={node.pessoas} />

      {node.children?.length ? (
        <ul className="relative flex justify-center pt-6 before:absolute before:left-1/2 before:top-0 before:h-6 before:w-px before:-translate-x-1/2 before:bg-border before:content-['']">
          {node.children.map((child, i) => (
            <li
              key={i}
              className={cn(
                "relative flex flex-col items-center px-4 pt-6",
                "before:absolute before:right-1/2 before:top-0 before:h-6 before:w-1/2 before:border-t before:border-border before:content-['']",
                "after:absolute after:left-1/2 after:top-0 after:h-6 after:w-1/2 after:border-t after:border-l after:border-border after:content-['']",
                "first:before:border-t-0 last:after:border-t-0",
                "only:before:hidden only:after:border-t-0"
              )}
            >
              <TreeNode node={child} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function ArvoreGenealogicaPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <PageHeader
        title="Árvore Genealógica"
        subtitle="Família Vianello, 4 gerações desde 1962."
        action={<ActionLink plus>Adicionar membro</ActionLink>}
      />

      {/* Legenda das gerações */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {geracoes.map((g) => (
          <div key={g.ordinal} className="rounded-lg border border-border px-3.5 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/8 text-xs font-semibold text-primary">
                {g.ordinal}
              </span>
              <p className="text-[13px] font-medium">{g.titulo}</p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{g.desc}</p>
          </div>
        ))}
      </div>

      {/* Legenda de cores */}
      <div className="flex flex-wrap gap-5 text-xs text-muted-foreground">
        {(["Conselho", "Família", "Falecido"] as Tipo[]).map((t) => (
          <span key={t} className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", dotByTipo[t])} />
            {t === "Conselho" ? "Membro do Conselho" : t === "Família" ? "Acionista / Herdeiro" : "Falecido(a)"}
          </span>
        ))}
      </div>

      {/* Árvore */}
      <div className="overflow-x-auto rounded-lg border border-border bg-muted/10 p-8">
        <div className="flex min-w-max justify-center">
          <TreeNode node={arvore} />
        </div>
      </div>
    </div>
  )
}
