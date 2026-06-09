"use client"
import { useState } from "react"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { Separator } from "@/components/ui/separator"
import { Tag, Plus, GripVertical, X, Eye, Send } from "lucide-react"

const temas = [
  {
    nome: "ESG", peso: 3,
    subtemas: [
      { nome: "Social", peso: 2, perguntas: 1 },
      { nome: "Ambiental", peso: 2, perguntas: 0 },
      { nome: "Governança Corporativa", peso: 3, perguntas: 0 },
    ],
  },
]

const levelColors: Record<string, string> = {
  "0": "bg-[#F1EFE8] text-[#444441]",
  "1": "bg-[#E1F5EE] text-[#0F6E56]",
  "2": "bg-[#FAEEDA] text-[#854F0B]",
  "3": "bg-[#EEEDFE] text-[#534AB7]",
}
const levelLabels: Record<string, string> = {
  "0": "Não existe", "1": "Inicial", "2": "Em desenvolvimento", "3": "Consolidado",
}

export default function EditorPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activeSubtema, setActiveSubtema] = useState("")

  return (
    <>
      <Topbar
        title="Diagnóstico ESG — Família e Negócio"
        breadcrumb="Indicadores › Diagnóstico ESG"
        actions={
          <>
            <Badge variant="gray" className="text-[11px] px-2.5 py-1">Rascunho</Badge>
            <Button variant="secondary" size="sm"><Eye size={13} /> Pré-visualizar</Button>
            <Button size="sm"><Send size={13} /> Publicar</Button>
          </>
        }
      />
      <div className="flex flex-1 overflow-hidden">
        {/* Tree */}
        <aside className="w-44 bg-white border-r border-[#EEEEEE] flex flex-col p-3 overflow-y-auto shrink-0">
          <p className="text-[9px] font-bold text-[#AAAAAA] uppercase tracking-wider mb-2">Estrutura</p>
          {temas.map((t) => (
            <div key={t.nome}>
              <div className="flex items-center gap-1.5 px-1.5 py-1 rounded text-xs font-semibold text-[#2C2B7A] bg-[#EEEDFE]">
                <Tag size={11} /> {t.nome}
              </div>
              <div className="pl-3 mt-0.5 space-y-0.5">
                {t.subtemas.map((s) => (
                  <div
                    key={s.nome}
                    onClick={() => { setActiveSubtema(s.nome); setDrawerOpen(true) }}
                    className={`text-[11px] px-1.5 py-1 rounded cursor-pointer transition-colors ${activeSubtema === s.nome && drawerOpen ? "bg-[#EEEDFE] text-[#2C2B7A] font-semibold" : "text-[#777] hover:bg-[#F5F5FA]"}`}
                  >
                    ↳ {s.nome}
                  </div>
                ))}
              </div>
              <button className="flex items-center gap-1 text-[11px] text-[#AAAAAA] hover:text-[#534AB7] px-1.5 py-1 mt-1">
                <Plus size={10} /> Novo tema
              </button>
            </div>
          ))}
          <Separator className="my-3" />
          <p className="text-[9px] font-bold text-[#AAAAAA] uppercase tracking-wider mb-2">Informações</p>
          <div className="text-[11px] text-[#888] space-y-1 px-1">
            <div>Status: <span className="text-[#854F0B] font-semibold">Rascunho</span></div>
            <div>Temas: 1</div>
            <div>Perguntas: 1</div>
          </div>
        </aside>

        {/* Editor central */}
        <div className={`flex-1 overflow-y-auto p-4 space-y-3 transition-all ${drawerOpen ? "mr-[320px]" : ""}`}>
          {temas.map((tema) => (
            <div key={tema.nome} className="bg-white border border-[#E0E0E8] rounded-xl overflow-hidden">
              <div className="bg-[#F8F8FC] px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
                  <GripVertical size={14} className="text-[#CCC]" />
                  <Tag size={13} className="text-[#534AB7]" />
                  {tema.nome}
                </div>
                <div className="flex items-center gap-2 text-xs text-[#888]">
                  <span className="bg-[#EEEDFE] text-[#534AB7] text-[11px] font-semibold px-2 py-0.5 rounded-full">Peso {tema.peso}</span>
                  <span>1 pergunta</span>
                </div>
              </div>
              <div className="p-4 space-y-2">
                {tema.subtemas.map((sub) => (
                  <div
                    key={sub.nome}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg border ${activeSubtema === sub.nome && drawerOpen ? "bg-[#F0EFFE] border-[#AFA9EC]" : "bg-[#F8F8FC] border-[#EEEEEE]"}`}
                  >
                    <div className="flex items-center gap-2">
                      <GripVertical size={12} className="text-[#CCC]" />
                      <div>
                        <p className="text-xs font-semibold text-[#1A1A1A]">{sub.nome}</p>
                        <p className="text-[10px] text-[#888]">Peso {sub.peso} · {sub.perguntas} pergunta{sub.perguntas !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => { setActiveSubtema(sub.nome); setDrawerOpen(true) }}
                      className="flex items-center gap-1 text-[11px] px-2 py-1 rounded border border-[#D5D5E0] bg-white hover:bg-[#EEEDFE] hover:text-[#534AB7] hover:border-[#AFA9EC] transition-colors"
                    >
                      <Plus size={10} /> Pergunta
                    </button>
                  </div>
                ))}
                <button className="flex items-center gap-1.5 text-[11px] text-[#AAAAAA] border border-dashed border-[#D5D5E0] px-3 py-1.5 rounded-md hover:text-[#534AB7] hover:border-[#AFA9EC] hover:bg-[#EEEDFE] transition-colors mt-1">
                  <Plus size={10} /> Novo subtema
                </button>
              </div>
            </div>
          ))}
          <button className="w-full flex items-center justify-center gap-2 text-xs text-[#AAAAAA] border border-dashed border-[#D5D5E0] py-2.5 rounded-xl hover:text-[#534AB7] hover:border-[#AFA9EC] hover:bg-[#EEEDFE] transition-colors bg-[#FAFAFA]">
            <Plus size={12} /> Adicionar tema
          </button>
        </div>

        {/* Drawer */}
        {drawerOpen && (
          <div className="fixed right-0 top-0 h-screen w-80 bg-white border-l border-[#E0E0E8] flex flex-col z-30 shadow-lg">
            <div className="px-4 py-3 border-b border-[#EEEEEE] flex items-center justify-between shrink-0">
              <div>
                <p className="text-sm font-semibold text-[#1A1A1A]">Nova pergunta</p>
                <p className="text-[11px] text-[#888]">ESG › {activeSubtema}</p>
              </div>
              <button onClick={() => setDrawerOpen(false)} className="text-[#AAA] hover:text-[#333] transition-colors">
                <X size={15} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#555]">Texto da pergunta *</label>
                <textarea
                  className="w-full h-16 text-xs border border-[#D5D5E0] rounded-md px-3 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-[#7F77DD] text-[#333]"
                  defaultValue="A empresa possui políticas formais de impacto social?"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#555]">Descrição <span className="font-normal text-[#AAA]">(opcional)</span></label>
                <Input placeholder="Contexto para o respondente..." />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#555] block mb-2">Escala de avaliação (0–3)</label>
                <Accordion type="single" collapsible defaultValue="0">
                  {["0", "1", "2", "3"].map((lvl) => (
                    <AccordionItem key={lvl} value={lvl}>
                      <AccordionTrigger>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full mr-2 ${levelColors[lvl]}`}>Nível {lvl}</span>
                        {levelLabels[lvl]}
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold text-[#555]">Descrição *</label>
                            <Input placeholder="O que caracteriza este nível..." defaultValue={lvl === "0" ? "Nenhuma política formalizada." : ""} />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-semibold text-[#555]">Detalhamento <span className="font-normal text-[#AAA]">(opcional)</span></label>
                            <Input placeholder="Complemento..." />
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>
            <div className="p-3 border-t border-[#EEEEEE] flex justify-end gap-2 shrink-0">
              <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>Cancelar</Button>
              <Button size="sm">Salvar pergunta</Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
