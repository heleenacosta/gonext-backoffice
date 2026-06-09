import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import {
  AlertTriangle,
  Plus,
  Activity,
  Building2,
  FileText,
  Layers,
  ArrowUpRight,
} from "lucide-react"

const stats = [
  {
    label: "Empresas Ativas",
    value: "8",
    icon: Building2,
    iconBg: "bg-[#EEEDFE]",
    iconColor: "text-[#534AB7]",
    delta: "+2 este mês",
    deltaColor: "text-[#3B6D11]",
  },
  {
    label: "Projetos em Andamento",
    value: "20",
    icon: Activity,
    iconBg: "bg-[#E6F1FB]",
    iconColor: "text-[#185FA5]",
    delta: "5 finalizados",
    deltaColor: "text-[#185FA5]",
  },
  {
    label: "Projetos em Atraso",
    value: "3",
    icon: AlertTriangle,
    iconBg: "bg-[#FCEBEB]",
    iconColor: "text-[#A32D2D]",
    delta: "Requer atenção",
    deltaColor: "text-[#A32D2D]",
    alert: true,
  },
  {
    label: "Indicadores Ativos",
    value: "6",
    icon: FileText,
    iconBg: "bg-[#E1F5EE]",
    iconColor: "text-[#0F6E56]",
    delta: "+1 novo",
    deltaColor: "text-[#3B6D11]",
  },
]

const projetosAtraso = [
  {
    empresa: "Plantar Agro",
    indicador: "Diagnóstico de Governança",
    prazo: "05/06/2025",
    diasAtraso: 8,
    responsavel: "Júlia",
  },
  {
    empresa: "Grupo Farinha & Cia",
    indicador: "Avaliação de Compliance",
    prazo: "01/06/2025",
    diasAtraso: 12,
    responsavel: "Ana Paula",
  },
  {
    empresa: "Distribuidora Norte",
    indicador: "Gestão de Riscos",
    prazo: "10/06/2025",
    diasAtraso: 3,
    responsavel: "Paulo",
  },
]

const empresasAtivas = [
  { nome: "Plantar Agro", setor: "Agronegócio", projetos: 3, score: 78 },
  { nome: "TechBr Soluções", setor: "Tecnologia", projetos: 1, score: 92 },
  { nome: "Casa China", setor: "Varejo", projetos: 1, score: 88 },
  { nome: "Metalúrgica Santos", setor: "Indústria", projetos: 4, score: 61 },
  { nome: "Farmácias Bem Estar", setor: "Saúde", projetos: 2, score: 83 },
]

const scoreVariant = (s: number): "green" | "amber" | "red" =>
  s >= 80 ? "green" : s >= 60 ? "amber" : "red"

export default function DashboardPage() {
  return (
    <>
      <Topbar
        title="Dashboard"
        breadcrumb="Visão Geral"
        actions={
          <>
            <Button variant="secondary" size="sm" asChild>
              <Link href="/empresas">
                <Plus size={13} /> Nova Empresa
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/indicadores">
                <Plus size={13} /> Novo Indicador
              </Link>
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Alerta de atraso */}
        <div className="flex items-center gap-2.5 rounded-lg border border-[#F0C060] bg-[#FEF3E2] px-4 py-2.5 text-xs text-[#854F0B]">
          <AlertTriangle size={14} className="shrink-0 text-[#BA7517]" />
          <span>
            <strong>3 projetos</strong> estão com prazo vencido —{" "}
            <strong>Plantar Agro</strong> (8d) · <strong>Grupo Farinha &amp; Cia</strong> (12d) ·{" "}
            <strong>Distribuidora Norte</strong> (3d)
          </span>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-3">
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <Card key={s.label} className={s.alert ? "border-[#F7C1C1]" : undefined}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${s.iconBg}`}
                  >
                    <Icon size={16} className={s.iconColor} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-2xl font-bold text-[#1A1A1A] leading-none">{s.value}</p>
                    <p className="text-[11px] text-[#888] mt-0.5 leading-snug">{s.label}</p>
                    <p className={`text-[10px] font-medium mt-0.5 ${s.deltaColor}`}>{s.delta}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Main 5-col grid */}
        <div className="grid grid-cols-5 gap-4">
          {/* Projetos em atraso — 3 cols */}
          <div className="col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertTriangle size={14} className="text-[#A32D2D]" />
                  <CardTitle>Projetos em Atraso</CardTitle>
                  <Badge variant="red">{projetosAtraso.length}</Badge>
                </div>
                <Button variant="ghost" size="sm" className="text-xs">
                  Ver todos
                </Button>
              </CardHeader>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-[#F8F8FC] border-b border-[#EEEEEE]">
                      {["Empresa", "Indicador", "Prazo", "Responsável", "Atraso"].map((h) => (
                        <th
                          key={h}
                          className="text-left px-4 py-2 text-[10px] font-bold text-[#888] uppercase tracking-wide"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {projetosAtraso.map((p, i) => (
                      <tr
                        key={p.empresa}
                        className={`border-b border-[#F5F5F8] hover:bg-[#FAFAFA] cursor-pointer ${
                          i % 2 !== 0 ? "bg-[#FAFAFA]" : ""
                        }`}
                      >
                        <td className="px-4 py-2.5 font-semibold text-[#1A1A1A]">{p.empresa}</td>
                        <td className="px-4 py-2.5 text-[#555]">{p.indicador}</td>
                        <td className="px-4 py-2.5 font-semibold text-[#A32D2D]">{p.prazo}</td>
                        <td className="px-4 py-2.5 text-[#555]">{p.responsavel}</td>
                        <td className="px-4 py-2.5">
                          <Badge variant="red">+{p.diasAtraso}d</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Empresas ativas — 2 cols */}
          <div className="col-span-2">
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Building2 size={14} className="text-[#534AB7]" />
                  <CardTitle>Empresas Ativas</CardTitle>
                </div>
                <Link
                  href="/empresas"
                  className="text-[11px] text-[#534AB7] hover:underline flex items-center gap-0.5"
                >
                  Ver todas <ArrowUpRight size={10} />
                </Link>
              </CardHeader>
              <div className="divide-y divide-[#F5F5F8]">
                {empresasAtivas.map((e) => (
                  <div
                    key={e.nome}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#FAFAFA] cursor-pointer transition-colors"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
                      <span className="text-[9px] font-bold text-[#534AB7]">
                        {e.nome
                          .split(" ")
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1A1A1A] truncate leading-snug">
                        {e.nome}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-[#888] mt-0.5">
                        <Layers size={9} />
                        <span>
                          {e.projetos} projeto{e.projetos !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                    <Badge variant={scoreVariant(e.score)} className="text-[10px] px-2 py-0.5">
                      {e.score}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
