"use client"
import { useState } from "react"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Plus, Search, Eye, Edit, Trash2, Database, Layers } from "lucide-react"

const indicadores = [
  {
    id: 1,
    nome: "Diagnóstico de Governança Corporativa",
    perguntas: 48,
    categoria: "Governança",
    criadoPor: "Helena Costa",
    criadoEm: "12/03/2025",
    usos: 14,
  },
  {
    id: 2,
    nome: "Avaliação de Compliance",
    perguntas: 32,
    categoria: "Compliance",
    criadoPor: "Lucas Mendes",
    criadoEm: "08/01/2025",
    usos: 8,
  },
  {
    id: 3,
    nome: "Maturidade ESG",
    perguntas: 56,
    categoria: "ESG",
    criadoPor: "Helena Costa",
    criadoEm: "22/04/2025",
    usos: 6,
  },
  {
    id: 4,
    nome: "Gestão de Riscos",
    perguntas: 40,
    categoria: "Riscos",
    criadoPor: "Ana Paula Silva",
    criadoEm: "15/02/2025",
    usos: 11,
  },
  {
    id: 5,
    nome: "Auditoria Interna",
    perguntas: 29,
    categoria: "Auditoria",
    criadoPor: "Lucas Mendes",
    criadoEm: "03/05/2025",
    usos: 5,
  },
  {
    id: 6,
    nome: "Prontidão Sucessória",
    perguntas: 35,
    categoria: "Governança",
    criadoPor: "Ana Paula Silva",
    criadoEm: "28/05/2025",
    usos: 3,
  },
]

const catVariant: Record<string, "default" | "green" | "amber" | "blue" | "teal" | "red" | "gray"> =
  {
    Governança: "default",
    Compliance: "blue",
    ESG: "teal",
    Riscos: "amber",
    Auditoria: "gray",
  }

function ListaIndicadores() {
  const [search, setSearch] = useState("")

  const filtered = indicadores.filter(
    (i) =>
      i.nome.toLowerCase().includes(search.toLowerCase()) ||
      i.categoria.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#AAAAAA]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar indicador ou categoria..."
            className="pl-8 h-8 text-xs border-[#E5E5EE] bg-white w-72"
          />
        </div>
        <Button size="sm">
          <Plus size={13} /> Criar Novo Indicador
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F8F8FC] border-b border-[#EEEEEE]">
                <th className="text-left px-4 py-2.5 text-[10px] font-bold text-[#888] uppercase tracking-wide">
                  Indicador
                </th>
                <th className="text-left px-4 py-2.5 text-[10px] font-bold text-[#888] uppercase tracking-wide">
                  Categoria
                </th>
                <th className="text-center px-4 py-2.5 text-[10px] font-bold text-[#888] uppercase tracking-wide">
                  Perguntas
                </th>
                <th className="text-left px-4 py-2.5 text-[10px] font-bold text-[#888] uppercase tracking-wide">
                  Criado por
                </th>
                <th className="text-left px-4 py-2.5 text-[10px] font-bold text-[#888] uppercase tracking-wide">
                  Data de criação
                </th>
                <th className="text-center px-4 py-2.5 text-[10px] font-bold text-[#888] uppercase tracking-wide">
                  Usos
                </th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((ind, i) => (
                <tr
                  key={ind.id}
                  className={`border-b border-[#F5F5F8] hover:bg-[#FAFAFA] cursor-pointer group ${
                    i % 2 !== 0 ? "bg-[#FAFAFA]" : ""
                  }`}
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1A1A1A] leading-snug">{ind.nome}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={catVariant[ind.categoria] ?? "gray"}>{ind.categoria}</Badge>
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-[#555]">{ind.perguntas}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                        <span className="text-[8px] font-bold text-[#534AB7]">
                          {ind.criadoPor
                            .split(" ")
                            .map((w) => w[0])
                            .join("")}
                        </span>
                      </div>
                      <span className="text-[#555]">{ind.criadoPor.split(" ")[0]}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#888] font-mono">{ind.criadoEm}</td>
                  <td className="px-4 py-3 text-center text-[#555] font-mono">{ind.usos}×</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        className="p-1 rounded hover:bg-[#E6F1FB] text-[#BBBBBB] hover:text-[#185FA5] transition-colors"
                        title="Visualizar"
                      >
                        <Eye size={12} />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-[#EEEDFE] text-[#BBBBBB] hover:text-[#534AB7] transition-colors"
                        title="Editar"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        className="p-1 rounded hover:bg-[#FCEBEB] text-[#BBBBBB] hover:text-[#A32D2D] transition-colors"
                        title="Excluir"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function BancoPerguntas() {
  return (
    <div className="p-4 flex flex-col items-center justify-center py-20 text-center">
      <div className="w-12 h-12 rounded-xl bg-[#F1EFE8] flex items-center justify-center mb-3">
        <Database size={20} className="text-[#888780]" />
      </div>
      <p className="text-sm font-semibold text-[#1A1A1A] mb-1">Banco de Perguntas</p>
      <p className="text-xs text-[#888] max-w-xs mb-4">
        Repositório central de perguntas reutilizáveis em qualquer indicador.
      </p>
      <Button size="sm">
        <Plus size={13} /> Adicionar Pergunta
      </Button>
    </div>
  )
}

function CriarIndicador() {
  return (
    <div className="p-4 flex flex-col items-center justify-center py-20 text-center">
      <div className="w-12 h-12 rounded-xl bg-[#EEEDFE] flex items-center justify-center mb-3">
        <Layers size={20} className="text-[#534AB7]" />
      </div>
      <p className="text-sm font-semibold text-[#1A1A1A] mb-1">Criar Novo Indicador</p>
      <p className="text-xs text-[#888] max-w-xs mb-4">
        Configure perguntas, categorias e temas para um novo questionário de diagnóstico.
      </p>
      <Button size="sm">
        <Plus size={13} /> Começar do Zero
      </Button>
    </div>
  )
}

export default function IndicadoresPage() {
  return (
    <>
      <Topbar
        title="Indicadores"
        breadcrumb="Indicadores"
        actions={
          <Button size="sm">
            <Plus size={13} /> Novo Indicador
          </Button>
        }
      />
      <Tabs defaultValue="lista" className="flex flex-col flex-1 overflow-hidden">
        <TabsList>
          <TabsTrigger value="lista">Lista de Indicadores</TabsTrigger>
          <TabsTrigger value="banco">Banco de Perguntas</TabsTrigger>
          <TabsTrigger value="criar">Criar Novo Indicador</TabsTrigger>
        </TabsList>
        <TabsContent value="lista" className="flex-1 overflow-auto">
          <ListaIndicadores />
        </TabsContent>
        <TabsContent value="banco" className="flex-1 overflow-auto">
          <BancoPerguntas />
        </TabsContent>
        <TabsContent value="criar" className="flex-1 overflow-auto">
          <CriarIndicador />
        </TabsContent>
      </Tabs>
    </>
  )
}
