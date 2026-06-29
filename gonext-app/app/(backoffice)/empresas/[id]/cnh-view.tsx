"use client"
import { useState, useMemo } from "react"
import brasilMap from "@svg-maps/brazil"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { useToast } from "@/components/ui/toast"
import {
  PageTabs as Tabs, PageTabsList as TabsList, PageTabsTrigger as TabsTrigger, PageTabsContent as TabsContent,
} from "@/components/ui/page-tabs"
import {
  MapPin, Building2, CheckCircle2, Clock, AlertTriangle, XCircle,
  ChevronRight, ChevronLeft, Upload, Eye, Download, RotateCcw, Users, BarChart2,
  CalendarDays, Trophy, Filter, ArrowUpRight, FileCheck, FileClock,
  FileX, FileWarning, Search, X, History, MessageSquare, Star,
  FolderOpen, Briefcase, LayoutGrid, UserCircle, FileText, UserPlus,
  Video, Phone, Mail, Plus, Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"

// ─── Types ───────────────────────────────────────────────────────────────────

type CnhStatus = "nao_iniciado" | "em_andamento" | "aguardando_validacao" | "concluido" | "com_pendencias"

type EvidenciaStatus = "nao_enviado" | "enviado" | "em_analise" | "aprovado" | "reprovado" | "solicitar_correcao"

type EvidenciaHistorico = {
  versao: number
  data: string
  status: EvidenciaStatus
  comentario?: string
  autor: string
}

type ChecklistItem = {
  id: string
  nome: string
  categoria: "obrigatorio" | "complementar"
  status: EvidenciaStatus
  responsavel: string
  prazo: string
  dataEnvio?: string
  versao: number
  comentario?: string
  motivoReprovar?: string
  historico: EvidenciaHistorico[]
}

type CnhUnidade = {
  id: string
  nome: string
  cidade: string
  uf: string
  regiao: "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul"
  status: CnhStatus
  gerente: string
  aderencia: number
  prazoFim: string
  checklist: ChecklistItem[]
}

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<CnhStatus, { label: string; cor: string; bg: string; borderColor: string; badgeClass: string }> = {
  nao_iniciado:        { label: "Não iniciado",        cor: "#6B7280", bg: "#F3F4F6", borderColor: "#D1D5DB", badgeClass: "bg-gray-100 text-gray-600 border border-gray-200" },
  em_andamento:        { label: "Em andamento",        cor: "#003D66", bg: "#EFF5FA", borderColor: "#C5D8E8", badgeClass: "bg-blue-50 text-blue-700 border border-blue-200" },
  aguardando_validacao:{ label: "Aguardando validação",cor: "#D97706", bg: "#FFFBEB", borderColor: "#FDE68A", badgeClass: "bg-amber-50 text-amber-700 border border-amber-200" },
  concluido:           { label: "Concluído",           cor: "#3D9B5A", bg: "#F0FBF4", borderColor: "#BBF7D0", badgeClass: "bg-green-50 text-green-700 border border-green-200" },
  com_pendencias:      { label: "Com pendências",      cor: "#DC2626", bg: "#FEF2F2", borderColor: "#FECACA", badgeClass: "bg-red-50 text-red-700 border border-red-200" },
}

const EVIDENCIA_CONFIG: Record<EvidenciaStatus, { label: string; icon: React.ReactNode; cor: string; bg: string }> = {
  nao_enviado:       { label: "Não enviado",       icon: <Clock size={11} />,       cor: "#6B7280", bg: "#F3F4F6" },
  enviado:           { label: "Enviado",           icon: <Upload size={11} />,      cor: "#003D66", bg: "#EFF5FA" },
  em_analise:        { label: "Em análise",        icon: <FileClock size={11} />,   cor: "#D97706", bg: "#FFFBEB" },
  aprovado:          { label: "Aprovado",          icon: <CheckCircle2 size={11} />,cor: "#3D9B5A", bg: "#F0FBF4" },
  reprovado:         { label: "Reprovado",         icon: <XCircle size={11} />,     cor: "#DC2626", bg: "#FEF2F2" },
  solicitar_correcao:{ label: "Solicitar correção",icon: <AlertTriangle size={11} />,cor: "#EA580C", bg: "#FFF7ED" },
}

// ─── Checklist template ───────────────────────────────────────────────────────

const CHECKLIST_TEMPLATE = [
  { id: "ata",         nome: "Ata de Conselho",              categoria: "obrigatorio"  as const },
  { id: "org",         nome: "Organograma Corporativo",      categoria: "obrigatorio"  as const },
  { id: "pdi",         nome: "PDI — Plano de Desenvolvimento Individual", categoria: "obrigatorio" as const },
  { id: "const",       nome: "Constituição de Conselhos",    categoria: "obrigatorio"  as const },
  { id: "reg",         nome: "Regimento Interno",            categoria: "obrigatorio"  as const },
  { id: "pol",         nome: "Políticas Corporativas",       categoria: "obrigatorio"  as const },
  { id: "etica",       nome: "Código de Ética",              categoria: "complementar" as const },
  { id: "alcadas",     nome: "Manual de Alçadas",            categoria: "complementar" as const },
  { id: "compliance",  nome: "Relatório de Compliance",      categoria: "complementar" as const },
]

function gerarChecklist(status: CnhStatus, uid: string): ChecklistItem[] {
  const seed = uid.charCodeAt(uid.length - 1) % 10
  return CHECKLIST_TEMPLATE.map((t, i) => {
    let evStatus: EvidenciaStatus
    if (status === "concluido") {
      evStatus = "aprovado"
    } else if (status === "nao_iniciado") {
      evStatus = "nao_enviado"
    } else if (status === "aguardando_validacao") {
      evStatus = i < 5 ? "em_analise" : i < 7 ? "aprovado" : "nao_enviado"
    } else if (status === "com_pendencias") {
      const cycle: EvidenciaStatus[] = ["aprovado","aprovado","reprovado","solicitar_correcao","enviado","aprovado","nao_enviado","reprovado","aprovado"]
      evStatus = cycle[(i + seed) % cycle.length]
    } else { // em_andamento
      const cycle: EvidenciaStatus[] = ["aprovado","aprovado","em_analise","enviado","nao_enviado","aprovado","em_analise","nao_enviado","nao_enviado"]
      evStatus = cycle[(i + seed) % cycle.length]
    }

    const histCount = evStatus === "aprovado" ? 2 : evStatus === "reprovado" ? 2 : evStatus === "enviado" ? 1 : 0
    const historico: EvidenciaHistorico[] = []
    if (histCount >= 1) historico.push({ versao: 1, data: "10/03/2026", status: "enviado", autor: "Responsável Unidade" })
    if (histCount >= 2) historico.push({ versao: 2, data: "15/03/2026", status: evStatus === "aprovado" ? "aprovado" : "reprovado", comentario: evStatus === "reprovado" ? "Documento incompleto — faltam assinaturas." : undefined, autor: "GoNext Backoffice" })

    return {
      id: `${uid}-${t.id}`,
      nome: t.nome,
      categoria: t.categoria,
      status: evStatus,
      responsavel: "Gerente Administrativo",
      prazo: "30/06/2026",
      dataEnvio: evStatus !== "nao_enviado" ? "10/03/2026" : undefined,
      versao: histCount,
      comentario: evStatus === "reprovado" ? "Documento incompleto — faltam assinaturas dos conselheiros." : evStatus === "solicitar_correcao" ? "Atualizar com data da última reunião." : undefined,
      motivoReprovar: evStatus === "reprovado" ? "Assinaturas ausentes" : undefined,
      historico,
    }
  })
}

// ─── 64 Units data ────────────────────────────────────────────────────────────

const UNIDADES_RAW: { id: string; nome: string; cidade: string; uf: string; regiao: CnhUnidade["regiao"]; status: CnhStatus; gerente: string; aderencia: number; prazoFim: string }[] = [
  // SP — 14
  { id:"sp01", nome:"SP-01 Matriz São Paulo",         cidade:"São Paulo",            uf:"SP", regiao:"Sudeste", status:"concluido",            gerente:"Carlos Matos",      aderencia:96, prazoFim:"30/06/2026" },
  { id:"sp02", nome:"SP-02 São Paulo Zona Leste",     cidade:"São Paulo",            uf:"SP", regiao:"Sudeste", status:"concluido",            gerente:"Fernanda Ramos",    aderencia:94, prazoFim:"30/06/2026" },
  { id:"sp03", nome:"SP-03 São Paulo ABC",            cidade:"Santo André",          uf:"SP", regiao:"Sudeste", status:"aguardando_validacao", gerente:"Rodrigo Lima",      aderencia:72, prazoFim:"30/06/2026" },
  { id:"sp04", nome:"SP-04 Campinas",                 cidade:"Campinas",             uf:"SP", regiao:"Sudeste", status:"em_andamento",         gerente:"Mariana Souza",     aderencia:58, prazoFim:"30/07/2026" },
  { id:"sp05", nome:"SP-05 Ribeirão Preto",           cidade:"Ribeirão Preto",       uf:"SP", regiao:"Sudeste", status:"em_andamento",         gerente:"Paulo Ferreira",    aderencia:50, prazoFim:"30/07/2026" },
  { id:"sp06", nome:"SP-06 Sorocaba",                 cidade:"Sorocaba",             uf:"SP", regiao:"Sudeste", status:"aguardando_validacao", gerente:"Claudia Neves",     aderencia:78, prazoFim:"30/06/2026" },
  { id:"sp07", nome:"SP-07 Bauru",                    cidade:"Bauru",                uf:"SP", regiao:"Sudeste", status:"em_andamento",         gerente:"Thiago Pereira",    aderencia:44, prazoFim:"31/08/2026" },
  { id:"sp08", nome:"SP-08 São José dos Campos",      cidade:"São José dos Campos",  uf:"SP", regiao:"Sudeste", status:"em_andamento",         gerente:"Beatriz Costa",     aderencia:40, prazoFim:"31/08/2026" },
  { id:"sp09", nome:"SP-09 Presidente Prudente",      cidade:"Presidente Prudente",  uf:"SP", regiao:"Sudeste", status:"nao_iniciado",         gerente:"André Alves",       aderencia:0,  prazoFim:"30/09/2026" },
  { id:"sp10", nome:"SP-10 Araçatuba",                cidade:"Araçatuba",            uf:"SP", regiao:"Sudeste", status:"nao_iniciado",         gerente:"Juliana Martins",   aderencia:0,  prazoFim:"30/09/2026" },
  { id:"sp11", nome:"SP-11 Piracicaba",               cidade:"Piracicaba",           uf:"SP", regiao:"Sudeste", status:"com_pendencias",       gerente:"Roberto Farias",    aderencia:33, prazoFim:"30/06/2026" },
  { id:"sp12", nome:"SP-12 Marília",                  cidade:"Marília",              uf:"SP", regiao:"Sudeste", status:"em_andamento",         gerente:"Simone Castro",     aderencia:38, prazoFim:"31/08/2026" },
  { id:"sp13", nome:"SP-13 Jundiaí",                  cidade:"Jundiaí",              uf:"SP", regiao:"Sudeste", status:"concluido",            gerente:"Eduardo Santos",    aderencia:100, prazoFim:"30/06/2026" },
  { id:"sp14", nome:"SP-14 Santos",                   cidade:"Santos",               uf:"SP", regiao:"Sudeste", status:"com_pendencias",       gerente:"Letícia Moura",     aderencia:28, prazoFim:"30/06/2026" },
  // MG — 7
  { id:"mg01", nome:"MG-01 Belo Horizonte",           cidade:"Belo Horizonte",       uf:"MG", regiao:"Sudeste", status:"concluido",            gerente:"Ana Carvalho",      aderencia:98, prazoFim:"30/06/2026" },
  { id:"mg02", nome:"MG-02 Uberlândia",               cidade:"Uberlândia",           uf:"MG", regiao:"Sudeste", status:"concluido",            gerente:"Gustavo Pires",     aderencia:92, prazoFim:"30/06/2026" },
  { id:"mg03", nome:"MG-03 Contagem",                 cidade:"Contagem",             uf:"MG", regiao:"Sudeste", status:"aguardando_validacao", gerente:"Camila Rocha",      aderencia:80, prazoFim:"30/06/2026" },
  { id:"mg04", nome:"MG-04 Juiz de Fora",             cidade:"Juiz de Fora",         uf:"MG", regiao:"Sudeste", status:"em_andamento",         gerente:"Rafael Gonçalves",  aderencia:52, prazoFim:"31/07/2026" },
  { id:"mg05", nome:"MG-05 Montes Claros",            cidade:"Montes Claros",        uf:"MG", regiao:"Sudeste", status:"em_andamento",         gerente:"Patrícia Lima",     aderencia:45, prazoFim:"31/07/2026" },
  { id:"mg06", nome:"MG-06 Uberaba",                  cidade:"Uberaba",              uf:"MG", regiao:"Sudeste", status:"nao_iniciado",         gerente:"Henrique Dias",     aderencia:0,  prazoFim:"30/09/2026" },
  { id:"mg07", nome:"MG-07 Governador Valadares",     cidade:"Gov. Valadares",       uf:"MG", regiao:"Sudeste", status:"com_pendencias",       gerente:"Vanessa Torres",    aderencia:22, prazoFim:"30/06/2026" },
  // RS — 6
  { id:"rs01", nome:"RS-01 Porto Alegre",             cidade:"Porto Alegre",         uf:"RS", regiao:"Sul",     status:"concluido",            gerente:"Marcelo Hoffmann",  aderencia:100, prazoFim:"30/06/2026" },
  { id:"rs02", nome:"RS-02 Caxias do Sul",            cidade:"Caxias do Sul",        uf:"RS", regiao:"Sul",     status:"concluido",            gerente:"Sandra Brauer",     aderencia:95, prazoFim:"30/06/2026" },
  { id:"rs03", nome:"RS-03 Pelotas",                  cidade:"Pelotas",              uf:"RS", regiao:"Sul",     status:"aguardando_validacao", gerente:"Fábio Mendes",      aderencia:74, prazoFim:"30/06/2026" },
  { id:"rs04", nome:"RS-04 Santa Maria",              cidade:"Santa Maria",          uf:"RS", regiao:"Sul",     status:"em_andamento",         gerente:"Tatiane Krause",    aderencia:48, prazoFim:"31/07/2026" },
  { id:"rs05", nome:"RS-05 Passo Fundo",              cidade:"Passo Fundo",          uf:"RS", regiao:"Sul",     status:"em_andamento",         gerente:"Jorge Fischer",     aderencia:42, prazoFim:"31/07/2026" },
  { id:"rs06", nome:"RS-06 Novo Hamburgo",            cidade:"Novo Hamburgo",        uf:"RS", regiao:"Sul",     status:"nao_iniciado",         gerente:"Carine Müller",     aderencia:0,  prazoFim:"30/09/2026" },
  // PR — 6
  { id:"pr01", nome:"PR-01 Curitiba",                 cidade:"Curitiba",             uf:"PR", regiao:"Sul",     status:"concluido",            gerente:"Diego Siqueira",    aderencia:98, prazoFim:"30/06/2026" },
  { id:"pr02", nome:"PR-02 Londrina",                 cidade:"Londrina",             uf:"PR", regiao:"Sul",     status:"aguardando_validacao", gerente:"Amanda Vieira",     aderencia:76, prazoFim:"30/06/2026" },
  { id:"pr03", nome:"PR-03 Maringá",                  cidade:"Maringá",              uf:"PR", regiao:"Sul",     status:"em_andamento",         gerente:"Leandro Borges",    aderencia:55, prazoFim:"31/07/2026" },
  { id:"pr04", nome:"PR-04 Ponta Grossa",             cidade:"Ponta Grossa",         uf:"PR", regiao:"Sul",     status:"em_andamento",         gerente:"Renata Corrêa",     aderencia:47, prazoFim:"31/07/2026" },
  { id:"pr05", nome:"PR-05 Cascavel",                 cidade:"Cascavel",             uf:"PR", regiao:"Sul",     status:"com_pendencias",       gerente:"Igor Nascimento",   aderencia:25, prazoFim:"30/06/2026" },
  { id:"pr06", nome:"PR-06 Foz do Iguaçu",           cidade:"Foz do Iguaçu",        uf:"PR", regiao:"Sul",     status:"nao_iniciado",         gerente:"Luciana Campos",    aderencia:0,  prazoFim:"30/09/2026" },
  // RJ — 5
  { id:"rj01", nome:"RJ-01 Rio de Janeiro",           cidade:"Rio de Janeiro",       uf:"RJ", regiao:"Sudeste", status:"concluido",            gerente:"Felipe Azevedo",    aderencia:94, prazoFim:"30/06/2026" },
  { id:"rj02", nome:"RJ-02 Niterói",                  cidade:"Niterói",              uf:"RJ", regiao:"Sudeste", status:"aguardando_validacao", gerente:"Aline Ribeiro",     aderencia:70, prazoFim:"30/06/2026" },
  { id:"rj03", nome:"RJ-03 Nova Iguaçu",              cidade:"Nova Iguaçu",          uf:"RJ", regiao:"Sudeste", status:"em_andamento",         gerente:"Marcos Duarte",     aderencia:38, prazoFim:"31/08/2026" },
  { id:"rj04", nome:"RJ-04 Campos dos Goytacazes",   cidade:"Campos",               uf:"RJ", regiao:"Sudeste", status:"em_andamento",         gerente:"Priscila Tavares",  aderencia:35, prazoFim:"31/08/2026" },
  { id:"rj05", nome:"RJ-05 Volta Redonda",            cidade:"Volta Redonda",        uf:"RJ", regiao:"Sudeste", status:"com_pendencias",       gerente:"Nelson Cardoso",    aderencia:18, prazoFim:"30/06/2026" },
  // SC — 4
  { id:"sc01", nome:"SC-01 Florianópolis",            cidade:"Florianópolis",        uf:"SC", regiao:"Sul",     status:"concluido",            gerente:"Mônica Weiß",       aderencia:100, prazoFim:"30/06/2026" },
  { id:"sc02", nome:"SC-02 Joinville",                cidade:"Joinville",            uf:"SC", regiao:"Sul",     status:"aguardando_validacao", gerente:"Cristiano Lange",   aderencia:68, prazoFim:"30/06/2026" },
  { id:"sc03", nome:"SC-03 Blumenau",                 cidade:"Blumenau",             uf:"SC", regiao:"Sul",     status:"em_andamento",         gerente:"Daniela Klein",     aderencia:50, prazoFim:"31/07/2026" },
  { id:"sc04", nome:"SC-04 Criciúma",                 cidade:"Criciúma",             uf:"SC", regiao:"Sul",     status:"em_andamento",         gerente:"Augusto Scherer",   aderencia:40, prazoFim:"31/07/2026" },
  // GO — 4
  { id:"go01", nome:"GO-01 Goiânia",                  cidade:"Goiânia",              uf:"GO", regiao:"Centro-Oeste", status:"concluido",       gerente:"Tânia Oliveira",    aderencia:92, prazoFim:"30/06/2026" },
  { id:"go02", nome:"GO-02 Aparecida de Goiânia",    cidade:"Aparecida de Goiânia", uf:"GO", regiao:"Centro-Oeste", status:"aguardando_validacao", gerente:"Fausto Leão", aderencia:65, prazoFim:"30/06/2026" },
  { id:"go03", nome:"GO-03 Anápolis",                 cidade:"Anápolis",             uf:"GO", regiao:"Centro-Oeste", status:"em_andamento",    gerente:"Rosana Guimarães",  aderencia:44, prazoFim:"31/07/2026" },
  { id:"go04", nome:"GO-04 Rio Verde",                cidade:"Rio Verde",            uf:"GO", regiao:"Centro-Oeste", status:"em_andamento",    gerente:"Élcio Monteiro",    aderencia:40, prazoFim:"31/08/2026" },
  // BA — 4
  { id:"ba01", nome:"BA-01 Salvador",                 cidade:"Salvador",             uf:"BA", regiao:"Nordeste", status:"concluido",           gerente:"Lúcia Andrade",     aderencia:90, prazoFim:"30/06/2026" },
  { id:"ba02", nome:"BA-02 Feira de Santana",         cidade:"Feira de Santana",     uf:"BA", regiao:"Nordeste", status:"em_andamento",        gerente:"Omar Sampaio",      aderencia:48, prazoFim:"31/07/2026" },
  { id:"ba03", nome:"BA-03 Vitória da Conquista",     cidade:"Vitória da Conquista", uf:"BA", regiao:"Nordeste", status:"nao_iniciado",        gerente:"Neuza Pinto",       aderencia:0,  prazoFim:"30/09/2026" },
  { id:"ba04", nome:"BA-04 Barreiras",                cidade:"Barreiras",            uf:"BA", regiao:"Nordeste", status:"em_andamento",        gerente:"Sandro Freitas",    aderencia:35, prazoFim:"31/08/2026" },
  // MT — 3
  { id:"mt01", nome:"MT-01 Cuiabá",                   cidade:"Cuiabá",               uf:"MT", regiao:"Centro-Oeste", status:"aguardando_validacao", gerente:"Valdir Chaves", aderencia:82, prazoFim:"30/06/2026" },
  { id:"mt02", nome:"MT-02 Várzea Grande",            cidade:"Várzea Grande",        uf:"MT", regiao:"Centro-Oeste", status:"em_andamento",    gerente:"Sueli Dias",        aderencia:52, prazoFim:"31/07/2026" },
  { id:"mt03", nome:"MT-03 Rondonópolis",             cidade:"Rondonópolis",         uf:"MT", regiao:"Centro-Oeste", status:"em_andamento",    gerente:"Cláudia Ramos",     aderencia:38, prazoFim:"31/08/2026" },
  // MS — 2
  { id:"ms01", nome:"MS-01 Campo Grande",             cidade:"Campo Grande",         uf:"MS", regiao:"Centro-Oeste", status:"aguardando_validacao", gerente:"Wellington Costa", aderencia:70, prazoFim:"30/06/2026" },
  { id:"ms02", nome:"MS-02 Dourados",                 cidade:"Dourados",             uf:"MS", regiao:"Centro-Oeste", status:"em_andamento",    gerente:"Elaine Barros",     aderencia:45, prazoFim:"31/07/2026" },
  // ES — 2
  { id:"es01", nome:"ES-01 Vitória",                  cidade:"Vitória",              uf:"ES", regiao:"Sudeste", status:"aguardando_validacao", gerente:"Bruno Marchesi",    aderencia:75, prazoFim:"30/06/2026" },
  { id:"es02", nome:"ES-02 Serra",                    cidade:"Serra",                uf:"ES", regiao:"Sudeste", status:"em_andamento",         gerente:"Narla Santos",      aderencia:42, prazoFim:"31/07/2026" },
  // DF — 2
  { id:"df01", nome:"DF-01 Brasília Centro",          cidade:"Brasília",             uf:"DF", regiao:"Centro-Oeste", status:"aguardando_validacao", gerente:"Artur Pacheco", aderencia:80, prazoFim:"30/06/2026" },
  { id:"df02", nome:"DF-02 Brasília Plano Piloto",    cidade:"Brasília",             uf:"DF", regiao:"Centro-Oeste", status:"em_andamento",    gerente:"Iara Bastos",       aderencia:55, prazoFim:"31/07/2026" },
  // CE — 1
  { id:"ce01", nome:"CE-01 Fortaleza",                cidade:"Fortaleza",            uf:"CE", regiao:"Nordeste", status:"em_andamento",        gerente:"Antônio Medeiros",  aderencia:48, prazoFim:"31/07/2026" },
  // PE — 1
  { id:"pe01", nome:"PE-01 Recife",                   cidade:"Recife",               uf:"PE", regiao:"Nordeste", status:"em_andamento",        gerente:"Débora Cavalcanti", aderencia:40, prazoFim:"31/08/2026" },
  // PA — 1
  { id:"pa01", nome:"PA-01 Belém",                    cidade:"Belém",                uf:"PA", regiao:"Norte",   status:"nao_iniciado",         gerente:"Cláudio Mendes",    aderencia:0,  prazoFim:"30/09/2026" },
  // AM — 1
  { id:"am01", nome:"AM-01 Manaus",                   cidade:"Manaus",               uf:"AM", regiao:"Norte",   status:"nao_iniciado",         gerente:"Álvaro Figueiredo", aderencia:0,  prazoFim:"30/09/2026" },
  // RO — 1
  { id:"ro01", nome:"RO-01 Porto Velho",              cidade:"Porto Velho",          uf:"RO", regiao:"Norte",   status:"nao_iniciado",         gerente:"Solange Barros",    aderencia:0,  prazoFim:"30/09/2026" },
]

export const cnhUnidades: CnhUnidade[] = UNIDADES_RAW.map(u => ({
  ...u,
  checklist: gerarChecklist(u.status, u.id),
}))

// ─── State centroids in the brasilMap 0 0 613 639 viewBox ────────────────────

const STATE_CENTROIDS: Record<string, [number, number]> = {
  ac:  [65,  430], al:  [585, 360], am:  [180, 270], ap:  [490, 128],
  ba:  [525, 395], ce:  [568, 262], df:  [458, 455], es:  [572, 498],
  go:  [438, 448], ma:  [507, 245], mg:  [507, 480], ms:  [393, 525],
  mt:  [352, 385], pa:  [428, 215], pb:  [600, 298], pe:  [568, 328],
  pi:  [538, 290], pr:  [435, 568], rj:  [548, 535], rn:  [596, 272],
  ro:  [242, 390], rr:  [288, 148], rs:  [425, 615], sc:  [460, 590],
  se:  [586, 368], sp:  [488, 535], to:  [488, 350],
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function dominantStatus(units: CnhUnidade[]): CnhStatus {
  if (units.some(u => u.status === "com_pendencias")) return "com_pendencias"
  if (units.some(u => u.status === "aguardando_validacao")) return "aguardando_validacao"
  if (units.some(u => u.status === "em_andamento")) return "em_andamento"
  if (units.some(u => u.status === "nao_iniciado")) return "nao_iniciado"
  return "concluido"
}

// ─── Brazil Map Component ─────────────────────────────────────────────────────

function BrazilMap({
  unidades,
  selectedUf,
  onSelectUf,
}: {
  unidades: CnhUnidade[]
  selectedUf: string | null
  onSelectUf: (uf: string | null) => void
}) {
  const byUf = useMemo(() => {
    const map = new Map<string, CnhUnidade[]>()
    for (const u of unidades) {
      const key = u.uf.toLowerCase()
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(u)
    }
    return map
  }, [unidades])

  return (
    <svg viewBox={brasilMap.viewBox} className="w-full h-auto">
      {brasilMap.locations.map((loc) => {
        const units = byUf.get(loc.id) ?? []
        const isSelected = selectedUf?.toLowerCase() === loc.id
        const hasUnits = units.length > 0
        const ds = hasUnits ? dominantStatus(units) : null
        const fill = hasUnits ? STATUS_CONFIG[ds!].cor : "#E5E7EB"
        const opacity = hasUnits ? (isSelected ? 1 : 0.7) : 1

        return (
          <path
            key={loc.id}
            d={loc.path}
            fill={fill}
            fillOpacity={opacity}
            stroke={isSelected ? "#1a1a1a" : "#ffffff"}
            strokeWidth={isSelected ? 2 : 1}
            className={hasUnits ? "cursor-pointer transition-all duration-150 hover:opacity-90" : ""}
            onClick={() => hasUnits ? onSelectUf(isSelected ? null : loc.id.toUpperCase()) : null}
          >
            <title>
              {hasUnits
                ? `${loc.id.toUpperCase()} — ${units.length} unidade${units.length > 1 ? "s" : ""} · ${STATUS_CONFIG[ds!].label}`
                : loc.id.toUpperCase()}
            </title>
          </path>
        )
      })}
      {/* Unit count dots */}
      {Array.from(byUf.entries()).map(([ufKey, units]) => {
        const centroid = STATE_CENTROIDS[ufKey]
        if (!centroid) return null
        const ds = dominantStatus(units)
        const isSelected = selectedUf?.toLowerCase() === ufKey
        return (
          <g key={`dot-${ufKey}`} onClick={() => onSelectUf(isSelected ? null : ufKey.toUpperCase())} className="cursor-pointer">
            <circle
              cx={centroid[0]}
              cy={centroid[1]}
              r={units.length > 5 ? 10 : units.length > 2 ? 8 : 7}
              fill="white"
              stroke={isSelected ? "#1a1a1a" : STATUS_CONFIG[ds].cor}
              strokeWidth={isSelected ? 2 : 1.5}
              opacity={0.95}
            />
            <text
              x={centroid[0]}
              y={centroid[1] + 4}
              textAnchor="middle"
              fontSize={units.length > 9 ? 7 : 8}
              fontWeight="700"
              fill={STATUS_CONFIG[ds].cor}
            >
              {units.length}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ─── KPI Cards ────────────────────────────────────────────────────────────────

function KpiCards({ unidades }: { unidades: CnhUnidade[] }) {
  const total = unidades.length
  const concluidas = unidades.filter(u => u.status === "concluido").length
  const pendentes = unidades.filter(u => u.status === "com_pendencias").length
  const aguardando = unidades.filter(u => u.status === "aguardando_validacao").length
  const avgAderencia = Math.round(unidades.reduce((acc, u) => acc + u.aderencia, 0) / total)

  return (
    <div className="grid grid-cols-2 gap-3 mb-4">
      <Card className="p-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#F4F3FE] flex items-center justify-center shrink-0">
          <Building2 size={15} className="text-primary" />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Total de Unidades</p>
          <p className="text-lg font-bold text-foreground">{total}</p>
        </div>
      </Card>
      <Card className="p-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
          <CheckCircle2 size={15} className="text-green-600" />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Concluídas</p>
          <p className="text-lg font-bold text-green-700">{concluidas}</p>
        </div>
      </Card>
      <Card className="p-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
          <FileClock size={15} className="text-amber-600" />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Ag. Validação</p>
          <p className="text-lg font-bold text-amber-700">{aguardando}</p>
        </div>
      </Card>
      <Card className="p-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
          <AlertTriangle size={15} className="text-red-600" />
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Com Pendências</p>
          <p className="text-lg font-bold text-red-700">{pendentes}</p>
        </div>
      </Card>
      <Card className="p-3 col-span-2 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#EFF5FA] flex items-center justify-center shrink-0">
          <BarChart2 size={15} className="text-[#003D66]" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Aderência Média</p>
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold text-[#003D66]">{avgAderencia}%</p>
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#003D66] rounded-full" style={{ width: `${avgAderencia}%` }} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ─── Status Legend ────────────────────────────────────────────────────────────

function StatusLegend({ unidades, filtroStatus, onFiltroStatus }: { unidades: CnhUnidade[]; filtroStatus: CnhStatus | "todos"; onFiltroStatus: (s: CnhStatus | "todos") => void }) {
  const counts = (Object.keys(STATUS_CONFIG) as CnhStatus[]).map(s => ({
    status: s,
    count: unidades.filter(u => u.status === s).length,
  }))

  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        onClick={() => onFiltroStatus("todos")}
        className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold border transition-all ${filtroStatus === "todos" ? "bg-foreground text-background border-foreground" : "bg-background text-muted-foreground border-border hover:border-foreground/30"}`}
      >
        Todos ({unidades.length})
      </button>
      {counts.filter(c => c.count > 0).map(({ status, count }) => (
        <button
          key={status}
          onClick={() => onFiltroStatus(filtroStatus === status ? "todos" : status)}
          className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold border transition-all ${filtroStatus === status ? "ring-2 ring-offset-1" : ""}`}
          style={{
            backgroundColor: filtroStatus === status ? STATUS_CONFIG[status].cor : STATUS_CONFIG[status].bg,
            color: filtroStatus === status ? "white" : STATUS_CONFIG[status].cor,
            borderColor: STATUS_CONFIG[status].borderColor,
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: STATUS_CONFIG[status].cor }} />
          {STATUS_CONFIG[status].label} ({count})
        </button>
      ))}
    </div>
  )
}

// ─── Units List ───────────────────────────────────────────────────────────────

function UnidadesList({
  unidades,
  onSelect,
}: {
  unidades: CnhUnidade[]
  onSelect: (u: CnhUnidade) => void
}) {
  return (
    <div className="space-y-1.5">
      {unidades.map(u => {
        const cfg = STATUS_CONFIG[u.status]
        const aprovados = u.checklist.filter(c => c.status === "aprovado").length
        const total = u.checklist.length
        return (
          <button
            key={u.id}
            onClick={() => onSelect(u)}
            className="group w-full flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-all hover:border-primary/30 hover:shadow-sm hover:translate-x-0.5"
            style={{ borderColor: cfg.borderColor, backgroundColor: cfg.bg }}
          >
            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cfg.cor }} />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold truncate">{u.nome}</p>
              <p className="text-[10px] text-muted-foreground">{u.cidade} · {u.gerente}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] font-bold" style={{ color: cfg.cor }}>{u.aderencia}%</p>
              <p className="text-[9px] text-muted-foreground">{aprovados}/{total} docs</p>
            </div>
            <ChevronRight size={12} className="text-muted-foreground shrink-0 group-hover:translate-x-0.5 group-hover:opacity-80 transition-transform" />
          </button>
        )
      })}
    </div>
  )
}

// ─── Unidade Detail / Journey ─────────────────────────────────────────────────

function EvidenciaStatusBadge({ status }: { status: EvidenciaStatus }) {
  const cfg = EVIDENCIA_CONFIG[status]
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border"
      style={{ backgroundColor: cfg.bg, color: cfg.cor, borderColor: cfg.cor + "33" }}>
      {cfg.icon}{cfg.label}
    </span>
  )
}

function ReprovarDialog({
  item,
  open,
  onClose,
  onConfirm,
}: {
  item: ChecklistItem | null
  open: boolean
  onClose: () => void
  onConfirm: (motivo: string, comentario: string, prazo: string, acao: "reprovar" | "solicitar") => void
}) {
  const [motivo, setMotivo] = useState("")
  const [comentario, setComentario] = useState("")
  const [prazo, setPrazo] = useState("")
  const [acao, setAcao] = useState<"reprovar" | "solicitar">("reprovar")

  if (!item) return null
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reprovar / Solicitar Ajuste</DialogTitle>
          <DialogDescription>{item.nome}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              onClick={() => setAcao("reprovar")}
              className={`flex-1 py-2 rounded-lg text-[11px] font-semibold border transition-all ${acao === "reprovar" ? "bg-red-50 text-red-700 border-red-200" : "text-muted-foreground border-border"}`}
            >Reprovar</button>
            <button
              onClick={() => setAcao("solicitar")}
              className={`flex-1 py-2 rounded-lg text-[11px] font-semibold border transition-all ${acao === "solicitar" ? "bg-orange-50 text-orange-700 border-orange-200" : "text-muted-foreground border-border"}`}
            >Solicitar Correção</button>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Motivo</label>
            <Input value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Ex: Assinaturas ausentes" className="mt-1 text-sm" />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Comentário</label>
            <textarea
              value={comentario}
              onChange={e => setComentario(e.target.value)}
              placeholder="Detalhes sobre o que precisa ser corrigido..."
              className="mt-1 w-full text-sm border border-border rounded-md p-2 resize-none h-20 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Prazo para correção</label>
            <Input value={prazo} onChange={e => setPrazo(e.target.value)} placeholder="dd/mm/aaaa" className="mt-1 text-sm" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
          <Button size="sm" className={acao === "reprovar" ? "bg-red-600 hover:bg-red-700" : "bg-orange-500 hover:bg-orange-600"}
            onClick={() => { onConfirm(motivo, comentario, prazo, acao); onClose() }}>
            {acao === "reprovar" ? "Reprovar" : "Solicitar Correção"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function UnidadeDetail({
  unidade,
  onBack,
}: {
  unidade: CnhUnidade
  onBack: () => void
}) {
  const { toast } = useToast()
  const [checklist, setChecklist] = useState(unidade.checklist)
  const [itemSelecionado, setItemSelecionado] = useState<ChecklistItem | null>(null)
  const [reprovarOpen, setReprovarOpen] = useState(false)
  const [histOpen, setHistOpen] = useState<string | null>(null)
  const cfg = STATUS_CONFIG[unidade.status]

  const aprovados = checklist.filter(c => c.status === "aprovado").length
  const reprovados = checklist.filter(c => c.status === "reprovado" || c.status === "solicitar_correcao").length
  const pendentes = checklist.filter(c => c.status === "em_analise" || c.status === "enviado").length

  const handleAprovar = (item: ChecklistItem) => {
    setChecklist(prev => prev.map(c => c.id === item.id ? {
      ...c, status: "aprovado" as EvidenciaStatus,
      historico: [...c.historico, { versao: c.versao + 1, data: new Date().toLocaleDateString("pt-BR"), status: "aprovado" as EvidenciaStatus, autor: "GoNext Backoffice" }]
    } : c))
    toast({ title: "Documento aprovado", description: `${item.nome} foi aprovado com sucesso.`, variant: "success" })
  }

  const handleReprovar = (item: ChecklistItem, motivo: string, comentario: string, prazo: string, acao: "reprovar" | "solicitar") => {
    const newStatus: EvidenciaStatus = acao === "reprovar" ? "reprovado" : "solicitar_correcao"
    setChecklist(prev => prev.map(c => c.id === item.id ? {
      ...c,
      status: newStatus,
      comentario: comentario,
      motivoReprovar: motivo,
      historico: [...c.historico, { versao: c.versao, data: new Date().toLocaleDateString("pt-BR"), status: newStatus, comentario, autor: "GoNext Backoffice" }]
    } : c))
    toast({ title: acao === "reprovar" ? "Documento reprovado" : "Correção solicitada", description: item.nome, variant: "info" })
  }

  const obrigatorios = checklist.filter(c => c.categoria === "obrigatorio")
  const complementares = checklist.filter(c => c.categoria === "complementar")

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-border bg-card flex items-center gap-3 shrink-0">
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <ChevronRight size={12} className="rotate-180" /> Unidades
        </button>
        <span className="text-muted-foreground/40">/</span>
        <span className="text-xs font-semibold">{unidade.nome}</span>
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: cfg.bg, color: cfg.cor, border: `1px solid ${cfg.borderColor}` }}>
          {cfg.label}
        </span>
      </div>

      {/* Summary bar */}
      <div className="px-5 py-3 border-b border-border bg-muted/30 flex items-center gap-6 shrink-0 text-[11px]">
        <div><span className="text-muted-foreground">Gerente: </span><span className="font-medium">{unidade.gerente}</span></div>
        <div><span className="text-muted-foreground">Cidade: </span><span className="font-medium">{unidade.cidade}/{unidade.uf}</span></div>
        <div><span className="text-muted-foreground">Prazo: </span><span className="font-medium">{unidade.prazoFim}</span></div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-green-700 font-semibold">{aprovados} aprovados</span>
          {pendentes > 0 && <span className="text-amber-700 font-semibold">{pendentes} em análise</span>}
          {reprovados > 0 && <span className="text-red-700 font-semibold">{reprovados} com pendência</span>}
        </div>
      </div>

      {/* Adherence bar */}
      <div className="px-5 py-2.5 border-b border-border flex items-center gap-3 shrink-0">
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide w-28">Aderência</p>
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${unidade.aderencia}%`, backgroundColor: unidade.aderencia >= 80 ? "#3D9B5A" : unidade.aderencia >= 50 ? "#D97706" : "#DC2626" }} />
        </div>
        <p className="text-sm font-bold w-10 text-right" style={{ color: unidade.aderencia >= 80 ? "#3D9B5A" : unidade.aderencia >= 50 ? "#D97706" : "#DC2626" }}>{unidade.aderencia}%</p>
      </div>

      {/* Checklist */}
      <div className="flex-1 overflow-y-auto">
        {[
          { label: "Documentos Obrigatórios", items: obrigatorios },
          { label: "Documentos Complementares", items: complementares },
        ].map(group => (
          <div key={group.label} className="px-5 pt-4 pb-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-2">{group.label}</p>
            <div className="space-y-2">
              {group.items.map(item => (
                <div key={item.id} className="rounded-lg border border-border bg-card p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[12px] font-semibold">{item.nome}</p>
                        <EvidenciaStatusBadge status={item.status} />
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground flex-wrap">
                        <span>Resp: {item.responsavel}</span>
                        <span>Prazo: {item.prazo}</span>
                        {item.dataEnvio && <span>Enviado: {item.dataEnvio}</span>}
                        {item.versao > 0 && <span>v{item.versao}</span>}
                      </div>
                      {item.comentario && (
                        <p className="text-[10px] text-red-600 mt-1 font-medium">{item.comentario}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.historico.length > 0 && (
                        <button
                          onClick={() => setHistOpen(histOpen === item.id ? null : item.id)}
                          className="p-1 rounded hover:bg-muted transition-colors"
                          title="Histórico"
                        >
                          <History size={12} className="text-muted-foreground" />
                        </button>
                      )}
                      {(item.status === "em_analise" || item.status === "enviado") && (
                        <>
                          <button
                            onClick={() => handleAprovar(item)}
                            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
                          >
                            <CheckCircle2 size={10} /> Aprovar
                          </button>
                          <button
                            onClick={() => { setItemSelecionado(item); setReprovarOpen(true) }}
                            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
                          >
                            <XCircle size={10} /> Reprovar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {/* History panel */}
                  {histOpen === item.id && item.historico.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-border">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-1.5">Histórico</p>
                      <div className="space-y-1">
                        {item.historico.map((h, hi) => (
                          <div key={hi} className="flex items-start gap-2 text-[10px]">
                            <span className="text-muted-foreground w-14 shrink-0">{h.data}</span>
                            <EvidenciaStatusBadge status={h.status} />
                            <span className="text-muted-foreground">{h.autor}</span>
                            {h.comentario && <span className="text-red-600">· {h.comentario}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <ReprovarDialog
        item={itemSelecionado}
        open={reprovarOpen}
        onClose={() => { setReprovarOpen(false); setItemSelecionado(null) }}
        onConfirm={(motivo, comentario, prazo, acao) => {
          if (itemSelecionado) handleReprovar(itemSelecionado, motivo, comentario, prazo, acao)
        }}
      />
    </div>
  )
}

// ─── CNH Visão Geral ──────────────────────────────────────────────────────────

export function CnhVisaoGeral() {
  const [selectedUf, setSelectedUf] = useState<string | null>(null)
  const [filtroStatus, setFiltroStatus] = useState<CnhStatus | "todos">("todos")
  const [filtroRegiao, setFiltroRegiao] = useState("todos")
  const [busca, setBusca] = useState("")
  const [unidadeSelecionada, setUnidadeSelecionada] = useState<CnhUnidade | null>(null)

  const regioes = Array.from(new Set(cnhUnidades.map(u => u.regiao))).sort()

  const filtradas = useMemo(() => {
    return cnhUnidades.filter(u => {
      if (filtroStatus !== "todos" && u.status !== filtroStatus) return false
      if (filtroRegiao !== "todos" && u.regiao !== filtroRegiao) return false
      if (selectedUf && u.uf.toLowerCase() !== selectedUf.toLowerCase()) return false
      if (busca && !u.nome.toLowerCase().includes(busca.toLowerCase()) && !u.cidade.toLowerCase().includes(busca.toLowerCase())) return false
      return true
    })
  }, [filtroStatus, filtroRegiao, selectedUf, busca])

  // If a unit is selected, show its journey
  if (unidadeSelecionada) {
    return <UnidadeDetail unidade={unidadeSelecionada} onBack={() => setUnidadeSelecionada(null)} />
  }

  const topUnidades = [...cnhUnidades].sort((a, b) => b.aderencia - a.aderencia).slice(0, 5)

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Map */}
      <div className="w-[340px] shrink-0 border-r border-border flex flex-col overflow-hidden">
        <div className="px-4 pt-4 pb-2 border-b border-border shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-2">Mapa de Unidades</p>
          <StatusLegend unidades={cnhUnidades} filtroStatus={filtroStatus} onFiltroStatus={setFiltroStatus} />
          {selectedUf && (
            <button onClick={() => setSelectedUf(null)} className="mt-2 flex items-center gap-1 text-[10px] text-primary hover:underline">
              <X size={10} /> Limpar seleção: {selectedUf}
            </button>
          )}
        </div>
        <div className="p-3 flex-1 overflow-auto flex items-center">
          <BrazilMap unidades={cnhUnidades} selectedUf={selectedUf} onSelectUf={setSelectedUf} />
        </div>
      </div>

      {/* Right: KPIs + Units + Ranking */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* KPIs */}
          <KpiCards unidades={cnhUnidades} />

          {/* Filters + Search */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar unidade ou cidade..." className="pl-8 h-8 text-xs" />
            </div>
            <Select value={filtroRegiao} onValueChange={setFiltroRegiao}>
              <SelectTrigger className="h-8 text-xs w-40">
                <SelectValue placeholder="Região" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas as regiões</SelectItem>
                {regioes.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Units list */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Unidades {selectedUf ? `· ${selectedUf}` : ""} <span className="text-primary">({filtradas.length})</span>
              </p>
            </div>
            {filtradas.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Nenhuma unidade encontrada.</p>
            ) : (
              <UnidadesList unidades={filtradas} onSelect={setUnidadeSelecionada} />
            )}
          </div>

          {/* Top ranking */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-2">
              <Trophy size={11} className="inline mr-1 text-amber-500" />Ranking — Maior Aderência
            </p>
            <div className="space-y-1.5">
              {topUnidades.map((u, i) => (
                <div key={u.id} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
                  <span className="text-[10px] font-bold text-muted-foreground w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold truncate">{u.nome}</p>
                  </div>
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-[80px]">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${u.aderencia}%` }} />
                  </div>
                  <span className="text-[11px] font-bold text-green-700 w-10 text-right">{u.aderencia}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── CNH 2025 — Concluded project ────────────────────────────────────────────

export function CnhProjeto2025() {
  return (
    <div className="p-5 space-y-4">
      {/* Final score */}
      <Card className="p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-3">Resultado Final — Diagnóstico de Governança</p>
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full border-4 border-green-200 flex flex-col items-center justify-center bg-green-50">
            <p className="text-2xl font-black text-green-700">84</p>
            <p className="text-[9px] text-green-600 font-semibold">pontos</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold">Nível Avançado</p>
            <p className="text-[11px] text-muted-foreground max-w-xs">A CNH Industrial demonstrou práticas consolidadas de governança, com destaque para estrutura de conselhos e políticas corporativas.</p>
            <div className="flex items-center gap-1 mt-1">
              {[1,2,3,4].map(i => <Star key={i} size={12} fill="#D97706" className="text-amber-500" />)}
              <Star size={12} className="text-gray-300" />
              <span className="text-[10px] text-muted-foreground ml-1">4 de 5</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Score by dimension */}
      <Card className="p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-3">Score por Dimensão</p>
        <div className="space-y-2.5">
          {[
            { dim: "Estrutura de Conselhos",    score: 91 },
            { dim: "Políticas Corporativas",     score: 87 },
            { dim: "Transparência e Prestação de Contas", score: 82 },
            { dim: "Gestão de Riscos",           score: 79 },
            { dim: "Direitos dos Acionistas",    score: 74 },
          ].map((d, i) => (
            <div key={i} className="flex items-center gap-3">
              <p className="text-[11px] flex-1">{d.dim}</p>
              <div className="w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${d.score}%` }} />
              </div>
              <p className="text-[10px] font-bold text-green-700 w-8 text-right">{d.score}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ─── CNH 2026 — Active project ────────────────────────────────────────────────

export function CnhProjeto2026() {
  const [unidadeSelecionada, setUnidadeSelecionada] = useState<CnhUnidade | null>(null)
  const [filtroStatus, setFiltroStatus] = useState<CnhStatus | "todos">("todos")
  const [busca, setBusca] = useState("")

  const filtradas = useMemo(() => {
    return cnhUnidades.filter(u => {
      if (filtroStatus !== "todos" && u.status !== filtroStatus) return false
      if (busca && !u.nome.toLowerCase().includes(busca.toLowerCase())) return false
      return true
    })
  }, [filtroStatus, busca])

  if (unidadeSelecionada) {
    return <UnidadeDetail unidade={unidadeSelecionada} onBack={() => setUnidadeSelecionada(null)} />
  }

  // Progress by requirement type
  const byReq = CHECKLIST_TEMPLATE.map(t => {
    const total = cnhUnidades.length
    const aprovados = cnhUnidades.filter(u =>
      u.checklist.find(c => c.id.endsWith(t.id) && c.status === "aprovado")
    ).length
    return { nome: t.nome, aprovados, total, pct: Math.round((aprovados / total) * 100) }
  })

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: progress panel */}
      <div className="w-72 shrink-0 border-r border-border overflow-y-auto p-4 space-y-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-1">CNH 2026</p>
          <p className="text-sm font-semibold">Diagnóstico de Governança</p>
          <p className="text-[11px] text-muted-foreground">Em andamento · Previsão: Dez/2026</p>
        </div>

        {/* Overall progress */}
        <Card className="p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-2">Progresso Geral</p>
          {[
            { label: "Concluídas",    count: cnhUnidades.filter(u => u.status === "concluido").length,            cor: "#3D9B5A" },
            { label: "Ag. Validação", count: cnhUnidades.filter(u => u.status === "aguardando_validacao").length, cor: "#D97706" },
            { label: "Em andamento",  count: cnhUnidades.filter(u => u.status === "em_andamento").length,         cor: "#003D66" },
            { label: "Pendências",    count: cnhUnidades.filter(u => u.status === "com_pendencias").length,        cor: "#DC2626" },
            { label: "Não iniciadas", count: cnhUnidades.filter(u => u.status === "nao_iniciado").length,          cor: "#6B7280" },
          ].map(row => (
            <div key={row.label} className="flex items-center gap-2 mb-1.5">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: row.cor }} />
              <p className="text-[11px] flex-1">{row.label}</p>
              <p className="text-[11px] font-bold">{row.count}</p>
            </div>
          ))}
        </Card>

        {/* Progress by requirement */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-2">% por Requisito</p>
          <div className="space-y-2">
            {byReq.map(r => (
              <div key={r.nome}>
                <div className="flex items-center justify-between mb-0.5">
                  <p className="text-[10px] text-muted-foreground truncate max-w-[150px]" title={r.nome}>{r.nome}</p>
                  <p className="text-[10px] font-bold">{r.pct}%</p>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${r.pct}%`, backgroundColor: r.pct >= 80 ? "#3D9B5A" : r.pct >= 50 ? "#D97706" : "#6B7280" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: units list */}
      <div className="flex-1 overflow-y-auto p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar unidade..." className="pl-8 h-8 text-xs" />
          </div>
          <Select value={filtroStatus} onValueChange={v => setFiltroStatus(v as CnhStatus | "todos")}>
            <SelectTrigger className="h-8 text-xs w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os status</SelectItem>
              {(Object.keys(STATUS_CONFIG) as CnhStatus[]).map(s => (
                <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            Unidades <span className="text-primary">({filtradas.length})</span>
          </p>
        </div>
        <UnidadesList unidades={filtradas} onSelect={setUnidadeSelecionada} />
      </div>
    </div>
  )
}

// ─── Validation Dashboard (Backoffice) ───────────────────────────────────────

function ValidationDashboard() {
  const [unidadeSelecionada, setUnidadeSelecionada] = useState<CnhUnidade | null>(null)

  // Aggregate pending items across all units
  const pendingItems = useMemo(() => {
    const items: { unidade: CnhUnidade; item: ChecklistItem }[] = []
    for (const u of cnhUnidades) {
      for (const c of u.checklist) {
        if (c.status === "enviado" || c.status === "em_analise") {
          items.push({ unidade: u, item: c })
        }
      }
    }
    return items
  }, [])

  const totalEnviado = pendingItems.length
  const totalAprovado = cnhUnidades.flatMap(u => u.checklist).filter(c => c.status === "aprovado").length
  const totalReprovado = cnhUnidades.flatMap(u => u.checklist).filter(c => c.status === "reprovado" || c.status === "solicitar_correcao").length

  if (unidadeSelecionada) {
    return <UnidadeDetail unidade={unidadeSelecionada} onBack={() => setUnidadeSelecionada(null)} />
  }

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-5">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Painel de Validação — Backoffice</p>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 flex items-center gap-2">
          <FileClock size={15} className="text-amber-600 shrink-0" />
          <div>
            <p className="text-[10px] text-muted-foreground">Aguardando Análise</p>
            <p className="text-lg font-bold text-amber-700">{totalEnviado}</p>
          </div>
        </Card>
        <Card className="p-3 flex items-center gap-2">
          <FileCheck size={15} className="text-green-600 shrink-0" />
          <div>
            <p className="text-[10px] text-muted-foreground">Aprovados</p>
            <p className="text-lg font-bold text-green-700">{totalAprovado}</p>
          </div>
        </Card>
        <Card className="p-3 flex items-center gap-2">
          <FileX size={15} className="text-red-600 shrink-0" />
          <div>
            <p className="text-[10px] text-muted-foreground">Reprovados</p>
            <p className="text-lg font-bold text-red-700">{totalReprovado}</p>
          </div>
        </Card>
      </div>

      {/* Pending documents */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-2">Documentos Pendentes de Validação</p>
        {pendingItems.length === 0 ? (
          <Card className="p-6 text-center text-sm text-muted-foreground">Nenhum documento pendente de validação.</Card>
        ) : (
          <div className="space-y-1.5">
            {pendingItems.slice(0, 20).map(({ unidade, item }, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2.5">
                <FileClock size={13} className="text-amber-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold truncate">{item.nome}</p>
                  <p className="text-[10px] text-muted-foreground">{unidade.nome}</p>
                </div>
                <EvidenciaStatusBadge status={item.status} />
                <button
                  onClick={() => setUnidadeSelecionada(unidade)}
                  className="flex items-center gap-1 text-[10px] text-primary hover:underline shrink-0"
                >
                  Validar <ArrowUpRight size={10} />
                </button>
              </div>
            ))}
            {pendingItems.length > 20 && (
              <p className="text-[11px] text-muted-foreground text-center pt-1">+ {pendingItems.length - 20} outros documentos</p>
            )}
          </div>
        )}
      </div>

      {/* Units with issues */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-2">Unidades com Pendências</p>
        <div className="space-y-1.5">
          {cnhUnidades.filter(u => u.status === "com_pendencias").map(u => (
            <button
              key={u.id}
              onClick={() => setUnidadeSelecionada(u)}
              className="group w-full flex items-center gap-3 rounded-lg border border-red-100 bg-red-50/50 px-3 py-2.5 text-left hover:border-red-200 transition-all"
            >
              <AlertTriangle size={13} className="text-red-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold truncate">{u.nome}</p>
                <p className="text-[10px] text-muted-foreground">
                  {u.checklist.filter(c => c.status === "reprovado" || c.status === "solicitar_correcao").length} documento(s) reprovado(s)
                </p>
              </div>
              <ChevronRight size={12} className="text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── CNH 2025 — Plano ────────────────────────────────────────────────────────

function CnhPlano2025() {
  const fases = [
    {
      numero: 1, nome: "Diagnóstico Inicial", periodo: "Jan – Fev/2025",
      atividades: [
        "Alinhamento de expectativas com a diretoria",
        "Customização do instrumento de avaliação",
        "Coleta de dados por unidade (64 sites)",
        "Entrevistas em profundidade com gestores",
      ],
    },
    {
      numero: 2, nome: "Avaliação por Unidade", periodo: "Mar – Mai/2025",
      atividades: [
        "Aplicação de questionários de governança nas 64 unidades",
        "Análise e categorização de documentos enviados",
        "Geração de relatório individual por unidade",
        "Identificação de gaps e boas práticas",
      ],
    },
    {
      numero: 3, nome: "Validação de Evidências", periodo: "Jun – Ago/2025",
      atividades: [
        "Revisão técnica de documentos enviados pelas unidades",
        "Processo de aprovação, reprovação e solicitação de correção",
        "Acompanhamento de reenvios e versões corrigidas",
        "Validação final dos documentos obrigatórios",
      ],
    },
    {
      numero: 4, nome: "Consolidação e Análise", periodo: "Set – Nov/2025",
      atividades: [
        "Consolidação dos dados das 64 unidades",
        "Análise comparativa entre regiões e unidades",
        "Cálculo do score final de governança",
        "Elaboração do relatório executivo consolidado",
      ],
    },
    {
      numero: 5, nome: "Entrega Final", periodo: "Dez/2025",
      atividades: [
        "Apresentação dos resultados ao Conselho de Administração",
        "Entrega do relatório executivo e dashboards",
        "Definição do plano de melhorias para 2026",
        "Encerramento formal do projeto",
      ],
    },
  ]

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-center justify-between mb-1">
        <div>
          <p className="text-sm font-semibold">Plano de Trabalho — CNH 2025</p>
          <p className="text-xs text-muted-foreground">Todas as fases concluídas em Dez/2025</p>
        </div>
        <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold bg-green-50 text-green-700 border border-green-200">
          Concluído
        </span>
      </div>
      <div className="space-y-3">
        {fases.map((fase) => (
          <Card key={fase.numero} className="overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-green-50/60 flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <CheckCircle2 size={13} className="text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold">{fase.numero}. {fase.nome}</p>
                <p className="text-[10px] text-muted-foreground">{fase.periodo}</p>
              </div>
              <span className="text-[10px] font-semibold text-green-700">✓ Concluída</span>
            </div>
            <div className="px-4 py-2.5 space-y-1">
              {fase.atividades.map((a, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle2 size={11} className="text-green-500 shrink-0" />
                  <p className="text-[11px] text-muted-foreground">{a}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ─── CNH 2025 — Cronograma ────────────────────────────────────────────────────

function CnhCronograma2025() {
  const meses = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"]
  const fases = [
    { nome: "Diagnóstico Inicial",     inicio: 0, fim: 1,  cor: "#534AB7" },
    { nome: "Avaliação por Unidade",   inicio: 2, fim: 4,  cor: "#003D66" },
    { nome: "Validação de Evidências", inicio: 5, fim: 7,  cor: "#D97706" },
    { nome: "Consolidação e Análise",  inicio: 8, fim: 10, cor: "#3D9B5A" },
    { nome: "Entrega Final",           inicio: 11,fim: 11, cor: "#639922" },
  ]

  return (
    <div className="p-5">
      <p className="text-sm font-semibold mb-1">Cronograma — CNH 2025</p>
      <p className="text-xs text-muted-foreground mb-4">Jan/2025 – Dez/2025 · Todas as fases concluídas</p>
      <Card className="overflow-hidden">
        {/* Header meses */}
        <div className="border-b border-border bg-muted/30">
          <div className="flex">
            <div className="w-44 shrink-0 px-4 py-2.5 border-r border-border">
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Fase</p>
            </div>
            <div className="flex-1 grid grid-cols-12">
              {meses.map(m => (
                <div key={m} className="py-2.5 text-center">
                  <p className="text-[9px] font-semibold text-muted-foreground uppercase">{m}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Rows */}
        <div className="divide-y divide-border">
          {fases.map((fase, fi) => (
            <div key={fi} className="flex items-center hover:bg-muted/20 transition-colors">
              <div className="w-44 shrink-0 px-4 py-3 border-r border-border">
                <p className="text-[11px] font-medium leading-tight">{fase.nome}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <CheckCircle2 size={9} className="text-green-600" />
                  <p className="text-[9px] text-green-600 font-semibold">Concluída</p>
                </div>
              </div>
              <div className="flex-1 grid grid-cols-12 py-3 px-1">
                {meses.map((_, mi) => {
                  const inRange = mi >= fase.inicio && mi <= fase.fim
                  const isStart = mi === fase.inicio
                  const isEnd   = mi === fase.fim
                  return (
                    <div key={mi} className="relative px-0.5">
                      {inRange && (
                        <div
                          className="h-5 w-full opacity-80"
                          style={{
                            backgroundColor: fase.cor,
                            borderRadius: `${isStart ? "4px 0 0 4px" : "0"}${isEnd ? " 4px 4px" : ""}`.trim(),
                            borderTopRightRadius: isEnd ? 4 : 0,
                            borderBottomRightRadius: isEnd ? 4 : 0,
                          }}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Milestones */}
      <Card className="mt-4 overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <p className="text-xs font-semibold">Marcos Principais</p>
        </div>
        <div className="divide-y divide-border">
          {[
            { data: "28/02/2025", marco: "Kickoff concluído — todas as 64 unidades alinhadas" },
            { data: "30/05/2025", marco: "100% dos questionários respondidos e consolidados" },
            { data: "29/08/2025", marco: "Validação de evidências encerrada" },
            { data: "28/11/2025", marco: "Relatório consolidado entregue para revisão" },
            { data: "19/12/2025", marco: "Apresentação final ao Conselho de Administração" },
          ].map((m, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="w-6 h-6 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                <CheckCircle2 size={12} className="text-green-600" />
              </div>
              <p className="text-[11px] text-muted-foreground w-24 shrink-0">{m.data}</p>
              <p className="text-[11px] font-medium">{m.marco}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ─── CNH Consultor (shared, used by both projects) ────────────────────────────

export function CnhConsultor() {
  const { toast } = useToast()
  const reunioes = [
    { titulo: "Kickoff do Projeto CNH 2025",             data: "15/01/2025", tipo: "presencial" as const, ata: true  },
    { titulo: "Alinhamento de Instrumento de Avaliação", data: "03/02/2025", tipo: "online"     as const, ata: true  },
    { titulo: "Review Mid-term — 32 unidades",           data: "20/05/2025", tipo: "online"     as const, ata: true  },
    { titulo: "Apresentação de Resultados Preliminares", data: "15/09/2025", tipo: "presencial" as const, ata: true  },
    { titulo: "Entrega Final ao Conselho",               data: "19/12/2025", tipo: "presencial" as const, ata: true  },
    { titulo: "Kickoff CNH 2026",                        data: "12/01/2026", tipo: "presencial" as const, ata: false },
    { titulo: "Alinhamento Metodologia 2026",            data: "10/03/2026", tipo: "online"     as const, ata: false },
  ]

  return (
    <div className="p-5 space-y-5">
      {/* Card principal */}
      <Card className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
            <span className="text-lg font-bold text-[#534AB7]">RO</span>
          </div>
          <div className="flex-1">
            <p className="text-base font-semibold">Ricardo Oliveira</p>
            <p className="text-xs text-muted-foreground mt-0.5">Consultor Sênior de Governança Corporativa</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Building2 size={12} />
                <span>GoNext Governance</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays size={12} />
                <span>No projeto desde Jan/2025</span>
              </div>
            </div>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold bg-[#EEEDFE] text-[#534AB7] border border-[#CECBF6] shrink-0">Responsável</span>
        </div>
      </Card>

      {/* Contato */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border">
          <p className="text-sm font-semibold">Contato</p>
        </div>
        <div className="divide-y divide-border">
          <div className="flex items-center gap-3 px-5 py-3.5">
            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
              <Mail size={13} className="text-muted-foreground" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">E-mail</p>
              <p className="text-xs font-medium">r.oliveira@gonext.com.br</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-5 py-3.5">
            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
              <Phone size={13} className="text-muted-foreground" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">WhatsApp</p>
              <p className="text-xs font-medium">(11) 99234-5678</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Reuniões */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border">
          <p className="text-sm font-semibold">Reuniões realizadas</p>
        </div>
        <div className="divide-y divide-border">
          {reunioes.map((r, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  {r.tipo === "online"
                    ? <Video size={12} className="text-muted-foreground" />
                    : <MapPin size={12} className="text-muted-foreground" />}
                </div>
                <div>
                  <p className="text-xs font-medium">{r.titulo}</p>
                  <p className="text-[11px] text-muted-foreground">{r.data} · {r.tipo}</p>
                </div>
              </div>
              {r.ata && (
                <Button
                  size="sm" variant="ghost" className="h-7 text-xs gap-1"
                  onClick={() => toast({ title: "Abrindo ata...", variant: "info" })}
                >
                  <FileText size={11} /> Ata
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ─── CNH Projetos Tab ─────────────────────────────────────────────────────────

type CnhProjetoMeta = {
  id: "2025" | "2026"
  nome: string
  periodo: string
  status: "concluido" | "em_andamento"
  descricao: string
}

export const CNH_PROJETOS: CnhProjetoMeta[] = [
  {
    id: "2025",
    nome: "Diagnóstico de Governança 2025",
    periodo: "Jan/2025 – Dez/2025",
    status: "concluido",
    descricao: "Diagnóstico concluído com 64 unidades avaliadas. Score final: 84 pontos.",
  },
  {
    id: "2026",
    nome: "Diagnóstico de Governança 2026",
    periodo: "Jan/2026 – Dez/2026",
    status: "em_andamento",
    descricao: "Diagnóstico em andamento. 12 unidades concluídas, 22 em andamento.",
  },
]

type CnhSubView = "plano" | "indicadores" | "documentos" | "cronograma" | "consultor"

const CNH_SUB_TABS: { id: CnhSubView; label: string; icon: React.ElementType }[] = [
  { id: "plano",       label: "Plano",       icon: LayoutGrid  },
  { id: "indicadores", label: "Indicadores", icon: BarChart2   },
  { id: "documentos",  label: "Documentos",  icon: FileText    },
  { id: "cronograma",  label: "Cronograma",  icon: CalendarDays },
  { id: "consultor",   label: "Consultor",   icon: UserCircle  },
]

// Consultor card shared between both projects
function ConsultorCard() {
  return (
    <div className="p-5 space-y-4">
      <Card className="p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-4">Consultor Responsável</p>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
            <UserCircle size={28} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold">Ricardo Oliveira</p>
            <p className="text-[11px] text-muted-foreground">Consultor Sênior · GoNext</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="text-[10px] text-muted-foreground">E-mail</p>
            <p className="text-[11px] font-medium mt-0.5">r.oliveira@gonext.com.br</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="text-[10px] text-muted-foreground">Telefone</p>
            <p className="text-[11px] font-medium mt-0.5">(11) 99234-5678</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-3 col-span-2">
            <p className="text-[10px] text-muted-foreground">Especialização</p>
            <p className="text-[11px] font-medium mt-0.5">Governança Corporativa · Grandes Contas · Multi-unidades</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

// Plano placeholder
function PlanoPlaceholder({ status }: { status: "concluido" | "em_andamento" }) {
  return (
    <div className="p-5">
      <Card className="p-6 text-center text-sm text-muted-foreground">
        {status === "concluido"
          ? "Plano de trabalho concluído. Todas as fases foram finalizadas em Dez/2025."
          : "Plano de trabalho em elaboração. Acompanhe o progresso na aba Indicadores."}
      </Card>
    </div>
  )
}

// Cronograma placeholder
function CronogramaPlaceholder({ status }: { status: "concluido" | "em_andamento" }) {
  return (
    <div className="p-5">
      <Card className="p-6 text-center text-sm text-muted-foreground">
        {status === "concluido"
          ? "Cronograma encerrado. Todas as entregas foram realizadas conforme planejado."
          : "Cronograma em acompanhamento. Previsão de conclusão: Dez/2026."}
      </Card>
    </div>
  )
}

function CnhProjetosTab() {
  const [selectedId, setSelectedId] = useState<"2025" | "2026" | null>(null)
  const [subView, setSubView] = useState<CnhSubView>("plano")

  const projeto = CNH_PROJETOS.find(p => p.id === selectedId)

  // ── Project detail view ──────────────────────────────────────
  if (selectedId && projeto) {
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Breadcrumb header */}
        <div className="px-5 py-3 border-b border-border bg-card flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => { setSelectedId(null); setSubView("plano") }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={14} /> Projetos
          </button>
          <span className="text-muted-foreground text-xs">/</span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EEEDFE] flex items-center justify-center shrink-0">
              <Briefcase size={12} className="text-[#534AB7]" />
            </div>
            <p className="text-sm font-semibold">{projeto.nome}</p>
          </div>
          <span className={cn(
            "text-[10px] px-2 py-0.5 rounded-full font-semibold border",
            projeto.status === "concluido"
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-blue-50 text-blue-700 border-blue-200"
          )}>
            {projeto.status === "concluido" ? "Concluído" : "Em andamento"}
          </span>
          <span className="ml-auto text-xs text-muted-foreground">{projeto.periodo}</span>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 px-5 py-2.5 border-b border-border bg-card shrink-0">
          {CNH_SUB_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSubView(id)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 h-8 rounded-lg text-xs font-medium transition-all duration-150",
                subView === id
                  ? "bg-[#EEEDFE] text-[#534AB7]"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {/* Sub-tab content */}
        <div className="flex-1 overflow-hidden flex flex-col">

          {subView === "plano" && (
            <div className="flex-1 overflow-y-auto">
              {selectedId === "2025" ? <CnhPlano2025 /> : <PlanoPlaceholder status="em_andamento" />}
            </div>
          )}

          {subView === "indicadores" && (
            <div className="flex-1 overflow-y-auto">
              {selectedId === "2025" ? <CnhProjeto2025 /> : <CnhProjeto2026 />}
            </div>
          )}

          {subView === "documentos" && (
            <div className="flex-1 overflow-hidden flex flex-col">
              {selectedId === "2025" ? (
                <div className="flex-1 overflow-y-auto">
                  <CnhProjeto2025Documentos />
                </div>
              ) : (
                <CnhDocumentos2026 />
              )}
            </div>
          )}

          {subView === "cronograma" && (
            <div className="flex-1 overflow-y-auto">
              {selectedId === "2025" ? <CnhCronograma2025 /> : <CronogramaPlaceholder status="em_andamento" />}
            </div>
          )}

          {subView === "consultor" && (
            <div className="flex-1 overflow-y-auto">
              <CnhConsultor />
            </div>
          )}

        </div>
      </div>
    )
  }

  // ── Project list ─────────────────────────────────────────────
  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-base font-semibold">Projetos</p>
          <p className="text-xs text-muted-foreground">Selecione um projeto para ver cronograma, indicadores e documentos</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {CNH_PROJETOS.map(p => (
          <button key={p.id} onClick={() => { setSelectedId(p.id); setSubView("plano") }} className="text-left group w-full">
            <Card className="p-5 hover:border-[#CECBF6] hover:shadow-md transition-all duration-150 cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                    <Briefcase size={22} className="text-[#534AB7]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{p.nome}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{p.periodo}</p>
                  </div>
                </div>
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full font-semibold border shrink-0",
                  p.status === "concluido"
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-blue-50 text-blue-700 border-blue-200"
                )}>
                  {p.status === "concluido" ? "Concluído" : "Em andamento"}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">{p.descricao}</p>
              <div className="mt-4 flex items-center gap-1 text-[10px] text-primary font-semibold">
                Ver projeto <ChevronRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── CNH Documentos 2025 (split from CnhProjeto2025) ─────────────────────────

export function CnhProjeto2025Documentos() {
  const { toast } = useToast()
  const docs = [
    { nome: "Relatório Executivo — Diagnóstico de Governança CNH 2025.pdf", tamanho: "4.2 MB",  data: "19/12/2025" },
    { nome: "Dashboard de Resultados por Unidade.xlsx",                    tamanho: "1.8 MB",  data: "18/12/2025" },
    { nome: "Ata — Apresentação Final ao Conselho de Administração.pdf",   tamanho: "820 KB",  data: "19/12/2025" },
    { nome: "Plano de Melhorias Recomendadas 2026.pdf",                    tamanho: "1.1 MB",  data: "22/12/2025" },
    { nome: "Análise Comparativa por Região — Sul, Sudeste, CO, NE, N.pdf",tamanho: "2.3 MB",  data: "15/12/2025" },
    { nome: "Evidências Consolidadas — Documentos Obrigatórios.zip",       tamanho: "128 MB",  data: "30/11/2025" },
    { nome: "Ata — Alinhamento de Expectativas (Kickoff).pdf",             tamanho: "310 KB",  data: "15/01/2025" },
    { nome: "Instrumento de Avaliação de Governança v2.docx",              tamanho: "540 KB",  data: "03/02/2025" },
  ]

  return (
    <div className="p-5 space-y-5">
      {/* Document list */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Documentos do Projeto</p>
            <p className="text-xs text-muted-foreground">{docs.length} arquivos disponíveis</p>
          </div>
        </div>
        <div className="divide-y divide-border">
          {docs.map((d, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3.5 group hover:bg-accent/20 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                  <FileText size={14} className="text-[#185FA5]" />
                </div>
                <div>
                  <p className="text-xs font-medium">{d.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{d.tamanho} · {d.data}</p>
                </div>
              </div>
              <Button
                size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 h-7 text-xs transition-opacity"
                onClick={() => toast({ title: "Download iniciado", description: `Baixando "${d.nome}"...`, variant: "info" })}
              >
                Baixar
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Evidence by category */}
      <Card className="p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-3">Evidências por Categoria</p>
        <div className="space-y-2">
          {[
            { cat: "Atas de Conselho",         total: 64, aprovados: 64 },
            { cat: "Organogramas",             total: 64, aprovados: 61 },
            { cat: "PDIs",                      total: 64, aprovados: 58 },
            { cat: "Constituição de Conselhos", total: 64, aprovados: 60 },
            { cat: "Regimentos Internos",       total: 64, aprovados: 63 },
            { cat: "Políticas Corporativas",    total: 64, aprovados: 59 },
          ].map((e, i) => (
            <div key={i} className="flex items-center gap-3">
              <p className="text-[11px] w-48 shrink-0">{e.cat}</p>
              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${(e.aprovados / e.total) * 100}%` }} />
              </div>
              <p className="text-[10px] font-semibold text-green-700 w-16 text-right">{e.aprovados}/{e.total}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Delivery history */}
      <Card className="p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-3">Histórico de Entregas</p>
        <div className="space-y-2">
          {[
            { data: "Jan/2025", evento: "Kickoff e coleta de dados" },
            { data: "Mar/2025", evento: "Diagnóstico por unidade (64 unidades)" },
            { data: "Jun/2025", evento: "Validação de documentos e evidências" },
            { data: "Set/2025", evento: "Relatório consolidado e análise" },
            { data: "Dez/2025", evento: "Entrega final e apresentação ao conselho" },
          ].map((e, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
              <p className="text-[11px] font-medium w-20 shrink-0 text-muted-foreground">{e.data}</p>
              <p className="text-[11px] flex-1">{e.evento}</p>
              <span className="text-[10px] font-semibold text-green-700">✓ Concluído</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ─── CNH Documentos 2026 — Types & data ──────────────────────────────────────

type DocStatus2026 = "pendente" | "enviado" | "em_revisao" | "aprovado" | "reprovado"

const DOC_STATUS_2026: Record<DocStatus2026, { label: string; badge: string; dot: string }> = {
  pendente:   { label: "Pendente",    badge: "bg-gray-100 text-gray-600 border border-gray-200",   dot: "bg-gray-400"  },
  enviado:    { label: "Enviado",     badge: "bg-blue-50 text-blue-700 border border-blue-200",    dot: "bg-blue-600"  },
  em_revisao: { label: "Em revisão",  badge: "bg-amber-50 text-amber-700 border border-amber-200", dot: "bg-amber-500" },
  aprovado:   { label: "Aprovado",    badge: "bg-green-50 text-green-700 border border-green-200", dot: "bg-green-500" },
  reprovado:  { label: "Reprovado",   badge: "bg-red-50 text-red-700 border border-red-200",       dot: "bg-red-500"   },
}

type Doc2026 = {
  id: string; nome: string; categoria: string; obrigatorio: boolean
  status: DocStatus2026; dataEnvio?: string
}

type Unidade2026 = {
  id: string; sigla: string; nome: string; docs: Doc2026[]
}

const DOC_BASE_2026: Omit<Doc2026, "status" | "dataEnvio">[] = [
  { id: "d1",  nome: "Contrato Social Consolidado",         categoria: "Constituição", obrigatorio: true  },
  { id: "d2",  nome: "Ata de Eleição da Diretoria",         categoria: "Governança",   obrigatorio: true  },
  { id: "d3",  nome: "Protocolo de Governança Corporativa", categoria: "Governança",   obrigatorio: true  },
  { id: "d4",  nome: "Regimento Interno do Conselho",       categoria: "Governança",   obrigatorio: true  },
  { id: "d5",  nome: "Organograma Societário Atualizado",   categoria: "Estrutura",    obrigatorio: true  },
  { id: "d6",  nome: "Declaração de Beneficiário Final",    categoria: "Compliance",   obrigatorio: true  },
  { id: "d7",  nome: "Cadastro de Representantes Legais",   categoria: "Compliance",   obrigatorio: true  },
  { id: "d8",  nome: "Procuração Atualizada",               categoria: "Jurídico",     obrigatorio: true  },
  { id: "d9",  nome: "Política de Relacionamento",          categoria: "Governança",   obrigatorio: false },
  { id: "d10", nome: "Código de Conduta e Ética",           categoria: "Compliance",   obrigatorio: false },
]

function mkDocs2026(statuses: DocStatus2026[], dates: (string | undefined)[]): Doc2026[] {
  return DOC_BASE_2026.map((t, i) => ({ ...t, status: statuses[i] ?? "pendente", dataEnvio: dates[i] }))
}

const UNIDADES_2026_INIT: Unidade2026[] = [
  {
    id: "mt", sigla: "MT", nome: "Fazenda Mato Grosso",
    docs: mkDocs2026(
      ["aprovado","aprovado","aprovado","em_revisao","aprovado","enviado","pendente","aprovado","enviado","pendente"],
      ["12/05","08/05","10/05","15/05","12/05","20/05",undefined,"09/05","22/05",undefined]
    ),
  },
  {
    id: "ba", sigla: "BA", nome: "Unidade Bahia",
    docs: mkDocs2026(
      ["aprovado","aprovado","enviado","pendente","em_revisao","aprovado","aprovado","enviado","pendente","pendente"],
      ["10/05","10/05","18/05",undefined,"16/05","10/05","12/05","19/05",undefined,undefined]
    ),
  },
  {
    id: "go", sigla: "GO", nome: "Unidade Goiás",
    docs: mkDocs2026(
      ["aprovado","em_revisao","pendente","pendente","enviado","pendente","pendente","em_revisao","pendente","pendente"],
      ["14/05","17/05",undefined,undefined,"20/05",undefined,undefined,"18/05",undefined,undefined]
    ),
  },
  {
    id: "mg", sigla: "MG", nome: "Unidade Minas Gerais",
    docs: mkDocs2026(
      ["aprovado","aprovado","aprovado","aprovado","aprovado","em_revisao","enviado","aprovado","aprovado","enviado"],
      ["05/05","05/05","07/05","06/05","05/05","14/05","16/05","06/05","10/05","18/05"]
    ),
  },
  {
    id: "sp", sigla: "SP", nome: "Matriz São Paulo",
    docs: mkDocs2026(
      ["aprovado","aprovado","aprovado","em_revisao","aprovado","aprovado","aprovado","aprovado","enviado","aprovado"],
      ["01/05","01/05","02/05","10/05","03/05","01/05","02/05","01/05","12/05","05/05"]
    ),
  },
]

function calcProg2026(u: Unidade2026) {
  const approved = u.docs.filter(d => d.status === "aprovado").length
  const inProg   = u.docs.filter(d => ["enviado","em_revisao"].includes(d.status)).length
  const pending  = u.docs.filter(d => d.status === "pendente").length
  const rejected = u.docs.filter(d => d.status === "reprovado").length
  return { approved, inProg, pending, rejected, total: u.docs.length, pct: Math.round((approved / u.docs.length) * 100) }
}

// ─── Doc Validation Modal ─────────────────────────────────────────────────────

function DocModal2026({
  doc, unidadeNome, onClose, onApprove, onReject,
}: {
  doc: Doc2026; unidadeNome: string
  onClose: () => void; onApprove: () => void; onReject: () => void
}) {
  const { toast } = useToast()
  const cfg = DOC_STATUS_2026[doc.status]
  const canValidate = doc.status === "enviado" || doc.status === "em_revisao"
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-sm leading-snug">{doc.nome}</DialogTitle>
          <DialogDescription className="text-xs">
            {unidadeNome} · {doc.categoria}{doc.obrigatorio ? " · Obrigatório" : ""}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-1">
          <div className="flex items-center gap-2">
            <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold", cfg.badge)}>{cfg.label}</span>
            {doc.dataEnvio && <span className="text-[11px] text-muted-foreground">Enviado em {doc.dataEnvio}/2026</span>}
          </div>
          <div className="rounded-lg border border-dashed border-border bg-muted/20 h-36 flex flex-col items-center justify-center gap-2">
            <FileText size={26} className="text-muted-foreground/30" />
            <p className="text-xs text-muted-foreground">Pré-visualização do documento</p>
            <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5"
              onClick={() => toast({ title: "Download iniciado", description: `"${doc.nome}"`, variant: "info" })}>
              <Download size={11} /> Baixar arquivo
            </Button>
          </div>
        </div>
        <DialogFooter className="gap-1.5 sm:gap-1.5 flex-row justify-end">
          <Button variant="outline" size="sm" className="text-xs h-8" onClick={onClose}>Fechar</Button>
          {canValidate && (
            <>
              <Button variant="outline" size="sm"
                className="text-xs h-8 border-red-200 text-red-700 hover:bg-red-50"
                onClick={() => { onReject(); onClose(); toast({ title: "Documento reprovado", variant: "error" }) }}>
                Reprovar
              </Button>
              <Button size="sm" className="text-xs h-8 bg-green-600 hover:bg-green-700 text-white"
                onClick={() => { onApprove(); onClose(); toast({ title: "Documento aprovado ✓", variant: "info" }) }}>
                Aprovar
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Unit checklist ───────────────────────────────────────────────────────────

function ChecklistUnidade2026({
  unidade, allUnidades, onBack, onUpdate,
}: {
  unidade: Unidade2026
  allUnidades: Unidade2026[]
  onBack: () => void
  onUpdate: (unitId: string, docId: string, status: DocStatus2026) => void
}) {
  const [filtro, setFiltro] = useState<DocStatus2026 | "todos">("todos")
  const [modalDoc, setModalDoc] = useState<Doc2026 | null>(null)

  const liveUnit = allUnidades.find(u => u.id === unidade.id) ?? unidade
  const prog = calcProg2026(liveUnit)
  const filtered = filtro === "todos" ? liveUnit.docs : liveUnit.docs.filter(d => d.status === filtro)
  const FILTER_OPTS: (DocStatus2026 | "todos")[] = ["todos","aprovado","em_revisao","enviado","pendente","reprovado"]

  const barColor = prog.rejected > 0 ? "#DC2626" : prog.pct >= 80 ? "#3D9B5A" : "#003D66"

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 border-b border-border shrink-0">
        <button onClick={onBack} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground mb-2 transition-colors">
          <ChevronLeft size={12} /> Voltar para visão geral
        </button>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#003D66] flex items-center justify-center shrink-0">
              <span className="text-white text-[10px] font-bold">{liveUnit.sigla}</span>
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">{liveUnit.nome}</p>
              <p className="text-[11px] text-muted-foreground">{prog.approved}/{prog.total} aprovados</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold leading-none" style={{ color: barColor }}>{prog.pct}%</p>
            <p className="text-[10px] text-muted-foreground">concluído</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${prog.pct}%`, background: barColor }} />
        </div>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {(Object.keys(DOC_STATUS_2026) as DocStatus2026[]).map(s => {
            const count = liveUnit.docs.filter(d => d.status === s).length
            if (!count) return null
            return (
              <span key={s} className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold", DOC_STATUS_2026[s].badge)}>
                {count} {DOC_STATUS_2026[s].label.toLowerCase()}
              </span>
            )
          })}
        </div>
      </div>

      {/* Filter bar */}
      <div className="px-5 py-2 border-b border-border shrink-0 flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] text-muted-foreground font-medium mr-0.5">Filtrar:</span>
        {FILTER_OPTS.map(s => (
          <button key={s} onClick={() => setFiltro(s)}
            className={cn(
              "text-[10px] px-2 py-0.5 rounded-full font-semibold border transition-all",
              filtro === s
                ? s === "todos"
                  ? "bg-[#003D66] text-white border-[#003D66]"
                  : DOC_STATUS_2026[s as DocStatus2026].badge
                : "bg-transparent border-border text-muted-foreground hover:border-[#003D66]/40 hover:text-foreground"
            )}>
            {s === "todos" ? "Todos" : DOC_STATUS_2026[s as DocStatus2026].label}
          </button>
        ))}
      </div>

      {/* Document list */}
      <div className="flex-1 overflow-y-auto divide-y divide-border">
        {filtered.map(doc => {
          const cfg = DOC_STATUS_2026[doc.status]
          const canOpen = doc.status !== "pendente"
          return (
            <div key={doc.id}
              onClick={() => canOpen && setModalDoc(doc)}
              className={cn(
                "flex items-center gap-3 px-5 py-3.5 transition-colors",
                canOpen ? "cursor-pointer hover:bg-accent/20 group" : "opacity-50"
              )}>
              <div className={cn("w-2 h-2 rounded-full shrink-0 mt-0.5", cfg.dot)} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-xs font-medium truncate">{doc.nome}</p>
                  {doc.obrigatorio && <span className="text-[9px] text-red-500 font-bold shrink-0">*</span>}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {doc.categoria}{doc.dataEnvio ? ` · ${doc.dataEnvio}/2026` : ""}
                </p>
              </div>
              <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0", cfg.badge)}>
                {cfg.label}
              </span>
              {canOpen && (
                <Eye size={12} className="text-muted-foreground/0 group-hover:text-muted-foreground/50 transition-colors shrink-0" />
              )}
            </div>
          )
        })}
      </div>

      {modalDoc && (
        <DocModal2026
          doc={modalDoc}
          unidadeNome={liveUnit.nome}
          onClose={() => setModalDoc(null)}
          onApprove={() => onUpdate(liveUnit.id, modalDoc.id, "aprovado")}
          onReject={() => onUpdate(liveUnit.id, modalDoc.id, "reprovado")}
        />
      )}
    </div>
  )
}

// ─── Validation overview (folder-level summary) ───────────────────────────────

function ValidationOverview2026({
  unidades, onSelectUnit,
}: {
  unidades: Unidade2026[]
  onSelectUnit: (id: string) => void
}) {
  const totalDocs     = unidades.reduce((s, u) => s + u.docs.length, 0)
  const totalApproved = unidades.reduce((s, u) => s + u.docs.filter(d => d.status === "aprovado").length, 0)
  const overallPct    = Math.round((totalApproved / totalDocs) * 100)

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4">
      {/* Overall progress card */}
      <Card className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Progresso Geral — CNH 2026</p>
            <p className="text-xs text-muted-foreground mt-0.5">{totalApproved} de {totalDocs} documentos aprovados</p>
          </div>
          <p className="text-2xl font-bold text-[#003D66]">{overallPct}%</p>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-[#003D66] rounded-full transition-all" style={{ width: `${overallPct}%` }} />
        </div>
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          {(Object.keys(DOC_STATUS_2026) as DocStatus2026[]).map(s => {
            const count = unidades.reduce((acc, u) => acc + u.docs.filter(d => d.status === s).length, 0)
            if (!count) return null
            return (
              <div key={s} className="flex items-center gap-1.5">
                <div className={cn("w-2 h-2 rounded-full shrink-0", DOC_STATUS_2026[s].dot)} />
                <span className="text-[11px] text-muted-foreground">{count} {DOC_STATUS_2026[s].label.toLowerCase()}</span>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Per-unit progress */}
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Progresso por Unidade</p>
      <div className="space-y-2">
        {unidades.map(unit => {
          const prog = calcProg2026(unit)
          const barColor = prog.rejected > 0 ? "#DC2626" : prog.pct >= 80 ? "#3D9B5A" : "#003D66"
          return (
            <Card key={unit.id}
              className="p-4 cursor-pointer hover:border-[#003D66]/30 hover:shadow-sm transition-all group"
              onClick={() => onSelectUnit(unit.id)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#003D66] flex items-center justify-center shrink-0">
                    <span className="text-white text-[9px] font-bold">{unit.sigla}</span>
                  </div>
                  <p className="text-xs font-semibold">{unit.nome}</p>
                  {prog.rejected > 0 && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-semibold">
                      {prog.rejected} reprovado{prog.rejected > 1 ? "s" : ""}
                    </span>
                  )}
                  {prog.rejected === 0 && prog.pending > 0 && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                      {prog.pending} pendente{prog.pending > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold" style={{ color: barColor }}>{prog.pct}%</span>
                  <ChevronRight size={13} className="text-muted-foreground/30 group-hover:text-[#003D66] group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${prog.pct}%`, background: barColor }} />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">
                {prog.approved} aprovados · {prog.inProg} em análise · {prog.pending} pendentes
              </p>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

// ─── Simple folder file list (stateful, with drag & drop + file picker) ──────

type FolderFile2026 = { id: string; nome: string; tamanho: string; data: string }

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

function FolderFileList2026({ title, files: initialFiles }: {
  title: string
  files: { nome: string; tamanho: string; data: string }[]
}) {
  const { toast } = useToast()
  const [files, setFiles] = useState<FolderFile2026[]>(() =>
    initialFiles.map((f, i) => ({ ...f, id: `init-${i}` }))
  )
  const [isDragging, setIsDragging] = useState(false)

  function addFromList(fileList: FileList) {
    const novos: FolderFile2026[] = Array.from(fileList).map(f => ({
      id: Math.random().toString(36).slice(2),
      nome: f.name,
      tamanho: fmtSize(f.size),
      data: new Date().toLocaleDateString("pt-BR"),
    }))
    setFiles(prev => [...prev, ...novos])
    toast({ title: `${novos.length} arquivo${novos.length > 1 ? "s" : ""} adicionado${novos.length > 1 ? "s" : ""}`, variant: "info" })
  }

  function openPicker() {
    const input = document.createElement("input")
    input.type = "file"
    input.multiple = true
    input.onchange = () => { if (input.files?.length) addFromList(input.files) }
    input.click()
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files.length) addFromList(e.dataTransfer.files)
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-5 gap-3"
      onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragging(false) }}
      onDrop={handleDrop}>

      <div className="flex items-center justify-between shrink-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{title}</p>
        <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5" onClick={openPicker}>
          <Plus size={11} /> Novo arquivo
        </Button>
      </div>

      {isDragging ? (
        <div className="flex-1 rounded-xl border-2 border-dashed border-primary/50 bg-primary/5 flex flex-col items-center justify-center gap-2">
          <Upload size={22} className="text-primary/50" />
          <p className="text-xs font-medium text-primary">Solte os arquivos aqui</p>
        </div>
      ) : (
        <Card className="flex-1 overflow-hidden flex flex-col">
          {files.length === 0 ? (
            <button
              onClick={openPicker}
              className="flex-1 flex flex-col items-center justify-center gap-3 hover:bg-accent/20 transition-colors rounded-xl">
              <Upload size={24} className="text-muted-foreground/25" />
              <div className="text-center">
                <p className="text-xs font-medium text-muted-foreground">Arraste arquivos ou clique em "Novo arquivo"</p>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">Qualquer tipo de arquivo</p>
              </div>
            </button>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {files.map(f => (
                <div key={f.id} className="flex items-center gap-3 px-4 py-3.5 group hover:bg-accent/20 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                    <FileText size={14} className="text-[#185FA5]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{f.nome}</p>
                    <p className="text-[11px] text-muted-foreground">{f.tamanho} · {f.data}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="sm" variant="ghost" className="h-7 text-xs gap-1"
                      onClick={() => toast({ title: "Download iniciado", description: `"${f.nome}"`, variant: "info" })}>
                      <Download size={11} /> Baixar
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => setFiles(prev => prev.filter(x => x.id !== f.id))}>
                      <Trash2 size={11} />
                    </Button>
                  </div>
                </div>
              ))}
              <div className="px-4 py-2.5">
                <button className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-primary transition-colors"
                  onClick={openPicker}>
                  <Plus size={12} /> Adicionar arquivo
                </button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

// ─── Orientações view ─────────────────────────────────────────────────────────

function OrientacoesView2026() {
  const { toast } = useToast()
  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Orientações do Processo 2026</p>
      <Card className="p-5 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
            <FileText size={18} className="text-red-600" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold leading-snug">Orientações — Validação de Documentos CNH Industrial 2026.pdf</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">1.4 MB · Atualizado em 03/04/2026</p>
            <Button size="sm" variant="outline" className="mt-2 h-7 text-xs gap-1.5"
              onClick={() => toast({ title: "Download iniciado", variant: "info" })}>
              <Download size={11} /> Baixar PDF
            </Button>
          </div>
        </div>
        <div className="border-t border-border pt-4 space-y-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Resumo do processo</p>
          {[
            { n: "1", titulo: "Envio de documentos",     desc: "O responsável de cada unidade envia os documentos obrigatórios para a pasta correspondente." },
            { n: "2", titulo: "Revisão pelo backoffice", desc: "A equipe GoNext analisa cada documento, aprovando ou solicitando correções." },
            { n: "3", titulo: "Validação final",         desc: "Documentos aprovados são registrados como validados. Pendências devem ser resolvidas até o prazo." },
          ].map(step => (
            <div key={step.n} className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-[#003D66] flex items-center justify-center text-white text-[9px] font-bold shrink-0 mt-0.5">
                {step.n}
              </div>
              <div>
                <p className="text-xs font-semibold">{step.titulo}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-border pt-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground mb-3">Documentos obrigatórios</p>
          <div className="space-y-1.5">
            {DOC_BASE_2026.filter(d => d.obrigatorio).map(d => (
              <div key={d.id} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#003D66] shrink-0" />
                <span className="text-[11px]">{d.nome}</span>
                <span className="text-[10px] text-muted-foreground">· {d.categoria}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}

// ─── CnhDocumentos2026 — main export ─────────────────────────────────────────

export function CnhDocumentos2026() {
  const [unidades, setUnidades] = useState<Unidade2026[]>(UNIDADES_2026_INIT)
  const [selected, setSelected] = useState<string>("validacao")
  const [unitId, setUnitId] = useState<string | null>(null)

  function handleUpdateDoc(unitID: string, docId: string, status: DocStatus2026) {
    setUnidades(prev => prev.map(u =>
      u.id === unitID
        ? {
            ...u,
            docs: u.docs.map(d =>
              d.id === docId
                ? { ...d, status, dataEnvio: d.dataEnvio ?? new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) }
                : d
            ),
          }
        : u
    ))
  }

  function selectNode(id: string) {
    if (unidades.some(u => u.id === id)) {
      setSelected(id)
      setUnitId(id)
    } else {
      setSelected(id)
      setUnitId(null)
    }
  }

  const selectedUnit = unitId ? unidades.find(u => u.id === unitId) ?? null : null

  // Folder tree definition
  type TNode = { id: string; label: string; isPdf?: boolean; children?: TNode[] }
  const tree: TNode[] = [
    { id: "contratos",    label: "Contratos"                   },
    { id: "docs-cliente", label: "Documentos do Cliente"        },
    { id: "atas",         label: "Atas"                         },
    { id: "conselho",     label: "Conselho"                     },
    {
      id: "validacao", label: "Validação de Documentos 2026",
      children: [
        { id: "orientacoes", label: "Orientações do Processo 2026.pdf", isPdf: true },
        ...unidades.map(u => ({ id: u.id, label: `${u.sigla} — ${u.nome}` })),
      ],
    },
  ]

  function renderTree(nodes: TNode[], depth = 0): React.ReactNode {
    return nodes.map(node => {
      const isActive = unitId ? unitId === node.id : selected === node.id
      const unitData = unidades.find(u => u.id === node.id)
      const prog = unitData ? calcProg2026(unitData) : null
      const barColor = prog ? (prog.rejected > 0 ? "#DC2626" : prog.pct >= 80 ? "#3D9B5A" : "#003D66") : "#003D66"
      const isExpanded = node.id === "validacao" // always expanded

      return (
        <div key={node.id}>
          <button
            onClick={() => selectNode(node.id)}
            style={{ paddingLeft: `${12 + depth * 14}px` }}
            className={cn(
              "w-full flex items-center gap-1.5 pr-3 py-1.5 rounded-md text-left transition-all",
              isActive
                ? "bg-[#003D66]/[0.07] text-[#003D66] font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
            )}>
            {node.isPdf
              ? <FileText size={12} className="shrink-0 text-red-400" />
              : <FolderOpen size={12} className={cn("shrink-0", isActive ? "text-[#003D66]" : "text-amber-400")} />
            }
            <span className="text-[11px] truncate flex-1 text-left">{node.label}</span>
            {prog && (
              <span className="text-[9px] font-bold shrink-0" style={{ color: barColor }}>
                {prog.pct}%
              </span>
            )}
          </button>
          {node.children && isExpanded && (
            <div>{renderTree(node.children, depth + 1)}</div>
          )}
        </div>
      )
    })
  }

  // Right panel content
  function renderContent() {
    if (selectedUnit) {
      return (
        <ChecklistUnidade2026
          unidade={selectedUnit}
          allUnidades={unidades}
          onBack={() => { setUnitId(null); setSelected("validacao") }}
          onUpdate={handleUpdateDoc}
        />
      )
    }
    switch (selected) {
      case "validacao":
        return (
          <ValidationOverview2026
            unidades={unidades}
            onSelectUnit={id => { setUnitId(id); setSelected(id) }}
          />
        )
      case "orientacoes":
        return <OrientacoesView2026 />
      case "contratos":
        return (
          <FolderFileList2026 title="Contratos" files={[
            { nome: "Contrato de Prestação de Serviços — GoNext × CNH Industrial 2026.pdf", tamanho: "1.2 MB", data: "10/01/2026" },
            { nome: "Aditivo 01 — Ampliação de Escopo Regional.pdf",                        tamanho: "420 KB", data: "15/02/2026" },
          ]} />
        )
      case "docs-cliente":
        return (
          <FolderFileList2026 title="Documentos do Cliente" files={[
            { nome: "Contrato Social CNH Industrial Brasil Ltda.pdf",  tamanho: "3.1 MB", data: "05/01/2026" },
            { nome: "Quadro de Sócios e Administradores 2026.pdf",     tamanho: "280 KB", data: "07/01/2026" },
            { nome: "CNPJ — Comprovante de Situação Cadastral.pdf",    tamanho: "95 KB",  data: "06/01/2026" },
            { nome: "Certidão Negativa de Débitos Federais.pdf",       tamanho: "120 KB", data: "10/01/2026" },
          ]} />
        )
      case "atas":
        return (
          <FolderFileList2026 title="Atas" files={[
            { nome: "Ata — Reunião de Kickoff do Projeto 2026.pdf",       tamanho: "310 KB", data: "15/01/2026" },
            { nome: "Ata — Alinhamento de Metodologia com Diretoria.pdf", tamanho: "295 KB", data: "03/02/2026" },
            { nome: "Ata — Reunião de Acompanhamento Q1 2026.pdf",        tamanho: "340 KB", data: "02/04/2026" },
          ]} />
        )
      case "conselho":
        return (
          <FolderFileList2026 title="Conselho" files={[
            { nome: "Composição do Conselho de Administração CNH Brasil 2026.pdf", tamanho: "230 KB", data: "10/01/2026" },
            { nome: "Regimento Interno do Conselho 2026.pdf",                      tamanho: "870 KB", data: "15/01/2026" },
            { nome: "Ata de Eleição do Conselho — Mandato 2026–2028.pdf",          tamanho: "410 KB", data: "12/01/2026" },
          ]} />
        )
      default:
        return (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">Selecione uma pasta</p>
          </div>
        )
    }
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Left: folder tree */}
      <div className="w-52 shrink-0 border-r border-border flex flex-col overflow-hidden bg-card">
        <div className="px-3 pt-3 pb-2.5 shrink-0 border-b border-border">
          <div className="flex items-center gap-2 px-1">
            <Building2 size={13} className="text-[#003D66] shrink-0" />
            <span className="text-[11px] font-semibold text-[#003D66] leading-tight">CNH Industrial Brasil</span>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {renderTree(tree)}
        </div>
      </div>

      {/* Right: content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {renderContent()}
      </div>
    </div>
  )
}

// ─── CNH Usuários Tab ─────────────────────────────────────────────────────────

function CnhUsuariosTab() {
  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-base font-semibold">Usuários</p>
          <p className="text-xs text-muted-foreground">Pessoas com acesso à plataforma CNH Industrial</p>
        </div>
        <Button size="sm"><UserPlus size={13} /> Adicionar Usuário</Button>
      </div>
      <Card className="p-6 text-center text-sm text-muted-foreground">
        Nenhum usuário vinculado. Clique em "Adicionar Usuário" para convidar pessoas.
      </Card>
    </div>
  )
}

// ─── CnhView (main export) ────────────────────────────────────────────────────

export function CnhView() {
  return (
    <Tabs defaultValue="visao" className="flex flex-col flex-1 overflow-hidden">
      <TabsList>
        <TabsTrigger value="visao"><MapPin size={14} />Visão Geral</TabsTrigger>
        <TabsTrigger value="projetos"><FolderOpen size={14} />Projetos</TabsTrigger>
        <TabsTrigger value="usuarios"><Users size={14} />Usuários</TabsTrigger>
      </TabsList>
      <TabsContent value="visao"><CnhVisaoGeral /></TabsContent>
      <TabsContent value="projetos" className="flex flex-col overflow-hidden"><CnhProjetosTab /></TabsContent>
      <TabsContent value="usuarios"><CnhUsuariosTab /></TabsContent>
    </Tabs>
  )
}
