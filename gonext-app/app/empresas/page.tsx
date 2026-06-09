"use client"
import { useState } from "react"
import Link from "next/link"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Search, Archive, Layers, Clock } from "lucide-react"

const empresas = [
  { id: 1, nome: "Plantar Agro", cnpj: "12.345.678/0001-90", setor: "Agronegócio", projetos: 3, score: 78, ultimaAtividade: "2 dias atrás" },
  { id: 2, nome: "TechBr Soluções", cnpj: "23.456.789/0001-01", setor: "Tecnologia", projetos: 1, score: 92, ultimaAtividade: "hoje" },
  { id: 3, nome: "Grupo Farinha & Cia", cnpj: "34.567.890/0001-12", setor: "Alimentação", projetos: 2, score: 45, ultimaAtividade: "1 semana atrás" },
  { id: 4, nome: "Metalúrgica Santos", cnpj: "45.678.901/0001-23", setor: "Indústria", projetos: 4, score: 61, ultimaAtividade: "3 dias atrás" },
  { id: 5, nome: "Farmácias Bem Estar", cnpj: "56.789.012/0001-34", setor: "Saúde", projetos: 2, score: 83, ultimaAtividade: "ontem" },
  { id: 6, nome: "Distribuidora Norte", cnpj: "67.890.123/0001-45", setor: "Logística", projetos: 1, score: 57, ultimaAtividade: "5 dias atrás" },
  { id: 7, nome: "Casa China", cnpj: "78.901.234/0001-56", setor: "Varejo", projetos: 1, score: 88, ultimaAtividade: "hoje" },
  { id: 8, nome: "Agropecuária Verde", cnpj: "89.012.345/0001-67", setor: "Agronegócio", projetos: 2, score: 70, ultimaAtividade: "4 dias atrás" },
]

const scoreColor = (s: number) =>
  s >= 80 ? "#639922" : s >= 60 ? "#BA7517" : "#E24B4A"

const scoreBg = (s: number) =>
  s >= 80 ? "#EAF3DE" : s >= 60 ? "#FAEEDA" : "#FCEBEB"

const scoreVariant = (s: number): "green" | "amber" | "red" =>
  s >= 80 ? "green" : s >= 60 ? "amber" : "red"

export default function EmpresasPage() {
  const [search, setSearch] = useState("")

  const filtered = empresas.filter(
    (e) =>
      e.nome.toLowerCase().includes(search.toLowerCase()) ||
      e.setor.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Topbar
        title="Empresas"
        breadcrumb="Empresas"
        actions={
          <Button size="sm">
            <Plus size={13} /> Nova Empresa
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Search + count */}
        <div className="flex items-center justify-between">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#AAAAAA]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar empresa ou setor..."
              className="pl-8 h-8 text-xs border-[#E5E5EE] bg-white w-72"
            />
          </div>
          <p className="text-xs text-[#888]">
            {filtered.length} empresa{filtered.length !== 1 ? "s" : ""} ativa{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-3 gap-3">
          {filtered.map((empresa) => (
            <Link key={empresa.id} href={`/empresas/${empresa.id}`} className="block">
            <Card
              className="group relative cursor-pointer hover:border-[#CECBF6] hover:shadow-sm transition-all h-full"
            >
              {/* Archive button — visible on hover */}
              <button
                onClick={(e) => e.stopPropagation()}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-[#FCEBEB] text-[#BBBBBB] hover:text-[#A32D2D]"
                title="Arquivar empresa"
              >
                <Archive size={12} />
              </button>

              <div className="p-4">
                {/* Header */}
                <div className="flex items-center gap-3 mb-3 pr-6">
                  <div className="w-9 h-9 rounded-lg bg-[#EEEDFE] flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-[#534AB7]">
                      {empresa.nome
                        .split(" ")
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1A1A] leading-snug truncate">
                      {empresa.nome}
                    </p>
                    <p className="text-[11px] text-[#888]">{empresa.setor}</p>
                  </div>
                </div>

                {/* Score bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-[#888]">Score de Governança</span>
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: scoreColor(empresa.score) }}
                    >
                      {empresa.score}/100
                    </span>
                  </div>
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ background: scoreBg(empresa.score) }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${empresa.score}%`,
                        background: scoreColor(empresa.score),
                      }}
                    />
                  </div>
                </div>

                {/* Footer meta */}
                <div className="flex items-center justify-between pt-3 border-t border-[#F0F0F8] text-[10px] text-[#888]">
                  <div className="flex items-center gap-1">
                    <Layers size={10} />
                    <span>
                      {empresa.projetos} projeto{empresa.projetos !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={10} />
                    <span>{empresa.ultimaAtividade}</span>
                  </div>
                </div>
              </div>
            </Card>
            </Link>
          ))}

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="col-span-3 py-12 text-center text-xs text-[#888]">
              Nenhuma empresa encontrada para &ldquo;{search}&rdquo;
            </div>
          )}
        </div>
      </div>
    </>
  )
}
