"use client"
import { useState } from "react"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Search, MoreHorizontal } from "lucide-react"

const operadores = [
  {
    id: 1,
    nome: "Helena Costa",
    email: "helena@gonext.com.br",
    iniciais: "HC",
    role: "Admin",
    status: "ativo",
    ultimoAcesso: "agora",
  },
  {
    id: 2,
    nome: "Lucas Mendes",
    email: "lucas@gonext.com.br",
    iniciais: "LM",
    role: "Operador",
    status: "ativo",
    ultimoAcesso: "2h atrás",
  },
  {
    id: 3,
    nome: "Ana Paula Silva",
    email: "ana@gonext.com.br",
    iniciais: "AP",
    role: "Operador",
    status: "ativo",
    ultimoAcesso: "ontem",
  },
  {
    id: 4,
    nome: "Rafael Torres",
    email: "rafael@gonext.com.br",
    iniciais: "RT",
    role: "Visualizador",
    status: "inativo",
    ultimoAcesso: "15 dias atrás",
  },
  {
    id: 5,
    nome: "Beatriz Almeida",
    email: "beatriz@gonext.com.br",
    iniciais: "BA",
    role: "Operador",
    status: "ativo",
    ultimoAcesso: "3h atrás",
  },
  {
    id: 6,
    nome: "Paulo Carvalho",
    email: "paulo@gonext.com.br",
    iniciais: "PC",
    role: "Operador",
    status: "ativo",
    ultimoAcesso: "hoje",
  },
]

const roleVariant: Record<string, "default" | "green" | "amber" | "blue" | "gray"> = {
  Admin: "default",
  Operador: "blue",
  Visualizador: "gray",
}

export default function OperadoresPage() {
  const [search, setSearch] = useState("")

  const filtered = operadores.filter(
    (o) =>
      o.nome.toLowerCase().includes(search.toLowerCase()) ||
      o.email.toLowerCase().includes(search.toLowerCase()) ||
      o.role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Topbar
        title="Operadores Backoffice"
        breadcrumb="Operadores"
        actions={
          <Button size="sm">
            <Plus size={13} /> Novo Operador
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
              placeholder="Buscar operador, e-mail ou perfil..."
              className="pl-8 h-8 text-xs border-[#E5E5EE] bg-white w-72"
            />
          </div>
          <p className="text-xs text-[#888]">
            {filtered.filter((o) => o.status === "ativo").length} ativo
            {filtered.filter((o) => o.status === "ativo").length !== 1 ? "s" : ""} ·{" "}
            {filtered.length} total
          </p>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#F8F8FC] border-b border-[#EEEEEE]">
                  {["Usuário", "E-mail", "Perfil", "Status", "Último acesso", ""].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-2.5 text-[10px] font-bold text-[#888] uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((op, i) => (
                  <tr
                    key={op.id}
                    className={`border-b border-[#F5F5F8] hover:bg-[#FAFAFA] group ${
                      i % 2 !== 0 ? "bg-[#FAFAFA]" : ""
                    }`}
                  >
                    {/* Usuário */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                          <span className="text-[9px] font-bold text-[#534AB7]">{op.iniciais}</span>
                        </div>
                        <span className="font-semibold text-[#1A1A1A]">{op.nome}</span>
                      </div>
                    </td>

                    {/* E-mail */}
                    <td className="px-4 py-3 text-[#555] font-mono">{op.email}</td>

                    {/* Perfil */}
                    <td className="px-4 py-3">
                      <Badge variant={roleVariant[op.role] ?? "gray"}>{op.role}</Badge>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <div
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            op.status === "ativo" ? "bg-[#639922]" : "bg-[#B4B2A9]"
                          }`}
                        />
                        <span className={op.status === "ativo" ? "text-[#3B6D11]" : "text-[#888780]"}>
                          {op.status === "ativo" ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                    </td>

                    {/* Último acesso */}
                    <td className="px-4 py-3 text-[#888]">{op.ultimoAcesso}</td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-[#EEEEEE] text-[#888] hover:text-[#333]">
                        <MoreHorizontal size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="py-10 text-center text-xs text-[#888]">
                Nenhum operador encontrado para &ldquo;{search}&rdquo;
              </div>
            )}
          </div>
        </Card>
      </div>
    </>
  )
}
