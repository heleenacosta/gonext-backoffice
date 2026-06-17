"use client"
import { useParams } from "next/navigation"
import { useState, type FormEvent } from "react"
import { Pie, PieChart, Cell, Label } from "recharts"
import brasilMap from "@svg-maps/brazil"
import { cn } from "@/lib/utils"
import { Topbar } from "@/components/layout/topbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useToast, InlineError } from "@/components/ui/toast"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { PageTabs as Tabs, PageTabsList as TabsList, PageTabsTrigger as TabsTrigger, PageTabsContent as TabsContent } from "@/components/ui/page-tabs"
import {
  Plus, UserPlus, Bell, FileText, ChevronLeft,
  CheckCircle2, Clock, Paperclip, BarChart2, Calendar, Users,
  LayoutDashboard, Briefcase, ListChecks, Sparkles, Star, MessageSquare, ChevronDown,
  CalendarDays, Circle, Video, Pencil, Trash2, MapPin, Link2, Eye,
  PenLine, ScrollText, Upload,
} from "lucide-react"
import { CronogramaGantt } from "@/components/cronograma-gantt"
import {
  type Atividade, type Fase, fasesIniciais,
} from "@/lib/cronograma"
import { PlanoFases, type FasePlano } from "@/components/cronograma/plano-fases"

// ── Mock data ──────────────────────────────────────────────────
type Unidade = { uf: string; nome: string; score: number }

type ReuniaoTipo = "online" | "presencial"
type Reuniao = {
  titulo: string
  data: string
  participantes: string
  status: "realizada" | "agendar"
  tipo: ReuniaoTipo
  calendario?: "google" | "microsoft"
  notificado?: boolean
  documento?: string
}

const empresasData: Record<string, {
  nome: string; setor: string; consultor: string; inicio: string; fim: string; score: number; unidades?: Unidade[]; novo?: boolean; tipoDocumentos?: boolean
}> = {
  "1": {
    nome: "Plantar Agro", setor: "Agronegócio", consultor: "Helena Costa", inicio: "10/01/2025", fim: "30/09/2025", score: 78,
    unidades: [
      { uf: "MT", nome: "Fazenda Mato Grosso", score: 82 },
      { uf: "BA", nome: "Unidade Bahia",       score: 48 },
      { uf: "GO", nome: "Unidade Goiás",       score: 65 },
      { uf: "MG", nome: "Unidade Minas Gerais", score: 90 },
      { uf: "SP", nome: "Matriz São Paulo",    score: 78 },
    ],
  },
  "2": { nome: "TechBr Soluções",     setor: "Tecnologia",  consultor: "Lucas Mendes",    inicio: "15/02/2025", fim: "15/08/2025", score: 92 },
  "3": { nome: "Grupo Farinha & Cia", setor: "Alimentação", consultor: "Ana Paula Silva", inicio: "01/03/2025", fim: "30/11/2025", score: 45 },
  "4": { nome: "Metalúrgica Santos",  setor: "Indústria",   consultor: "Lucas Mendes",    inicio: "20/01/2025", fim: "20/10/2025", score: 61 },
  "5": { nome: "Farmácias Bem Estar", setor: "Saúde",       consultor: "Helena Costa",    inicio: "05/03/2025", fim: "05/12/2025", score: 83 },
  "6": { nome: "Distribuidora Norte", setor: "Logística",   consultor: "Ana Paula Silva", inicio: "12/02/2025", fim: "12/09/2025", score: 57 },
  "7": { nome: "Casa China",          setor: "Varejo",      consultor: "Helena Costa",    inicio: "01/04/2025", fim: "31/10/2025", score: 88 },
  "8": { nome: "Agropecuária Verde",  setor: "Agronegócio", consultor: "Lucas Mendes",    inicio: "18/03/2025", fim: "18/12/2025", score: 70 },
  "9":  { nome: "Horizonte Holding",   setor: "Serviços",    consultor: "Helena Costa",    inicio: "17/06/2026", fim: "—",          score: 0, novo: true },
  "10": { nome: "Holding Serra Verde", setor: "Holding",     consultor: "Helena Costa",    inicio: "01/04/2026", fim: "31/03/2027", score: 0, tipoDocumentos: true },
}

// ── Projeto baseado em documentos (Plano de Trabalho) ───────────
type EntregaTipo   = "assinatura" | "ata" | "documento"
type EntregaStatus = "pendente" | "em_andamento" | "concluido" | "aguardando_assinatura"
type Assinante     = { nome: string; cargo: string; assinado: boolean; data?: string }
type Entrega = {
  id: string; nome: string; tipo: EntregaTipo; status: EntregaStatus
  descricao?: string; assinantes?: Assinante[]; dataEntrega?: string
}
type FaseEntregas = { numero: number; nome: string; status: "pendente" | "em_andamento" | "concluido"; entregas: Entrega[] }

const ENTREGA_TIPO_LABEL: Record<EntregaTipo, string>   = { assinatura: "Requer assinatura", ata: "Ata", documento: "Documento" }
const ENTREGA_STATUS_LABEL: Record<EntregaStatus, string> = {
  pendente: "Pendente", em_andamento: "Em elaboração", concluido: "Concluído", aguardando_assinatura: "Aguardando assinatura",
}

const fasesDocumentos: FaseEntregas[] = [
  {
    numero: 1, nome: "Diagnóstico", status: "concluido",
    entregas: [
      { id: "e1", nome: "Relatório de Entrevistas em Profundidade", tipo: "documento", status: "concluido", dataEntrega: "10/04/2026" },
      { id: "e2", nome: "Ata — Alinhamento de Expectativas e Customização do Projeto", tipo: "ata", status: "concluido", dataEntrega: "15/04/2026" },
    ],
  },
  {
    numero: 2, nome: "Instrumentos da Governança", status: "em_andamento",
    entregas: [
      {
        id: "e3", nome: "PDGC — Protocolo Geral de Governança", tipo: "assinatura", status: "aguardando_assinatura",
        descricao: "Formaliza as regras de governança nas dimensões de Sociedade, Família e Gestão.",
        assinantes: [
          { nome: "Ricardo Serra",  cargo: "Sócio-Fundador",     assinado: false },
          { nome: "Camila Serra",   cargo: "Sócia",              assinado: false },
          { nome: "Fernando Serra", cargo: "Sócio",              assinado: false },
          { nome: "Helena Costa",   cargo: "Consultora GoNext",  assinado: true, data: "20/05/2026" },
        ],
      },
      { id: "e4", nome: "Ata — Apresentação do Regimento Interno do CAD", tipo: "ata", status: "em_andamento" },
    ],
  },
  {
    numero: 3, nome: "Conselho de Administração", status: "pendente",
    entregas: [
      { id: "e5", nome: "Ata — Análise do Funcionamento do Conselho de Administração", tipo: "ata", status: "pendente" },
      { id: "e6", nome: "Documento — Indicadores de Performance do Conselho", tipo: "documento", status: "pendente" },
      { id: "e7", nome: "Documento — Sumário Executivo e Calendário Anual", tipo: "documento", status: "pendente" },
    ],
  },
  {
    numero: 4, nome: "Sucessão", status: "pendente",
    entregas: [
      { id: "e8", nome: "Ata — Modelagem do Processo Sucessório", tipo: "ata", status: "pendente", descricao: "Formaliza as principais regras do processo sucessório definidas com os sócios." },
      { id: "e9", nome: "Assessment dos Herdeiros e Sucessores", tipo: "documento", status: "pendente" },
      { id: "e10", nome: "PDI — Plano de Desenvolvimento Individual dos Herdeiros", tipo: "documento", status: "pendente" },
    ],
  },
  {
    numero: 5, nome: "Acompanhamento", status: "pendente",
    entregas: [
      { id: "e11", nome: "Atas das Reuniões do Conselho", tipo: "ata", status: "pendente" },
      { id: "e12", nome: "Documento — Sistemática de Implementação do Conselho", tipo: "documento", status: "pendente" },
      { id: "e13", nome: "Relatório de Performance e Metas Econômico-Financeiras", tipo: "documento", status: "pendente" },
    ],
  },
]

const projetos = [
  { id: 1, nome: "Diagnóstico de Governança Corporativa", inicio: "Jan", fim: "Mar", status: "concluido",  progresso: 100 },
  { id: 2, nome: "Avaliação de Compliance",               inicio: "Mar", fim: "Jun", status: "andamento",  progresso: 65  },
  { id: 3, nome: "Maturidade ESG",                        inicio: "Jun", fim: "Set", status: "andamento",  progresso: 20  },
  { id: 4, nome: "Gestão de Riscos",                      inicio: "Set", fim: "Nov", status: "pendente",   progresso: 0   },
]

const meses = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"]

const historico = [
  { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "12/05/2025" },
  { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "14/05/2025" },
  { nome: "Roberto Farias",  cargo: "COO",         respondeu: false, data: null         },
  { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: false, data: null         },
  { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "10/05/2025" },
]

// Rastreamento de uso da plataforma pelo lado do cliente — acessos a indicadores e documentos
type AcessoTipo = "indicador" | "documento"
type AcessoAcao = "acessou" | "abriu" | "visualizou"
type AcessoPlataforma = {
  usuario: string
  cargo: string
  tipo: AcessoTipo
  nome: string
  acao: AcessoAcao
  data: string
  hora: string
}
const acessosPlataforma: AcessoPlataforma[] = [
  { usuario: "Carlos Souza",   cargo: "CEO",        tipo: "indicador",  nome: "Avaliação de Compliance",     acao: "acessou",    data: "12/06/2026", hora: "09:14" },
  { usuario: "Mariana Lima",   cargo: "CFO",        tipo: "documento",  nome: "Ata Reunião Maio.docx",        acao: "abriu",      data: "12/06/2026", hora: "10:02" },
  { usuario: "André Costa",    cargo: "Diretor TI", tipo: "indicador",  nome: "Diagnóstico de Governança",    acao: "visualizou", data: "11/06/2026", hora: "16:45" },
  { usuario: "Carlos Souza",   cargo: "CEO",        tipo: "documento",  nome: "Relatório de Compliance.pdf",  acao: "visualizou", data: "11/06/2026", hora: "14:20" },
  { usuario: "Patrícia Mendes", cargo: "Conselheira", tipo: "indicador", nome: "Maturidade ESG",              acao: "acessou",    data: "10/06/2026", hora: "11:30" },
  { usuario: "Roberto Farias", cargo: "COO",        tipo: "documento",  nome: "Apresentação Kickoff.pptx",    acao: "abriu",      data: "09/06/2026", hora: "08:55" },
]
const ACESSO_ACAO_LABEL: Record<AcessoAcao, string> = {
  acessou: "Acessou o indicador",
  abriu: "Abriu o documento",
  visualizou: "Visualizou",
}

// Indicadores com data de criação e respondentes detalhados
const indicadores = [
  {
    id: 1,
    nome: "Diagnóstico de Governança",
    criacao: "12/03/2025",
    inicio: "12/03/2025",
    fim: "30/06/2025",
    status: "andamento",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "20/04/2025", score: 74 },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "22/04/2025", score: 81 },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: false, data: null,         score: null },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: false, data: null,         score: null },
      { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "18/04/2025", score: 69 },
    ],
  },
  {
    id: 2,
    nome: "Avaliação de Compliance",
    criacao: "08/01/2025",
    inicio: "08/01/2025",
    fim: "28/02/2025",
    status: "concluido",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "10/02/2025", score: 88 },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "11/02/2025", score: 92 },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: true,  data: "12/02/2025", score: 79 },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: true,  data: "13/02/2025", score: 85 },
      { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "14/02/2025", score: 91 },
    ],
    resultado: {
      pct: 61,
      nivel: "Efetivo",
      descricao: "A organização considera, em sua maioria, as práticas de Compliance de forma estruturada e formalizadas, mantendo mecanismos de controle e melhoria contínua integrados ao modelo de gestão.",
      temas: [
        {
          nome: "Família", pct: 60, nivel: "Efetivo", cor: "#003D66",
          descricao: "A família empresária demonstra avanços na formalização de princípios, valores e critérios de equidade, ainda com pontos de atenção na sucessão e nos fóruns de discussão familiar.",
          caracteristicas: [
            "Princípios e valores formalizados e conhecidos pela família e colaboradores;",
            "Critérios de equidade e meritocracia aplicados de forma mais consistente entre familiares e não familiares;",
            "Processo sucessório e fóruns de discussão familiar ainda pouco estruturados.",
          ],
          subtemas: [
            { nome: "Princípios e Valores", score: 80 },
            { nome: "Equidade no Tratamento", score: 60 },
            { nome: "Sucessão Familiar no Negócio", score: 20 },
            { nome: "Fórum Temas Familiares / Conselho de Família", score: 45 },
          ],
        },
        {
          nome: "Gestão", pct: 45, nivel: "Informal", cor: "#A9AEBB",
          descricao: "A gestão ainda opera de forma majoritariamente informal, com avanços pontuais em planejamento e estrutura organizacional, mas sem padronização consistente de processos e tecnologia.",
          caracteristicas: [
            "Planejamento estratégico e orçamentário pouco formalizado, com atuação mais reativa;",
            "Estrutura organizacional em definição, com responsabilidades parcialmente claras;",
            "Baixa utilização de sistemas integrados e ferramentas analíticas de gestão.",
          ],
          subtemas: [
            { nome: "Planejamento", score: 55 },
            { nome: "Pessoas", score: 50 },
            { nome: "Processos", score: 40 },
            { nome: "Tecnologia", score: 35 },
          ],
        },
        {
          nome: "Propriedade", pct: 15, nivel: "Elementar", cor: "#E8A0A0",
          descricao: "A propriedade apresenta baixa formalização das estruturas de governança societária, com Conselhos, acordos e estrutura societária pouco estruturados.",
          caracteristicas: [
            "Conselhos de Administração e de Sócios pouco ou nada formalizados;",
            "Ausência de acordo de sócios/acionistas e de mecanismos de compliance estruturados;",
            "Estrutura societária pouco alinhada aos objetivos patrimoniais e sucessórios.",
          ],
          subtemas: [
            { nome: "Conselho de Administração / Consultivo", score: 20 },
            { nome: "Riscos e Compliance", score: 15 },
            { nome: "Conselho de Sócios / Acionistas", score: 10 },
            { nome: "Acordo de Sócios / Acionistas", score: 15 },
            { nome: "Estrutura Societária", score: 15 },
          ],
        },
      ],
    },
    avaliacaoConsultor: {
      autor: "Helena Costa",
      cargo: "Consultora",
      data: "20/02/2025",
      notaFinal: 4,
      analiseGeral: "No geral, a empresa demonstra avanços relevantes na maturidade de governança, com destaque para a formalização de princípios e valores junto à família empresária. Os principais pontos de atenção estão concentrados na Propriedade, onde a ausência de Conselhos formalizados e de acordo entre sócios representa o maior risco para a continuidade do negócio. Recomenda-se priorizar, nos próximos 6 a 12 meses, a estruturação societária e os fóruns de governança, sem deixar de avançar na profissionalização da gestão.",
      porTema: [
        { tema: "Família", nota: 4, comentario: "A empresa demonstra avanços relevantes na formalização de princípios e valores. O Conselho de Família ainda precisa de maior ritualização para sustentar as decisões e preparar a sucessão das próximas gerações." },
        { tema: "Gestão", nota: 3, comentario: "Recomendo priorizar a formalização do planejamento estratégico e orçamentário, além de avançar na estruturação organizacional e na adoção de ferramentas de gestão integradas." },
        { tema: "Propriedade", nota: null, comentario: "Ainda não foi possível avaliar a propriedade em profundidade — recomenda-se uma reunião dedicada com os sócios para iniciar a formalização de acordos básicos sobre direitos e deveres." },
      ],
    },
  },
  {
    id: 3,
    nome: "Maturidade ESG",
    criacao: "22/04/2025",
    inicio: "22/04/2025",
    fim: "31/08/2025",
    status: "pendente",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: false, data: null, score: null },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: false, data: null, score: null },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: false, data: null, score: null },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: false, data: null, score: null },
    ],
  },
]

// Características comuns gerais por nível — exibidas no card "Sua empresa atingiu o nível X"
const NIVEL_CARACTERISTICAS: Record<string, string[]> = {
  Elementar: [
    "Práticas de gestão, propriedade e família ainda informais e pouco documentadas;",
    "Decisões concentradas nos sócios ou fundadores, sem fóruns estruturados;",
    "Ausência de acordos formais entre sócios e de planejamento sucessório.",
  ],
  Informal: [
    "Primeiros avanços na formalização de processos, papéis e responsabilidades;",
    "Discussões sobre estratégia e resultados ocorrem, mas de forma pouco sistemática;",
    "Conselhos e fóruns de família ainda em estágio inicial de estruturação.",
  ],
  Efetivo: [
    "Discussão mais formal sobre a estratégia da empresa com a participação de mais pessoas;",
    "Comitê de Gestão ou Conselho pode estar implantado;",
    "Acordo de Sócios e de Família podem estar formalizados;",
  ],
  Avançado: [
    "Governança institucionalizada, com Conselhos atuantes e processos de melhoria contínua;",
    "Decisões estratégicas amparadas por avaliações formais e indicadores de desempenho;",
    "Sucessão, propriedade e relações familiares tratadas com alto grau de profissionalização.",
  ],
}

// Recomendações por tema, de acordo com o nível atingido (card "Temas Avaliados")
const RECOMENDACOES_TEMA: Record<string, Record<string, string>> = {
  Elementar: {
    Gestão: "Priorizar a formalização mínima de planejamento, orçamento, indicadores e papéis-chave.",
    Propriedade: "Iniciar acordos básicos entre sócios, definindo regras de decisão, direitos e deveres.",
    Família: "Promover conversas estruturadas sobre valores, limites entre família e empresa e primeiros alinhamentos sobre sucessão.",
  },
  Informal: {
    Gestão: "Consolidar processos, rotinas de acompanhamento de resultados e estrutura organizacional clara.",
    Propriedade: "Formalizar Conselho de Sócios e fortalecer acordos societários, reduzindo interferências no dia a dia.",
    Família: "Avançar na formalização de um acordo de família e criar fóruns regulares para tratar temas familiares.",
  },
  Efetivo: {
    Gestão: "Aprofundar a profissionalização, fortalecer conselhos, comitês e gestão de riscos.",
    Propriedade: "Utilizar o Conselho de Administração como instância estratégica, com avaliações e decisões estruturadas.",
    Família: "Formalizar planos de sucessão, critérios meritocráticos e preparar as próximas gerações.",
  },
  Avançado: {
    Gestão: "Manter melhoria contínua, inovação, sucessão executiva e avaliação constante dos órgãos de governança.",
    Propriedade: "Atuar de forma estratégica e disciplinada, com foco em valor de longo prazo.",
    Família: "Fortalecer o Conselho de Família, educação continuada dos herdeiros e mecanismos que preservem harmonia e legado.",
  },
}

// Textos de apoio para o detalhamento da nota por subtema (Resultado Geral)
const SUBTEMA_TEXTOS: Record<string, { abaixo: string; acima: string }> = {
  "Planejamento": {
    abaixo: "A empresa pode apresentar baixa formalização do planejamento estratégico e financeiro, com atuação mais reativa e dependente dos gestores-chave. Orçamento, indicadores e acompanhamento de resultados tendem a ocorrer de maneira pouco estruturada. Também pode haver baixa previsibilidade financeira e pouca utilização de dados para tomada de decisão.",
    acima: "A empresa demonstra maior organização do planejamento estratégico e financeiro, com metas, indicadores e orçamento formalizados. Há acompanhamento periódico de resultados e maior utilização de informações gerenciais para tomada de decisão.",
  },
  "Pessoas": {
    abaixo: "A empresa pode apresentar estrutura organizacional pouco definida, com responsabilidades e critérios de gestão de pessoas pouco formalizados. Avaliações de desempenho, políticas de remuneração e reconhecimento podem ocorrer de maneira subjetiva.",
    acima: "A empresa demonstra maior profissionalização da gestão de pessoas, com estrutura organizacional definida e clareza de responsabilidades. Os processos de avaliação, desenvolvimento e reconhecimento tendem a ocorrer de forma estruturada.",
  },
  "Processos": {
    abaixo: "A empresa pode apresentar processos pouco padronizados e excessivamente dependentes do conhecimento individual das equipes. A ausência de fluxos e procedimentos documentados tende a gerar retrabalho, inconsistências operacionais e dificuldade de escalabilidade.",
    acima: "A empresa demonstra maior organização operacional, com processos mapeados, padronizados e documentados.",
  },
  "Tecnologia": {
    abaixo: "A empresa pode apresentar baixa integração tecnológica e utilização limitada de sistemas gerenciais e ferramentas analíticas. Também pode haver fragilidades nas práticas de segurança da informação e dependência excessiva de controles manuais.",
    acima: "A empresa demonstra maior maturidade tecnológica, com utilização de sistemas integrados, ferramentas de BI e práticas mais estruturadas de segurança da informação.",
  },
  "Conselho de Administração / Consultivo": {
    abaixo: "A empresa pode apresentar baixa formalização dos Conselhos e dos mecanismos de supervisão estratégica. As reuniões tendem a ocorrer sem frequência definida, preparação prévia ou registro estruturado das decisões. Também pode haver forte concentração das decisões nos sócios ou fundadores.",
    acima: "A empresa demonstra maior estruturação da governança estratégica, com Conselhos formalizados e reuniões organizadas. Há preparação prévia, definição de pautas, registros formais e acompanhamento das decisões.",
  },
  "Riscos e Compliance": {
    abaixo: "A empresa pode apresentar baixa formalização das práticas de compliance, auditoria, ética e gestão de riscos. Políticas, controles e mecanismos de prevenção podem estar ausentes ou pouco estruturados, aumentando exposição a riscos operacionais, legais e reputacionais.",
    acima: "A empresa demonstra evolução na gestão de riscos e integridade corporativa, com políticas, controles e mecanismos de monitoramento mais estruturados. A presença de auditorias, canal de denúncias e práticas de compliance demonstra maior formalização dos mecanismos de controle, integridade e monitoramento.",
  },
  "Conselho de Sócios / Acionistas": {
    abaixo: "A empresa pode apresentar baixa formalização dos fóruns societários, com reuniões pouco estruturadas e forte centralização das decisões. Também pode haver ausência de espaços voltados ao alinhamento e preparação das próximas gerações.",
    acima: "A empresa demonstra maior organização da governança societária, com fóruns de sócios e acionistas estruturados e reuniões regulares.",
  },
  "Acordo de Sócios / Acionistas": {
    abaixo: "A empresa pode apresentar fragilidades na formalização das regras societárias e dos critérios que disciplinam a relação entre os sócios. Questões relacionadas à entrada, saída, transferência de participações e distribuição de resultados podem não estar claramente definidas.",
    acima: "A empresa demonstra maior maturidade na formalização das relações societárias, com regras mais claras para funcionamento da sociedade e proteção dos interesses dos sócios.",
  },
  "Estrutura Societária": {
    abaixo: "A empresa pode apresentar estrutura societária pouco alinhada aos objetivos estratégicos, patrimoniais e tributários. Também pode haver baixa separação entre patrimônio pessoal e empresarial, aumentando riscos patrimoniais e sucessórios.",
    acima: "A empresa demonstra maior organização societária e patrimonial, com estrutura alinhada aos objetivos estratégicos e sucessórios. A utilização de holdings e mecanismos de separação patrimonial indica maior organização patrimonial e societária.",
  },
  "Princípios e Valores": {
    abaixo: "A empresa pode não possuir princípios e valores claramente definidos ou formalizados. Quando existentes, podem estar pouco disseminados entre os familiares, gestores e colaboradores, com baixa presença nas práticas, comportamentos e decisões do dia a dia.",
    acima: "A empresa possui princípios e valores definidos e conhecidos pelos membros da família empresária, gestores e colaboradores. Esses valores podem estar formalizados em documentos institucionais e presentes nas práticas, comportamentos e decisões da organização.",
  },
  "Sucessão Familiar no Negócio": {
    abaixo: "A empresa pode apresentar baixa formalização do processo sucessório, sem critérios claros para preparação e escolha de sucessores. Questões relacionadas à sucessão tendem a ocorrer de maneira pouco estruturada, aumentando riscos de insegurança e conflitos familiares.",
    acima: "A empresa demonstra maior preparação para continuidade geracional, com critérios mais claros para desenvolvimento e sucessão das futuras lideranças. A existência de acordos e planos sucessórios demonstra maior formalização dos critérios de sucessão e preparação das futuras lideranças.",
  },
  "Equidade no Tratamento": {
    abaixo: "A empresa pode apresentar dificuldades na aplicação uniforme de critérios entre familiares e não familiares. Também pode haver maior tolerância a privilégios, baixa responsabilização e fragilidade na percepção de meritocracia.",
    acima: "A empresa demonstra maior compromisso com princípios de equidade, meritocracia e responsabilização. Os critérios de avaliação e tratamento tendem a ser aplicados de forma mais uniforme entre familiares e não familiares.",
  },
  "Fórum Temas Familiares / Conselho de Família": {
    abaixo: "A empresa pode apresentar ausência de fóruns estruturados para discussão de temas familiares e societários. Questões familiares e empresariais tendem a se misturar, aumentando riscos de conflitos e desalinhamentos.",
    acima: "A empresa demonstra maior organização da governança familiar, com fóruns específicos para discussão de temas da família empresária. Os temas familiares, societários e empresariais tendem a ser tratados em ambientes mais específicos e estruturados.",
  },
}

// Banco de perguntas (Maturidade de Governança) — usado para o detalhamento individual
const ESCALA_PADRAO = ["Não é feito", "É feito informalmente", "É feito formalmente", "É documentado e divulgado"]

const PERGUNTAS = [
  { tema: "Gestão",      pergunta: "A empresa possui um Planejamento Estratégico formalizado e atualizado anualmente?" },
  { tema: "Gestão",      pergunta: "Os objetivos estratégicos da sua empresa já estão conectados a planos de ação claros e acompanhados por indicadores mensais?" },
  { tema: "Gestão",      pergunta: "O planejamento orçamentário da empresa é formalizado e revisado anualmente?" },
  { tema: "Gestão",      pergunta: "A empresa realiza reuniões mensais para avaliar os resultados, comparando o planejado com o realizado?" },
  { tema: "Gestão",      pergunta: "A estrutura organizacional está bem definida, com níveis de liderança (Diretoria, Gerência, Coordenação) e descrições de cargos para as principais funções?" },
  { tema: "Gestão",      pergunta: "A empresa possui um processo estruturado de avaliação de desempenho dos colaboradores?" },
  { tema: "Gestão",      pergunta: "Os principais processos da empresa contam com políticas e procedimentos formalizados?" },
  { tema: "Gestão",      pergunta: "A empresa utiliza um ERP (de mercado ou customizado) para integrar e facilitar a gestão?" },
  { tema: "Propriedade", pergunta: "A governança está estruturada com a instauração de Conselhos, calendário anual, pautas, registro de atas e encaminhamentos das decisões?" },
  { tema: "Propriedade", pergunta: "Existe um código de ética e conduta formalizado e divulgado internamente?" },
  { tema: "Propriedade", pergunta: "A empresa possui um acordo de acionistas, sócios ou quotistas estabelecido e formalizado?" },
  { tema: "Propriedade", pergunta: "A estrutura societária atual está alinhada aos objetivos estratégicos e às melhores práticas de planejamento tributário?" },
  { tema: "Família",     pergunta: "Há formalizado um acordo de família, definindo diferentes regras de sucessão do negócio e patrimônio?" },
  { tema: "Família",     pergunta: "Há plano formalizado para a Sucessão Familiar na Diretoria Executiva e nos Conselhos?" },
] as const

// Gera respostas individuais determinísticas a partir do score do respondente,
// para alimentar a visualização de pergunta + resposta selecionada.
function gerarRespostas(score: number) {
  return PERGUNTAS.map((p, i) => {
    const base = (score / 100) * 3
    const variacao = ((i * 13 + score) % 5) - 2
    let idx = Math.round(base + variacao * 0.4)
    idx = Math.max(0, Math.min(3, idx))
    return { ...p, opcoes: ESCALA_PADRAO, selecionada: idx }
  })
}

const documentos = [
  { nome: "Contrato de Consultoria.pdf",  tamanho: "2.4 MB", data: "10/01/2025" },
  { nome: "Relatório Diagnóstico Q1.pdf", tamanho: "5.1 MB", data: "02/04/2025" },
  { nome: "Plano de Ação 2025.xlsx",      tamanho: "1.8 MB", data: "15/04/2025" },
  { nome: "Ata Reunião Kickoff.docx",     tamanho: "0.5 MB", data: "11/01/2025" },
]

type UsuarioProjeto = { nome: string; cargo: string; email: string; whatsapp: string }

const usuariosIniciais: UsuarioProjeto[] = [
  { nome: "Carlos Souza",    cargo: "CEO",         email: "carlos@empresa.com",   whatsapp: "(11) 97777-2001" },
  { nome: "Mariana Lima",    cargo: "CFO",         email: "mariana@empresa.com",  whatsapp: "(11) 97777-2002" },
  { nome: "Roberto Farias",  cargo: "COO",         email: "roberto@empresa.com",  whatsapp: "(11) 97777-2003" },
  { nome: "Patrícia Mendes", cargo: "Conselheira", email: "patricia@empresa.com", whatsapp: "(11) 97777-2004" },
  { nome: "André Costa",     cargo: "Diretor TI",  email: "andre@empresa.com",    whatsapp: "(11) 97777-2005" },
]

// Reuniões realizadas (e agendadas) ao longo do projeto
const reunioes: Reuniao[] = [
  { titulo: "Kickoff do projeto", data: "11/01/2025", participantes: "Carlos Souza, Helena Costa", status: "realizada", tipo: "online", documento: "https://docs.google.com/document/d/kickoff-ata" },
  { titulo: "Apresentação do questionário — Compliance", data: "12/02/2025", participantes: "Carlos Souza, André Costa, Helena Costa", status: "realizada", tipo: "online", documento: "https://drive.google.com/recordings/apresentacao-compliance" },
  { titulo: "Devolutiva do resultado — Compliance", data: "20/02/2025", participantes: "Diretoria, Helena Costa", status: "realizada", tipo: "presencial" },
  { titulo: "Alinhamento — Maturidade de Governança", data: "—", participantes: "—", status: "agendar", tipo: "online" },
]

// ── Helpers ─────────────────────────────────────────────────────
const statusBar   = (s: string) => s === "concluido" ? "bg-[#639922]" : s === "andamento" ? "bg-primary" : "bg-border"
const statusLabel = (s: string) => s === "concluido" ? "Concluído" : s === "andamento" ? "Em andamento" : "Pendente"
const statusVariant = (s: string): "green" | "default" | "gray" =>
  s === "concluido" ? "green" : s === "andamento" ? "default" : "gray"

const initials = (nome: string) => nome.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()

// ── Níveis de maturidade (gauge) ────────────────────────────────
const NIVEIS = [
  { nome: "Elementar", min: 0,  max: 25,  cor: "#E8A0A0" },
  { nome: "Informal",  min: 25, max: 50,  cor: "#C9CDD6" },
  { nome: "Efetivo",   min: 50, max: 75,  cor: "#003D66" },
  { nome: "Avançado",  min: 75, max: 100, cor: "#A9AEBB" },
]

function nivelFromScore(score: number) {
  return NIVEIS.find(n => score >= n.min && score <= n.max) ?? NIVEIS[0]
}

// ── Donut genérico no padrão shadcn/ui charts (recharts) ─────────
function DonutChart({
  data, config, centerLabel, centerSub, centerColor,
  innerRadius = "70%", outerRadius = "100%", startAngle = 90, endAngle = -270,
  className, centerLabelClassName = "text-xl", centerSubClassName = "text-[10px]", centerSubGap = 16,
}: {
  data: { name: string; value: number; fill: string }[]
  config: ChartConfig
  centerLabel?: string
  centerSub?: string
  centerColor?: string
  innerRadius?: string | number
  outerRadius?: string | number
  startAngle?: number
  endAngle?: number
  className?: string
  centerLabelClassName?: string
  centerSubClassName?: string
  centerSubGap?: number
}) {
  return (
    <ChartContainer config={config} className={cn("mx-auto aspect-square w-full", className)}>
      <PieChart>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          strokeWidth={3}
          stroke="var(--card)"
          paddingAngle={2}
          cornerRadius={6}
          animationDuration={700}
          animationEasing="ease-out"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
          {centerLabel && (
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className={cn("font-bold", centerLabelClassName)}
                        fill={centerColor ?? "var(--foreground)"}
                      >
                        {centerLabel}
                      </tspan>
                      {centerSub && (
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy ?? 0) + centerSubGap}
                          className={cn("fill-muted-foreground", centerSubClassName)}
                        >
                          {centerSub}
                        </tspan>
                      )}
                    </text>
                  )
                }
              }}
            />
          )}
        </Pie>
      </PieChart>
    </ChartContainer>
  )
}

// ── Gauge de maturidade ───────────────────────────────────────────
function GaugeChart({ pct }: { pct: number }) {
  const activeIdx = NIVEIS.findIndex(n => pct >= n.min && pct <= n.max)
  const nivel = NIVEIS[activeIdx] ?? NIVEIS[0]

  // Zonas de maturidade (faixa de fundo)
  const zonas = NIVEIS.map(n => ({ name: n.nome, value: n.max - n.min, fill: n.cor }))
  // Progresso atual sobre as zonas
  const progresso = [
    { name: "progresso", value: pct, fill: "#534AB7" },
    { name: "restante", value: 100 - pct, fill: "transparent" },
  ]

  const config = Object.fromEntries(
    NIVEIS.map(n => [n.nome, { label: n.nome, color: n.cor }])
  ) satisfies ChartConfig

  return (
    <div className="flex flex-col items-center justify-center h-full w-full gap-3">
      <div className="relative w-full max-w-[280px] h-[170px]">
        <ChartContainer config={config} className="mx-auto aspect-auto h-full w-full">
          <PieChart>
            {/* Zonas de maturidade (fundo) */}
            <Pie
              data={zonas}
              dataKey="value"
              nameKey="name"
              innerRadius="78%"
              outerRadius="100%"
              startAngle={180}
              endAngle={0}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {zonas.map((z, i) => <Cell key={i} fill={z.fill} />)}
            </Pie>
            {/* Progresso atual */}
            <Pie
              data={progresso}
              dataKey="value"
              nameKey="name"
              innerRadius="56%"
              outerRadius="74%"
              startAngle={180}
              endAngle={0}
              stroke="none"
              cornerRadius={8}
              animationDuration={800}
              animationEasing="ease-out"
              animationBegin={150}
            >
              {progresso.map((p, i) => <Cell key={i} fill={p.fill} />)}
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 6} className="text-3xl font-bold" fill={nivel.cor}>
                          {pct}%
                        </tspan>
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 18} className="fill-muted-foreground text-sm">
                          {nivel.nome}
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <span className="absolute left-1 bottom-2 text-xs text-[#9999AA]">0%</span>
        <span className="absolute right-1 bottom-2 text-xs text-[#9999AA]">100%</span>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 w-full max-w-[220px]">
        {NIVEIS.map((n, i) => (
          <div key={n.nome} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: n.cor }} />
            <span className={`text-xs ${i === activeIdx ? "font-bold text-foreground" : "text-muted-foreground"}`}>
              {n.nome}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Donut de tema ──────────────────────────────────────────────────
function TemaDonut({ pct, cor }: { pct: number; cor: string }) {
  const data = [
    { name: "score", value: pct, fill: cor },
    { name: "restante", value: 100 - pct, fill: "#EEEEF2" },
  ]
  const config = {
    score: { label: "Score", color: cor },
    restante: { label: "Restante", color: "#EEEEF2" },
  } satisfies ChartConfig

  return (
    <div className="relative w-20 h-20 shrink-0">
      <DonutChart
        data={data}
        config={config}
        centerLabel={`${pct}%`}
        centerColor={cor}
        centerLabelClassName="text-sm"
        innerRadius="68%"
      />
    </div>
  )
}

// ── Donut de status dos indicadores ─────────────────────────────
function StatusIndicadoresDonut({ counts, total }: { counts: { label: string; value: number; cor: string }[]; total: number }) {
  const data = total > 0
    ? counts.map(c => ({ name: c.label, value: c.value, fill: c.cor }))
    : [{ name: "vazio", value: 1, fill: "#EEEEF2" }]
  const config = Object.fromEntries(
    counts.map(c => [c.label, { label: c.label, color: c.cor }])
  ) satisfies ChartConfig

  return (
    <div className="flex flex-col items-center justify-center h-full w-full gap-5">
      <div className="relative w-36 h-36 shrink-0">
        <DonutChart
          data={data}
          config={config}
          centerLabel={String(total)}
          centerSub="indicadores"
          centerLabelClassName="text-3xl"
          centerSubClassName="text-xs"
          centerSubGap={22}
          innerRadius="64%"
        />
      </div>
      <div className="flex items-center justify-center gap-5 flex-wrap w-full">
        {counts.map((c) => (
          <div key={c.label} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.cor }} />
            <span className="text-sm text-muted-foreground">{c.label}</span>
            <span className="text-sm font-semibold">{c.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Avanço do projeto ────────────────────────────────────────────
function AvancoProjeto({ pct }: { pct: number }) {
  const data = [
    { name: "concluido", value: pct, fill: "#534AB7" },
    { name: "restante", value: 100 - pct, fill: "#EEEEF2" },
  ]
  const config = {
    concluido: { label: "Concluído", color: "#534AB7" },
    restante: { label: "Restante", color: "#EEEEF2" },
  } satisfies ChartConfig

  return (
    <div className="flex items-center gap-5 h-full w-full">
      <div className="relative w-28 h-28 shrink-0">
        <DonutChart
          data={data}
          config={config}
          centerLabel={`${pct}%`}
          centerSub="concluído"
          centerColor="#534AB7"
          centerLabelClassName="text-xl"
          centerSubClassName="text-[10px]"
          centerSubGap={18}
          innerRadius="66%"
        />
      </div>
      <div className="flex-1 space-y-3 min-w-0">
        {projetos.map((p) => (
          <div key={p.id}>
            <div className="flex justify-between text-xs text-muted-foreground mb-1 gap-2">
              <span className="truncate">{p.nome}</span>
              <span className="shrink-0">{p.progresso}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className={`h-full rounded-full ${statusBar(p.status)}`} style={{ width: `${p.progresso}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Mapa de unidades (mapa real do Brasil por estado) ────────────
function UnidadesMap({
  unidades,
  selected,
  onSelect,
}: {
  unidades: Unidade[]
  selected: Unidade | null
  onSelect: (u: Unidade) => void
}) {
  const byUf = new Map(unidades.map((u) => [u.uf.toLowerCase(), u]))

  return (
    <Card className="overflow-hidden">
      <div className="px-5 py-3 border-b border-border">
        <p className="text-sm font-semibold">Unidades</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Nível de governança por unidade — clique para selecionar</p>
      </div>
      <div className="p-5 grid grid-cols-2 gap-6 items-center">
        <div className="mx-auto w-full max-w-[260px]">
          <svg viewBox={brasilMap.viewBox} className="w-full h-auto">
            {brasilMap.locations.map((loc) => {
              const unidade = byUf.get(loc.id)
              const isSelected = selected?.uf.toLowerCase() === loc.id
              if (!unidade) {
                return (
                  <path
                    key={loc.id}
                    d={loc.path}
                    fill="#F0F0F4"
                    stroke="var(--card)"
                    strokeWidth={1.5}
                  />
                )
              }
              const nivel = nivelFromScore(unidade.score)
              return (
                <path
                  key={loc.id}
                  d={loc.path}
                  fill={nivel.cor}
                  stroke={isSelected ? "var(--primary)" : "var(--card)"}
                  strokeWidth={isSelected ? 3 : 1.5}
                  className="cursor-pointer transition-opacity hover:opacity-80"
                  onClick={() => onSelect(unidade)}
                >
                  <title>{`${unidade.nome} · ${unidade.score}% · ${nivel.nome}`}</title>
                </path>
              )
            })}
          </svg>
        </div>
        <div className="space-y-1.5">
          {unidades.map((u) => {
            const nivel = nivelFromScore(u.score)
            const isSelected = selected?.uf === u.uf
            return (
              <button
                key={u.uf}
                onClick={() => onSelect(u)}
                className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                  isSelected ? "bg-secondary/60 ring-1 ring-primary/30" : "hover:bg-secondary/30"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-3 h-3 rounded-sm shrink-0" style={{ background: nivel.cor }} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{u.nome}</p>
                    <p className="text-[10px] text-muted-foreground">{u.uf}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 pl-2">
                  <p className="text-xs font-bold">{u.score}%</p>
                  <Badge variant="gray" className="text-[9px]">{nivel.nome}</Badge>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}

// ── Resultado individual do respondente ──────────────────────────
function RespondenteResultado({
  respondente,
  onBack,
}: {
  respondente: { nome: string; cargo: string; score: number | null }
  onBack: () => void
}) {
  const score    = respondente.score ?? 0
  const nivel    = nivelFromScore(score)
  const respostas = gerarRespostas(score)

  // Agrupa por tema e calcula % do tema
  const temasMap = new Map<string, typeof respostas>()
  for (const r of respostas) {
    if (!temasMap.has(r.tema)) temasMap.set(r.tema, [])
    temasMap.get(r.tema)!.push(r)
  }
  const temaCores: Record<string, string> = { "Gestão": "#003D66", "Propriedade": "#A9AEBB", "Família": "#0F6E56" }
  const temas = Array.from(temasMap.entries()).map(([tema, qs]) => {
    const media = qs.reduce((acc, q) => acc + q.selecionada, 0) / qs.length
    return { tema, pct: Math.round((media / 3) * 100), cor: temaCores[tema] ?? "#003D66" }
  })

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft size={14} /> Voltar para Resultados
      </button>

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-secondary-foreground">{initials(respondente.nome)}</span>
        </div>
        <div>
          <p className="text-sm font-semibold">{respondente.nome}</p>
          <p className="text-xs text-muted-foreground">{respondente.cargo}</p>
        </div>
      </div>

      {/* Gauge + temas */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-5">
          <p className="text-sm font-semibold mb-1">Resultado individual — nível {nivel.nome}</p>
          <GaugeChart pct={score} />
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={14} className="text-primary" />
            <p className="text-sm font-semibold">Temas Avaliados</p>
          </div>
          <div className="space-y-3">
            {temas.map((t) => (
              <div key={t.tema} className="flex items-center gap-3 rounded-lg bg-secondary/40 p-3">
                <TemaDonut pct={t.pct} cor={t.cor} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{t.tema}</p>
                  <Badge variant="gray" className="text-[10px] mt-1">{nivelFromScore(t.pct).nome}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Questionário respondido */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border">
          <p className="text-sm font-semibold">Questionário Respondido</p>
          <p className="text-xs text-muted-foreground mt-0.5">Pergunta e resposta selecionada por {respondente.nome.split(" ")[0]}</p>
        </div>
        <div className="divide-y divide-border">
          {Array.from(temasMap.entries()).map(([tema, qs]) => (
            <div key={tema}>
              <div className="px-5 py-2 bg-secondary/40">
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{tema}</p>
              </div>
              {qs.map((q, i) => (
                <div key={i} className="px-5 py-3.5 border-t border-border/60 first:border-t-0">
                  <p className="text-xs font-medium mb-2.5">{q.pergunta}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {q.opcoes.map((op, oi) => {
                      const selecionada = oi === q.selecionada
                      return (
                        <div
                          key={oi}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px] transition-colors ${
                            selecionada
                              ? "border-primary bg-primary/5 text-primary font-semibold"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            selecionada ? "border-primary" : "border-border"
                          }`}>
                            {selecionada && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                          </div>
                          {op}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ── Indicador detail (drilldown) ─────────────────────────────────
function IndicadorDetail({
  indicador,
  onBack,
}: {
  indicador: typeof indicadores[number]
  onBack: () => void
}) {
  const { toast } = useToast()
  const [view, setView] = useState<"respondentes" | "resultados">("respondentes")
  const [novoComentario, setNovoComentario] = useState("")
  const [comentarios, setComentarios] = useState<string[]>([])
  const [selectedRespondente, setSelectedRespondente] = useState<typeof indicador.respondentes[number] | null>(null)
  const [expandedTema, setExpandedTema] = useState<string | null>(null)
  const [notificando, setNotificando] = useState<string | null>(null)
  const [notificados, setNotificados] = useState<string[]>([])

  const handleComentar = () => {
    if (!novoComentario.trim()) return
    setComentarios((prev) => [...prev, novoComentario.trim()])
    setNovoComentario("")
    toast({ title: "Comentário adicionado", description: "Seu comentário foi salvo no resultado." })
  }

  const handleNotificar = () => {
    if (!notificando) return
    setNotificados((prev) => [...prev, notificando])
    toast({ title: "Lembrete enviado", description: `${notificando} foi notificado para responder o questionário.`, variant: "info" })
    setNotificando(null)
  }

  const responderam = indicador.respondentes.filter(r => r.respondeu).length
  const total       = indicador.respondentes.length
  const concluido   = indicador.status === "concluido"
  const resultado   = "resultado" in indicador ? indicador.resultado : undefined
  const avaliacao   = "avaliacaoConsultor" in indicador ? indicador.avaliacaoConsultor : undefined
  const respondidos = indicador.respondentes.filter(r => r.respondeu && r.score !== null)

  return (
    <div className="p-5 space-y-4">
      {/* Back + header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft size={14} /> Voltar para Indicadores
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">{indicador.nome}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Criado em {indicador.criacao} · {responderam}/{total} responderam
          </p>
        </div>
        <Badge variant={statusVariant(indicador.status)}>{statusLabel(indicador.status)}</Badge>
      </div>

      {/* Sub-tabs: Respondentes / Resultados */}
      <div className="flex items-center gap-1 bg-secondary/60 rounded-lg p-1 w-fit">
        <button
          onClick={() => setView("respondentes")}
          className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
            view === "respondentes" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ListChecks size={13} /> Respondentes
        </button>
        <button
          onClick={() => setView("resultados")}
          className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
            view === "resultados" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <BarChart2 size={13} /> Resultados
        </button>
      </div>

      {/* ── Respondentes view ────────────────────────────────────── */}
      {view === "respondentes" && (
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <p className="text-sm font-semibold">Respondentes</p>
            <span className="text-xs text-muted-foreground">{responderam} de {total} concluíram</span>
          </div>
          <div className="divide-y divide-border">
            {indicador.respondentes.map((r, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-secondary-foreground">{initials(r.nome)}</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{r.nome}</p>
                    <p className="text-[11px] text-muted-foreground">{r.cargo}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {r.respondeu ? (
                    <>
                      <div className="flex items-center gap-1.5 text-[#639922]">
                        <CheckCircle2 size={13} />
                        <span className="text-xs">{r.data}</span>
                      </div>
                      {r.score !== null && (
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5" onClick={() => setView("resultados")}>
                          <BarChart2 size={11} />
                          Ver resultado ({r.score}/100)
                        </Button>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock size={13} />
                        <span className="text-xs">Pendente</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1"
                        disabled={notificados.includes(r.nome)}
                        onClick={() => setNotificando(r.nome)}
                      >
                        <Bell size={11} /> {notificados.includes(r.nome) ? "Notificado" : "Notificar"}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Resultados view ──────────────────────────────────────── */}
      {view === "resultados" && (
        <div className="space-y-4">
          {selectedRespondente ? (
            <RespondenteResultado
              respondente={{
                nome: selectedRespondente.nome,
                cargo: selectedRespondente.cargo,
                score: selectedRespondente.score,
              }}
              onBack={() => setSelectedRespondente(null)}
            />
          ) : respondidos.length === 0 ? (
            <Card className="p-10 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-3">
                <BarChart2 size={20} className="text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold mb-1">Nenhum resultado disponível ainda</p>
              <p className="text-xs text-muted-foreground max-w-xs">
                Os resultados aparecem aqui assim que os respondentes começarem a concluir o indicador.
              </p>
            </Card>
          ) : (
            <>
              {/* Aviso de resultado parcial */}
              {!concluido && (
                <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                  <Clock size={13} className="shrink-0 text-amber-500" />
                  <span>
                    Resultado parcial — exibindo {respondidos.length} de {total} respostas. O resultado final e a avaliação do
                    consultor ficam disponíveis quando todos concluírem.
                  </span>
                </div>
              )}

              {/* Resultado geral + temas — só quando concluído e há dados agregados */}
              {concluido && resultado && (
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-5">
                    <p className="text-sm font-semibold mb-1">Sua empresa atingiu o nível {resultado.nivel}</p>
                    <GaugeChart pct={resultado.pct} />
                    <p className="text-xs text-muted-foreground leading-relaxed mt-2">{resultado.descricao}</p>
                    {NIVEL_CARACTERISTICAS[resultado.nivel] && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs font-semibold mb-1.5">Características comuns — nível {resultado.nivel} ({resultado.pct}%)</p>
                        <div className="space-y-1">
                          {NIVEL_CARACTERISTICAS[resultado.nivel].map((c, i) => (
                            <p key={i} className="text-xs text-muted-foreground leading-relaxed">{c}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>

                  <Card className="p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles size={14} className="text-primary" />
                      <p className="text-sm font-semibold">Temas Avaliados</p>
                    </div>
                    <div className="space-y-3">
                      {resultado.temas.map((t) => (
                        <div key={t.nome} className="flex items-start gap-3 rounded-lg bg-secondary/40 p-3">
                          <TemaDonut pct={t.pct} cor={t.cor} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">{t.nome}</p>
                            <Badge variant={statusVariant(t.nivel === "Efetivo" ? "andamento" : t.nivel === "Avançado" ? "concluido" : "pendente")} className="text-[10px] mt-1">
                              {t.nivel}
                            </Badge>
                            {RECOMENDACOES_TEMA[t.nivel]?.[t.nome] && (
                              <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                                {RECOMENDACOES_TEMA[t.nivel][t.nome]}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}

              {/* Detalhamento das notas por temas/subtemas */}
              {concluido && resultado && (
                <Card className="overflow-hidden">
                  <div className="px-5 py-3 border-b border-border">
                    <p className="text-sm font-semibold">Detalhamento das notas por temas</p>
                  </div>
                  <div className="divide-y divide-border">
                    {resultado.temas.map((t) => {
                      const isOpen = expandedTema === t.nome
                      return (
                        <div key={t.nome}>
                          <button
                            onClick={() => setExpandedTema(isOpen ? null : t.nome)}
                            className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${t.cor}1A` }}>
                                <Sparkles size={14} style={{ color: t.cor }} />
                              </div>
                              <span className="text-sm font-semibold">{t.nome}</span>
                              <Badge variant="gray" className="text-[10px]">{t.nivel} · {t.pct}%</Badge>
                            </div>
                            <ChevronDown size={15} className={`text-muted-foreground shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                          </button>

                          {isOpen && (
                            <div className="px-5 pb-5 space-y-4">
                              <p className="text-xs text-muted-foreground leading-relaxed">{t.descricao}</p>

                              <div className="rounded-lg bg-secondary/40 p-4 space-y-1.5">
                                <p className="text-xs font-semibold mb-1">Características comuns — nível {t.nivel} ({t.pct}%)</p>
                                {t.caracteristicas.map((c, i) => (
                                  <p key={i} className="text-xs text-muted-foreground leading-relaxed">{c}</p>
                                ))}
                              </div>

                              <div className="space-y-3.5">
                                {t.subtemas.map((s) => {
                                  const textos = SUBTEMA_TEXTOS[s.nome]
                                  const texto = textos ? (s.score >= 60 ? textos.acima : textos.abaixo) : ""
                                  const barColor = s.score >= 60 ? "#639922" : s.score >= 40 ? "#A9AEBB" : "#A32D2D"
                                  return (
                                    <div key={s.nome}>
                                      <div className="flex items-center justify-between mb-1.5">
                                        <p className="text-xs font-semibold">{s.nome}</p>
                                        <span className="text-[11px] text-muted-foreground shrink-0 ml-2">{s.score}/100</span>
                                      </div>
                                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden mb-1.5">
                                        <div className="h-full rounded-full" style={{ width: `${s.score}%`, background: barColor }} />
                                      </div>
                                      {texto && <p className="text-xs text-muted-foreground leading-relaxed">{texto}</p>}
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </Card>
              )}

              {/* Resultados individuais */}
              <Card className="overflow-hidden">
                <div className="px-5 py-3 border-b border-border">
                  <p className="text-sm font-semibold">Resultados Individuais</p>
                </div>
                <div className="p-5 grid grid-cols-5 gap-3">
                  {respondidos.map((r, i) => {
                    const score = r.score ?? 0
                    const nivel = nivelFromScore(score)
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedRespondente(r)}
                        className="flex flex-col items-center gap-2 rounded-lg bg-secondary/40 p-3 text-center hover:bg-secondary/70 hover:ring-2 hover:ring-primary/30 transition-all cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                          <span className="text-[10px] font-bold text-secondary-foreground">{initials(r.nome)}</span>
                        </div>
                        <p className="text-[11px] font-semibold leading-tight truncate w-full">{r.nome}</p>
                        <p className="text-lg font-bold leading-none" style={{ color: nivel.cor === "#C9CDD6" || nivel.cor === "#A9AEBB" ? "#7A8194" : nivel.cor }}>
                          {score}%
                        </p>
                        <Badge variant="gray" className="text-[9px]">{nivel.nome}</Badge>
                      </button>
                    )
                  })}
                </div>
              </Card>

              {/* Avaliação do consultor — só quando concluído */}
              {concluido && avaliacao && (
                <Card className="overflow-hidden">
                  <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                        <span className="text-[9px] font-bold text-[#534AB7]">{initials(avaliacao.autor)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Avaliação do Consultor</p>
                        <p className="text-[10px] text-muted-foreground">{avaliacao.autor} · {avaliacao.cargo} · {avaliacao.data}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i < avaliacao.notaFinal ? "fill-amber-400 text-amber-400" : "text-border"}
                        />
                      ))}
                      <span className="text-xs text-muted-foreground ml-1">{avaliacao.notaFinal}/5</span>
                    </div>
                  </div>

                  {/* Avaliação por tema */}
                  <div className="divide-y divide-border">
                    {avaliacao.porTema.map((p, i) => (
                      <div key={i} className="px-5 py-3.5">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-xs font-semibold">{p.tema}</p>
                          {p.nota !== null ? (
                            <div className="flex items-center gap-1 shrink-0">
                              {Array.from({ length: 5 }).map((_, si) => (
                                <Star
                                  key={si}
                                  size={11}
                                  className={si < p.nota! ? "fill-amber-400 text-amber-400" : "text-border"}
                                />
                              ))}
                              <span className="text-[11px] text-muted-foreground ml-1">{p.nota}/5</span>
                            </div>
                          ) : (
                            <Badge variant="gray" className="text-[10px] shrink-0">Não pontuado</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{p.comentario}</p>
                      </div>
                    ))}
                  </div>

                  {/* Análise geral */}
                  <div className="px-5 py-4 bg-secondary/30 border-t border-border">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-xs font-semibold">Análise Geral</p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className={i < avaliacao.notaFinal ? "fill-amber-400 text-amber-400" : "text-border"}
                          />
                        ))}
                        <span className="text-[11px] text-muted-foreground ml-1">Nota final: {avaliacao.notaFinal}/5</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{avaliacao.analiseGeral}</p>
                  </div>

                  <div className="p-4 border-t border-border">
                    {comentarios.length > 0 && (
                      <div className="space-y-2 mb-3">
                        {comentarios.map((c, i) => (
                          <div key={i} className="flex items-start gap-2 rounded-lg bg-secondary/50 px-3 py-2">
                            <MessageSquare size={12} className="text-muted-foreground mt-0.5 shrink-0" />
                            <p className="text-xs text-foreground leading-relaxed">{c}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <MessageSquare size={14} className="text-muted-foreground mt-2 shrink-0" />
                      <textarea
                        value={novoComentario}
                        onChange={(e) => setNovoComentario(e.target.value)}
                        placeholder="Adicionar comentário sobre o resultado..."
                        className="flex-1 text-xs rounded-lg border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                        rows={2}
                      />
                    </div>
                    <div className="flex justify-end mt-2">
                      <Button size="sm" disabled={!novoComentario.trim()} onClick={handleComentar}>Comentar</Button>
                    </div>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!notificando}
        onOpenChange={(v) => !v && setNotificando(null)}
        title="Notificar respondente?"
        description={notificando ? `Será enviado um lembrete por e-mail/WhatsApp para ${notificando} responder o questionário pendente.` : undefined}
        confirmLabel="Notificar"
        onConfirm={handleNotificar}
      />
    </div>
  )
}

// ── Visão Geral ─────────────────────────────────────────────────
function VisaoGeral({ empresa }: { empresa: typeof empresasData[string] }) {
  const { toast } = useToast()
  const [unidadeSelecionada, setUnidadeSelecionada] = useState<Unidade | null>(empresa.unidades?.[0] ?? null)
  const [notificando, setNotificando] = useState<string | null>(null)
  const [notificados, setNotificados] = useState<string[]>([])

  const handleNotificar = () => {
    if (!notificando) return
    setNotificados((prev) => [...prev, notificando])
    toast({ title: "Lembrete enviado", description: `${notificando} foi notificado para responder o questionário.`, variant: "info" })
    setNotificando(null)
  }

  const statusCounts = [
    { label: "Concluídos",   value: projetos.filter(p => p.status === "concluido").length, cor: "#639922" },
    { label: "Em andamento", value: projetos.filter(p => p.status === "andamento").length, cor: "#003D66" },
    { label: "Pendentes",    value: projetos.filter(p => p.status === "pendente").length,  cor: "#D8D8E0" },
  ]
  const avancoMedio = Math.round(projetos.reduce((acc, p) => acc + p.progresso, 0) / projetos.length)

  const proximasAtividades = fasesIniciais
    .flatMap(f => f.atividades.filter(a => !a.concluida).slice(0, 1).map(a => ({ fase: f.nome, atividade: a.nome })))
  const reunioesAgendar = reunioes.filter(r => r.status === "agendar")

  return (
    <div className="p-5 space-y-5">
      {/* Status report — visão documentos */}
      {empresa.tipoDocumentos ? (() => {
        const allE      = fasesDocumentos.flatMap(f => f.entregas)
        const conclE    = allE.filter(e => e.status === "concluido").length
        const assinE    = allE.filter(e => e.status === "aguardando_assinatura").length
        const andamentoE = allE.filter(e => e.status === "em_andamento").length
        const faseAtualE = fasesDocumentos.find(f => f.status === "em_andamento")
        return (
          <div className="grid grid-cols-4 gap-4">
            <Card className="p-4 flex flex-col justify-between">
              <p className="text-sm font-semibold mb-3">Progresso do Projeto</p>
              <div className="flex-1 flex flex-col justify-center gap-3">
                {fasesDocumentos.map(f => (
                  <div key={f.numero} className="flex items-center gap-2">
                    <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[9px] font-bold
                      ${f.status === "concluido" ? "bg-[#E8F5D6] text-[#3B6D11]" : f.status === "em_andamento" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}>
                      {f.numero}
                    </div>
                    <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                      <div className={`h-full rounded-full ${f.status === "concluido" ? "bg-[#639922]" : f.status === "em_andamento" ? "bg-primary" : ""}`}
                        style={{ width: f.status === "concluido" ? "100%" : f.status === "em_andamento" ? "40%" : "0%" }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0 truncate max-w-[80px]">{f.nome}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4 flex flex-col">
              <p className="text-sm font-semibold mb-3">Entregas</p>
              <div className="flex-1 flex flex-col justify-center gap-2">
                {[
                  { label: "Concluídas",    value: conclE,      cor: "#639922" },
                  { label: "Em elaboração", value: andamentoE,  cor: "#003D66" },
                  { label: "Pendentes",     value: allE.length - conclE - andamentoE - assinE, cor: "#D8D8E0" },
                  { label: "Ag. assinatura", value: assinE,     cor: "#F59E0B" },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.cor }} />
                      <span className="text-xs text-muted-foreground">{item.label}</span>
                    </div>
                    <span className="text-xs font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className={`p-4 flex flex-col ${assinE > 0 ? "border-amber-200 bg-amber-50/40" : ""}`}>
              <p className="text-sm font-semibold mb-3">Aguardando Assinatura</p>
              <div className="flex-1 flex flex-col justify-center">
                <p className="text-4xl font-bold text-amber-600 leading-none mb-1">{assinE}</p>
                <p className="text-xs text-amber-700 mb-3">documento{assinE !== 1 ? "s" : ""} pendente{assinE !== 1 ? "s" : ""}</p>
                {assinE > 0 && fasesDocumentos.flatMap(f => f.entregas).filter(e => e.status === "aguardando_assinatura").map(e => (
                  <p key={e.id} className="text-[11px] text-muted-foreground truncate">{e.nome}</p>
                ))}
              </div>
            </Card>
            <Card className="p-4 flex flex-col">
              <p className="text-sm font-semibold mb-3">Fase Atual</p>
              <div className="flex-1 flex flex-col justify-center gap-2">
                {faseAtualE && (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-sm font-bold text-primary">{faseAtualE.numero}</span>
                      </div>
                      <p className="text-sm font-semibold leading-tight">{faseAtualE.nome}</p>
                    </div>
                    <div className="space-y-1.5 mt-1">
                      {faseAtualE.entregas.map(e => (
                        <div key={e.id} className="flex items-center gap-2">
                          {e.status === "concluido"             ? <CheckCircle2 size={11} className="text-[#639922] shrink-0" /> :
                           e.status === "aguardando_assinatura" ? <PenLine size={11} className="text-amber-500 shrink-0" /> :
                           e.status === "em_andamento"          ? <Clock size={11} className="text-primary shrink-0" /> :
                           <Circle size={11} className="text-border shrink-0" />}
                          <p className="text-[11px] text-muted-foreground truncate">{e.nome}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>
        )
      })() : null}

      {/* Status report */}
      {empresa.novo ? (
        <div className="grid grid-cols-4 gap-4">
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <BarChart2 size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Score de Governança</p>
            <p className="text-[11px] text-muted-foreground">Diagnóstico não iniciado</p>
          </Card>
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <ListChecks size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Indicadores</p>
            <p className="text-[11px] text-muted-foreground">Nenhum indicador criado</p>
          </Card>
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <Briefcase size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Avanço do Projeto</p>
            <p className="text-[11px] text-muted-foreground">Nenhum projeto criado</p>
          </Card>
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <CalendarDays size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Atividades Previstas</p>
            <p className="text-[11px] text-muted-foreground">Configure o cronograma para ver as atividades</p>
          </Card>
        </div>
      ) : (
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col">
          <p className="text-sm font-semibold mb-1">Nível de Governança Atual</p>
          <div className="flex-1 flex items-center">
            <GaugeChart pct={empresa.score} />
          </div>
        </Card>

        <Card className="p-4 flex flex-col">
          <p className="text-sm font-semibold mb-1">Status dos Indicadores</p>
          <div className="flex-1 flex items-center">
            <StatusIndicadoresDonut counts={statusCounts} total={projetos.length} />
          </div>
        </Card>

        <Card className="p-4 flex flex-col">
          <p className="text-sm font-semibold mb-1">Avanço do Projeto</p>
          <div className="flex-1 flex items-center">
            <AvancoProjeto pct={avancoMedio} />
          </div>
        </Card>

        <Card className="p-4 flex flex-col overflow-hidden">
          <p className="text-sm font-semibold mb-3">Atividades Previstas</p>
          <div className="space-y-2.5 flex-1">
            {reunioesAgendar.map((r, i) => (
              <div key={`r-${i}`} className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <Video size={11} className="text-secondary-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium leading-snug truncate">{r.titulo}</p>
                  <p className="text-[10px] text-muted-foreground">A agendar</p>
                </div>
              </div>
            ))}
            {proximasAtividades.map((a, i) => (
              <div key={`a-${i}`} className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                  <Circle size={11} className="text-secondary-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium leading-snug truncate">{a.atividade}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{a.fase}</p>
                </div>
              </div>
            ))}
            {reunioesAgendar.length === 0 && proximasAtividades.length === 0 && (
              <p className="text-[11px] text-muted-foreground">Nenhuma atividade pendente</p>
            )}
          </div>
        </Card>
      </div>
      )}

      {/* Gantt */}
      {!empresa.novo && !empresa.tipoDocumentos && <CronogramaGantt />}

      {/* Mapa de unidades */}
      {empresa.unidades && empresa.unidades.length > 1 && (
        <UnidadesMap unidades={empresa.unidades} selected={unidadeSelecionada} onSelect={setUnidadeSelecionada} />
      )}

      {/* Histórico de respostas + Atividade na plataforma */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Histórico */}
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <p className="text-sm font-semibold">Histórico de Respostas</p>
            <span className="text-xs text-muted-foreground">
              {historico.filter(h => h.respondeu).length}/{historico.length} responderam
            </span>
          </div>
          <div className="divide-y divide-border">
            {historico.map((h, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-secondary-foreground">{initials(h.nome)}</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium">{h.nome}</p>
                    <p className="text-[11px] text-muted-foreground">{h.cargo}</p>
                  </div>
                </div>
                {h.respondeu ? (
                  <div className="flex items-center gap-1.5 text-[#639922]">
                    <CheckCircle2 size={13} />
                    <span className="text-xs">{h.data}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock size={13} />
                      <span className="text-xs">Pendente</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs gap-1"
                      disabled={notificados.includes(h.nome)}
                      onClick={() => setNotificando(h.nome)}
                    >
                      <Bell size={11} /> {notificados.includes(h.nome) ? "Notificado" : "Notificar"}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Rastreamento de uso da plataforma */}
        <Card className="overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <p className="text-sm font-semibold">Atividade na Plataforma</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Rastreamento de acessos a indicadores e visualizações de documentos pelos usuários do cliente</p>
          </div>
          <div className="divide-y divide-border">
            {acessosPlataforma.map((a, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-secondary-foreground">{initials(a.usuario)}</span>
                  </div>
                  <div>
                    <p className="text-xs font-medium">{a.usuario} <span className="text-muted-foreground font-normal">· {a.cargo}</span></p>
                    <p className="text-[11px] text-muted-foreground">{ACESSO_ACAO_LABEL[a.acao]}: {a.nome}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="gray" className="text-[10px] gap-1">
                    {a.tipo === "documento" ? <Paperclip size={9} /> : <Eye size={9} />}
                    {a.tipo === "documento" ? "Documento" : "Indicador"}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">{a.data} às {a.hora}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={!!notificando}
        onOpenChange={(v) => !v && setNotificando(null)}
        title="Notificar respondente?"
        description={notificando ? `Será enviado um lembrete por e-mail/WhatsApp para ${notificando} responder o questionário pendente.` : undefined}
        confirmLabel="Notificar"
        onConfirm={handleNotificar}
      />
    </div>
  )
}

// ── Projeto Tab ─────────────────────────────────────────────────
const CATALOGO_INDICADORES = [
  "Diagnóstico de Governança Corporativa",
  "Avaliação de Compliance",
  "Maturidade ESG",
  "Gestão de Riscos",
  "Auditoria Interna",
  "Prontidão Sucessória",
]

function VincularIndicadorDialog({
  open, onOpenChange, disponiveis, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  disponiveis: string[]
  onSave: (nome: string, inicio: string, fim: string) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("indicador") ?? "").trim()
    const inicio = String(form.get("inicio") ?? "").trim()
    const fim = String(form.get("fim") ?? "").trim()
    if (!nome) {
      setErro("Selecione um indicador.")
      return
    }
    if (!inicio || !fim) {
      setErro("Informe a data de início e a data final previstas.")
      return
    }
    setErro(null)
    onSave(nome, inicio, fim)
    onOpenChange(false)
    e.currentTarget.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vincular indicador</DialogTitle>
          <DialogDescription>Selecione um indicador do banco e defina o período previsto de aplicação.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          {disponiveis.length === 0 ? (
            <p className="text-xs text-muted-foreground">Todos os indicadores do banco já estão vinculados a este projeto.</p>
          ) : (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground">Indicador</label>
                <Select name="indicador" defaultValue={disponiveis[0]}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {disponiveis.map((nome) => <SelectItem key={nome} value={nome}>{nome}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Data de início</label>
                  <Input name="inicio" placeholder="dd/mm/aaaa" className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Data final</label>
                  <Input name="fim" placeholder="dd/mm/aaaa" className="h-8 text-xs" />
                </div>
              </div>
            </>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm" disabled={disponiveis.length === 0}>Vincular</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AdicionarDocumentoDialog({
  open, onOpenChange, onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (nome: string) => void
}) {
  const [erro, setErro] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const nome = String(form.get("nome") ?? "").trim()
    if (!nome) {
      setErro("Informe o nome do arquivo.")
      return
    }
    setErro(null)
    onSave(nome)
    onOpenChange(false)
    e.currentTarget.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar documento</DialogTitle>
          <DialogDescription>Anexe um documento ao projeto (atas, contratos, relatórios etc).</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome do arquivo</label>
            <Input name="nome" placeholder="Ex: Ata Reunião Maio.docx" className="h-8 text-xs" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Adicionar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ProjetoTab() {
  const { toast } = useToast()
  const [selectedIndicador, setSelectedIndicador] = useState<typeof indicadores[number] | null>(null)
  const [indicadoresVinculados, setIndicadoresVinculados] = useState(indicadores)
  const [docs, setDocs] = useState(documentos)
  const [vincularOpen, setVincularOpen] = useState(false)
  const [adicionarDocOpen, setAdicionarDocOpen] = useState(false)

  if (selectedIndicador) {
    return <IndicadorDetail indicador={selectedIndicador} onBack={() => setSelectedIndicador(null)} />
  }

  const disponiveis = CATALOGO_INDICADORES.filter(
    (nome) => !indicadoresVinculados.some((i) => i.nome === nome)
  )

  const handleVincular = (nome: string, inicio: string, fim: string) => {
    const novo: typeof indicadores[number] = {
      id: Math.max(0, ...indicadoresVinculados.map((i) => i.id)) + 1,
      nome,
      criacao: new Date().toLocaleDateString("pt-BR"),
      inicio,
      fim,
      status: "andamento",
      respondentes: usuariosIniciais.map((u) => ({ nome: u.nome, cargo: u.cargo, respondeu: false, data: null, score: null })),
    }
    setIndicadoresVinculados((prev) => [...prev, novo])
    toast({ title: "Indicador vinculado", description: `"${nome}" foi vinculado a este projeto (${inicio} – ${fim}).` })
  }

  const handleAdicionarDoc = (nome: string) => {
    setDocs((prev) => [...prev, { nome, tamanho: "—", data: new Date().toLocaleDateString("pt-BR") }])
    toast({ title: "Documento adicionado", description: `"${nome}" foi anexado ao projeto.` })
  }

  const handleBaixar = (nome: string) => {
    toast({ title: "Download iniciado", description: `Baixando "${nome}"...`, variant: "info" })
  }

  return (
    <div className="p-5 space-y-5">
      {/* Indicadores */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold">Indicadores</p>
          <Button size="sm" variant="outline" onClick={() => setVincularOpen(true)}><Plus size={12} /> Vincular Indicador</Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {indicadoresVinculados.map((ind) => {
            const responderam = ind.respondentes.filter(r => r.respondeu).length
            const total       = ind.respondentes.length
            const pct         = Math.round((responderam / total) * 100)
            return (
              <button
                key={ind.id}
                onClick={() => setSelectedIndicador(ind)}
                className="text-left group"
              >
                <Card className="p-4 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer group-hover:bg-accent/30">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <FileText size={13} className="text-secondary-foreground" />
                    </div>
                    <Badge variant={statusVariant(ind.status)} className="text-[10px]">
                      {statusLabel(ind.status)}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold leading-snug mb-3">{ind.nome}</p>
                  <div className="space-y-2">
                    {/* Período previsto de aplicação */}
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Calendar size={11} />
                      {ind.inicio && ind.fim ? `${ind.inicio} – ${ind.fim}` : `Criado em ${ind.criacao}`}
                    </div>
                    {/* Respondentes */}
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Users size={11} />
                      {responderam}/{total} respondentes
                    </div>
                    {/* Progress bar */}
                    <div className="pt-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Progresso</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-border overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            ind.status === "concluido" ? "bg-[#639922]" : "bg-primary"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              </button>
            )
          })}
        </div>
      </div>

      {/* Documentos */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Documentos do Projeto</p>
          <Button size="sm" variant="outline" onClick={() => setAdicionarDocOpen(true)}><Plus size={12} /> Adicionar</Button>
        </div>
        <div className="divide-y divide-border">
          {docs.map((d, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3 group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                  <Paperclip size={13} className="text-[#185FA5]" />
                </div>
                <div>
                  <p className="text-xs font-medium">{d.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{d.tamanho} · {d.data}</p>
                </div>
              </div>
              <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 h-7 text-xs" onClick={() => handleBaixar(d.nome)}>
                Baixar
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <VincularIndicadorDialog open={vincularOpen} onOpenChange={setVincularOpen} disponiveis={disponiveis} onSave={handleVincular} />
      <AdicionarDocumentoDialog open={adicionarDocOpen} onOpenChange={setAdicionarDocOpen} onSave={handleAdicionarDoc} />
    </div>
  )
}

// ── Adicionar/editar usuário do projeto ──────────────────────────
const usuarioVazio: UsuarioProjeto = { nome: "", email: "", whatsapp: "", cargo: "" }

function UsuarioFormDialog({
  usuario, mode, open, onOpenChange, onSave,
}: {
  usuario: UsuarioProjeto | null
  mode: "edit" | "add"
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: UsuarioProjeto) => void
}) {
  const valores = usuario ?? usuarioVazio
  if (mode === "edit" && !usuario) return null

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    onSave({
      nome: String(form.get("nome") ?? valores.nome),
      email: String(form.get("email") ?? valores.email),
      whatsapp: String(form.get("whatsapp") ?? valores.whatsapp),
      cargo: String(form.get("cargo") ?? valores.cargo),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "edit" ? "Editar usuário" : "Adicionar usuário"}</DialogTitle>
          <DialogDescription>
            {mode === "edit" ? "Atualize os dados do usuário da empresa." : "Cadastre um novo usuário da empresa."}
          </DialogDescription>
        </DialogHeader>
        <form key={mode === "edit" ? usuario?.email : "novo"} onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Nome</label>
            <Input name="nome" defaultValue={valores.nome} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">E-mail</label>
            <Input name="email" type="email" defaultValue={valores.email} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">WhatsApp</label>
            <Input name="whatsapp" defaultValue={valores.whatsapp} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Perfil (cargo)</label>
            <Input name="cargo" defaultValue={valores.cargo} className="h-8 text-xs" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">{mode === "edit" ? "Salvar" : "Adicionar"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Usuários Tab ─────────────────────────────────────────────────
function UsuariosTab() {
  const [usuarios, setUsuarios] = useState<UsuarioProjeto[]>(usuariosIniciais)
  const [editando, setEditando] = useState<UsuarioProjeto | null>(null)
  const [editIdx, setEditIdx] = useState<number | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<"edit" | "add">("edit")

  const handleEdit = (u: UsuarioProjeto, i: number) => {
    setEditando(u)
    setEditIdx(i)
    setDialogMode("edit")
    setDialogOpen(true)
  }

  const handleAdd = () => {
    setEditando(null)
    setEditIdx(null)
    setDialogMode("add")
    setDialogOpen(true)
  }

  const handleSave = (data: UsuarioProjeto) => {
    if (dialogMode === "add") {
      setUsuarios((prev) => [...prev, data])
      return
    }
    if (editIdx === null) return
    setUsuarios((prev) => prev.map((u, i) => (i === editIdx ? data : u)))
  }

  const handleDelete = (i: number) => {
    setUsuarios((prev) => prev.filter((_, idx) => idx !== i))
  }

  return (
    <div className="p-5">
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold">Usuários da Empresa</p>
          <Button size="sm" onClick={handleAdd}><UserPlus size={13} /> Adicionar Usuário</Button>
        </div>
        <div className="divide-y divide-border">
          {usuarios.map((u, i) => (
            <div key={i} className="flex items-center justify-between px-5 py-3 group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-secondary-foreground">{initials(u.nome)}</span>
                </div>
                <div>
                  <p className="text-xs font-semibold">{u.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="gray">{u.cargo}</Badge>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleEdit(u, i)}
                        className="p-1 rounded hover:bg-[#EEEDFE] text-neutral-400 hover:text-[#534AB7] transition-colors"
                      >
                        <Pencil size={12} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Editar</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleDelete(i)}
                        className="p-1 rounded hover:bg-danger-bg text-neutral-400 hover:text-danger transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Excluir</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <UsuarioFormDialog
        usuario={editando}
        mode={dialogMode}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />
    </div>
  )
}

function RemarcarForm({
  inicio, fim, onCancel, onConfirm,
}: {
  inicio: string
  fim: string
  onCancel: () => void
  onConfirm: (inicio: string, fim: string, motivo: string) => void
}) {
  const [novoInicio, setNovoInicio] = useState(inicio)
  const [novoFim, setNovoFim] = useState(fim)
  const [motivo, setMotivo] = useState("")

  return (
    <div className="pl-7 pt-2 space-y-2">
      <p className="text-[10px] font-semibold text-amber-700">
        Remarcar atividade — o período previsto atual ({inicio || "—"} – {fim || "—"}) será mantido como adendo
      </p>
      <div className="flex items-center gap-2">
        <Input value={novoInicio} onChange={(ev) => setNovoInicio(ev.target.value)} placeholder="Novo início (dd/mm/aaaa)" className="h-7 text-xs w-36" />
        <Input value={novoFim} onChange={(ev) => setNovoFim(ev.target.value)} placeholder="Novo fim (dd/mm/aaaa)" className="h-7 text-xs w-36" />
      </div>
      <Input
        value={motivo}
        onChange={(ev) => setMotivo(ev.target.value)}
        placeholder="Motivo (ex: cliente cancelou, reunião remarcada...)"
        className="h-7 text-xs"
      />
      <div className="flex items-center gap-2">
        <Button size="sm" className="h-7 text-xs" onClick={() => onConfirm(novoInicio, novoFim, motivo)}>Confirmar remarcação</Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  )
}

function CronogramaTab() {
  const { toast } = useToast()
  const params = useParams()
  const empresaId = String(params.id)
  const empresaAtual = empresasData[empresaId]
  const isNova = empresaAtual?.novo === true

  // Cada projeto da empresa tem seu próprio cronograma (fases + atividades).
  // O projeto "Diagnóstico de Governança Corporativa" já vem com o cronograma-modelo preenchido.
  const [cronogramas, setCronogramas] = useState<Record<number, Fase[]>>(() => (
    isNova ? {} : {
      [projetos[0].id]: fasesIniciais.map(f => ({ ...f, atividades: f.atividades.map(a => ({ ...a, adendos: a.adendos.map(ad => ({ ...ad })) })) })),
    }
  ))
  const [projetoId, setProjetoId] = useState<number>(projetos[0].id)
  const fases = cronogramas[projetoId] ?? []
  const setFases = (updater: Fase[] | ((prev: Fase[]) => Fase[])) => {
    setCronogramas(prev => ({
      ...prev,
      [projetoId]: typeof updater === "function" ? (updater as (prev: Fase[]) => Fase[])(prev[projetoId] ?? []) : updater,
    }))
  }
  const [reunioesState, setReunioesState] = useState<Reuniao[]>(() => reunioes.map(r => ({ ...r })))
  const [editFase, setEditFase] = useState<string | null>(null)
  const [editAtividade, setEditAtividade] = useState<string | null>(null)
  const [remarcando, setRemarcando] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState<{ faseId: string; atividadeId: string } | null>(null)
  const [editReuniao, setEditReuniao] = useState<number | null>(null)

  const novoId = () => Math.random().toString(36).slice(2, 9)

  const addFase = () => {
    const id = novoId()
    setFases(prev => [...prev, { id, nome: `Nova fase ${prev.length + 1}`, atividades: [] }])
    setEditFase(id)
  }

  const renameFase = (faseId: string, nome: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : { ...f, nome }))
  }

  const removeFase = (faseId: string) => {
    setFases(prev => prev.filter(f => f.id !== faseId))
    toast({ title: "Fase removida", variant: "info" })
  }

  const addAtividade = (faseId: string) => {
    const id = novoId()
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: [...f.atividades, { id, nome: "Nova atividade", inicio: "", fim: "", concluida: false, adendos: [] }],
    }))
    setEditAtividade(id)
  }

  const updateAtividade = (faseId: string, atividadeId: string, patch: Partial<Atividade>) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, ...patch }),
    }))
  }

  const toggleConcluida = (faseId: string, atividadeId: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, concluida: !a.concluida }),
    }))
  }

  const removeAtividade = (faseId: string, atividadeId: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.filter(a => a.id !== atividadeId),
    }))
    setExcluindo(null)
    setEditAtividade(null)
  }

  // Remarcar: preserva o período previsto anterior como adendo e aplica as novas datas
  const confirmarRemarcacao = (faseId: string, atividadeId: string, novoInicio: string, novoFim: string, motivo: string) => {
    setFases(prev => prev.map(f => f.id !== faseId ? f : {
      ...f,
      atividades: f.atividades.map(a => a.id !== atividadeId ? a : {
        ...a,
        adendos: [...a.adendos, { inicio: a.inicio, fim: a.fim, motivo: motivo || "Remarcado", data: new Date().toLocaleDateString("pt-BR") }],
        inicio: novoInicio,
        fim: novoFim,
        comentario: motivo || a.comentario,
      }),
    }))
    setRemarcando(null)
    toast({ title: "Atividade remarcada", description: "O período previsto anterior foi mantido como adendo.", variant: "info" })
  }

  const updateReuniao = (i: number, patch: Partial<Reuniao>) => {
    setReunioesState(prev => prev.map((r, idx) => idx !== i ? r : { ...r, ...patch }))
  }

  const removeReuniao = (i: number) => {
    setReunioesState(prev => prev.filter((_, idx) => idx !== i))
    setEditReuniao(null)
  }

  const addReuniao = () => {
    setEditReuniao(reunioesState.length)
    setReunioesState(prev => [...prev, { titulo: "Nova reunião", data: "—", participantes: "—", status: "agendar", tipo: "online" }])
  }

  const googleCalendarUrl = (r: Reuniao) =>
    `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(r.titulo)}&details=${encodeURIComponent(`Participantes: ${r.participantes}`)}`

  const outlookCalendarUrl = (r: Reuniao) =>
    `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(r.titulo)}&body=${encodeURIComponent(`Participantes: ${r.participantes}`)}&path=/calendar/action/compose&rru=addevent`

  const projetoAtivo = projetos.find(p => p.id === projetoId)

  if (isNova) {
    return (
      <div className="p-5 flex flex-col items-center justify-center min-h-[400px] text-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center">
          <CalendarDays size={28} className="text-muted-foreground" />
        </div>
        <div className="space-y-1.5 max-w-xs">
          <p className="text-base font-semibold">Nenhum cronograma criado ainda</p>
          <p className="text-sm text-muted-foreground">
            Este projeto foi iniciado agora. Crie o primeiro projeto e defina as fases e atividades do cronograma.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline">
            <FileText size={13} /> Usar modelo padrão
          </Button>
          <Button size="sm">
            <Plus size={13} /> Criar do zero
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Comece criando um projeto na aba <span className="font-semibold">Projeto</span> e depois volte aqui para montar o cronograma.
        </p>
      </div>
    )
  }

  const isTipoDocumentos = empresaAtual?.tipoDocumentos === true

  const fasesPlano: FasePlano[] = isTipoDocumentos
    ? fasesDocumentos.map((f) => ({
        numero: f.numero, nome: f.nome, status: f.status,
        entregas: f.entregas.map((e) => ({ nome: e.nome, tipo: e.tipo, status: e.status })),
      }))
    : [
        { numero: 1, nome: "Diagnóstico", status: "concluido",
          entregas: [
            { nome: "Diagnóstico de Governança Corporativa", tipo: "documento" as const, status: "concluido" as const },
            { nome: "Ata — Alinhamento de Expectativas", tipo: "ata" as const, status: "concluido" as const },
          ],
        },
        { numero: 2, nome: "Instrumentos da Governança", status: "em_andamento",
          entregas: [
            { nome: "PDGC — Protocolo Geral de Governança", tipo: "assinatura" as const, status: "aguardando_assinatura" as const },
            { nome: "Regimento Interno do CAD", tipo: "documento" as const, status: "em_andamento" as const },
          ],
        },
        { numero: 3, nome: "Conselho de Administração", status: "pendente",
          entregas: [
            { nome: "Sumário Executivo e Calendário Anual", tipo: "documento" as const, status: "pendente" as const },
            { nome: "Agenda Anual do Conselho", tipo: "documento" as const, status: "pendente" as const },
          ],
        },
        { numero: 4, nome: "Sucessão", status: "pendente",
          entregas: [
            { nome: "Assessment e PDI dos Herdeiros", tipo: "documento" as const, status: "pendente" as const },
            { nome: "Ata — Modelagem do Processo Sucessório", tipo: "ata" as const, status: "pendente" as const },
          ],
        },
        { numero: 5, nome: "Acompanhamento", status: "pendente",
          entregas: [
            { nome: "Atas das Reuniões do Conselho", tipo: "ata" as const, status: "pendente" as const },
            { nome: "Relatório de Performance e Metas", tipo: "documento" as const, status: "pendente" as const },
          ],
        },
      ]

  return (
    <div className="p-5 space-y-4">
      {/* Plano de Trabalho — fases e entregáveis */}
      <Card className="p-5">
        <PlanoFases fases={fasesPlano} />
      </Card>

      {/* Fases e atividades */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Cronograma do Projeto</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Fases e atividades previstas — clique no círculo para concluir</p>
          </div>
          <button
            onClick={addFase}
            className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline shrink-0"
          >
            <Plus size={11} /> Nova fase
          </button>
        </div>

        {fases.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-xs text-muted-foreground">
              Nenhuma fase cadastrada para o projeto &quot;{projetoAtivo?.nome}&quot;. Clique em &quot;Nova fase&quot; para começar a montar o cronograma do zero.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {fases.map((fase) => {
              const concluidas = fase.atividades.filter(a => a.concluida).length
              const editingFase = editFase === fase.id
              return (
                <div key={fase.id} className="px-5 py-4">
                  <div className="flex items-center justify-between mb-3 gap-2">
                    {editingFase ? (
                      <Input
                        defaultValue={fase.nome}
                        className="h-7 text-xs font-semibold flex-1 max-w-xs"
                        autoFocus
                        onBlur={(ev) => { renameFase(fase.id, ev.target.value || fase.nome); setEditFase(null) }}
                      />
                    ) : (
                      <p className="text-xs font-semibold">{fase.nome}</p>
                    )}
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-muted-foreground whitespace-nowrap">{concluidas}/{fase.atividades.length} concluídas</span>
                      <button
                        onClick={() => addAtividade(fase.id)}
                        className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline"
                      >
                        <Plus size={11} /> Atividade
                      </button>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => setEditFase(editingFase ? null : fase.id)}
                            className={`p-1 rounded ${editingFase ? "bg-[#EEEDFE] text-[#534AB7]" : "text-neutral-400 hover:bg-[#EEEDFE] hover:text-[#534AB7]"}`}
                          >
                            <Pencil size={12} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>{editingFase ? "Concluir edição" : "Renomear fase"}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => removeFase(fase.id)}
                            className="p-1 rounded text-neutral-400 hover:bg-danger-bg hover:text-danger"
                          >
                            <Trash2 size={12} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Excluir fase</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {fase.atividades.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground pl-1">Nenhuma atividade nesta fase ainda.</p>
                  ) : (
                    <div className="space-y-1">
                      {fase.atividades.map((a) => {
                        const editing = editAtividade === a.id
                        const remarcandoEsta = remarcando === a.id
                        return (
                          <div
                            key={a.id}
                            className={`-mx-2 px-2 py-1.5 rounded-lg transition-colors ${editing || remarcandoEsta ? "bg-[#FAFAFA]" : "hover:bg-[#FAFAFA]"}`}
                          >
                            <div className="flex items-center gap-3">
                              <button onClick={() => toggleConcluida(fase.id, a.id)} className="shrink-0">
                                {a.concluida ? (
                                  <CheckCircle2 size={15} className="text-[#639922]" />
                                ) : (
                                  <Circle size={15} className="text-border" />
                                )}
                              </button>

                              {editing ? (
                                <Input
                                  defaultValue={a.nome}
                                  className="h-7 text-xs flex-1"
                                  autoFocus
                                  onBlur={(ev) => updateAtividade(fase.id, a.id, { nome: ev.target.value || a.nome })}
                                />
                              ) : (
                                <span className={`text-xs flex-1 ${a.concluida ? "text-foreground" : "text-muted-foreground"}`}>{a.nome}</span>
                              )}

                              {editing ? (
                                <>
                                  <Input
                                    defaultValue={a.inicio}
                                    placeholder="Início (dd/mm/aaaa)"
                                    className="h-7 text-xs w-32"
                                    onBlur={(ev) => updateAtividade(fase.id, a.id, { inicio: ev.target.value })}
                                  />
                                  <Input
                                    defaultValue={a.fim}
                                    placeholder="Fim (dd/mm/aaaa)"
                                    className="h-7 text-xs w-32"
                                    onBlur={(ev) => updateAtividade(fase.id, a.id, { fim: ev.target.value })}
                                  />
                                </>
                              ) : (
                                <span className="text-[11px] text-muted-foreground shrink-0 flex items-center gap-1 whitespace-nowrap">
                                  <CalendarDays size={11} /> {a.inicio || "—"} – {a.fim || "—"}
                                </span>
                              )}

                              {a.concluida && <Badge variant="green" className="text-[10px] shrink-0">Concluída</Badge>}

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    onClick={() => setEditAtividade(editing ? null : a.id)}
                                    className={`p-1 rounded shrink-0 ${editing ? "bg-[#EEEDFE] text-[#534AB7]" : "text-neutral-400 hover:bg-[#EEEDFE] hover:text-[#534AB7]"}`}
                                  >
                                    <Pencil size={12} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>{editing ? "Concluir edição" : "Editar atividade"}</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    onClick={() => setRemarcando(remarcandoEsta ? null : a.id)}
                                    className={`p-1 rounded shrink-0 ${remarcandoEsta ? "bg-amber-100 text-amber-700" : "text-neutral-400 hover:bg-amber-100 hover:text-amber-700"}`}
                                  >
                                    <Clock size={12} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>Remarcar / cancelar</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button
                                    onClick={() => setExcluindo({ faseId: fase.id, atividadeId: a.id })}
                                    className="p-1 rounded shrink-0 text-neutral-400 hover:bg-danger-bg hover:text-danger"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent>Excluir atividade</TooltipContent>
                              </Tooltip>
                            </div>

                            {editing && (
                              <div className="pl-7 pt-2">
                                <label className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1">
                                  <MessageSquare size={10} /> Comentário (ex: cliente cancelou, reunião remarcada)
                                </label>
                                <textarea
                                  defaultValue={a.comentario ?? ""}
                                  placeholder="Adicionar comentário..."
                                  className="w-full text-xs rounded-lg border border-border bg-card px-3 py-1.5 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                                  rows={2}
                                  onBlur={(ev) => updateAtividade(fase.id, a.id, { comentario: ev.target.value || undefined })}
                                />
                              </div>
                            )}
                            {!editing && a.comentario && (
                              <div className="pl-7 pt-1.5 flex items-start gap-1.5">
                                <MessageSquare size={11} className="text-muted-foreground shrink-0 mt-0.5" />
                                <p className="text-[11px] text-muted-foreground leading-relaxed">{a.comentario}</p>
                              </div>
                            )}

                            {remarcandoEsta && (
                              <RemarcarForm
                                inicio={a.inicio}
                                fim={a.fim}
                                onCancel={() => setRemarcando(null)}
                                onConfirm={(novoInicio, novoFim, motivo) => confirmarRemarcacao(fase.id, a.id, novoInicio, novoFim, motivo)}
                              />
                            )}

                            {a.adendos.length > 0 && (
                              <div className="pl-7 pt-1.5 space-y-1">
                                {a.adendos.map((ad, ai) => (
                                  <div key={ai} className="flex items-center gap-1.5 text-[10px] text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-2 py-1 w-fit">
                                    <Clock size={10} />
                                    <span>
                                      Adendo — previsto inicialmente: {ad.inicio || "—"} – {ad.fim || "—"}{ad.motivo ? ` · ${ad.motivo}` : ""}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!excluindo}
        onOpenChange={(v) => !v && setExcluindo(null)}
        title="Excluir atividade?"
        description="Essa ação não pode ser desfeita."
        confirmLabel="Excluir"
        variant="destructive"
        onConfirm={() => excluindo && removeAtividade(excluindo.faseId, excluindo.atividadeId)}
      />

      {/* Reuniões e visitas */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Reuniões e Visitas</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Vincule calendário, participantes e materiais das reuniões</p>
          </div>
          <button
            onClick={addReuniao}
            className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline shrink-0"
          >
            <Plus size={11} /> Nova reunião
          </button>
        </div>
        <div className="divide-y divide-border">
          {reunioesState.map((r, i) => {
            const editing = editReuniao === i
            return (
              <div key={i} className="px-5 py-3 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                    {r.tipo === "online" ? (
                      <Video size={14} className="text-muted-foreground" />
                    ) : (
                      <MapPin size={14} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {editing ? (
                      <Input
                        defaultValue={r.titulo}
                        className="h-7 text-xs"
                        onBlur={(ev) => updateReuniao(i, { titulo: ev.target.value })}
                      />
                    ) : (
                      <>
                        <p className="text-xs font-semibold truncate">{r.titulo}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{r.participantes}</p>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {editing ? (
                      <>
                        <Input
                          defaultValue={r.data}
                          className="h-7 text-xs w-24"
                          onBlur={(ev) => updateReuniao(i, { data: ev.target.value })}
                        />
                        <Select
                          defaultValue={r.tipo}
                          onValueChange={(v) => updateReuniao(i, { tipo: v as ReuniaoTipo })}
                        >
                          <SelectTrigger className="w-36" size="sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="online">Online</SelectItem>
                            <SelectItem value="presencial">Presencial / Visita</SelectItem>
                          </SelectContent>
                        </Select>
                        <Select
                          defaultValue={r.status}
                          onValueChange={(v) => updateReuniao(i, { status: v as Reuniao["status"] })}
                        >
                          <SelectTrigger className="w-32" size="sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="agendar">A agendar</SelectItem>
                            <SelectItem value="realizada">Realizada</SelectItem>
                          </SelectContent>
                        </Select>
                      </>
                    ) : (
                      <>
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <CalendarDays size={11} /> {r.data}
                        </span>
                        <Badge variant={r.status === "realizada" ? "green" : "amber"} className="text-[10px]">
                          {r.status === "realizada" ? "Realizada" : "A agendar"}
                        </Badge>
                      </>
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => setEditReuniao(editing ? null : i)}
                          className={`p-1 rounded ${editing ? "bg-[#EEEDFE] text-[#534AB7]" : "text-neutral-400 hover:bg-[#EEEDFE] hover:text-[#534AB7]"}`}
                        >
                          <Pencil size={12} />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>{editing ? "Concluir edição" : "Editar reunião"}</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => removeReuniao(i)}
                          className="p-1 rounded text-neutral-400 hover:bg-danger-bg hover:text-danger"
                        >
                          <Trash2 size={12} />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>Excluir reunião</TooltipContent>
                    </Tooltip>
                  </div>
                </div>

                {editing && (
                  <div className="pl-11 space-y-1">
                    <label className="text-[10px] text-muted-foreground flex items-center gap-1"><Users size={10} /> Participantes (separados por vírgula)</label>
                    <Input
                      defaultValue={r.participantes}
                      className="h-7 text-xs"
                      onBlur={(ev) => updateReuniao(i, { participantes: ev.target.value })}
                    />
                  </div>
                )}

                {/* Vincular calendário e notificar participantes — reuniões/visitas a agendar */}
                {!editing && r.status === "agendar" && (
                  <div className="pl-11 flex flex-wrap items-center gap-2">
                    <a
                      href={googleCalendarUrl(r)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[10px] font-semibold border border-border rounded-md px-2 py-1 hover:bg-accent/30 transition-colors"
                    >
                      <CalendarDays size={11} /> Google Calendar
                    </a>
                    <a
                      href={outlookCalendarUrl(r)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[10px] font-semibold border border-border rounded-md px-2 py-1 hover:bg-accent/30 transition-colors"
                    >
                      <CalendarDays size={11} /> Outlook
                    </a>

                    {r.calendario && (
                      <Badge variant="blue" className="text-[10px]">
                        <Link2 size={10} /> Vinculado ao {r.calendario === "google" ? "Google Calendar" : "Outlook"}
                      </Badge>
                    )}
                    {!r.calendario && (
                      <button
                        onClick={() => updateReuniao(i, { calendario: "google" })}
                        className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline"
                      >
                        <Link2 size={11} /> Marcar como vinculado
                      </button>
                    )}

                    {r.calendario && (
                      r.notificado ? (
                        <Badge variant="green" className="text-[10px]">
                          <Bell size={10} /> Participantes notificados
                        </Badge>
                      ) : (
                        <button
                          onClick={() => updateReuniao(i, { notificado: true })}
                          className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline"
                        >
                          <Bell size={11} /> Confirmar e notificar participantes
                        </button>
                      )
                    )}
                  </div>
                )}

                {/* Documento / transcrição / gravação — reuniões realizadas */}
                {r.status === "realizada" && (
                  <div className="pl-11">
                    {editing ? (
                      <div className="space-y-1">
                        <label className="text-[10px] text-muted-foreground flex items-center gap-1"><Paperclip size={10} /> Link da gravação, transcrição ou ata</label>
                        <Input
                          defaultValue={r.documento ?? ""}
                          placeholder="https://..."
                          className="h-7 text-xs"
                          onBlur={(ev) => updateReuniao(i, { documento: ev.target.value || undefined })}
                        />
                      </div>
                    ) : r.documento ? (
                      <a
                        href={r.documento}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-[11px] text-[#534AB7] hover:underline w-fit"
                      >
                        <Paperclip size={11} /> Ver gravação / transcrição / ata
                      </a>
                    ) : (
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                        <Paperclip size={11} /> Nenhum material vinculado
                      </span>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

// ── Novo Projeto (a partir da empresa) ────────────────────────────
function NovoProjetoEmpresaDialog({
  empresaNome, open, onOpenChange, onSave,
}: {
  empresaNome: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: { indicador: string; usuarios: string[] }) => void
}) {
  const [erro, setErro] = useState<string | null>(null)
  const [selecionados, setSelecionados] = useState<string[]>([])

  const toggle = (nome: string) => {
    setSelecionados((prev) => prev.includes(nome) ? prev.filter((n) => n !== nome) : [...prev, nome])
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const indicador = String(form.get("indicador") ?? "").trim()

    if (!indicador) {
      setErro("Selecione um indicador.")
      return
    }

    setErro(null)
    onSave({ indicador, usuarios: selecionados })
    onOpenChange(false)
    setSelecionados([])
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setErro(null); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo projeto</DialogTitle>
          <DialogDescription>Crie um novo diagnóstico para esta empresa e vincule os respondentes.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          {erro && <InlineError message={erro} />}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Empresa</label>
            <Input value={empresaNome} disabled className="h-8 text-xs bg-muted" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Indicador</label>
            <Select name="indicador" defaultValue="Maturidade de Governança">
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Maturidade de Governança">Maturidade de Governança</SelectItem>
                <SelectItem value="Avaliação de Compliance">Avaliação de Compliance</SelectItem>
                <SelectItem value="Maturidade ESG">Maturidade ESG</SelectItem>
                <SelectItem value="Prontidão Sucessória">Prontidão Sucessória</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Vincular ou adicionar usuários</label>
            <div className="space-y-1.5 max-h-44 overflow-y-auto rounded-md border border-border p-2">
              {usuariosIniciais.map((u) => (
                <label key={u.email} className="flex items-center gap-2 px-1.5 py-1 rounded-md hover:bg-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selecionados.includes(u.nome)}
                    onChange={() => toggle(u.nome)}
                    className="accent-[#534AB7]"
                  />
                  <span className="text-xs text-foreground">{u.nome}</span>
                  <Badge variant="gray" className="ml-auto text-[10px]">{u.cargo}</Badge>
                </label>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Criar projeto</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ── Projeto baseado em documentos ───────────────────────────────
function ProjetoDocumentosTab() {
  const { toast } = useToast()
  const [expandedFase, setExpandedFase]       = useState<number | null>(2)
  const [expandedEntrega, setExpandedEntrega] = useState<string | null>("e3")
  const [notificando, setNotificando]         = useState<string | null>(null)

  const allEntregas           = fasesDocumentos.flatMap(f => f.entregas)
  const concluidas            = allEntregas.filter(e => e.status === "concluido").length
  const aguardandoAssinatura  = allEntregas.filter(e => e.status === "aguardando_assinatura").length
  const faseAtual             = fasesDocumentos.find(f => f.status === "em_andamento") ?? fasesDocumentos[0]

  function tipoIcon(tipo: EntregaTipo) {
    if (tipo === "assinatura") return <PenLine size={12} className="text-[#534AB7]" />
    if (tipo === "ata")        return <ScrollText size={12} className="text-[#003D66]" />
    return <FileText size={12} className="text-muted-foreground" />
  }

  function entregaStatusVariant(s: EntregaStatus): "green" | "default" | "gray" | "amber" {
    if (s === "concluido")              return "green"
    if (s === "em_andamento")           return "default"
    if (s === "aguardando_assinatura")  return "amber"
    return "gray"
  }

  function faseStatusIcon(s: FaseEntregas["status"]) {
    if (s === "concluido")    return <CheckCircle2 size={15} className="text-[#639922]" />
    if (s === "em_andamento") return <Clock size={15} className="text-primary" />
    return <Circle size={15} className="text-border" />
  }

  return (
    <div className="p-5 space-y-4">
      {/* Sumário */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Progresso geral</p>
          <p className="text-2xl font-bold leading-none">{concluidas}<span className="text-sm text-muted-foreground font-normal"> / {allEntregas.length} entregas</span></p>
          <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
            <div className="h-full rounded-full bg-[#639922] transition-all" style={{ width: `${(concluidas / allEntregas.length) * 100}%` }} />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">{Math.round((concluidas / allEntregas.length) * 100)}% concluído</p>
        </Card>
        <Card className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Fase atual</p>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <span className="text-[11px] font-bold text-primary">{faseAtual.numero}</span>
            </div>
            <p className="text-sm font-semibold leading-snug">{faseAtual.nome}</p>
          </div>
          <Badge variant="default" className="text-[10px]">Em andamento</Badge>
        </Card>
        <Card className={`p-4 ${aguardandoAssinatura > 0 ? "border-amber-200 bg-amber-50/40" : ""}`}>
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Aguardando assinatura</p>
          <p className="text-2xl font-bold leading-none text-amber-600">{aguardandoAssinatura}</p>
          <p className="text-xs text-amber-700 mt-1">documento{aguardandoAssinatura !== 1 ? "s" : ""} pendente{aguardandoAssinatura !== 1 ? "s" : ""}</p>
          {aguardandoAssinatura > 0 && (
            <button
              className="text-[10px] text-primary hover:underline mt-2"
              onClick={() => { setExpandedFase(2); setExpandedEntrega("e3") }}
            >
              Ver detalhes →
            </button>
          )}
        </Card>
      </div>

      {/* Fases */}
      <div className="space-y-3">
        {fasesDocumentos.map((fase) => {
          const isOpen = expandedFase === fase.numero
          return (
            <Card key={fase.numero} className="overflow-hidden">
              <button
                onClick={() => setExpandedFase(isOpen ? null : fase.numero)}
                className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-secondary/20 transition-colors"
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold
                  ${fase.status === "concluido"    ? "bg-[#E8F5D6] text-[#3B6D11]" :
                    fase.status === "em_andamento" ? "bg-primary/10 text-primary" :
                    "bg-secondary text-muted-foreground"}`}
                >
                  {fase.numero}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-semibold">{fase.nome}</p>
                  <p className="text-[11px] text-muted-foreground">{fase.entregas.length} entrega{fase.entregas.length !== 1 ? "s" : ""}</p>
                </div>
                {faseStatusIcon(fase.status)}
                <Badge
                  variant={fase.status === "concluido" ? "green" : fase.status === "em_andamento" ? "default" : "gray"}
                  className="text-[10px] shrink-0"
                >
                  {fase.status === "concluido" ? "Concluída" : fase.status === "em_andamento" ? "Em andamento" : "Pendente"}
                </Badge>
                <ChevronDown size={14} className={`text-muted-foreground shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <div className="border-t border-border divide-y divide-border">
                  {fase.entregas.map((entrega) => {
                    const isEntregaOpen = expandedEntrega === entrega.id
                    return (
                      <div key={entrega.id}>
                        <div
                          className="flex items-start gap-3 px-5 py-3.5 hover:bg-secondary/10 cursor-pointer transition-colors"
                          onClick={() => setExpandedEntrega(isEntregaOpen ? null : entrega.id)}
                        >
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5
                            ${entrega.tipo === "assinatura" ? "bg-[#F4F3FE]" : entrega.tipo === "ata" ? "bg-[#EFF5FA]" : "bg-secondary/60"}`}
                          >
                            {tipoIcon(entrega.tipo)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-medium leading-snug">{entrega.nome}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md border
                                ${entrega.tipo === "assinatura" ? "border-[#CECBF6] text-[#534AB7] bg-[#F4F3FE]" :
                                  entrega.tipo === "ata"        ? "border-[#C5D8E8] text-[#003D66] bg-[#EFF5FA]" :
                                  "border-border text-muted-foreground bg-secondary/40"}`}
                              >
                                {ENTREGA_TIPO_LABEL[entrega.tipo]}
                              </span>
                              <Badge variant={entregaStatusVariant(entrega.status)} className="text-[10px]">
                                {ENTREGA_STATUS_LABEL[entrega.status]}
                              </Badge>
                              {entrega.dataEntrega && (
                                <span className="text-[10px] text-muted-foreground">{entrega.dataEntrega}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                            {entrega.status === "concluido" && (
                              <Button size="sm" variant="ghost" className="h-7 text-[11px] gap-1 px-2"><Eye size={11} /> Ver</Button>
                            )}
                            {(entrega.status === "em_andamento" || entrega.status === "pendente") && (
                              <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1 px-2">
                                <Upload size={11} /> Upload
                              </Button>
                            )}
                            {entrega.status === "aguardando_assinatura" && (
                              <Button size="sm" variant="ghost" className="h-7 text-[11px] gap-1 px-2"><Eye size={11} /> Ver doc</Button>
                            )}
                          </div>
                        </div>

                        {/* Expanded: descrição + assinantes */}
                        {isEntregaOpen && (entrega.assinantes || entrega.descricao) && (
                          <div className="mx-5 mb-3 rounded-lg border border-border bg-secondary/20 p-4 space-y-3">
                            {entrega.descricao && (
                              <p className="text-[11px] text-muted-foreground">{entrega.descricao}</p>
                            )}
                            {entrega.assinantes && (
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2.5">Signatários</p>
                                <div className="space-y-2.5">
                                  {entrega.assinantes.map((a, i) => (
                                    <div key={i} className="flex items-center justify-between">
                                      <div className="flex items-center gap-2.5">
                                        <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0">
                                          <span className="text-[9px] font-bold text-secondary-foreground">{initials(a.nome)}</span>
                                        </div>
                                        <div>
                                          <p className="text-[11px] font-semibold">{a.nome}</p>
                                          <p className="text-[10px] text-muted-foreground">{a.cargo}</p>
                                        </div>
                                      </div>
                                      {a.assinado ? (
                                        <div className="flex items-center gap-1.5 text-[#639922]">
                                          <CheckCircle2 size={13} />
                                          <span className="text-[11px]">Assinado{a.data ? ` · ${a.data}` : ""}</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-2">
                                          <div className="flex items-center gap-1 text-amber-600">
                                            <Clock size={12} />
                                            <span className="text-[11px]">Pendente</span>
                                          </div>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-6 text-[10px] px-2 gap-1"
                                            onClick={(e) => { e.stopPropagation(); setNotificando(a.nome) }}
                                          >
                                            <Bell size={10} /> Notificar
                                          </Button>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </Card>
          )
        })}
      </div>

      <ConfirmDialog
        open={!!notificando}
        onOpenChange={(open) => { if (!open) setNotificando(null) }}
        title={`Notificar ${notificando}?`}
        description={`Será enviado um lembrete para ${notificando} assinar o documento pendente.`}
        onConfirm={() => {
          toast({ title: "Notificação enviada", description: `${notificando} foi notificado para assinar.`, variant: "info" })
          setNotificando(null)
        }}
      />
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────────
export default function EmpresaDetailPage() {
  const params  = useParams()
  const id      = String(params.id)
  const empresa = empresasData[id] ?? empresasData["1"]
  const ini     = initials(empresa.nome)
  const { toast } = useToast()
  const [adicionarUsuarioOpen, setAdicionarUsuarioOpen] = useState(false)
  const [novoProjetoOpen, setNovoProjetoOpen] = useState(false)

  const handleAdicionarUsuario = (data: UsuarioProjeto) => {
    toast({ title: "Usuário adicionado", description: `${data.nome} foi adicionado à empresa ${empresa.nome}.` })
  }

  const handleNovoProjeto = (data: { indicador: string; usuarios: string[] }) => {
    toast({
      title: "Projeto criado",
      description: `Novo diagnóstico "${data.indicador}" criado para ${empresa.nome}${data.usuarios.length > 0 ? ` com ${data.usuarios.length} usuário(s) vinculado(s)` : ""}.`,
    })
  }

  return (
    <>
      <div className="px-5 py-4 border-b border-border bg-card flex items-center gap-4 shrink-0">
        <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0">
          <span className="text-sm font-bold text-secondary-foreground">{ini}</span>
        </div>
        <div>
          <h2 className="text-base font-semibold">{empresa.nome}</h2>
          <p className="text-xs text-muted-foreground">{empresa.setor}</p>
        </div>

        <div className="flex items-center gap-6 ml-8">
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Consultor</p>
            <p className="text-sm font-medium">{empresa.consultor}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Início do Projeto</p>
            <p className="text-sm font-medium">{empresa.inicio}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Previsão de Término</p>
            <p className="text-sm font-medium">{empresa.fim}</p>
          </div>
        </div>

        <div className="flex gap-2 shrink-0 ml-auto">
          <Button size="sm" variant="outline" onClick={() => setAdicionarUsuarioOpen(true)}><UserPlus size={13} /> Adicionar Usuário</Button>
          <Button size="sm" onClick={() => setNovoProjetoOpen(true)}><Plus size={13} /> Novo Projeto</Button>
        </div>
      </div>

      <Tabs defaultValue="visao" className="flex flex-col flex-1 overflow-hidden">
        <TabsList>
          <TabsTrigger value="visao"><LayoutDashboard />Visão Geral</TabsTrigger>
          <TabsTrigger value="projeto"><Briefcase />Projeto</TabsTrigger>
          <TabsTrigger value="cronograma"><CalendarDays />Cronograma</TabsTrigger>
          <TabsTrigger value="usuarios"><Users />Usuários</TabsTrigger>
        </TabsList>
        <TabsContent value="visao"><VisaoGeral empresa={empresa} /></TabsContent>
        <TabsContent value="projeto">{empresa.tipoDocumentos ? <ProjetoDocumentosTab /> : <ProjetoTab />}</TabsContent>
        <TabsContent value="cronograma"><CronogramaTab /></TabsContent>
        <TabsContent value="usuarios"><UsuariosTab /></TabsContent>
      </Tabs>

      <UsuarioFormDialog
        usuario={null}
        mode="add"
        open={adicionarUsuarioOpen}
        onOpenChange={setAdicionarUsuarioOpen}
        onSave={handleAdicionarUsuario}
      />

      <NovoProjetoEmpresaDialog
        empresaNome={empresa.nome}
        open={novoProjetoOpen}
        onOpenChange={setNovoProjetoOpen}
        onSave={handleNovoProjeto}
      />
    </>
  )
}
