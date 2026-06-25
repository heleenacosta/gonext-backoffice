"use client"
import { useParams } from "next/navigation"
import { useState, createContext, useContext, type FormEvent } from "react"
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
  PenLine, ScrollText, Upload, FolderOpen, Folder, LayoutGrid, ChevronRight, GripVertical, UserCircle,
  Phone, Mail, Building2, AlertTriangle, ArrowUpRight, User, XCircle, X,
} from "lucide-react"
import { CronogramaGantt } from "@/components/cronograma-gantt"
import {
  type Atividade, type Adendo, type Fase, fasesIniciais, acoesNecessarias, segmentosAtividade, parseDataBR, ATIVIDADE_STATUS_LABEL,
} from "@/lib/cronograma"
import { PlanoFases, type FasePlano } from "@/components/cronograma/plano-fases"
import {
  CnhVisaoGeral, CnhConsultor, CnhProjeto2025, CnhProjeto2026,
  CnhProjeto2025Documentos, CnhDocumentos2026, CNH_PROJETOS,
} from "./cnh-view"

// ── Mock data ──────────────────────────────────────────────────
type Unidade = { uf: string; nome: string; score: number }

type ReuniaoTipo = "online" | "presencial" | "visita"
type ReuniaoStatus = "agendada" | "realizada" | "cancelada"

type ReuniaoRemarcacao = {
  dataAnterior: string
  horarioAnterior: string
  dataNova: string
  horarioNovo: string
  motivo: string
  registradoEm: string
}

type ReuniaoCancelamento = {
  motivo: string
  responsavel: "cliente" | "gonext"
  registradoEm: string
}

type Reuniao = {
  titulo: string
  data: string
  horario: string
  participantes: string[]
  status: ReuniaoStatus
  tipo: ReuniaoTipo
  atividadeVinculadaId?: string
  calendario?: "google" | "microsoft"
  notificado?: boolean
  documento?: string
  cancelamento?: ReuniaoCancelamento
  remarcacoes: ReuniaoRemarcacao[]
}

const empresasData: Record<string, {
  nome: string; setor: string; consultor: string; inicio: string; fim: string; score: number; unidades?: Unidade[]; novo?: boolean; tipoDocumentos?: boolean; tipo?: string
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
  "11": { nome: "CNH Industrial Brasil", setor: "Indústria", consultor: "Ricardo Oliveira", inicio: "01/01/2025", fim: "31/12/2026", score: 67, tipo: "multi-unidade" },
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
type IndicadorResultadoTema = {
  nome: string; pct: number; nivel: string; cor: string; descricao: string
  caracteristicas: string[]
  subtemas: { nome: string; score: number }[]
}
type IndicadorResultado = { pct: number; nivel: string; descricao: string; temas: IndicadorResultadoTema[] }
type IndicadorAvaliacaoConsultor = {
  autor: string; cargo: string; data: string; notaFinal: number; analiseGeral: string
  porTema: { tema: string; nota: number | null; comentario: string }[]
}
type EntrevistaAnexo = { nome: string; url: string }
type EntrevistaRespondente = {
  respondente: string; cargo: string; data: string; duracao: string; formato: "presencial" | "online"
  resumo: string
  pontosFortes: string[]
  pontosAtencao: string[]
  recomendacoes: string
  transcricao?: string
  gravacao?: string
  anexos?: EntrevistaAnexo[]
}
type Indicador = {
  id: number; nome: string; criacao: string; inicio: string; fim: string; status: string
  respondentes: { nome: string; cargo: string; respondeu: boolean; data: string | null; score: number | null }[]
  resultado?: IndicadorResultado
  avaliacaoConsultor?: IndicadorAvaliacaoConsultor
  entrevistas?: EntrevistaRespondente[]
}
const indicadores: Indicador[] = [
  {
    id: 1,
    nome: "Diagnóstico de Governança",
    criacao: "12/03/2025",
    inicio: "12/03/2025",
    fim: "30/06/2025",
    status: "concluido",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "20/04/2025", score: 74 },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "22/04/2025", score: 81 },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: true,  data: "25/04/2025", score: 58 },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: true,  data: "27/04/2025", score: 65 },
      { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "18/04/2025", score: 69 },
    ],
    resultado: {
      pct: 69,
      nivel: "Efetivo",
      descricao: "A organização demonstra avanços relevantes na formalização de práticas de governança, com estruturas familiares em desenvolvimento e gestão em processo de profissionalização. Os pontos de maior atenção estão na propriedade, onde a formalização de acordos e Conselhos ainda é incipiente.",
      temas: [
        {
          nome: "Família", pct: 72, nivel: "Efetivo", cor: "#003D66",
          descricao: "A família empresária demonstra avanços na formalização de princípios e valores, com critérios de equidade em amadurecimento. O processo sucessório e os fóruns de discussão familiar ainda necessitam de estruturação formal.",
          caracteristicas: [
            "Princípios e valores reconhecidos pela família e parte dos colaboradores;",
            "Critérios de equidade aplicados de forma crescente entre familiares e não familiares;",
            "Processo sucessório e fóruns familiares ainda em fase inicial de formalização.",
          ],
          subtemas: [
            { nome: "Princípios e Valores", score: 82 },
            { nome: "Equidade no Tratamento", score: 65 },
            { nome: "Sucessão Familiar no Negócio", score: 48 },
            { nome: "Fórum Temas Familiares / Conselho de Família", score: 55 },
          ],
        },
        {
          nome: "Gestão", pct: 61, nivel: "Efetivo", cor: "#534AB7",
          descricao: "A gestão opera com processos em formalização, com avanços no planejamento estratégico mas ainda dependente dos gestores-chave. Indicadores de performance e rotinas de acompanhamento de resultados estão sendo estruturados.",
          caracteristicas: [
            "Planejamento estratégico iniciado, com metas de curto prazo definidas;",
            "Estrutura organizacional clara nos níveis superiores, com lacunas operacionais;",
            "Adoção crescente de ferramentas gerenciais, sem integração plena.",
          ],
          subtemas: [
            { nome: "Planejamento", score: 68 },
            { nome: "Pessoas", score: 62 },
            { nome: "Processos", score: 55 },
            { nome: "Tecnologia", score: 45 },
          ],
        },
        {
          nome: "Propriedade", pct: 38, nivel: "Informal", cor: "#E0860A",
          descricao: "A propriedade apresenta baixa formalização das estruturas de governança societária. Conselhos, acordos societários e mecanismos de controle estão em estágio inicial ou ausentes.",
          caracteristicas: [
            "Conselho de Administração ainda não instalado formalmente;",
            "Ausência de acordo de sócios/acionistas estruturado;",
            "Decisões societárias concentradas nos fundadores.",
          ],
          subtemas: [
            { nome: "Conselho de Administração / Consultivo", score: 42 },
            { nome: "Riscos e Compliance", score: 35 },
            { nome: "Conselho de Sócios / Acionistas", score: 30 },
            { nome: "Acordo de Sócios / Acionistas", score: 38 },
            { nome: "Estrutura Societária", score: 40 },
          ],
        },
      ],
    },
    avaliacaoConsultor: {
      autor: "Helena Costa",
      cargo: "Consultora",
      data: "15/05/2025",
      notaFinal: 4,
      analiseGeral: "A Plantar Agro demonstra uma maturidade de governança consistente com empresas familiares em fase de transição para maior profissionalização. Os avanços na dimensão Família são encorajadores — há clareza de valores e uma cultura de respeito mútuo entre os sócios. Na Gestão, o grande desafio está na integração dos processos e na adoção plena de ferramentas que permitam acompanhar os resultados com mais rigor. A Propriedade é a dimensão que exige maior atenção nos próximos 12 meses: a formalização de um acordo de sócios e a instalação de um Conselho, mesmo que consultivo, são passos fundamentais para proteger o patrimônio e garantir a continuidade do negócio nas próximas gerações.",
      porTema: [
        {
          tema: "Família",
          nota: 4,
          comentario: "A empresa tem uma base sólida em termos de valores compartilhados. O próximo passo é transformar esses valores em documentos formais — Protocolo Familiar e Acordo de Família — e criar um fórum regular para discutir temas que envolvem a relação família-empresa. A preparação dos herdeiros é um ponto a ser iniciado com urgência.",
        },
        {
          tema: "Gestão",
          nota: 3,
          comentario: "Recomendo priorizar a formalização do planejamento estratégico com horizonte de 3 anos, acompanhado por indicadores mensais de resultado. A estruturação de um Comitê de Gestão com reuniões mensais formais seria um avanço significativo. A área de Tecnologia merece atenção especial: há oportunidade de ganho de eficiência com sistemas integrados.",
        },
        {
          tema: "Propriedade",
          nota: null,
          comentario: "Esta é a dimensão mais crítica no momento. Recomendo iniciar pela formalização de um acordo básico entre os sócios, definindo regras de entrada e saída, critérios de distribuição de dividendos e mecanismos de resolução de conflitos. A instalação de um Conselho Consultivo com membros externos pode ser um primeiro passo viável antes de um Conselho de Administração pleno.",
        },
      ],
    },
    entrevistas: [
      {
        respondente: "Carlos Souza",
        cargo: "CEO",
        data: "10/04/2025",
        duracao: "1h40min",
        formato: "presencial",
        resumo: "Entrevista realizada na sede da empresa em São Paulo. Carlos demonstrou profundo conhecimento do negócio e visão clara sobre os desafios de curto e médio prazo. Mostrou abertura para processos de governança, mas sinalizou preocupação com a velocidade de implementação das mudanças em relação ao ritmo operacional da empresa.",
        pontosFortes: [
          "Visão estratégica clara e alinhada com o crescimento da empresa nos próximos 5 anos;",
          "Reconhecimento explícito da importância de separar família e empresa nas decisões de gestão;",
          "Engajamento genuíno com o processo de diagnóstico e abertura para mudanças.",
        ],
        pontosAtencao: [
          "Centralização de decisões operacionais e estratégicas na figura do CEO;",
          "Ausência de delegação formal para a segunda linha de gestão;",
          "Resistência implícita à formalização de um Conselho com membros externos.",
        ],
        recomendacoes: "Iniciar um processo gradual de delegação estruturada, começando por definir alçadas claras por nível hierárquico. Propor a instalação de um Comitê Executivo como etapa anterior ao Conselho, para criar o hábito de decisão colegiada.",
        gravacao: "https://drive.google.com/file/d/exemplo-gravacao-carlos",
        transcricao: "https://docs.google.com/document/d/exemplo-transcricao-carlos",
        anexos: [
          { nome: "Ata da entrevista — Carlos Souza.pdf", url: "https://drive.google.com/file/d/exemplo-ata-carlos" },
          { nome: "Materiais compartilhados pelo CEO.pdf", url: "https://drive.google.com/file/d/exemplo-materiais-carlos" },
        ],
      },
      {
        respondente: "Mariana Lima",
        cargo: "CFO",
        data: "11/04/2025",
        duracao: "1h15min",
        formato: "online",
        resumo: "Entrevista realizada por videoconferência. Mariana apresentou domínio técnico da área financeira e trouxe dados concretos sobre os processos atuais. Foi a respondente mais favorável à implementação de controles formais e evidenciou frustração com a falta de processos estruturados em outras áreas da empresa.",
        pontosFortes: [
          "Área financeira com maior maturidade de processos em relação às demais áreas;",
          "Capacidade analítica e disposição para construir indicadores de performance;",
          "Visão realista sobre os riscos patrimoniais da ausência de um acordo de sócios.",
        ],
        pontosAtencao: [
          "Pouca integração entre a área financeira e as demais áreas operacionais;",
          "Ausência de processos de auditoria interna ou revisão periódica de controles;",
          "Dependência de processos manuais para consolidação de informações.",
        ],
        recomendacoes: "Utilizar a área financeira como modelo para disseminar cultura de processos nas demais áreas. Iniciar implantação de sistema integrado de gestão (ERP), começando pelo módulo financeiro, com expansão gradual. Propor ao CEO a criação de um Comitê de Riscos.",
        gravacao: "https://drive.google.com/file/d/exemplo-gravacao-mariana",
        transcricao: "https://docs.google.com/document/d/exemplo-transcricao-mariana",
        anexos: [
          { nome: "Ata da entrevista — Mariana Lima.pdf", url: "https://drive.google.com/file/d/exemplo-ata-mariana" },
        ],
      },
      {
        respondente: "Roberto Farias",
        cargo: "COO",
        data: "15/04/2025",
        duracao: "1h25min",
        formato: "presencial",
        resumo: "Entrevista realizada na unidade de Mato Grosso. Roberto é o principal responsável pela operação e tem visão privilegiada dos desafios do dia a dia. Demonstrou preocupação com a escalabilidade dos processos operacionais e reconheceu que o crescimento recente gerou lacunas de gestão que precisam ser endereçadas.",
        pontosFortes: [
          "Profundo conhecimento operacional e capacidade de gestão em ambientes complexos;",
          "Relacionamento sólido com equipes de campo e parceiros logísticos;",
          "Reconhecimento claro das lacunas operacionais e disposição para mudança.",
        ],
        pontosAtencao: [
          "Ausência de manuais e procedimentos operacionais padronizados;",
          "Alta dependência de decisões ad hoc sem registro formal;",
          "Comunicação fragmentada entre as unidades regionais.",
        ],
        recomendacoes: "Priorizar a documentação dos principais processos operacionais. Implementar reuniões semanais estruturadas entre os gerentes de unidade com pauta e registro de deliberações. Criar um dashboard operacional simples com indicadores-chave de cada unidade.",
        anexos: [
          { nome: "Ata da entrevista — Roberto Farias.pdf", url: "https://drive.google.com/file/d/exemplo-ata-roberto" },
          { nome: "Diagnóstico operacional — MT.pdf", url: "https://drive.google.com/file/d/exemplo-diag-roberto" },
        ],
      },
      {
        respondente: "Patrícia Mendes",
        cargo: "Conselheira",
        data: "17/04/2025",
        duracao: "55min",
        formato: "online",
        resumo: "Entrevista realizada por videoconferência. Patrícia atua como conselheira independente e trouxe perspectiva externa valiosa sobre as práticas de governança da empresa. Identificou oportunidades claras de aprimoramento e compartilhou benchmarks de empresas familiares em estágios similares de desenvolvimento.",
        pontosFortes: [
          "Perspectiva externa isenta e embasada em boas práticas de governança corporativa;",
          "Capacidade de identificar riscos estruturais que passam despercebidos internamente;",
          "Disposição para atuar como mediadora em eventuais conflitos entre os sócios.",
        ],
        pontosAtencao: [
          "Atuação do Conselho ainda informal, sem calendário anual e pauta estruturada;",
          "Ausência de ata das deliberações do Conselho;",
          "Baixo alinhamento entre os temas discutidos no Conselho e as prioridades estratégicas.",
        ],
        recomendacoes: "Formalizar o funcionamento do Conselho com regimento interno, calendário anual de reuniões e política de documentação. Definir um pacote de informações padrão (board pack) a ser enviado aos conselheiros antes de cada reunião. Considerar a ampliação do Conselho com mais um membro externo especializado em sucessão familiar.",
        gravacao: "https://drive.google.com/file/d/exemplo-gravacao-patricia",
        transcricao: "https://docs.google.com/document/d/exemplo-transcricao-patricia",
        anexos: [
          { nome: "Ata da entrevista — Patrícia Mendes.pdf", url: "https://drive.google.com/file/d/exemplo-ata-patricia" },
          { nome: "Benchmark Conselho — empresas familiares.pdf", url: "https://drive.google.com/file/d/exemplo-benchmark-patricia" },
        ],
      },
      {
        respondente: "André Costa",
        cargo: "Diretor TI",
        data: "08/04/2025",
        duracao: "1h05min",
        formato: "online",
        resumo: "Entrevista realizada por videoconferência. André apresentou diagnóstico detalhado da infraestrutura tecnológica da empresa e destacou o gap entre as demandas de crescimento e a capacidade atual dos sistemas. Demonstrou visão estratégica para a área de TI como habilitadora de governança e transparência.",
        pontosFortes: [
          "Clareza sobre o papel estratégico da tecnologia na habilitação da governança;",
          "Capacidade técnica para implementar soluções integradas de gestão;",
          "Alinhamento com a agenda de transformação digital da empresa.",
        ],
        pontosAtencao: [
          "Sistemas legados fragmentados sem integração entre as áreas;",
          "Ausência de política formal de segurança da informação e proteção de dados;",
          "Baixo investimento histórico em infraestrutura de TI em relação ao porte da empresa.",
        ],
        recomendacoes: "Elaborar um plano de modernização tecnológica com priorização por impacto na governança e eficiência operacional. Iniciar imediatamente com a implementação de uma política básica de segurança da informação. Propor ao CEO um orçamento dedicado para TI como porcentagem da receita anual.",
        gravacao: "https://drive.google.com/file/d/exemplo-gravacao-andre",
        transcricao: "https://docs.google.com/document/d/exemplo-transcricao-andre",
        anexos: [
          { nome: "Ata da entrevista — André Costa.pdf", url: "https://drive.google.com/file/d/exemplo-ata-andre" },
          { nome: "Mapeamento de sistemas — TI Plantar.pdf", url: "https://drive.google.com/file/d/exemplo-sistemas-andre" },
        ],
      },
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

type DocArquivo = { id: string; nome: string; tamanho: string; data: string }
type DocPasta   = { id: string; nome: string; cor: string; arquivos: DocArquivo[] }

const PASTAS_INICIAIS: DocPasta[] = [
  { id: "contrato",     nome: "Contrato",                 cor: "#534AB7", arquivos: [
    { id: "c1", nome: "Contrato de Consultoria.pdf",  tamanho: "2.4 MB", data: "10/01/2025" },
  ]},
  { id: "docs_cliente", nome: "Documentos do cliente",    cor: "#003D66", arquivos: [] },
  { id: "atas",         nome: "Atas",                     cor: "#0F6E56", arquivos: [
    { id: "a1", nome: "Ata Reunião Kickoff.docx",      tamanho: "0.5 MB", data: "11/01/2025" },
    { id: "a2", nome: "Ata – Alinhamento Fase 2.docx", tamanho: "0.4 MB", data: "15/05/2025" },
  ]},
  { id: "entrevistas",  nome: "Entrevistas",              cor: "#C2410C", arquivos: [] },
  { id: "docs_analise", nome: "Documentos para análise",  cor: "#6B21A8", arquivos: [
    { id: "d1", nome: "Relatório Diagnóstico Q1.pdf",  tamanho: "5.1 MB", data: "02/04/2025" },
    { id: "d2", nome: "Plano de Ação 2025.xlsx",       tamanho: "1.8 MB", data: "15/04/2025" },
  ]},
  { id: "pdi",          nome: "PDI",                      cor: "#0369A1", arquivos: [] },
]

// legado — mantido por compatibilidade com AdicionarDocumentoDialog
const documentos: { nome: string; tamanho: string; data: string }[] = []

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
  {
    titulo: "Kickoff do projeto",
    data: "11/01/2025", horario: "10:00",
    participantes: ["Carlos Souza", "Helena Costa"],
    status: "realizada", tipo: "online",
    documento: "https://docs.google.com/document/d/kickoff-ata",
    remarcacoes: [],
  },
  {
    titulo: "Apresentação do questionário — Compliance",
    data: "12/02/2025", horario: "14:00",
    participantes: ["Carlos Souza", "André Costa", "Helena Costa"],
    status: "realizada", tipo: "online",
    documento: "https://drive.google.com/recordings/apresentacao-compliance",
    remarcacoes: [],
  },
  {
    titulo: "Devolutiva do resultado — Compliance",
    data: "20/02/2025", horario: "09:30",
    participantes: ["Diretoria", "Helena Costa"],
    status: "realizada", tipo: "presencial",
    remarcacoes: [],
  },
  {
    titulo: "Alinhamento — Maturidade de Governança",
    data: "", horario: "",
    participantes: [],
    status: "agendada", tipo: "online",
    remarcacoes: [],
  },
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
                  <Badge variant="gray" className="text-[10px]">{nivel.nome}</Badge>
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
  const [view, setView] = useState<"respondentes" | "resultados" | "analise" | "entrevistas">("respondentes")
  const [entrevistaAberta, setEntrevistaAberta] = useState<string | null>(null)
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
  const resultado   = indicador.resultado
  const avaliacao   = indicador.avaliacaoConsultor
  const entrevistas = indicador.entrevistas ?? []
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

      {/* Sub-tabs */}
      <div className="flex items-center gap-1 bg-secondary/60 rounded-lg p-1 w-fit flex-wrap">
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
        {avaliacao && (
          <button
            onClick={() => setView("analise")}
            className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
              view === "analise" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sparkles size={13} /> Análise do Consultor
          </button>
        )}
        {entrevistas.length > 0 && (
          <button
            onClick={() => setView("entrevistas")}
            className={`flex items-center gap-1.5 px-3 h-7 rounded-md text-xs font-medium transition-colors ${
              view === "entrevistas" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare size={13} /> Entrevistas ({entrevistas.length})
          </button>
        )}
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
                        <Badge variant="gray" className="text-[10px]">{nivel.nome}</Badge>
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
                        <span className="text-[10px] font-bold text-[#534AB7]">{initials(avaliacao.autor)}</span>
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

      {/* ── Análise do Consultor ─────────────────────────────────── */}
      {view === "analise" && avaliacao && (
        <div className="space-y-4">
          {/* Header do consultor */}
          <Card className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-[#534AB7]">{initials(avaliacao.autor)}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{avaliacao.autor}</p>
                <p className="text-xs text-muted-foreground">{avaliacao.cargo} · Análise emitida em {avaliacao.data}</p>
                <div className="flex items-center gap-1 mt-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className={i < avaliacao.notaFinal ? "fill-amber-400 text-amber-400" : "text-border"} />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">Nota final: {avaliacao.notaFinal}/5</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs font-semibold mb-2">Análise Geral</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{avaliacao.analiseGeral}</p>
            </div>
          </Card>

          {/* Comentários por tema */}
          <Card className="overflow-hidden">
            <div className="px-5 py-3 border-b border-border">
              <p className="text-sm font-semibold">Comentários por Tema</p>
            </div>
            <div className="divide-y divide-border">
              {avaliacao.porTema.map((p, i) => (
                <div key={i} className="px-5 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-[#EEEDFE] flex items-center justify-center shrink-0">
                        <Sparkles size={11} className="text-[#534AB7]" />
                      </div>
                      <p className="text-xs font-semibold">{p.tema}</p>
                    </div>
                    {p.nota !== null ? (
                      <div className="flex items-center gap-0.5 shrink-0">
                        {Array.from({ length: 5 }).map((_, si) => (
                          <Star key={si} size={11} className={si < p.nota! ? "fill-amber-400 text-amber-400" : "text-border"} />
                        ))}
                        <span className="text-[11px] text-muted-foreground ml-1">{p.nota}/5</span>
                      </div>
                    ) : (
                      <Badge variant="gray" className="text-[10px]">Não pontuado</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed pl-8">{p.comentario}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── Entrevistas ──────────────────────────────────────────── */}
      {view === "entrevistas" && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Relatórios das entrevistas em profundidade realizadas com os respondentes do diagnóstico.
          </p>
          {entrevistas.map((e, i) => {
            const isOpen = entrevistaAberta === e.respondente
            return (
              <Card key={i} className="overflow-hidden">
                <button
                  onClick={() => setEntrevistaAberta(isOpen ? null : e.respondente)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/30 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-[#534AB7]">{initials(e.respondente)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{e.respondente}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[11px] text-muted-foreground">{e.cargo}</span>
                        <span className="text-[11px] text-muted-foreground">·</span>
                        <span className="text-[11px] text-muted-foreground">{e.data}</span>
                        <span className="text-[11px] text-muted-foreground">·</span>
                        <span className="text-[11px] text-muted-foreground">{e.duracao}</span>
                        <Badge variant="gray" className="text-[10px] gap-1">
                          {e.formato === "presencial" ? <MapPin size={9} /> : <Video size={9} />}
                          {e.formato}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <ChevronDown size={15} className={cn("text-muted-foreground shrink-0 transition-transform", isOpen && "rotate-180")} />
                </button>

                {isOpen && (
                  <div className="border-t border-border px-5 py-4 space-y-4">
                    {/* Resumo */}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground mb-1.5">Resumo</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{e.resumo}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Pontos fortes */}
                      <div className="rounded-lg bg-[#F7FDF2] border border-[#DCFCE7] p-3.5">
                        <div className="flex items-center gap-1.5 mb-2">
                          <CheckCircle2 size={12} className="text-[#3B7A14]" />
                          <p className="text-[11px] font-semibold text-[#3B7A14]">Pontos Fortes</p>
                        </div>
                        <div className="space-y-1.5">
                          {e.pontosFortes.map((p, pi) => (
                            <p key={pi} className="text-[11px] text-muted-foreground leading-relaxed">{p}</p>
                          ))}
                        </div>
                      </div>

                      {/* Pontos de atenção */}
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3.5">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Clock size={12} className="text-amber-600" />
                          <p className="text-[11px] font-semibold text-amber-700">Pontos de Atenção</p>
                        </div>
                        <div className="space-y-1.5">
                          {e.pontosAtencao.map((p, pi) => (
                            <p key={pi} className="text-[11px] text-muted-foreground leading-relaxed">{p}</p>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Recomendações */}
                    <div className="rounded-lg bg-[#F8F7FF] border border-[#EEEDFE] p-3.5">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Sparkles size={12} className="text-[#534AB7]" />
                        <p className="text-[11px] font-semibold text-[#534AB7]">Recomendações</p>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">{e.recomendacoes}</p>
                    </div>

                    {/* Links e anexos */}
                    {(e.gravacao || e.transcricao || (e.anexos && e.anexos.length > 0)) && (
                      <div className="pt-1">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground mb-2">Arquivos e Links</p>
                        <div className="flex flex-wrap gap-2">
                          {e.gravacao && (
                            <a
                              href={e.gravacao}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 h-7 rounded-lg border border-border bg-card text-xs font-medium hover:bg-secondary/50 hover:border-primary/40 transition-colors"
                            >
                              <Video size={11} className="text-[#534AB7]" />
                              Gravação
                            </a>
                          )}
                          {e.transcricao && (
                            <a
                              href={e.transcricao}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 h-7 rounded-lg border border-border bg-card text-xs font-medium hover:bg-secondary/50 hover:border-primary/40 transition-colors"
                            >
                              <ScrollText size={11} className="text-[#534AB7]" />
                              Transcrição
                            </a>
                          )}
                          {e.anexos?.map((a, ai) => (
                            <a
                              key={ai}
                              href={a.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 px-3 h-7 rounded-lg border border-border bg-card text-xs font-medium hover:bg-secondary/50 hover:border-primary/40 transition-colors max-w-[220px]"
                            >
                              <Paperclip size={11} className="text-muted-foreground shrink-0" />
                              <span className="truncate">{a.nome}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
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
type PhaseStats = { faseNum: number; nome: string; total: number; concluido: number }
function VisaoGeral({ empresa, phaseStats }: { empresa: typeof empresasData[string]; phaseStats?: PhaseStats[] }) {
  // CNH (multi-unidade) gets its own dedicated Visão Geral
  if (empresa.tipo === "multi-unidade") {
    return <CnhVisaoGeral />
  }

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

  const hoje = new Date()
  // Próximas atividades: não concluídas cuja data de início ainda não passou (planejadas)
  const proximasAtividades = fasesIniciais
    .flatMap(f => f.atividades
      .filter(a => !a.concluida && parseDataBR(a.inicio) > hoje)
      .map(a => ({ fase: f.nome, atividade: a.nome, inicio: a.inicio, tipo: "atividade" as const }))
    )
    .sort((a, b) => parseDataBR(a.inicio).getTime() - parseDataBR(b.inicio).getTime())
    .slice(0, 5)

  // Reuniões agendadas futuras (próximas)
  const reunioesProximas = reunioes.filter(r => r.status === "agendada").slice(0, 2)

  // Requer atenção: atividades atrasadas/não realizadas
  const atividadesAtencao = acoesNecessarias(fasesIniciais)
    .filter(a => a.status === "nao_realizado")
    .slice(0, 4)

  // Reuniões desmarcadas / a agendar
  const reunioesAgendar = reunioes.filter(r => r.status === "agendada")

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
                    <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold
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
            <p className="text-xs font-semibold text-muted-foreground">Próximas Atividades</p>
            <p className="text-[11px] text-muted-foreground">Configure o cronograma para ver as atividades</p>
          </Card>
          <Card className="p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[180px]">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <CalendarDays size={18} className="text-muted-foreground" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Requer Atenção</p>
            <p className="text-[11px] text-muted-foreground">Nenhum item crítico no momento</p>
          </Card>
        </div>
      ) : (
      <>
      {/* ── Banner de atenção (só aparece quando há itens críticos) ── */}
      {!empresa.novo && !empresa.tipoDocumentos && atividadesAtencao.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-red-200 bg-red-50">
          <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
            <AlertTriangle size={15} className="text-red-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-red-800">
              {atividadesAtencao.length} atividade{atividadesAtencao.length > 1 ? "s" : ""} não realizad{atividadesAtencao.length > 1 ? "as" : "a"} — ação necessária
            </p>
            <p className="text-xs text-red-600 truncate mt-0.5">
              {atividadesAtencao.slice(0, 2).map(a => a.atividade.nome).join(" · ")}
              {atividadesAtencao.length > 2 ? ` · +${atividadesAtencao.length - 2} mais` : ""}
            </p>
          </div>
          <span className="text-[10px] font-bold text-red-500 shrink-0 uppercase tracking-wide">Ver abaixo ↓</span>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        {/* Score de Governança */}
        <Card className={cn(
          "p-5 h-56 flex flex-col overflow-hidden",
          empresa.score > 0 && empresa.score < 60 ? "border-amber-200" : ""
        )}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Score de Governança</p>
            {empresa.score > 0 && (() => {
              const s = empresa.score
              const cfg = s >= 80 ? { label: "Excelente", cls: "bg-green-50 text-green-700 border-green-200" }
                : s >= 60 ? { label: "Bom", cls: "bg-blue-50 text-blue-700 border-blue-200" }
                : s >= 40 ? { label: "Em desenvolvimento", cls: "bg-amber-50 text-amber-700 border-amber-200" }
                : { label: "Crítico", cls: "bg-red-50 text-red-700 border-red-200" }
              return (
                <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0", cfg.cls)}>
                  {cfg.label}
                </span>
              )
            })()}
          </div>
          <div className="flex-1 flex items-center justify-center">
            <GaugeChart pct={empresa.score} />
          </div>
        </Card>


        {/* Próximas Atividades */}
        <Card className="p-5 h-56 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <CalendarDays size={13} className="text-primary" />
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary/90">Próximas atividades</span>
            </div>
          </div>
          {proximasAtividades.length === 0 ? (
            <p className="text-xs text-muted-foreground mt-2">Nenhuma atividade planejada.</p>
          ) : (
            <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
              {proximasAtividades.map((a, i) => (
                <div
                  key={i}
                  className="group flex items-start gap-2.5 rounded-lg border border-[#EEEDFE] bg-[#F8F7FF] px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm hover:border-primary/30"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold leading-snug truncate">{a.atividade}</p>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{a.fase}</p>
                    <span className="text-[11px] font-bold text-primary">Início {a.inicio}</span>
                  </div>
                  <ChevronRight size={14} className="shrink-0 mt-0.5 text-primary/30 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80" />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Informações do Projeto */}
        <Card className="p-5 h-56 flex flex-col overflow-hidden">
          <div className="flex items-center gap-1.5 mb-3">
            <Briefcase size={13} className="text-primary" />
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary/90">Projeto</span>
          </div>
          <div className="space-y-2.5 flex-1">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Consultor</p>
              <p className="text-xs font-semibold">{empresa.consultor}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Setor</p>
              <p className="text-xs font-semibold">{empresa.setor}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Início</p>
                <p className="text-xs font-semibold">{empresa.inicio}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-0.5">Término</p>
                <p className="text-xs font-semibold">{empresa.fim}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-border">
              {atividadesAtencao.length === 0 ? (
                <div className="flex items-center gap-1.5 text-green-700">
                  <CheckCircle2 size={12} />
                  <span className="text-[11px] font-semibold">Projeto no prazo</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-red-600">
                  <AlertTriangle size={12} />
                  <span className="text-[11px] font-semibold">
                    {atividadesAtencao.length} atividade{atividadesAtencao.length > 1 ? "s" : ""} em atraso
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Requer Atenção */}
        <Card className={cn(
          "p-5 h-56 flex flex-col overflow-hidden transition-colors",
          atividadesAtencao.some(a => a.status === "nao_realizado") ? "border-red-200" : ""
        )}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={13} className="text-amber-600" />
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-600/90">Requer atenção</span>
            </div>
          </div>
          {atividadesAtencao.length === 0 && reunioesAgendar.length === 0 ? (
            <p className="text-xs text-muted-foreground mt-2">Nenhum item crítico no momento.</p>
          ) : (
            <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
              {reunioesAgendar.map((r, i) => (
                <div
                  key={`r-${i}`}
                  className="group flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm hover:border-amber-300 hover:bg-amber-100/70"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold leading-snug truncate">{r.titulo}</p>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{r.participantes}</p>
                    <span className="text-[11px] font-bold text-amber-700">Reunião a reagendar</span>
                  </div>
                  <ChevronRight size={14} className="shrink-0 mt-0.5 text-amber-600 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80" />
                </div>
              ))}
              {atividadesAtencao.map((acao, i) => {
                const isUrgente = acao.status === "nao_realizado"
                return (
                  <div
                    key={`at-${i}`}
                    className={`group flex items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-all duration-150 ease-out hover:translate-x-0.5 hover:shadow-sm ${
                      isUrgente
                        ? "border-red-200 bg-red-50 hover:border-red-300 hover:bg-red-100/70"
                        : "border-amber-200 bg-amber-50 hover:border-amber-300 hover:bg-amber-100/70"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold leading-snug truncate">{acao.atividade.nome}</p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">{acao.fase}</p>
                      <span className={`text-[11px] font-bold ${isUrgente ? "text-red-600" : "text-amber-700"}`}>
                        {ATIVIDADE_STATUS_LABEL[acao.status]}
                      </span>
                    </div>
                    <ChevronRight size={14} className={`shrink-0 mt-0.5 opacity-30 transition-all duration-150 group-hover:translate-x-1 group-hover:opacity-80 ${isUrgente ? "text-red-500" : "text-amber-600"}`} />
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
      </>
      )}

      {/* Gantt */}
      {!empresa.novo && !empresa.tipoDocumentos && (
        <>
          <div className="flex items-center gap-2 pt-1">
            <CalendarDays size={14} className="text-muted-foreground" />
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Cronograma de Fases</p>
            <div className="flex-1 h-px bg-border" />
          </div>
          <CronogramaGantt phaseStats={phaseStats} />
        </>
      )}

      {/* Mapa de unidades */}
      {empresa.unidades && empresa.unidades.length > 1 && (
        <UnidadesMap unidades={empresa.unidades} selected={unidadeSelecionada} onSelect={setUnidadeSelecionada} />
      )}

      {/* Histórico de respostas + Atividade na plataforma */}
      <div className="flex items-center gap-2 pt-1">
        <Users size={14} className="text-muted-foreground" />
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Engajamento do Cliente</p>
        <div className="flex-1 h-px bg-border" />
      </div>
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

  // Fases compartilhadas com o Kanban via contexto
  const { cronogramaFases: fases, setCronogramaFases: setFases } = useKanban()
  const [reunioesState, setReunioesState] = useState<Reuniao[]>(() => reunioes.map(r => ({ ...r })))
  const [editFase, setEditFase] = useState<string | null>(null)
  const [editAtividade, setEditAtividade] = useState<string | null>(null)
  const [remarcando, setRemarcando] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState<{ faseId: string; atividadeId: string } | null>(null)

  // ── Dialog: Nova/Editar Reunião ──────────────────────────────────
  const [reuniaoDialogOpen, setReuniaoDialogOpen]     = useState(false)
  const [reuniaoDialogEditIdx, setReuniaoDialogEditIdx] = useState<number | null>(null)
  const [rdTitulo, setRdTitulo]                       = useState("")
  const [rdData, setRdData]                           = useState("")
  const [rdHorario, setRdHorario]                     = useState("")
  const [rdTipo, setRdTipo]                           = useState<ReuniaoTipo>("online")
  const [rdParticipantes, setRdParticipantes]         = useState<string[]>([])
  const [rdParticipanteInput, setRdParticipanteInput] = useState("")
  const [rdAtividade, setRdAtividade]                 = useState("")

  // ── Dialog: Remarcar ─────────────────────────────────────────────
  const [remarcarIdx, setRemarcarIdx]   = useState<number | null>(null)
  const [rmDataNova, setRmDataNova]     = useState("")
  const [rmHorarioNovo, setRmHorarioNovo] = useState("")
  const [rmMotivo, setRmMotivo]         = useState("")

  // ── Dialog: Cancelar ─────────────────────────────────────────────
  const [cancelarIdx, setCancelarIdx]   = useState<number | null>(null)
  const [clMotivo, setClMotivo]         = useState("")
  const [clResponsavel, setClResponsavel] = useState<"cliente" | "gonext">("cliente")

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
  }

  const openNovaReuniaoDialog = () => {
    setReuniaoDialogEditIdx(null)
    setRdTitulo(""); setRdData(""); setRdHorario(""); setRdTipo("online")
    setRdParticipantes([]); setRdParticipanteInput(""); setRdAtividade("")
    setReuniaoDialogOpen(true)
  }

  const openEditReuniaoDialog = (i: number) => {
    const r = reunioesState[i]
    setReuniaoDialogEditIdx(i)
    setRdTitulo(r.titulo); setRdData(r.data); setRdHorario(r.horario)
    setRdTipo(r.tipo); setRdParticipantes([...r.participantes])
    setRdAtividade(r.atividadeVinculadaId ?? ""); setRdParticipanteInput("")
    setReuniaoDialogOpen(true)
  }

  const saveReuniaoDialog = () => {
    const base: Reuniao = {
      titulo: rdTitulo.trim() || "Nova reunião",
      data: rdData, horario: rdHorario,
      participantes: rdParticipantes,
      status: "agendada", tipo: rdTipo,
      atividadeVinculadaId: rdAtividade || undefined,
      remarcacoes: [],
    }
    if (reuniaoDialogEditIdx !== null) {
      setReunioesState(prev => prev.map((r, i) => i !== reuniaoDialogEditIdx ? r : {
        ...r, titulo: base.titulo, data: base.data, horario: base.horario,
        participantes: base.participantes, tipo: base.tipo,
        atividadeVinculadaId: base.atividadeVinculadaId,
      }))
      toast({ title: "Reunião atualizada", variant: "info" })
    } else {
      setReunioesState(prev => [...prev, base])
      toast({ title: "Reunião criada" })
    }
    setReuniaoDialogOpen(false)
  }

  const addParticipante = () => {
    const nome = rdParticipanteInput.trim()
    if (!nome) return
    setRdParticipantes(prev => [...prev, nome])
    setRdParticipanteInput("")
  }

  const openRemarcar = (i: number) => {
    const r = reunioesState[i]
    setRemarcarIdx(i); setRmDataNova(r.data); setRmHorarioNovo(r.horario); setRmMotivo("")
  }

  const saveRemarcar = () => {
    if (remarcarIdx === null) return
    const r = reunioesState[remarcarIdx]
    const hoje = new Date().toLocaleDateString("pt-BR")
    const reg: ReuniaoRemarcacao = {
      dataAnterior: r.data, horarioAnterior: r.horario,
      dataNova: rmDataNova, horarioNovo: rmHorarioNovo,
      motivo: rmMotivo, registradoEm: hoje,
    }
    setReunioesState(prev => prev.map((r, i) => i !== remarcarIdx ? r : {
      ...r, data: rmDataNova, horario: rmHorarioNovo,
      remarcacoes: [...r.remarcacoes, reg], status: "agendada",
    }))
    setRemarcarIdx(null)
    toast({ title: "Reunião remarcada", description: "Histórico registrado.", variant: "info" })
  }

  const saveCancelar = () => {
    if (cancelarIdx === null) return
    const hoje = new Date().toLocaleDateString("pt-BR")
    setReunioesState(prev => prev.map((r, i) => i !== cancelarIdx ? r : {
      ...r, status: "cancelada",
      cancelamento: { motivo: clMotivo, responsavel: clResponsavel, registradoEm: hoje },
    }))
    setCancelarIdx(null)
    toast({ title: "Reunião cancelada", description: "Cancelamento registrado com justificativa.", variant: "info" })
  }

  // alias para manter compatibilidade com botão "Nova reunião"
  const addReuniao = openNovaReuniaoDialog

  const googleCalendarUrl = (r: Reuniao) =>
    `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(r.titulo)}&details=${encodeURIComponent(`Participantes: ${r.participantes.join(", ")}`)}`

  const outlookCalendarUrl = (r: Reuniao) =>
    `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(r.titulo)}&body=${encodeURIComponent(`Participantes: ${r.participantes.join(", ")}`)}&path=/calendar/action/compose&rru=addevent`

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
              Nenhuma fase cadastrada. Clique em &quot;Nova fase&quot; para começar a montar o cronograma do zero.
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
                              <div className="pl-7 pt-2 space-y-2">
                                <div>
                                  <label className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1">
                                    <User size={10} /> Responsável
                                  </label>
                                  <select
                                    defaultValue={a.responsavel ? `${a.responsavel.nome}|${a.responsavel.tipo}` : ""}
                                    onChange={ev => updateAtividade(fase.id, a.id, { responsavel: parseResponsavel(ev.target.value) })}
                                    className="w-full h-7 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
                                  >
                                    <option value="">— Nenhum —</option>
                                    <optgroup label="Cliente">
                                      {USUARIOS_PLANO.filter(u => u.tipo === "cliente").map(u => (
                                        <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                                      ))}
                                    </optgroup>
                                    <optgroup label="Backoffice">
                                      {USUARIOS_PLANO.filter(u => u.tipo === "backoffice").map(u => (
                                        <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                                      ))}
                                    </optgroup>
                                  </select>
                                </div>
                                <div>
                                  <label className="text-[10px] text-muted-foreground flex items-center gap-1 mb-1">
                                    <MessageSquare size={10} /> Comentário
                                  </label>
                                  <textarea
                                    defaultValue={a.comentario ?? ""}
                                    placeholder="Adicionar comentário..."
                                    className="w-full text-xs rounded-lg border border-border bg-card px-3 py-1.5 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                                    rows={2}
                                    onBlur={(ev) => updateAtividade(fase.id, a.id, { comentario: ev.target.value || undefined })}
                                  />
                                </div>
                                <div className="flex gap-2 pt-1">
                                  <Button
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={() => setEditAtividade(null)}
                                  >
                                    <CheckCircle2 size={12} /> Confirmar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs"
                                    onClick={() => setEditAtividade(null)}
                                  >
                                    Fechar
                                  </Button>
                                </div>
                              </div>
                            )}
                            {!editing && (a.responsavel || a.comentario) && (
                              <div className="pl-7 pt-1.5 flex flex-wrap items-start gap-2">
                                {a.responsavel && (
                                  <span className={cn(
                                    "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                                    a.responsavel.tipo === "cliente"
                                      ? "bg-orange-50 text-orange-700 border border-orange-200"
                                      : "bg-secondary text-muted-foreground"
                                  )}>
                                    <User size={9} /> {a.responsavel.nome}
                                    {a.responsavel.tipo === "cliente" && <span className="opacity-60">· Cliente</span>}
                                  </span>
                                )}
                                {a.comentario && (
                                  <div className="flex items-start gap-1.5">
                                    <MessageSquare size={11} className="text-muted-foreground shrink-0 mt-0.5" />
                                    <p className="text-[11px] text-muted-foreground leading-relaxed">{a.comentario}</p>
                                  </div>
                                )}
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

      {/* ── Dialogs de Reunião ───────────────────────────────────── */}

      {/* Dialog: Nova / Editar Reunião */}
      <Dialog open={reuniaoDialogOpen} onOpenChange={open => !open && setReuniaoDialogOpen(false)}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm">
              {reuniaoDialogEditIdx !== null ? "Editar reunião" : "Nova reunião"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Título *</label>
              <Input value={rdTitulo} onChange={e => setRdTitulo(e.target.value)} placeholder="Nome da reunião..." className="h-8 text-xs" autoFocus />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Data</label>
                <Input type="date" value={rdData} onChange={e => setRdData(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Horário</label>
                <Input type="time" value={rdHorario} onChange={e => setRdHorario(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Formato</label>
              <div className="flex gap-2">
                {(["online", "presencial", "visita"] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setRdTipo(t)}
                    className={cn(
                      "flex-1 h-8 rounded-lg border text-xs font-medium transition-all",
                      rdTipo === t
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {t === "online" ? "🌐 Online" : t === "presencial" ? "🏢 Presencial" : "📍 Visita"}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Participantes</label>
              {rdParticipantes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {rdParticipantes.map((p, pi) => (
                    <span key={pi} className="inline-flex items-center gap-1 text-[11px] bg-secondary rounded-full px-2.5 py-0.5">
                      {p}
                      <button
                        type="button"
                        onClick={() => setRdParticipantes(prev => prev.filter((_, j) => j !== pi))}
                        className="text-muted-foreground hover:text-foreground ml-0.5 font-bold"
                      >×</button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  value={rdParticipanteInput}
                  onChange={e => setRdParticipanteInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addParticipante() } }}
                  placeholder="Nome do participante... Enter para adicionar"
                  className="h-8 text-xs flex-1"
                />
                <Button type="button" size="sm" variant="outline" className="h-8 px-3" disabled={!rdParticipanteInput.trim()} onClick={addParticipante}>
                  <Plus size={12} />
                </Button>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Vincular atividade do cronograma (opcional)</label>
              <select
                value={rdAtividade}
                onChange={e => setRdAtividade(e.target.value)}
                className="w-full h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">— Nenhuma —</option>
                {fases.flatMap(fase => fase.atividades.map(a => (
                  <option key={`${fase.id}::${a.id}`} value={`${fase.id}::${a.id}`}>
                    {fase.nome} · {a.nome}
                  </option>
                )))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReuniaoDialogOpen(false)}>Cancelar</Button>
            <Button size="sm" disabled={!rdTitulo.trim()} onClick={saveReuniaoDialog}>
              {reuniaoDialogEditIdx !== null ? "Salvar alterações" : <><Plus size={12} /> Criar reunião</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Remarcar */}
      <Dialog open={remarcarIdx !== null} onOpenChange={open => !open && setRemarcarIdx(null)}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="text-sm">Remarcar reunião</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            {remarcarIdx !== null && reunioesState[remarcarIdx] && (
              <div className="text-[11px] text-muted-foreground bg-secondary rounded-lg px-3 py-2">
                Data atual: <span className="font-medium">{reunioesState[remarcarIdx].data || "—"}{reunioesState[remarcarIdx].horario ? ` às ${reunioesState[remarcarIdx].horario}` : ""}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Nova data</label>
                <Input type="date" value={rmDataNova} onChange={e => setRmDataNova(e.target.value)} className="h-8 text-xs" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Novo horário</label>
                <Input type="time" value={rmHorarioNovo} onChange={e => setRmHorarioNovo(e.target.value)} className="h-8 text-xs" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Motivo da remarcação *</label>
              <textarea
                value={rmMotivo}
                onChange={e => setRmMotivo(e.target.value)}
                placeholder="Descreva o motivo..."
                className="w-full text-xs rounded-lg border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                rows={2}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRemarcarIdx(null)}>Cancelar</Button>
            <Button size="sm" disabled={!rmMotivo.trim()} onClick={saveRemarcar}>
              <Clock size={12} /> Confirmar remarcação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Cancelar */}
      <Dialog open={cancelarIdx !== null} onOpenChange={open => !open && setCancelarIdx(null)}>
        <DialogContent className="sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="text-sm">Cancelar reunião</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Cancelado por</label>
              <div className="flex gap-2">
                {(["cliente", "gonext"] as const).map(resp => (
                  <button
                    key={resp}
                    type="button"
                    onClick={() => setClResponsavel(resp)}
                    className={cn(
                      "flex-1 h-9 rounded-lg border text-xs font-semibold transition-all",
                      clResponsavel === resp
                        ? "border-danger bg-danger-bg text-danger"
                        : "border-border text-muted-foreground hover:border-danger/40"
                    )}
                  >
                    {resp === "cliente" ? "Cliente" : "GoNext"}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Justificativa *</label>
              <textarea
                value={clMotivo}
                onChange={e => setClMotivo(e.target.value)}
                placeholder="Descreva o motivo do cancelamento..."
                className="w-full text-xs rounded-lg border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                rows={2}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setCancelarIdx(null)}>Voltar</Button>
            <Button size="sm" variant="destructive" disabled={!clMotivo.trim()} onClick={saveCancelar}>
              <XCircle size={12} /> Confirmar cancelamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Reuniões e Visitas ──────────────────────────────────────── */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Reuniões e Visitas</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Registro de reuniões, histórico de remarcações e cancelamentos</p>
          </div>
          <button onClick={addReuniao} className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline shrink-0">
            <Plus size={11} /> Nova reunião
          </button>
        </div>

        {reunioesState.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-xs text-muted-foreground">Nenhuma reunião cadastrada.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {reunioesState.map((r, i) => {
              const isCancelada = r.status === "cancelada"
              const isRealizada = r.status === "realizada"

              // Atividade vinculada
              let atividadeNome: string | undefined
              if (r.atividadeVinculadaId) {
                const [faseId, atividadeId] = r.atividadeVinculadaId.split("::")
                const fase = fases.find(f => f.id === faseId)
                const atv = fase?.atividades.find(a => a.id === atividadeId)
                if (atv) atividadeNome = `${fase?.nome} · ${atv.nome}`
              }

              return (
                <div key={i} className={cn("px-5 py-4 space-y-2.5", isCancelada && "opacity-60")}>
                  {/* Header */}
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                      r.tipo === "online" ? "bg-blue-50" : r.tipo === "presencial" ? "bg-purple-50" : "bg-green-50"
                    )}>
                      {r.tipo === "online"
                        ? <Video size={15} className="text-blue-600" />
                        : r.tipo === "visita"
                        ? <MapPin size={15} className="text-green-600" />
                        : <Users size={15} className="text-purple-600" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <p className="text-xs font-semibold">{r.titulo}</p>
                        {isCancelada ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-danger-bg text-danger border border-danger/20">
                            <XCircle size={9} /> Cancelada · {r.cancelamento?.responsavel === "cliente" ? "Cliente" : "GoNext"}
                          </span>
                        ) : isRealizada ? (
                          <Badge variant="green" className="text-[10px]">Realizada</Badge>
                        ) : (
                          <Badge variant="amber" className="text-[10px]">
                            {r.remarcacoes.length > 0 ? "Remarcada" : "Agendada"}
                          </Badge>
                        )}
                        <span className={cn(
                          "text-[10px] font-medium px-1.5 py-0.5 rounded-md",
                          r.tipo === "online" ? "bg-blue-50 text-blue-700" : r.tipo === "presencial" ? "bg-purple-50 text-purple-700" : "bg-green-50 text-green-700"
                        )}>
                          {r.tipo === "online" ? "Online" : r.tipo === "presencial" ? "Presencial" : "Visita"}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <CalendarDays size={10} />
                        {r.data ? `${r.data}${r.horario ? ` às ${r.horario}` : ""}` : "Data não definida"}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      {!isCancelada && !isRealizada && (
                        <>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button onClick={() => openRemarcar(i)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-amber-50 hover:text-amber-700 transition-colors">
                                <Clock size={13} />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>Remarcar</TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                onClick={() => { setCancelarIdx(i); setClMotivo(""); setClResponsavel("cliente") }}
                                className="p-1.5 rounded-lg text-muted-foreground hover:bg-danger-bg hover:text-danger transition-colors"
                              >
                                <XCircle size={13} />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>Cancelar reunião</TooltipContent>
                          </Tooltip>
                        </>
                      )}
                      {isRealizada && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => { updateReuniao(i, { documento: prompt("Link da gravação / transcrição / ata:") ?? undefined }) }}
                              className="p-1.5 rounded-lg text-muted-foreground hover:bg-secondary transition-colors"
                            >
                              <Paperclip size={13} />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Adicionar material</TooltipContent>
                        </Tooltip>
                      )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button onClick={() => openEditReuniaoDialog(i)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-[#EEEDFE] hover:text-[#534AB7] transition-colors">
                            <Pencil size={13} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Editar</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button onClick={() => removeReuniao(i)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-danger-bg hover:text-danger transition-colors">
                            <Trash2 size={13} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Excluir</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Participantes */}
                  {r.participantes.length > 0 && (
                    <div className="pl-12 flex flex-wrap gap-1.5">
                      {r.participantes.map((p, pi) => (
                        <span key={pi} className="inline-flex items-center gap-1 text-[10px] bg-secondary rounded-full px-2.5 py-0.5 text-muted-foreground">
                          <UserCircle size={9} /> {p}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Atividade vinculada */}
                  {atividadeNome && (
                    <div className="pl-12">
                      <span className="inline-flex items-center gap-1 text-[10px] text-primary rounded-full px-2.5 py-0.5 border border-primary/20 bg-primary/5">
                        <Link2 size={9} /> {atividadeNome}
                      </span>
                    </div>
                  )}

                  {/* Cancelamento */}
                  {r.cancelamento && (
                    <div className="pl-12 rounded-lg bg-danger-bg border border-danger/20 px-3 py-2 text-[11px] text-danger space-y-0.5">
                      <p className="font-semibold">
                        Cancelado por {r.cancelamento.responsavel === "cliente" ? "Cliente" : "GoNext"} · {r.cancelamento.registradoEm}
                      </p>
                      <p className="text-danger/80">{r.cancelamento.motivo}</p>
                    </div>
                  )}

                  {/* Histórico de remarcações */}
                  {r.remarcacoes.length > 0 && (
                    <div className="pl-12 space-y-1.5">
                      {r.remarcacoes.map((rm, ri) => (
                        <div key={ri} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                          <div className="flex items-center gap-1 font-semibold mb-0.5">
                            <Clock size={9} /> Remarcado em {rm.registradoEm}
                          </div>
                          <p>
                            {rm.dataAnterior || "—"}{rm.horarioAnterior ? ` ${rm.horarioAnterior}` : ""}
                            {" → "}
                            {rm.dataNova || "—"}{rm.horarioNovo ? ` ${rm.horarioNovo}` : ""}
                          </p>
                          {rm.motivo && <p className="mt-0.5 italic">&ldquo;{rm.motivo}&rdquo;</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Material — realizada */}
                  {isRealizada && (
                    <div className="pl-12">
                      {r.documento ? (
                        <a href={r.documento} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-[11px] text-[#534AB7] hover:underline w-fit">
                          <Paperclip size={11} /> Ver gravação / transcrição / ata
                        </a>
                      ) : (
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                          <Paperclip size={11} /> Nenhum material vinculado
                        </span>
                      )}
                    </div>
                  )}

                  {/* Calendário — agendada */}
                  {!isRealizada && !isCancelada && (
                    <div className="pl-12 flex flex-wrap items-center gap-2">
                      <a href={googleCalendarUrl(r)} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] font-semibold border border-border rounded-md px-2 py-1 hover:bg-accent/30 transition-colors">
                        <CalendarDays size={11} /> Google Calendar
                      </a>
                      <a href={outlookCalendarUrl(r)} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] font-semibold border border-border rounded-md px-2 py-1 hover:bg-accent/30 transition-colors">
                        <CalendarDays size={11} /> Outlook
                      </a>
                      {r.notificado ? (
                        <Badge variant="green" className="text-[10px]"><Bell size={10} /> Participantes notificados</Badge>
                      ) : r.participantes.length > 0 ? (
                        <button onClick={() => updateReuniao(i, { notificado: true })}
                          className="flex items-center gap-1 text-[10px] font-semibold text-[#534AB7] hover:underline">
                          <Bell size={11} /> Notificar participantes
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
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
                                          <span className="text-[10px] font-bold text-secondary-foreground">{initials(a.nome)}</span>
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

// ── Plano Kanban ─────────────────────────────────────────────────
type KanbanComentario = { id: string; autor: string; texto: string; data: string }
type KanbanSubtarefa  = { id: string; nome: string; concluida: boolean }
type KanbanDocAnexo   = { id: string; nome: string; data: string }

type DataAlteracao = { dataAnterior: string; dataNova: string; motivo: string; data: string }
type EstadoCard = "andamento" | "concluido" | "cancelado" | "remarcado"

type KanbanCard = {
  id: string
  titulo: string
  fase: string
  faseNum: number
  tipo: "assinatura" | "ata" | "documento" | "atividade"
  status: string
  estado?: EstadoCard
  descricao?: string
  assinantes?: Assinante[]
  dataEntrega?: string
  comentarios: KanbanComentario[]
  subtarefas: KanbanSubtarefa[]
  documentos: KanbanDocAnexo[]
  responsaveis: { nome: string; tipo: "cliente" | "backoffice" }[]
  /** @deprecated usar responsaveis[] */
  responsavel?: { nome: string; tipo: "cliente" | "backoffice" }
  dataAlteracoes: DataAlteracao[]
  adendos?: Adendo[]  // para cards de cronograma: populado a partir de cronogramaFases
}

type KanbanCol = { id: string; label: string; cor: string; bg: string; headerBg: string }

const KANBAN_COLS_INITIAL: KanbanCol[] = [
  { id: "backoffice",             label: "Backoffice",                cor: "#7C3AED", bg: "#FAF5FF", headerBg: "#EDE9FE" },
  { id: "diagnostico",           label: "Diagnóstico",               cor: "#003D66", bg: "#F0F7FF", headerBg: "#DBEAFE" },
  { id: "instrumentos",          label: "Instrumentos de Governança", cor: "#534AB7", bg: "#F8F7FF", headerBg: "#EEEDFE" },
  { id: "assessment_pdi",        label: "Assessment e PDI",          cor: "#0F6E56", bg: "#F0FDF9", headerBg: "#DCFCE7" },
]

const USUARIOS_PLANO = [
  { nome: "Carlos Plantar",    tipo: "cliente"    as const },
  { nome: "Ana Plantar",       tipo: "cliente"    as const },
  { nome: "Roberto Plantar",   tipo: "cliente"    as const },
  { nome: "Ricardo Oliveira",  tipo: "backoffice" as const },
  { nome: "Fernanda Santos",   tipo: "backoffice" as const },
  { nome: "Bruno Lima",        tipo: "backoffice" as const },
]

function parseResponsavel(val: string): { nome: string; tipo: "cliente" | "backoffice" } | undefined {
  if (!val) return undefined
  const [nome, tipo] = val.split("|")
  return { nome, tipo: tipo as "cliente" | "backoffice" }
}

// ── Kanban Context (compartilhado com Gantt e Cronograma) ─────────
type KanbanCtx = {
  cards: KanbanCard[]
  setCards: React.Dispatch<React.SetStateAction<KanbanCard[]>>
  cols: KanbanCol[]
  setCols: React.Dispatch<React.SetStateAction<KanbanCol[]>>
  cronogramaFases: Fase[]
  setCronogramaFases: React.Dispatch<React.SetStateAction<Fase[]>>
}
const KanbanContext = createContext<KanbanCtx | null>(null)
const useKanban = () => useContext(KanbanContext)!

const FASE_CORES: Record<number, string> = {
  1: "#003D66",
  2: "#534AB7",
  3: "#0F6E56",
  4: "#B45309",
  5: "#6B21A8",
}

const TIPO_LABEL: Record<string, string> = {
  assinatura: "Assinatura",
  ata:        "Ata",
  documento:  "Documento",
  atividade:  "Atividade",
}

function entregaToKanbanStatus(s: EntregaStatus): string {
  if (s === "concluido")              return "assessment_pdi"
  if (s === "aguardando_assinatura")  return "instrumentos"
  if (s === "em_andamento")           return "diagnostico"
  return "backoffice"
}

function buildKanbanCards(): KanbanCard[] {
  return fasesDocumentos.flatMap(fase =>
    fase.entregas.map(e => ({
      id: e.id,
      titulo: e.nome,
      fase: fase.nome,
      faseNum: fase.numero,
      tipo: e.tipo,
      status: entregaToKanbanStatus(e.status),
      descricao: e.descricao,
      assinantes: e.assinantes,
      dataEntrega: e.dataEntrega,
      comentarios: [],
      subtarefas: [],
      documentos: [],
      responsaveis: [],
      dataAlteracoes: [],
    }))
  )
}

function KanbanPlano() {
  const { toast } = useToast()
  const { cards, setCards, cols, setCols, cronogramaFases, setCronogramaFases } = useKanban()

  const [selectedId, setSelectedId]               = useState<string | null>(null)
  const [panelTab, setPanelTab]                   = useState<"detalhes" | "documentos" | "comentarios" | "subtarefas">("documentos")
  const [filterFase, setFilterFase]               = useState<number | null>(null)
  const [novoComentario, setNovoComentario]       = useState("")
  const [novaSubtarefa, setNovaSubtarefa]         = useState("")

  // ── Novo card ────────────────────────────────────────────────────
  const [newCardColId, setNewCardColId]           = useState<string | null>(null)
  const [newCardTitulo, setNewCardTitulo]         = useState("")
  const [newCardFase, setNewCardFase]             = useState(fasesDocumentos[0]?.numero ?? 1)
  const [newCardTipo, setNewCardTipo]             = useState<KanbanCard["tipo"]>("atividade")
  const [newCardData, setNewCardData]             = useState("")
  const [newCardResponsaveis, setNewCardResponsaveis] = useState<{ nome: string; tipo: "cliente" | "backoffice" }[]>([])
  const [newCardRespInput, setNewCardRespInput]   = useState("")

  // ── Editar card ──────────────────────────────────────────────────
  const [editCardId, setEditCardId]               = useState<string | null>(null)
  const [editCardTitulo, setEditCardTitulo]       = useState("")
  const [editCardData, setEditCardData]           = useState("")
  const [editCardResponsaveis, setEditCardResponsaveis] = useState<{ nome: string; tipo: "cliente" | "backoffice" }[]>([])
  const [editCardRespInput, setEditCardRespInput] = useState("")
  const [editCardDataAnterior, setEditCardDataAnterior] = useState("")
  const [editCardMotivo, setEditCardMotivo]       = useState("")
  const [editCardEstado, setEditCardEstado]       = useState<EstadoCard | "">("")

  // ── Painel lateral: add rápido de responsável ────────────────────
  const [panelRespInput, setPanelRespInput]       = useState("")

  // ── Novo status ──────────────────────────────────────────────────
  const [newStatusOpen, setNewStatusOpen]         = useState(false)
  const [newStatusLabel, setNewStatusLabel]       = useState("")
  const [newStatusColor, setNewStatusColor]       = useState("#8B5CF6")

  const [dragCardId,  setDragCardId]  = useState<string | null>(null)
  const [dragOverCol, setDragOverCol] = useState<string | null>(null)

  // Cards derivados do Cronograma (prefixo "crono::")
  const cronoCards: KanbanCard[] = cronogramaFases.flatMap((fase, idx) =>
    fase.atividades.map(a => ({
      id: `crono::${fase.id}::${a.id}`,
      titulo: a.nome,
      fase: fase.nome,
      faseNum: idx + 1,
      tipo: "atividade" as const,
      status: a.concluida ? "concluido" : "pendente",
      dataEntrega: a.fim || undefined,
      comentarios: [],
      subtarefas: [],
      documentos: [],
      responsaveis: a.responsavel ? [a.responsavel] : [],
      dataAlteracoes: [],
      adendos: a.adendos,
    }))
  )

  const allCards = [...cards, ...cronoCards]

  const selected = selectedId ? allCards.find(c => c.id === selectedId) ?? null : null

  const isCronoCard = (id: string) => id.startsWith("crono::")

  const updateCard = (id: string, patch: Partial<KanbanCard>) => {
    if (isCronoCard(id)) return // crono cards são read-only nos campos (status via moveCard)
    setCards(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c))
  }

  const updateCronoCardExtra = (id: string, patch: Partial<KanbanCard>) => {
    // Para comentários, subtarefas e documentos de cards de cronograma
    // guardamos em cards (com o mesmo id) para não poluir cronogramaFases
    setCards(prev => {
      const exists = prev.find(c => c.id === id)
      if (exists) return prev.map(c => c.id === id ? { ...c, ...patch } : c)
      // Cria uma entrada "extra" apenas com os dados mutáveis do painel
      const base = cronoCards.find(c => c.id === id)
      if (!base) return prev
      return [...prev, { ...base, ...patch }]
    })
  }

  const moveCard = (id: string, newStatus: string) => {
    if (isCronoCard(id)) {
      // Sincroniza de volta para cronogramaFases
      const [, faseId, atividadeId] = id.split("::")
      setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : {
        ...f,
        atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, concluida: newStatus === "concluido" }),
      }))
    } else {
      setCards(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c))
    }
    const col = cols.find(c => c.id === newStatus)
    toast({ title: "Status atualizado", description: `Movido para "${col?.label}"` })
  }

  const handleDragStart = (e: React.DragEvent, cardId: string) => {
    setDragCardId(cardId)
    e.dataTransfer.effectAllowed = "move"
    // Pequeno delay para o ghost ficar bom
    setTimeout(() => setDragCardId(cardId), 0)
  }

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDragOverCol(colId)
  }

  const handleDrop = (e: React.DragEvent, colId: string) => {
    e.preventDefault()
    if (dragCardId && dragCardId !== colId) {
      const card = cards.find(c => c.id === dragCardId)
      if (card && card.status !== colId) {
        moveCard(dragCardId, colId)
      }
    }
    setDragCardId(null)
    setDragOverCol(null)
  }

  const handleDragEnd = () => {
    setDragCardId(null)
    setDragOverCol(null)
  }

  const addCard = () => {
    if (!newCardColId || !newCardTitulo.trim()) return
    const fase = fasesDocumentos.find(f => f.numero === newCardFase)
    const newCard: KanbanCard = {
      id: `card-${Date.now()}`,
      titulo: newCardTitulo.trim(),
      fase: fase?.nome ?? "",
      faseNum: newCardFase,
      tipo: newCardTipo,
      status: newCardColId,
      dataEntrega: newCardData || undefined,
      comentarios: [],
      subtarefas: [],
      documentos: [],
      responsaveis: [...newCardResponsaveis],
      dataAlteracoes: [],
    }
    setCards(prev => [...prev, newCard])
    setNewCardColId(null)
    setNewCardTitulo("")
    setNewCardData("")
    setNewCardResponsaveis([])
    setNewCardRespInput("")
    toast({ title: "Tarefa criada" })
  }

  const openEditCard = (card: KanbanCard) => {
    setEditCardId(card.id)
    setEditCardTitulo(card.titulo)
    setEditCardData(card.dataEntrega ?? "")
    setEditCardDataAnterior(card.dataEntrega ?? "")
    setEditCardResponsaveis(card.responsaveis ? [...card.responsaveis] : card.responsavel ? [card.responsavel] : [])
    setEditCardRespInput("")
    setEditCardMotivo("")
    setEditCardEstado(card.estado ?? "")
  }

  const saveEditCard = () => {
    if (!editCardId) return
    const card = allCards.find(c => c.id === editCardId)
    if (!card) return
    const dateChanged = editCardData !== editCardDataAnterior
    const today = new Date().toLocaleDateString("pt-BR")

    if (isCronoCard(editCardId)) {
      const [, faseId, atividadeId] = editCardId.split("::")
      setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : ({
        ...f,
        atividades: f.atividades.map(a => {
          if (a.id !== atividadeId) return a
          const patch: Partial<Atividade> = {
            nome: editCardTitulo.trim() || a.nome,
            responsavel: editCardResponsaveis[0] ?? undefined,
          }
          if (dateChanged && editCardData) {
            patch.fim = editCardData
            if (editCardDataAnterior) {
              patch.adendos = [...a.adendos, {
                inicio: a.inicio,
                fim: editCardDataAnterior,
                motivo: editCardMotivo || "Remarcado",
                data: today,
              }]
            }
          }
          return { ...a, ...patch }
        }),
      })))
    } else {
      const patch: Partial<KanbanCard> = {
        titulo: editCardTitulo.trim() || card.titulo,
        responsaveis: editCardResponsaveis,
        dataEntrega: editCardData || undefined,
        estado: editCardEstado || undefined,
      }
      if (dateChanged && editCardDataAnterior) {
        patch.dataAlteracoes = [...(card.dataAlteracoes ?? []), {
          dataAnterior: editCardDataAnterior,
          dataNova: editCardData,
          motivo: editCardMotivo || "Remarcado",
          data: today,
        }]
      }
      updateCard(editCardId, patch)
    }

    setEditCardId(null)
    setSelectedId(null)
    toast({ title: "Tarefa atualizada", variant: "info" })
  }

  const addStatus = () => {
    if (!newStatusLabel.trim()) return
    const id = newStatusLabel.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "")
    const lightBg = newStatusColor + "18"
    const lighterBg = newStatusColor + "10"
    setCols(prev => [...prev, { id, label: newStatusLabel.trim(), cor: newStatusColor, bg: lighterBg, headerBg: lightBg }])
    setNewStatusOpen(false)
    setNewStatusLabel("")
  }

  const visibleCards = filterFase ? allCards.filter(c => c.faseNum === filterFase) : allCards

  // Helpers para persistir comentários/subtarefas/docs em cards de cronograma
  const updateAnyCard = (id: string, patch: Partial<KanbanCard>) =>
    isCronoCard(id) ? updateCronoCardExtra(id, patch) : updateCard(id, patch)

  // Versão enriquecida do selected (mescla base crono + extras guardados em cards)
  const selectedEnriched = (() => {
    if (!selected) return null
    if (!isCronoCard(selected.id)) return selected
    const extra = cards.find(c => c.id === selected.id)
    // Para crono cards: busca responsavel e adendos diretamente de cronogramaFases
    const [, faseId, atividadeId] = selected.id.split("::")
    const atividade = cronogramaFases.find(f => f.id === faseId)?.atividades.find(a => a.id === atividadeId)
    const base = {
      ...selected,
      responsavel: atividade?.responsavel,
      adendos: atividade?.adendos ?? [],
    }
    return extra ? { ...base, comentarios: extra.comentarios, subtarefas: extra.subtarefas, documentos: extra.documentos, estado: extra.estado } : base
  })()

  const nextStatus  = (s: string) => { const idx = cols.findIndex(c => c.id === s); return cols[idx + 1]?.id ?? null }

  const tipoIcon = (tipo: string) => {
    if (tipo === "assinatura") return <PenLine size={11} className="text-[#534AB7]" />
    if (tipo === "ata")        return <ScrollText size={11} className="text-[#003D66]" />
    return <FileText size={11} className="text-muted-foreground" />
  }

  const STATUS_COLORS = ["#9CA3AF","#534AB7","#D97706","#3B7A14","#DC2626","#0891B2","#7C3AED","#B45309"]

  return (
    <>
    {/* ── Dialog: Nova tarefa ────────────────────────────────────── */}
    <Dialog open={!!newCardColId} onOpenChange={open => !open && setNewCardColId(null)}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-sm">Nova tarefa</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Título *</label>
            <Input
              value={newCardTitulo}
              onChange={e => setNewCardTitulo(e.target.value)}
              placeholder="Nome da tarefa..."
              className="h-8 text-xs"
              onKeyDown={e => e.key === "Enter" && addCard()}
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Fase</label>
              <select
                value={newCardFase}
                onChange={e => setNewCardFase(Number(e.target.value))}
                className="w-full h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {fasesDocumentos.map(f => (
                  <option key={f.numero} value={f.numero}>F{f.numero} · {f.nome}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Tipo</label>
              <select
                value={newCardTipo}
                onChange={e => setNewCardTipo(e.target.value as KanbanCard["tipo"])}
                className="w-full h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="atividade">Atividade</option>
                <option value="documento">Documento</option>
                <option value="assinatura">Assinatura</option>
                <option value="ata">Ata</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Prazo (opcional)</label>
            <Input
              type="date"
              value={newCardData}
              onChange={e => setNewCardData(e.target.value)}
              className="h-8 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Responsáveis (opcional)</label>
            {newCardResponsaveis.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {newCardResponsaveis.map((resp, ri) => (
                  <span key={ri} className={cn(
                    "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                    resp.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                  )}>
                    <User size={9} /> {resp.nome}
                    <button type="button" onClick={() => setNewCardResponsaveis(prev => prev.filter((_, j) => j !== ri))} className="ml-0.5 font-bold hover:text-foreground">×</button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <select
                value={newCardRespInput}
                onChange={e => setNewCardRespInput(e.target.value)}
                className="flex-1 h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">— Adicionar responsável —</option>
                <optgroup label="Cliente">
                  {USUARIOS_PLANO.filter(u => u.tipo === "cliente" && !newCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                    <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                  ))}
                </optgroup>
                <optgroup label="Backoffice">
                  {USUARIOS_PLANO.filter(u => u.tipo === "backoffice" && !newCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                    <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                  ))}
                </optgroup>
              </select>
              <Button type="button" size="sm" variant="outline" className="h-8 px-3" disabled={!newCardRespInput}
                onClick={() => { const r = parseResponsavel(newCardRespInput); if (r) { setNewCardResponsaveis(prev => [...prev, r]); setNewCardRespInput("") } }}>
                <Plus size={12} />
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setNewCardColId(null)}>Cancelar</Button>
          <Button size="sm" disabled={!newCardTitulo.trim()} onClick={addCard}>
            <Plus size={12} /> Criar tarefa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* ── Modal unificado: visualizar + editar tarefa ──────────────── */}
    {(() => {
      const dateChanged = editCardData !== editCardDataAnterior
      const closeModal = () => { setSelectedId(null); setEditCardId(null) }
      if (!selectedEnriched) return null
      return (
        <Dialog open={!!selectedId} onOpenChange={open => !open && closeModal()}>
          <DialogContent className="sm:max-w-[900px] p-0 gap-0 overflow-hidden flex flex-col max-h-[88vh]">

            {/* ── Header: título editável ────────────────────────── */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-border shrink-0">
              <input
                value={editCardTitulo}
                onChange={e => setEditCardTitulo(e.target.value)}
                className="flex-1 text-base font-semibold bg-transparent border-0 outline-none focus:ring-0 placeholder:text-muted-foreground/50 min-w-0"
                placeholder="Título da tarefa"
              />
              <button onClick={closeModal} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
                <X size={18} />
              </button>
            </div>

            {/* ── Body: coluna esquerda (campos) + direita (tabs) ── */}
            <div className="flex flex-1 min-h-0">

              {/* Esquerda: campos editáveis */}
              <div className="w-[280px] border-r border-border shrink-0 overflow-y-auto">
                <div className="p-5 space-y-5">

                  {/* Fase + Tipo */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-12 shrink-0">Fase</span>
                      <span
                        className="inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: `${FASE_CORES[selectedEnriched.faseNum]}15`, color: FASE_CORES[selectedEnriched.faseNum] }}
                      >
                        {selectedEnriched.faseNum}. {selectedEnriched.fase}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-12 shrink-0">Tipo</span>
                      <div className="flex items-center gap-1">
                        {tipoIcon(selectedEnriched.tipo)}
                        <span className="text-[11px]">{TIPO_LABEL[selectedEnriched.tipo]}</span>
                      </div>
                    </div>
                  </div>

                  {/* Coluna (mover card — efeito imediato) */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Coluna</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {cols.map(col => {
                        const isActive = selectedEnriched.status === col.id
                        return (
                          <button
                            key={col.id}
                            onClick={() => moveCard(selectedEnriched.id, col.id)}
                            className={cn(
                              "px-2.5 h-6 rounded-full text-[10px] font-semibold transition-all border",
                              isActive ? "text-white border-transparent" : "bg-card border-border hover:border-current"
                            )}
                            style={isActive ? { background: col.cor } : { color: col.cor }}
                          >
                            {col.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Prazo */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Prazo</label>
                    <Input
                      type="date"
                      value={editCardData}
                      onChange={e => setEditCardData(e.target.value)}
                      className="h-8 text-xs"
                    />
                    {dateChanged && (
                      <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 space-y-1.5 mt-1">
                        <div className="flex items-center gap-1.5 text-[10px] text-amber-700 font-semibold">
                          <Clock size={10} /> Data alterada — informe o motivo
                        </div>
                        <textarea
                          value={editCardMotivo}
                          onChange={e => setEditCardMotivo(e.target.value)}
                          placeholder="Motivo da remarcação..."
                          className="w-full text-xs rounded-md border border-amber-300 bg-white px-2.5 py-1.5 resize-none focus:outline-none focus:ring-1 focus:ring-amber-400/50"
                          rows={2}
                        />
                      </div>
                    )}
                  </div>

                  {/* Status da atividade */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Status</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {(["andamento", "concluido", "cancelado", "remarcado"] as const).map(est => {
                        const colors: Record<EstadoCard, string> = {
                          andamento: "border-blue-400 bg-blue-50 text-blue-700",
                          concluido: "border-green-500 bg-green-50 text-green-700",
                          cancelado: "border-red-400 bg-red-50 text-red-700",
                          remarcado: "border-amber-400 bg-amber-50 text-amber-700",
                        }
                        const labels: Record<EstadoCard, string> = {
                          andamento: "Em andamento", concluido: "Concluído", cancelado: "Cancelado", remarcado: "Remarcado",
                        }
                        const isActive = editCardEstado === est
                        return (
                          <button
                            key={est}
                            type="button"
                            onClick={() => setEditCardEstado(isActive ? "" : est)}
                            className={cn(
                              "text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-all",
                              isActive ? colors[est] : "border-border text-muted-foreground hover:border-primary/40"
                            )}
                          >
                            {labels[est]}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Responsáveis */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Responsáveis</span>
                    {editCardResponsaveis.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {editCardResponsaveis.map((resp, ri) => (
                          <span key={ri} className={cn(
                            "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                            resp.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                          )}>
                            <User size={9} /> {resp.nome}
                            {resp.tipo === "cliente" && <span className="text-[10px] opacity-60">· Cliente</span>}
                            <button type="button" onClick={() => setEditCardResponsaveis(prev => prev.filter((_, j) => j !== ri))} className="ml-0.5 opacity-50 hover:opacity-100">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-1.5 mt-1">
                      <select
                        value={editCardRespInput}
                        onChange={e => setEditCardRespInput(e.target.value)}
                        className="flex-1 h-8 text-xs rounded-md border border-border bg-card px-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
                      >
                        <option value="">— Adicionar —</option>
                        <optgroup label="Cliente">
                          {USUARIOS_PLANO.filter(u => u.tipo === "cliente" && !editCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                            <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Backoffice">
                          {USUARIOS_PLANO.filter(u => u.tipo === "backoffice" && !editCardResponsaveis.find(r => r.nome === u.nome)).map(u => (
                            <option key={u.nome} value={`${u.nome}|${u.tipo}`}>{u.nome}</option>
                          ))}
                        </optgroup>
                      </select>
                      <Button type="button" size="sm" variant="outline" className="h-8 px-2.5 shrink-0" disabled={!editCardRespInput}
                        onClick={() => { const r = parseResponsavel(editCardRespInput); if (r) { setEditCardResponsaveis(prev => [...prev, r]); setEditCardRespInput("") } }}>
                        <Plus size={12} />
                      </Button>
                    </div>
                  </div>

                  {/* Histórico de remarcações */}
                  {((selectedEnriched.adendos && selectedEnriched.adendos.length > 0) ||
                    (selectedEnriched.dataAlteracoes && selectedEnriched.dataAlteracoes.length > 0)) && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Histórico de Remarcações</span>
                      <div className="space-y-1.5 mt-1">
                        {(selectedEnriched.adendos ?? []).map((ad, i) => (
                          <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                            <div className="flex items-center gap-1 font-semibold mb-0.5"><Clock size={9} /> Remarcado em {ad.data}</div>
                            <p>{ad.inicio || "—"} – {ad.fim || "—"}</p>
                            {ad.motivo && <p className="mt-0.5 italic">&ldquo;{ad.motivo}&rdquo;</p>}
                          </div>
                        ))}
                        {(selectedEnriched.dataAlteracoes ?? []).map((alt, i) => (
                          <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                            <div className="flex items-center gap-1 font-semibold mb-0.5"><Clock size={9} /> Remarcado em {alt.data}</div>
                            <p>{alt.dataAnterior || "—"} → {alt.dataNova || "—"}</p>
                            {alt.motivo && <p className="mt-0.5 italic">&ldquo;{alt.motivo}&rdquo;</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Signatários */}
                  {selectedEnriched.assinantes && selectedEnriched.assinantes.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Signatários</span>
                      {selectedEnriched.assinantes.map((a, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shrink-0">
                              <span className="text-[10px] font-bold">{initials(a.nome).slice(0,1)}</span>
                            </div>
                            <div>
                              <p className="text-[11px] font-semibold leading-tight">{a.nome}</p>
                              <p className="text-[10px] text-muted-foreground">{a.cargo}</p>
                            </div>
                          </div>
                          {a.assinado
                            ? <span className="flex items-center gap-1 text-[10px] text-[#3B7A14]"><CheckCircle2 size={11} /> {a.data ?? "✓"}</span>
                            : <span className="flex items-center gap-1 text-[10px] text-amber-600"><Clock size={10} /> Pendente</span>
                          }
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              </div>

              {/* Direita: tabs */}
              <div className="flex-1 flex flex-col min-w-0 min-h-0">

                {/* Tab bar */}
                <div className="flex border-b border-border shrink-0">
                  {(["documentos", "comentarios", "subtarefas"] as const).map(t => {
                    const labels = { documentos: "Documentos", comentarios: "Comentários", subtarefas: "Subtarefas" }
                    return (
                      <button
                        key={t}
                        onClick={() => setPanelTab(t)}
                        className={cn(
                          "flex-1 py-3 text-[11px] font-medium transition-colors",
                          panelTab === t ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {labels[t]}
                      </button>
                    )
                  })}
                </div>

                {/* Tab content (scrollable) */}
                <div className="flex-1 overflow-y-auto">

                  {/* Documentos */}
                  {panelTab === "documentos" && (
                    <div className="p-5 space-y-2">
                      {selectedEnriched.documentos.length === 0 && (
                        <div className="py-10 text-center">
                          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-2.5">
                            <Paperclip size={16} className="text-muted-foreground" />
                          </div>
                          <p className="text-xs text-muted-foreground">Nenhum documento anexado</p>
                        </div>
                      )}
                      {selectedEnriched.documentos.map(d => (
                        <div key={d.id} className="flex items-center gap-2.5 rounded-lg border border-border p-2.5 group hover:bg-accent/20 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                            <FileText size={13} className="text-[#185FA5]" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-medium truncate">{d.nome}</p>
                            <p className="text-[10px] text-muted-foreground">{d.data}</p>
                          </div>
                          <Button size="sm" variant="ghost" className="h-7 text-xs opacity-0 group-hover:opacity-100 px-2"><Eye size={11} /></Button>
                        </div>
                      ))}
                      <Button size="sm" variant="outline" className="w-full mt-2"
                        onClick={() => {
                          updateAnyCard(selectedEnriched.id, {
                            documentos: [...selectedEnriched.documentos, {
                              id: Math.random().toString(36).slice(2),
                              nome: `Documento_${selectedEnriched.documentos.length + 1}.pdf`,
                              data: new Date().toLocaleDateString("pt-BR"),
                            }],
                          })
                          toast({ title: "Documento adicionado" })
                        }}
                      >
                        <Upload size={12} /> Adicionar documento
                      </Button>
                    </div>
                  )}

                  {/* Comentários */}
                  {panelTab === "comentarios" && (
                    <div className="p-5 space-y-3">
                      {selectedEnriched.comentarios.length === 0 && (
                        <p className="text-xs text-muted-foreground py-6 text-center">Nenhum comentário ainda</p>
                      )}
                      {selectedEnriched.comentarios.map(c => (
                        <div key={c.id} className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                              <span className="text-[10px] font-bold text-[#534AB7]">{initials(c.autor).slice(0, 1)}</span>
                            </div>
                            <span className="text-[10px] font-semibold">{c.autor}</span>
                            <span className="text-[10px] text-muted-foreground">{c.data}</span>
                          </div>
                          <div className="ml-[26px] rounded-xl bg-secondary/60 px-3 py-2">
                            <p className="text-[11px] leading-relaxed">{c.texto}</p>
                          </div>
                        </div>
                      ))}
                      <div className="space-y-2 pt-1">
                        <textarea
                          value={novoComentario}
                          onChange={e => setNovoComentario(e.target.value)}
                          placeholder="Escreva um comentário..."
                          className="w-full text-xs rounded-xl border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                          rows={3}
                        />
                        <Button size="sm" className="w-full" disabled={!novoComentario.trim()}
                          onClick={() => {
                            updateAnyCard(selectedEnriched.id, {
                              comentarios: [...selectedEnriched.comentarios, {
                                id: Math.random().toString(36).slice(2),
                                autor: "Helena Costa",
                                texto: novoComentario.trim(),
                                data: new Date().toLocaleDateString("pt-BR"),
                              }],
                            })
                            setNovoComentario("")
                          }}
                        >Comentar</Button>
                      </div>
                    </div>
                  )}

                  {/* Subtarefas */}
                  {panelTab === "subtarefas" && (
                    <div className="p-5 space-y-2.5">
                      {selectedEnriched.subtarefas.length > 0 && (
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-muted-foreground">
                            {selectedEnriched.subtarefas.filter(s => s.concluida).length}/{selectedEnriched.subtarefas.length} concluídas
                          </span>
                          <div className="h-1.5 w-24 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full rounded-full bg-[#3B7A14] transition-all"
                              style={{ width: `${(selectedEnriched.subtarefas.filter(s => s.concluida).length / selectedEnriched.subtarefas.length) * 100}%` }}
                            />
                          </div>
                        </div>
                      )}
                      {selectedEnriched.subtarefas.length === 0 && (
                        <p className="text-xs text-muted-foreground py-6 text-center">Nenhuma subtarefa ainda</p>
                      )}
                      {selectedEnriched.subtarefas.map(s => (
                        <div key={s.id} className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 group hover:bg-accent/20 transition-colors">
                          <button
                            onClick={() => updateAnyCard(selectedEnriched.id, {
                              subtarefas: selectedEnriched.subtarefas.map(st => st.id === s.id ? { ...st, concluida: !st.concluida } : st)
                            })}
                            className={cn(
                              "w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-all",
                              s.concluida ? "bg-[#3B7A14] border-[#3B7A14]" : "border-border hover:border-primary"
                            )}
                          >
                            {s.concluida && <CheckCircle2 size={10} className="text-white" />}
                          </button>
                          <span className={cn("text-xs flex-1", s.concluida && "line-through text-muted-foreground")}>{s.nome}</span>
                        </div>
                      ))}
                      {(() => {
                        const [novaSubtarefa, setNovaSubtarefa] = [novoComentario, setNovoComentario]
                        return null // subtarefa input uses its own add below
                      })()}
                      <div className="flex gap-2 pt-1">
                        <Input
                          placeholder="Nova subtarefa..."
                          className="h-8 text-xs flex-1"
                          id="nova-subtarefa-modal"
                          onKeyDown={e => {
                            if (e.key === "Enter") {
                              const input = e.currentTarget
                              const val = input.value.trim()
                              if (!val) return
                              updateAnyCard(selectedEnriched.id, {
                                subtarefas: [...selectedEnriched.subtarefas, {
                                  id: Math.random().toString(36).slice(2), nome: val, concluida: false
                                }]
                              })
                              input.value = ""
                            }
                          }}
                        />
                        <Button size="sm" variant="outline" className="h-8 px-2.5"
                          onClick={() => {
                            const input = document.getElementById("nova-subtarefa-modal") as HTMLInputElement
                            const val = input?.value.trim()
                            if (!val) return
                            updateAnyCard(selectedEnriched.id, {
                              subtarefas: [...selectedEnriched.subtarefas, {
                                id: Math.random().toString(36).slice(2), nome: val, concluida: false
                              }]
                            })
                            input.value = ""
                          }}
                        ><Plus size={12} /></Button>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

            {/* ── Footer: salvar ─────────────────────────────────── */}
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-border shrink-0 bg-muted/20">
              <Button variant="outline" size="sm" onClick={closeModal}>Cancelar</Button>
              <Button
                size="sm"
                disabled={!editCardTitulo.trim() || (dateChanged && !editCardMotivo.trim())}
                onClick={saveEditCard}
              >
                Salvar alterações
              </Button>
            </div>

          </DialogContent>
        </Dialog>
      )
    })()}

    {/* ── Dialog: Novo status ────────────────────────────────────── */}
    <Dialog open={newStatusOpen} onOpenChange={setNewStatusOpen}>
      <DialogContent className="sm:max-w-[340px]">
        <DialogHeader>
          <DialogTitle className="text-sm">Novo status</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Nome</label>
            <Input
              value={newStatusLabel}
              onChange={e => setNewStatusLabel(e.target.value)}
              placeholder="Ex: Em revisão..."
              className="h-8 text-xs"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium">Cor</label>
            <div className="flex gap-2 flex-wrap">
              {STATUS_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setNewStatusColor(c)}
                  className={cn("w-7 h-7 rounded-full transition-all", newStatusColor === c ? "ring-2 ring-offset-2 ring-foreground/30 scale-110" : "hover:scale-105")}
                  style={{ background: c }}
                />
              ))}
              <input
                type="color"
                value={newStatusColor}
                onChange={e => setNewStatusColor(e.target.value)}
                className="w-7 h-7 rounded-full cursor-pointer border-0 p-0 bg-transparent"
                title="Cor personalizada"
              />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-5 px-2.5 rounded-full text-[10px] font-semibold text-white flex items-center" style={{ background: newStatusColor }}>
                {newStatusLabel || "Preview"}
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => setNewStatusOpen(false)}>Cancelar</Button>
          <Button size="sm" disabled={!newStatusLabel.trim()} onClick={addStatus}>
            <Plus size={12} /> Criar status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <div className="flex flex-col">
      {/* ── Filter bar ──────────────────────────────────────────── */}
      <div className="px-5 py-2.5 border-b border-border bg-card flex items-center gap-2 flex-wrap shrink-0">
        <button
          onClick={() => setFilterFase(null)}
          className={cn(
            "px-3 h-7 rounded-full text-xs font-medium transition-all duration-150",
            filterFase === null ? "bg-primary text-white" : "bg-secondary text-muted-foreground hover:text-foreground"
          )}
        >
          Todas as fases
        </button>
        {fasesDocumentos.map(f => (
          <button
            key={f.numero}
            onClick={() => setFilterFase(filterFase === f.numero ? null : f.numero)}
            className={cn(
              "px-3 h-7 rounded-full text-xs font-medium transition-all duration-150 border",
              filterFase === f.numero
                ? "text-white border-transparent"
                : "bg-card text-muted-foreground hover:text-foreground border-border"
            )}
            style={filterFase === f.numero ? { background: FASE_CORES[f.numero] } : {}}
          >
            F{f.numero} · {f.nome}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground shrink-0">
          {cols.map(col => {
            const n = visibleCards.filter(c => c.status === col.id).length
            return (
              <span key={col.id} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: col.cor }} />
                {n}
              </span>
            )
          })}
          <button
            onClick={() => setNewStatusOpen(true)}
            className="ml-1 flex items-center gap-1 text-[11px] text-primary hover:underline transition-colors"
          >
            <Plus size={11} /> Status
          </button>
        </div>
      </div>

      {/* ── Board + side panel ──────────────────────────────────── */}
      <div className="flex overflow-hidden" style={{ minHeight: 640 }}>

        {/* Board */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden bg-secondary/20">
          <div className="flex gap-3 p-5 items-start min-w-max h-full">
            {cols.map(col => {
              const colCards = visibleCards.filter(c => c.status === col.id)
              const isDragTarget = dragOverCol === col.id && dragCardId !== null
              return (
                <div
                  key={col.id}
                  className="w-[272px] flex flex-col"
                  style={{ maxHeight: 580 }}
                  onDragOver={e => handleDragOver(e, col.id)}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={e => handleDrop(e, col.id)}
                >
                  {/* Column header */}
                  <div
                    className={cn(
                      "flex items-center justify-between px-3.5 py-2.5 rounded-xl mb-2.5 shrink-0 transition-all duration-150",
                      isDragTarget && "ring-2 ring-offset-1"
                    )}
                    style={{
                      background: isDragTarget ? `${col.cor}20` : col.headerBg,
                      ...(isDragTarget ? { ringColor: col.cor } : {}),
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: col.cor }} />
                      <span className="text-xs font-semibold" style={{ color: col.cor }}>{col.label}</span>
                    </div>
                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full text-white" style={{ background: col.cor }}>
                      {colCards.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div
                    className={cn(
                      "flex-1 overflow-y-auto space-y-2.5 pb-2 pr-0.5 rounded-xl transition-all duration-150",
                      isDragTarget && "bg-primary/5 ring-2 ring-dashed ring-primary/30"
                    )}
                  >
                    {colCards.map(card => {
                      const faseColor = FASE_CORES[card.faseNum] ?? "#666"
                      const next = nextStatus(card.status)
                      const nextLabel = next ? cols.find(c => c.id === next)?.label : null
                      const isSelected = selectedId === card.id
                      const isDragging = dragCardId === card.id

                      return (
                        <div
                          key={card.id}
                          draggable
                          onDragStart={e => handleDragStart(e, card.id)}
                          onDragEnd={handleDragEnd}
                          onClick={() => { setSelectedId(card.id); setPanelTab("documentos"); openEditCard(card) }}
                          className={cn(
                            "group relative rounded-xl border bg-card p-3.5 cursor-grab active:cursor-grabbing select-none",
                            "transition-all duration-150",
                            isDragging && "opacity-40 scale-95 shadow-none",
                            !isDragging && isSelected
                              ? "border-primary/50 ring-2 ring-primary/20 shadow-sm"
                              : "border-border hover:border-[#CECBF6] hover:shadow-md"
                          )}
                        >
                          {/* Fase badge + hover action */}
                          <div className="flex items-center justify-between mb-2.5 gap-1">
                            <span
                              className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full truncate max-w-[160px]"
                              style={{ background: `${faseColor}15`, color: faseColor }}
                            >
                              F{card.faseNum} · {card.fase}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {next && (
                                <button
                                  onClick={e => { e.stopPropagation(); moveCard(card.id, next) }}
                                  className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 text-[10px] font-semibold text-primary hover:underline transition-opacity"
                                >
                                  → {nextLabel}
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Title */}
                          <p className="text-xs font-semibold leading-snug mb-1.5">{card.titulo}</p>

                          {/* Prazo – visível direto no card */}
                          {card.dataEntrega && (
                            <div className="flex items-center gap-1 mb-2.5">
                              <Calendar size={9} className="text-muted-foreground shrink-0" />
                              <span className="text-[10px] font-medium text-muted-foreground">Prazo: {card.dataEntrega}</span>
                            </div>
                          )}

                          {/* Subtarefas inline */}
                          {card.subtarefas.length > 0 && (
                            <div className="mb-2.5 space-y-1.5">
                              {/* Progress bar */}
                              {card.subtarefas.length > 1 && (
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="flex-1 h-1 rounded-full bg-border overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[#3B7A14] transition-all"
                                      style={{ width: `${(card.subtarefas.filter(s=>s.concluida).length / card.subtarefas.length)*100}%` }}
                                    />
                                  </div>
                                  <span className="text-[10px] text-muted-foreground shrink-0">
                                    {card.subtarefas.filter(s=>s.concluida).length}/{card.subtarefas.length}
                                  </span>
                                </div>
                              )}
                              {card.subtarefas.slice(0, 3).map(s => (
                                <div
                                  key={s.id}
                                  className="flex items-center gap-1.5"
                                  onClick={e => {
                                    e.stopPropagation()
                                    updateCard(card.id, {
                                      subtarefas: card.subtarefas.map(st => st.id === s.id ? { ...st, concluida: !st.concluida } : st)
                                    })
                                  }}
                                >
                                  <div className={cn(
                                    "w-3.5 h-3.5 rounded border shrink-0 flex items-center justify-center cursor-pointer transition-all",
                                    s.concluida ? "bg-[#3B7A14] border-[#3B7A14]" : "border-border hover:border-primary"
                                  )}>
                                    {s.concluida && <CheckCircle2 size={9} className="text-white" />}
                                  </div>
                                  <span className={cn("text-[10px] leading-tight cursor-pointer", s.concluida && "line-through text-muted-foreground")}>
                                    {s.nome}
                                  </span>
                                </div>
                              ))}
                              {card.subtarefas.length > 3 && (
                                <p className="text-[10px] text-muted-foreground pl-5">+{card.subtarefas.length - 3} mais</p>
                              )}
                            </div>
                          )}

                          {/* Status – selecionável direto no card fechado */}
                          <div className="mb-2" onClick={e => e.stopPropagation()}>
                            {(() => {
                              const ESTADO_CFG: Record<EstadoCard, { label: string; cls: string }> = {
                                andamento: { label: "Em andamento", cls: "bg-blue-50 text-blue-700 border-blue-200" },
                                concluido: { label: "Concluído",    cls: "bg-green-50 text-green-700 border-green-200" },
                                cancelado: { label: "Cancelado",    cls: "bg-red-50 text-red-700 border-red-200" },
                                remarcado: { label: "Remarcado",    cls: "bg-amber-50 text-amber-700 border-amber-200" },
                              }
                              const activeCls = card.estado
                                ? ESTADO_CFG[card.estado].cls
                                : "bg-muted/50 text-muted-foreground border-border/50"
                              return (
                                <select
                                  value={card.estado ?? ""}
                                  onChange={e => {
                                    e.stopPropagation()
                                    updateCard(card.id, { estado: (e.target.value as EstadoCard) || undefined })
                                  }}
                                  className={cn(
                                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border cursor-pointer appearance-none max-w-full",
                                    activeCls
                                  )}
                                >
                                  <option value="">— status —</option>
                                  <option value="andamento">Em andamento</option>
                                  <option value="concluido">Concluído</option>
                                  <option value="cancelado">Cancelado</option>
                                  <option value="remarcado">Remarcado</option>
                                </select>
                              )
                            })()}
                          </div>

                          {/* Responsáveis */}
                          {(card.responsaveis?.length > 0 || card.responsavel) && (
                            <div className="mb-2 flex flex-wrap gap-1">
                              {(card.responsaveis?.length > 0 ? card.responsaveis : card.responsavel ? [card.responsavel] : []).map((resp, ri) => (
                                <span key={ri} className={cn(
                                  "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                                  resp.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                                )}>
                                  <User size={9} /> {resp.nome}
                                  {resp.tipo === "cliente" && <span className="opacity-60 text-[10px]">Cliente</span>}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1.5">
                              {tipoIcon(card.tipo)}
                              <span className="text-[10px] text-muted-foreground">{TIPO_LABEL[card.tipo]}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              {card.comentarios.length > 0 && (
                                <span className="flex items-center gap-0.5 text-[10px]">
                                  <MessageSquare size={10} /> {card.comentarios.length}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Assinantes */}
                          {card.assinantes && card.assinantes.length > 0 && (
                            <div className="flex items-center gap-1.5 mt-2.5 pt-2.5 border-t border-border/60">
                              <div className="flex -space-x-1.5 shrink-0">
                                {card.assinantes.slice(0, 4).map((a, i) => (
                                  <div
                                    key={i}
                                    className={cn(
                                      "w-5 h-5 rounded-full border-[1.5px] border-card flex items-center justify-center text-[10px] font-bold shrink-0",
                                      a.assinado ? "bg-[#DCFCE7] text-[#3B7A14]" : "bg-secondary text-secondary-foreground"
                                    )}
                                  >
                                    {initials(a.nome).slice(0, 1)}
                                  </div>
                                ))}
                              </div>
                              <span className="text-[10px] text-muted-foreground">
                                {card.assinantes.filter(a => a.assinado).length}/{card.assinantes.length} assinaram
                              </span>
                            </div>
                          )}
                        </div>
                      )
                    })}

                    {/* Empty column */}
                    {colCards.length === 0 && (
                      <div
                        className="rounded-xl border border-dashed border-border/60 py-8 text-center cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all"
                        onClick={() => setNewCardColId(col.id)}
                      >
                        <p className="text-[11px] text-muted-foreground">Nenhum item</p>
                      </div>
                    )}

                    {/* Add card button */}
                    <button
                      onClick={() => setNewCardColId(col.id)}
                      className="w-full flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] text-muted-foreground hover:text-primary hover:bg-primary/5 border border-dashed border-border/50 hover:border-primary/30 transition-all mt-1"
                    >
                      <Plus size={12} /> Nova tarefa
                    </button>
                  </div>
                </div>
              )
            })}

            {/* ── Add new status column ─────────────────────────── */}
            <div className="w-[200px] shrink-0">
              <button
                onClick={() => setNewStatusOpen(true)}
                className="w-full h-12 rounded-xl border-2 border-dashed border-border/40 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-primary transition-all flex items-center justify-center gap-2"
              >
                <Plus size={13} /> Novo status
              </button>
            </div>
          </div>
        </div>

        {/* side panel removed – card details now live in the unified modal above */}
        {false && selectedEnriched && (
          <div className="w-[300px] border-l border-border bg-card flex flex-col overflow-hidden shrink-0">

            {/* Panel header */}
            <div className="px-4 pt-4 pb-3 border-b border-border shrink-0">
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-sm font-semibold leading-snug flex-1">{selectedEnriched.titulo}</p>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditCard(selectedEnriched)}
                    className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    title="Editar tarefa"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => setSelectedId(null)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Status pills */}
              <div className="flex flex-wrap gap-1.5">
                {cols.map(col => {
                  const isActive = selectedEnriched.status === col.id
                  return (
                    <button
                      key={col.id}
                      onClick={() => { moveCard(selectedEnriched.id, col.id) }}
                      className={cn(
                        "px-2.5 h-6 rounded-full text-[10px] font-semibold transition-all duration-150 border",
                        isActive ? "text-white border-transparent" : "bg-card border-border hover:border-current"
                      )}
                      style={isActive ? { background: col.cor } : { color: col.cor }}
                    >
                      {col.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Panel sub-tabs */}
            <div className="flex border-b border-border shrink-0">
              {(["detalhes", "documentos", "comentarios", "subtarefas"] as const).map(t => {
                const labels: Record<typeof t, string> = {
                  detalhes: "Detalhes", documentos: "Docs",
                  comentarios: "Chat", subtarefas: "Tarefas",
                }
                return (
                  <button
                    key={t}
                    onClick={() => setPanelTab(t)}
                    className={cn(
                      "flex-1 py-2 text-[11px] font-medium transition-colors",
                      panelTab === t
                        ? "border-b-2 border-primary text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {labels[t]}
                  </button>
                )
              })}
            </div>

            {/* Panel body */}
            <div className="flex-1 overflow-y-auto">

              {/* ── Detalhes ──────────────────────────────────────── */}
              {panelTab === "detalhes" && (
                <div className="p-4 space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0 mt-0.5">Fase</span>
                      <span
                        className="inline-flex text-[11px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: `${FASE_CORES[selectedEnriched.faseNum]}15`, color: FASE_CORES[selectedEnriched.faseNum] }}
                      >
                        {selectedEnriched.faseNum}. {selectedEnriched.fase}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0">Tipo</span>
                      <div className="flex items-center gap-1">
                        {tipoIcon(selectedEnriched.tipo)}
                        <span className="text-[11px]">{TIPO_LABEL[selectedEnriched.tipo]}</span>
                      </div>
                    </div>
                    {selectedEnriched.dataEntrega && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0">Prazo</span>
                        <span className="text-[11px]">{selectedEnriched.dataEntrega}</span>
                      </div>
                    )}
                    {selectedEnriched.estado && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0">Estado</span>
                        {(() => {
                          const ec: Record<EstadoCard, { label: string; cls: string }> = {
                            andamento: { label: "Em andamento", cls: "bg-blue-50 text-blue-700 border border-blue-200" },
                            concluido: { label: "Concluído",    cls: "bg-green-50 text-green-700 border border-green-200" },
                            cancelado: { label: "Cancelado",    cls: "bg-red-50 text-red-700 border border-red-200" },
                            remarcado: { label: "Remarcado",    cls: "bg-amber-50 text-amber-700 border border-amber-200" },
                          }
                          const cfg = ec[selectedEnriched.estado]
                          return <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full", cfg.cls)}>{cfg.label}</span>
                        })()}
                      </div>
                    )}
                    {/* Responsáveis – sempre visível com acionável rápido */}
                    {(() => {
                      const currentResps = selectedEnriched.responsaveis?.length > 0
                        ? selectedEnriched.responsaveis
                        : selectedEnriched.responsavel ? [selectedEnriched.responsavel] : []
                      const available = USUARIOS_PLANO.filter(u => !currentResps.some(r => r.nome === u.nome))
                      return (
                        <div className="flex items-start gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground w-14 shrink-0 mt-1">Resp.</span>
                          <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                            {currentResps.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {currentResps.map((resp, ri) => (
                                  <span key={ri} className={cn(
                                    "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full",
                                    resp.tipo === "cliente" ? "bg-orange-50 text-orange-700 border border-orange-200" : "bg-secondary text-muted-foreground"
                                  )}>
                                    <User size={9} /> {resp.nome}
                                    {resp.tipo === "cliente" && <span className="text-[10px] opacity-60">· Cliente</span>}
                                    <button
                                      className="ml-0.5 opacity-40 hover:opacity-100 transition-opacity leading-none"
                                      onClick={() => {
                                        if (isCronoCard(selectedEnriched.id)) {
                                          const [, faseId, atividadeId] = selectedEnriched.id.split("::")
                                          setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : ({
                                            ...f,
                                            atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, responsavel: undefined })
                                          })))
                                        } else {
                                          setCards(prev => prev.map(c => c.id !== selectedEnriched.id ? c : {
                                            ...c,
                                            responsaveis: (c.responsaveis ?? []).filter(r => r.nome !== resp.nome)
                                          }))
                                        }
                                      }}
                                    >×</button>
                                  </span>
                                ))}
                              </div>
                            )}
                            {available.length > 0 && (
                              <div className="flex items-center gap-1">
                                <select
                                  value={panelRespInput}
                                  onChange={e => setPanelRespInput(e.target.value)}
                                  className="text-[10px] border border-border rounded px-1.5 py-0.5 bg-background text-foreground flex-1 min-w-0 cursor-pointer"
                                >
                                  <option value="">+ adicionar responsável…</option>
                                  {available.map(u => (
                                    <option key={u.nome} value={`${u.nome}|${u.tipo}`}>
                                      {u.nome}{u.tipo === "cliente" ? " (cliente)" : " (backoffice)"}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  disabled={!panelRespInput}
                                  onClick={() => {
                                    const resp = parseResponsavel(panelRespInput)
                                    if (!resp) return
                                    if (isCronoCard(selectedEnriched.id)) {
                                      const [, faseId, atividadeId] = selectedEnriched.id.split("::")
                                      setCronogramaFases(prev => prev.map(f => f.id !== faseId ? f : ({
                                        ...f,
                                        atividades: f.atividades.map(a => a.id !== atividadeId ? a : { ...a, responsavel: resp })
                                      })))
                                    } else {
                                      setCards(prev => prev.map(c => c.id !== selectedEnriched.id ? c : {
                                        ...c,
                                        responsaveis: [...(c.responsaveis ?? []), resp]
                                      }))
                                    }
                                    setPanelRespInput("")
                                  }}
                                  className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-primary text-white disabled:opacity-30 shrink-0 transition-opacity"
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })()}
                  </div>

                  {/* Histórico de remarcações */}
                  {((selectedEnriched.adendos && selectedEnriched.adendos.length > 0) ||
                    (selectedEnriched.dataAlteracoes && selectedEnriched.dataAlteracoes.length > 0)) && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2">
                        Histórico de Remarcações
                      </p>
                      <div className="space-y-1.5">
                        {/* Crono cards: adendos */}
                        {(selectedEnriched.adendos ?? []).map((ad, i) => (
                          <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                            <div className="flex items-center gap-1 font-semibold mb-0.5">
                              <Clock size={9} /> Remarcado em {ad.data}
                            </div>
                            <p className="text-amber-700">Previsto: {ad.inicio || "—"} – {ad.fim || "—"}</p>
                            {ad.motivo && <p className="mt-0.5 italic">&ldquo;{ad.motivo}&rdquo;</p>}
                          </div>
                        ))}
                        {/* Cards normais: dataAlteracoes */}
                        {(selectedEnriched.dataAlteracoes ?? []).map((alt, i) => (
                          <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 px-2.5 py-2 text-[10px] text-amber-800">
                            <div className="flex items-center gap-1 font-semibold mb-0.5">
                              <Clock size={9} /> Remarcado em {alt.data}
                            </div>
                            <p className="text-amber-700">{alt.dataAnterior || "—"} → {alt.dataNova || "—"}</p>
                            {alt.motivo && <p className="mt-0.5 italic">&ldquo;{alt.motivo}&rdquo;</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedEnriched.descricao && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-1.5">Descrição</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{selectedEnriched.descricao}</p>
                    </div>
                  )}

                  {selectedEnriched.assinantes && selectedEnriched.assinantes.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground mb-2.5">Signatários</p>
                      <div className="space-y-2">
                        {selectedEnriched.assinantes.map((a, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shrink-0">
                                <span className="text-[10px] font-bold text-secondary-foreground">{initials(a.nome).slice(0,1)}</span>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold leading-tight">{a.nome}</p>
                                <p className="text-[10px] text-muted-foreground">{a.cargo}</p>
                              </div>
                            </div>
                            {a.assinado ? (
                              <div className="flex items-center gap-1 text-[#3B7A14] shrink-0">
                                <CheckCircle2 size={12} />
                                <span className="text-[10px]">{a.data ?? "✓"}</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-amber-600 shrink-0">
                                <Clock size={11} />
                                <span className="text-[10px]">Pendente</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ação principal */}
                  <div className="pt-2 border-t border-border space-y-2">
                      <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => { setPanelTab("comentarios") }}
                    >
                      <MessageSquare size={12} /> Adicionar comentário
                    </Button>
                  </div>
                </div>
              )}

              {/* ── Documentos ────────────────────────────────────── */}
              {panelTab === "documentos" && (
                <div className="p-4 space-y-2">
                  {selectedEnriched.documentos.length === 0 && (
                    <div className="py-8 text-center">
                      <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-2.5">
                        <Paperclip size={16} className="text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground">Nenhum documento anexado</p>
                    </div>
                  )}
                  {selectedEnriched.documentos.map(d => (
                    <div key={d.id} className="flex items-center gap-2.5 rounded-lg border border-border p-2.5 group hover:bg-accent/20 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-[#E6F1FB] flex items-center justify-center shrink-0">
                        <FileText size={13} className="text-[#185FA5]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium truncate">{d.nome}</p>
                        <p className="text-[10px] text-muted-foreground">{d.data}</p>
                      </div>
                      <Button size="sm" variant="ghost" className="h-7 text-xs opacity-0 group-hover:opacity-100 px-2">
                        <Eye size={11} />
                      </Button>
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-1"
                    onClick={() => {
                      const nome = `Documento_${selectedEnriched.documentos.length + 1}.pdf`
                      updateAnyCard(selectedEnriched.id, {
                        documentos: [...selectedEnriched.documentos, {
                          id: Math.random().toString(36).slice(2),
                          nome, data: new Date().toLocaleDateString("pt-BR"),
                        }],
                      })
                      toast({ title: "Documento adicionado" })
                    }}
                  >
                    <Upload size={12} /> Adicionar documento
                  </Button>
                </div>
              )}

              {/* ── Comentários ───────────────────────────────────── */}
              {panelTab === "comentarios" && (
                <div className="p-4 space-y-3">
                  {selectedEnriched.comentarios.length === 0 && (
                    <p className="text-xs text-muted-foreground py-4 text-center">Nenhum comentário ainda</p>
                  )}
                  {selectedEnriched.comentarios.map(c => (
                    <div key={c.id} className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-[#EEEDFE] flex items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-[#534AB7]">{initials(c.autor).slice(0, 1)}</span>
                        </div>
                        <span className="text-[10px] font-semibold">{c.autor}</span>
                        <span className="text-[10px] text-muted-foreground">{c.data}</span>
                      </div>
                      <div className="ml-[26px] rounded-xl bg-secondary/60 px-3 py-2">
                        <p className="text-[11px] leading-relaxed">{c.texto}</p>
                      </div>
                    </div>
                  ))}
                  <div className="space-y-2 pt-1">
                    <textarea
                      value={novoComentario}
                      onChange={e => setNovoComentario(e.target.value)}
                      placeholder="Escreva um comentário..."
                      className="w-full text-xs rounded-xl border border-border bg-card px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
                      rows={3}
                    />
                    <Button
                      size="sm"
                      className="w-full"
                      disabled={!novoComentario.trim()}
                      onClick={() => {
                        updateAnyCard(selectedEnriched.id, {
                          comentarios: [...selectedEnriched.comentarios, {
                            id: Math.random().toString(36).slice(2),
                            autor: "Helena Costa",
                            texto: novoComentario.trim(),
                            data: new Date().toLocaleDateString("pt-BR"),
                          }],
                        })
                        setNovoComentario("")
                      }}
                    >
                      Comentar
                    </Button>
                  </div>
                </div>
              )}

              {/* ── Subtarefas ─────────────────────────────────────── */}
              {panelTab === "subtarefas" && (
                <div className="p-4 space-y-2.5">
                  {selectedEnriched.subtarefas.length > 0 && (
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-muted-foreground">
                        {selectedEnriched.subtarefas.filter(s => s.concluida).length}/{selectedEnriched.subtarefas.length} concluídas
                      </span>
                      <div className="h-1.5 w-24 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#3B7A14] transition-all"
                          style={{ width: `${(selectedEnriched.subtarefas.filter(s => s.concluida).length / selectedEnriched.subtarefas.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {selectedEnriched.subtarefas.length === 0 && (
                    <p className="text-xs text-muted-foreground py-4 text-center">Nenhuma subtarefa ainda</p>
                  )}
                  {selectedEnriched.subtarefas.map(s => (
                    <div key={s.id} className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 group hover:bg-accent/20 transition-colors">
                      <button
                        onClick={() => updateAnyCard(selectedEnriched.id, {
                          subtarefas: selectedEnriched.subtarefas.map(st => st.id === s.id ? { ...st, concluida: !st.concluida } : st),
                        })}
                        className={cn(
                          "w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-all",
                          s.concluida ? "bg-[#3B7A14] border-[#3B7A14]" : "border-border hover:border-primary"
                        )}
                      >
                        {s.concluida && <CheckCircle2 size={10} className="text-white" />}
                      </button>
                      <span className={cn("text-xs flex-1", s.concluida && "line-through text-muted-foreground")}>
                        {s.nome}
                      </span>
                      <button
                        onClick={() => updateAnyCard(selectedEnriched.id, {
                          subtarefas: selectedEnriched.subtarefas.filter(st => st.id !== s.id),
                        })}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-danger transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <Input
                      value={novaSubtarefa}
                      onChange={e => setNovaSubtarefa(e.target.value)}
                      placeholder="Nova subtarefa..."
                      className="h-8 text-xs flex-1"
                      onKeyDown={e => {
                        if (e.key === "Enter" && novaSubtarefa.trim()) {
                          updateAnyCard(selectedEnriched.id, {
                            subtarefas: [...selectedEnriched.subtarefas, {
                              id: Math.random().toString(36).slice(2),
                              nome: novaSubtarefa.trim(),
                              concluida: false,
                            }],
                          })
                          setNovaSubtarefa("")
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      disabled={!novaSubtarefa.trim()}
                      onClick={() => {
                        updateAnyCard(selectedEnriched.id, {
                          subtarefas: [...selectedEnriched.subtarefas, {
                            id: Math.random().toString(36).slice(2),
                            nome: novaSubtarefa.trim(),
                            concluida: false,
                          }],
                        })
                        setNovaSubtarefa("")
                      }}
                    >
                      <Plus size={13} />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  )
}

// ── Projetos Tab ────────────────────────────────────────────────
type ProjetoAno = {
  id: string
  nome: string
  periodo: string
}

const PROJETOS_ANO: ProjetoAno[] = [
  { id: "2026", nome: "Projeto 2026", periodo: "Jan 2026 – Dez 2026" },
]

function ProjetosTab() {
  const { id: empresaId } = useParams<{ id: string }>()
  const empresa = empresasData[empresaId] ?? empresasData["1"]
  const isCnh = empresa.tipo === "multi-unidade"
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [view, setView] = useState<"plano" | "indicadores" | "documentos" | "cronograma" | "consultor">("plano")
  const { toast } = useToast()

  const [indicadoresVinculados, setIndicadoresVinculados] = useState(indicadores)
  const [docs, setDocs] = useState(documentos)
  const [pastas, setPastas] = useState<DocPasta[]>(PASTAS_INICIAIS)
  const [pastaAberta, setPastaAberta] = useState<string | null>(null)
  const [addArquivoNome, setAddArquivoNome] = useState("")
  const [addArquivoPasta, setAddArquivoPasta] = useState<string | null>(null)
  const [selectedIndicador, setSelectedIndicador] = useState<typeof indicadores[number] | null>(null)
  const [vincularOpen, setVincularOpen] = useState(false)
  const [adicionarDocOpen, setAdicionarDocOpen] = useState(false)

  // ── CNH: project list ────────────────────────────────────────
  if (isCnh && !selectedId) {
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
            <button key={p.id} onClick={() => { setSelectedId(p.id); setView("plano") }} className="text-left group w-full">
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

  // ── CNH: project detail — reuses the same sub-tab components ─
  if (isCnh && selectedId) {
    const cnhProjeto = CNH_PROJETOS.find(p => p.id === selectedId)!
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Breadcrumb — identical to Plantar */}
        <div className="px-5 py-3 border-b border-border bg-card flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => { setSelectedId(null); setView("plano") }}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={14} /> Projetos
          </button>
          <span className="text-muted-foreground text-xs">/</span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EEEDFE] flex items-center justify-center shrink-0">
              <Briefcase size={12} className="text-[#534AB7]" />
            </div>
            <p className="text-sm font-semibold">{cnhProjeto.nome}</p>
          </div>
          <span className={cn(
            "text-[10px] px-2 py-0.5 rounded-full font-semibold border",
            cnhProjeto.status === "concluido"
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-blue-50 text-blue-700 border-blue-200"
          )}>
            {cnhProjeto.status === "concluido" ? "Concluído" : "Em andamento"}
          </span>
          <span className="ml-auto text-xs text-muted-foreground">{cnhProjeto.periodo}</span>
        </div>

        {/* Sub-tabs — identical to Plantar */}
        <div className="flex items-center gap-1 px-5 py-2.5 border-b border-border bg-card shrink-0">
          {([
            { id: "plano",       label: "Plano",        icon: LayoutGrid  },
            { id: "indicadores", label: "Indicadores",  icon: BarChart2   },
            { id: "documentos",  label: "Documentos",   icon: FileText    },
            { id: "cronograma",  label: "Cronograma",   icon: CalendarDays },
            { id: "consultor",   label: "Consultor",    icon: UserCircle  },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 h-8 rounded-lg text-xs font-medium transition-all duration-150",
                view === id
                  ? "bg-[#EEEDFE] text-[#534AB7]"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {/* Sub-tab content — same components as Plantar where possible */}
        <div className="flex-1 overflow-y-auto">
          {/* For CNH 2025 (concluded): Plano and Cronograma run inside a frozen
              KanbanContext where every card/fase is marked as concluído */}
          {view === "plano" && selectedId === "2025" && (
            <KanbanContext.Provider value={{
              cards: buildKanbanCards().map(c => ({ ...c, status: "concluido" })),
              setCards: () => {},
              cols: KANBAN_COLS_INITIAL,
              setCols: () => {},
              cronogramaFases: fasesIniciais.map(f => ({
                ...f,
                atividades: f.atividades.map(a => ({ ...a, concluida: true })),
              })),
              setCronogramaFases: () => {},
            }}>
              <KanbanPlano />
            </KanbanContext.Provider>
          )}
          {view === "plano"      && selectedId === "2026" && <KanbanPlano />}
          {view === "cronograma" && selectedId === "2025" && (
            <KanbanContext.Provider value={{
              cards: buildKanbanCards().map(c => ({ ...c, status: "concluido" })),
              setCards: () => {},
              cols: KANBAN_COLS_INITIAL,
              setCols: () => {},
              cronogramaFases: fasesIniciais.map(f => ({
                ...f,
                atividades: f.atividades.map(a => ({ ...a, concluida: true })),
              })),
              setCronogramaFases: () => {},
            }}>
              <CronogramaTab />
            </KanbanContext.Provider>
          )}
          {view === "cronograma"  && selectedId === "2026" && <CronogramaTab />}
          {view === "consultor"   && <CnhConsultor />}
          {view === "indicadores" && (
            selectedId === "2025" ? <CnhProjeto2025 /> : <CnhProjeto2026 />
          )}
          {view === "documentos" && (
            selectedId === "2025"
              ? <CnhProjeto2025Documentos />
              : <CnhDocumentos2026 />
          )}
        </div>
      </div>
    )
  }

  const projeto = PROJETOS_ANO.find(p => p.id === selectedId)

  // ── Indicador drilldown dentro da sub-aba ────────────────────
  if (selectedId && projeto && selectedIndicador) {
    return (
      <div className="p-5">
        <IndicadorDetail indicador={selectedIndicador} onBack={() => setSelectedIndicador(null)} />
      </div>
    )
  }

  // ── Projeto detail view ──────────────────────────────────────
  if (selectedId && projeto) {
    const disponiveis = CATALOGO_INDICADORES.filter(n => !indicadoresVinculados.some(i => i.nome === n))

    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header com breadcrumb */}
        <div className="px-5 py-3 border-b border-border bg-card flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => { setSelectedId(null); setView("plano") }}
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
          <Badge variant="default" className="text-[10px]">Em andamento</Badge>
          <span className="ml-auto text-xs text-muted-foreground">{projeto.periodo}</span>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1 px-5 py-2.5 border-b border-border bg-card shrink-0">
          {([
            { id: "plano",       label: "Plano",        icon: LayoutGrid },
            { id: "indicadores", label: "Indicadores",  icon: BarChart2 },
            { id: "documentos",  label: "Documentos",   icon: FileText },
            { id: "cronograma",  label: "Cronograma",   icon: CalendarDays },
            { id: "consultor",   label: "Consultor",    icon: UserCircle },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={cn(
                "flex items-center gap-1.5 px-3.5 h-8 rounded-lg text-xs font-medium transition-all duration-150",
                view === id
                  ? "bg-[#EEEDFE] text-[#534AB7]"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              )}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {/* Conteúdo da sub-aba */}
        <div className="flex-1 overflow-y-auto">

          {/* Plano Kanban */}
          {view === "plano" && <KanbanPlano />}

          {/* Cronograma */}
          {view === "cronograma" && <CronogramaTab />}

          {/* Consultor */}
          {view === "consultor" && (
            <div className="p-5 space-y-5">
              {/* Card principal do consultor */}
              <Card className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                    <span className="text-lg font-bold text-[#534AB7]">{initials(empresa.consultor)}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-base font-semibold">{empresa.consultor}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Consultora Sênior de Governança</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Building2 size={12} />
                        <span>GoNext Governance</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        <span>No projeto desde {empresa.inicio}</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="default" className="text-[10px] shrink-0">Responsável</Badge>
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
                      <p className="text-xs font-medium">helena.costa@gonext.com.br</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Phone size={13} className="text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">WhatsApp</p>
                      <p className="text-xs font-medium">(11) 99999-0000</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Reuniões recentes */}
              <Card className="overflow-hidden">
                <div className="px-5 py-3 border-b border-border">
                  <p className="text-sm font-semibold">Reuniões realizadas</p>
                </div>
                <div className="divide-y divide-border">
                  {reunioes.filter(r => r.status === "realizada").slice(0, 5).map((r, i) => (
                    <div key={i} className="flex items-center justify-between px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                          {r.tipo === "online" ? <Video size={12} className="text-muted-foreground" /> : <MapPin size={12} className="text-muted-foreground" />}
                        </div>
                        <div>
                          <p className="text-xs font-medium">{r.titulo}</p>
                          <p className="text-[11px] text-muted-foreground">{r.data} · {r.tipo}</p>
                        </div>
                      </div>
                      {r.documento && (
                        <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => toast({ title: "Abrindo ata..." })}>
                          <FileText size={11} /> Ata
                        </Button>
                      )}
                    </div>
                  ))}
                  {reunioes.filter(r => r.status === "realizada").length === 0 && (
                    <p className="text-sm text-muted-foreground px-5 py-6">Nenhuma reunião realizada ainda.</p>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* Indicadores */}
          {view === "indicadores" && (
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Indicadores</p>
                  <p className="text-xs text-muted-foreground">{indicadoresVinculados.length} indicadores vinculados ao projeto</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setVincularOpen(true)}>
                  <Plus size={12} /> Vincular Indicador
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {indicadoresVinculados.map((ind) => {
                  const responderam = ind.respondentes.filter(r => r.respondeu).length
                  const total       = ind.respondentes.length
                  const pct         = Math.round((responderam / total) * 100)
                  return (
                    <button key={ind.id} onClick={() => setSelectedIndicador(ind)} className="text-left group">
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
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Calendar size={11} />
                            {ind.inicio && ind.fim ? `${ind.inicio} – ${ind.fim}` : `Criado em ${ind.criacao}`}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                            <Users size={11} />
                            {responderam}/{total} respondentes
                          </div>
                          <div className="pt-1">
                            <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                              <span>Progresso</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-border overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${ind.status === "concluido" ? "bg-[#639922]" : "bg-primary"}`}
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
              <VincularIndicadorDialog
                open={vincularOpen}
                onOpenChange={setVincularOpen}
                disponiveis={disponiveis}
                onSave={(nome, inicio, fim) => {
                  const novo: typeof indicadores[number] = {
                    id: Math.max(0, ...indicadoresVinculados.map(i => i.id)) + 1,
                    nome,
                    criacao: new Date().toLocaleDateString("pt-BR"),
                    inicio,
                    fim,
                    status: "andamento",
                    respondentes: usuariosIniciais.map(u => ({ nome: u.nome, cargo: u.cargo, respondeu: false, data: null, score: null })),
                  }
                  setIndicadoresVinculados(prev => [...prev, novo])
                  toast({ title: "Indicador vinculado", description: `"${nome}" foi vinculado ao projeto.` })
                }}
              />
            </div>
          )}

          {/* Documentos – com pastas */}
          {view === "documentos" && (
            <div className="p-5 space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between mb-1">
                <div>
                  <p className="text-sm font-semibold">Documentos do Projeto</p>
                  <p className="text-xs text-muted-foreground">
                    {pastas.reduce((s, p) => s + p.arquivos.length, 0)} arquivos em {pastas.length} pastas
                  </p>
                </div>
              </div>

              {/* Pastas */}
              <div className="space-y-2">
                {pastas.map(pasta => {
                  const isOpen = pastaAberta === pasta.id
                  const ext2icon = (nome: string) => {
                    if (nome.endsWith(".pdf"))  return { bg: "#FEE2E2", color: "#DC2626" }
                    if (nome.endsWith(".xlsx") || nome.endsWith(".xls")) return { bg: "#DCFCE7", color: "#16A34A" }
                    if (nome.endsWith(".docx") || nome.endsWith(".doc")) return { bg: "#DBEAFE", color: "#2563EB" }
                    return { bg: "#F3F4F6", color: "#6B7280" }
                  }
                  return (
                    <div key={pasta.id} className="rounded-xl border border-border overflow-hidden">
                      {/* Pasta header */}
                      <button
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/30 transition-colors text-left"
                        onClick={() => setPastaAberta(isOpen ? null : pasta.id)}
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ background: pasta.cor + "18" }}
                        >
                          {isOpen
                            ? <FolderOpen size={15} style={{ color: pasta.cor }} />
                            : <Folder size={15} style={{ color: pasta.cor }} />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold">{pasta.nome}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {pasta.arquivos.length === 0 ? "Nenhum arquivo" : `${pasta.arquivos.length} arquivo${pasta.arquivos.length > 1 ? "s" : ""}`}
                          </p>
                        </div>
                        <ChevronDown
                          size={14}
                          className={cn("text-muted-foreground transition-transform shrink-0", isOpen && "rotate-180")}
                        />
                      </button>

                      {/* Pasta aberta: lista de arquivos */}
                      {isOpen && (
                        <div className="border-t border-border bg-muted/20">
                          {pasta.arquivos.length === 0 ? (
                            <div className="px-5 py-5 text-center">
                              <p className="text-xs text-muted-foreground">Nenhum arquivo nesta pasta ainda</p>
                            </div>
                          ) : (
                            <div className="divide-y divide-border/60">
                              {pasta.arquivos.map(arq => {
                                const ic = ext2icon(arq.nome)
                                return (
                                  <div key={arq.id} className="flex items-center justify-between px-5 py-3 group hover:bg-accent/20 transition-colors">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: ic.bg }}>
                                        <FileText size={13} style={{ color: ic.color }} />
                                      </div>
                                      <div>
                                        <p className="text-xs font-medium">{arq.nome}</p>
                                        <p className="text-[10px] text-muted-foreground">{arq.tamanho} · {arq.data}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Button size="sm" variant="ghost" className="h-7 px-2.5 text-xs"
                                        onClick={() => toast({ title: "Download iniciado", description: `Baixando "${arq.nome}"…`, variant: "info" })}>
                                        <Upload size={11} className="rotate-180" /> Baixar
                                      </Button>
                                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                                        onClick={() => setPastas(prev => prev.map(p => p.id !== pasta.id ? p : {
                                          ...p, arquivos: p.arquivos.filter(a => a.id !== arq.id)
                                        }))}>
                                        <Trash2 size={11} />
                                      </Button>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )}

                          {/* Adicionar arquivo à pasta */}
                          {addArquivoPasta === pasta.id ? (
                            <div className="flex items-center gap-2 px-5 py-3 border-t border-border/60">
                              <Input
                                autoFocus
                                placeholder="Nome do arquivo (ex: Contrato_v2.pdf)"
                                value={addArquivoNome}
                                onChange={e => setAddArquivoNome(e.target.value)}
                                className="h-8 text-xs flex-1"
                                onKeyDown={e => {
                                  if (e.key === "Enter" && addArquivoNome.trim()) {
                                    setPastas(prev => prev.map(p => p.id !== pasta.id ? p : {
                                      ...p, arquivos: [...p.arquivos, {
                                        id: Math.random().toString(36).slice(2),
                                        nome: addArquivoNome.trim(),
                                        tamanho: "—",
                                        data: new Date().toLocaleDateString("pt-BR"),
                                      }]
                                    }))
                                    setAddArquivoNome("")
                                    setAddArquivoPasta(null)
                                    toast({ title: "Arquivo adicionado" })
                                  }
                                  if (e.key === "Escape") { setAddArquivoPasta(null); setAddArquivoNome("") }
                                }}
                              />
                              <Button size="sm" disabled={!addArquivoNome.trim()}
                                onClick={() => {
                                  if (!addArquivoNome.trim()) return
                                  setPastas(prev => prev.map(p => p.id !== pasta.id ? p : {
                                    ...p, arquivos: [...p.arquivos, {
                                      id: Math.random().toString(36).slice(2),
                                      nome: addArquivoNome.trim(),
                                      tamanho: "—",
                                      data: new Date().toLocaleDateString("pt-BR"),
                                    }]
                                  }))
                                  setAddArquivoNome("")
                                  setAddArquivoPasta(null)
                                  toast({ title: "Arquivo adicionado" })
                                }}>
                                Adicionar
                              </Button>
                              <Button size="sm" variant="ghost"
                                onClick={() => { setAddArquivoPasta(null); setAddArquivoNome("") }}>
                                Cancelar
                              </Button>
                            </div>
                          ) : (
                            <div className="px-5 py-2.5 border-t border-border/60">
                              <button
                                className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-primary transition-colors"
                                onClick={() => { setAddArquivoPasta(pasta.id); setAddArquivoNome("") }}
                              >
                                <Plus size={12} /> Adicionar arquivo
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

        </div>
      </div>
    )
  }

  // ── Lista de projetos ────────────────────────────────────────
  const progressoMedio = Math.round(projetos.reduce((s, p) => s + p.progresso, 0) / projetos.length)
  const indicConc      = indicadores.filter(i => i.status === "concluido").length

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-base font-semibold">Projetos</p>
          <p className="text-xs text-muted-foreground">Selecione um projeto para ver cronograma, indicadores e documentos</p>
        </div>
        <Button size="sm"><Plus size={13} /> Novo Projeto</Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {PROJETOS_ANO.map(p => (
          <button key={p.id} onClick={() => setSelectedId(p.id)} className="text-left group w-full">
            <Card className="p-5 hover:border-[#CECBF6] hover:shadow-md transition-all duration-150 cursor-pointer">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
                    <Briefcase size={22} className="text-[#534AB7]" />
                  </div>
                  <div>
                    <p className="text-base font-bold leading-tight">{p.nome}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.periodo}</p>
                  </div>
                </div>
                <Badge variant="default" className="text-[10px] shrink-0">Em andamento</Badge>
              </div>

              {/* Progresso */}
              <div className="mb-5">
                <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                  <span>Progresso geral</span>
                  <span className="font-semibold text-foreground">{progressoMedio}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressoMedio}%` }} />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-0 pt-4 border-t border-border">
                <div className="text-center pr-3">
                  <p className="text-xl font-bold text-foreground leading-none mb-1">{indicadores.length}</p>
                  <p className="text-[11px] text-muted-foreground">Indicadores</p>
                  <p className="text-[10px] text-[#639922] font-semibold mt-0.5">{indicConc} concluídos</p>
                </div>
                <div className="text-center border-x border-border px-3">
                  <p className="text-xl font-bold text-foreground leading-none mb-1">{documentos.length}</p>
                  <p className="text-[11px] text-muted-foreground">Documentos</p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-0.5">disponíveis</p>
                </div>
                <div className="text-center pl-3">
                  <p className="text-xl font-bold text-foreground leading-none mb-1">{fasesIniciais.length}</p>
                  <p className="text-[11px] text-muted-foreground">Fases</p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-0.5">no cronograma</p>
                </div>
              </div>
            </Card>
          </button>
        ))}
      </div>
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

  // ── Estado compartilhado do Kanban (sincronizado com Gantt e Cronograma) ──
  const [kanbanCards, setKanbanCards] = useState<KanbanCard[]>(buildKanbanCards)
  const [kanbanCols,  setKanbanCols]  = useState<KanbanCol[]>([...KANBAN_COLS_INITIAL])
  const [cronogramaFases, setCronogramaFases] = useState<Fase[]>(
    fasesIniciais.map(f => ({ ...f, atividades: f.atividades.map(a => ({ ...a, adendos: [...a.adendos] })) }))
  )

  const handleAdicionarUsuario = (data: UsuarioProjeto) => {
    toast({ title: "Usuário adicionado", description: `${data.nome} foi adicionado à empresa ${empresa.nome}.` })
  }

  const handleNovoProjeto = (data: { indicador: string; usuarios: string[] }) => {
    toast({
      title: "Projeto criado",
      description: `Novo diagnóstico "${data.indicador}" criado para ${empresa.nome}${data.usuarios.length > 0 ? ` com ${data.usuarios.length} usuário(s) vinculado(s)` : ""}.`,
    })
  }

  // Phase stats derivados do kanban, passados ao Gantt
  const phaseStats = fasesDocumentos.map(f => ({
    faseNum: f.numero,
    nome: f.nome,
    total: kanbanCards.filter(c => c.faseNum === f.numero).length,
    concluido: kanbanCards.filter(c => c.faseNum === f.numero && c.status === "concluido").length,
  }))

  return (
    <KanbanContext.Provider value={{ cards: kanbanCards, setCards: setKanbanCards, cols: kanbanCols, setCols: setKanbanCols, cronogramaFases, setCronogramaFases }}>
    <>
      <div className="px-5 py-3.5 border-b border-border bg-card flex items-center gap-4 shrink-0">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-xl bg-[#EEEDFE] flex items-center justify-center shrink-0">
          <span className="text-sm font-bold text-[#534AB7]">{ini}</span>
        </div>

        {/* Nome + setor + status */}
        <div className="flex items-center gap-2.5">
          <div>
            <h2 className="text-base font-bold leading-tight">{empresa.nome}</h2>
            <p className="text-xs text-muted-foreground">{empresa.setor}</p>
          </div>
          {empresa.novo
            ? <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200 shrink-0">Novo</span>
            : empresa.score > 0
              ? <span className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0",
                  empresa.score >= 80 ? "bg-green-50 text-green-700 border-green-200"
                  : empresa.score >= 60 ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
                )}>
                  Score {empresa.score}%
                </span>
              : null
          }
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-border mx-1 shrink-0" />

        {/* Meta info */}
        <div className="flex items-center gap-6">
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Consultor</p>
            <p className="text-xs font-semibold">{empresa.consultor}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Início</p>
            <p className="text-xs font-semibold">{empresa.inicio}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Término</p>
            <p className="text-xs font-semibold">{empresa.fim}</p>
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
          <TabsTrigger value="projetos"><FolderOpen />Projetos</TabsTrigger>
          <TabsTrigger value="usuarios"><Users />Usuários</TabsTrigger>
        </TabsList>
        <TabsContent value="visao"><VisaoGeral empresa={empresa} phaseStats={phaseStats} /></TabsContent>
        <TabsContent value="projetos"><ProjetosTab /></TabsContent>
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
    </KanbanContext.Provider>
  )
}
