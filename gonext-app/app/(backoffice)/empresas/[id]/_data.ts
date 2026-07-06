// ── Shared types, mock data & helpers ──────────────────────────────
// Extracted from page.tsx to improve HMR performance

// ── Empresa ─────────────────────────────────────────────────────────
export type Unidade = { uf: string; nome: string; score: number }

export const empresasData: Record<string, {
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

// ── Consultor ─────────────────────────────────────────────────────────
export type NotificacaoConsultor = {
  canais: ("email" | "whatsapp")[]
  status: "nao_enviado" | "enviado" | "visualizado"
  enviadoEm?: string
}

export type MaterialReuniao = {
  id: string
  nome: string
  tamanho: string
  adicionadoEm: string
  notificado: boolean
}

export const CONSULTORES_INFO: Record<string, { email: string; whatsapp: string; cargo: string }> = {
  "Helena Costa":     { email: "helena.costa@gonext.com.br",     whatsapp: "(11) 99999-0000", cargo: "Consultora Sênior de Governança" },
  "Lucas Mendes":     { email: "lucas.mendes@gonext.com.br",     whatsapp: "(11) 98888-1111", cargo: "Consultor de Governança" },
  "Ana Paula Silva":  { email: "ana.silva@gonext.com.br",        whatsapp: "(11) 97777-2222", cargo: "Consultora de Governança" },
  "Ricardo Oliveira": { email: "ricardo.oliveira@gonext.com.br", whatsapp: "(11) 96666-3333", cargo: "Consultor Sênior de Governança" },
}

// ── Reuniões ─────────────────────────────────────────────────────────
export type ReuniaoTipo = "online" | "presencial" | "visita"
export type ReuniaoStatus = "agendada" | "realizada" | "cancelada"

export type ReuniaoRemarcacao = {
  dataAnterior: string; horarioAnterior: string; dataNova: string; horarioNovo: string; motivo: string; registradoEm: string
}
export type ReuniaoCancelamento = {
  motivo: string; responsavel: "cliente" | "gonext"; registradoEm: string
}
export type Reuniao = {
  titulo: string; data: string; horario: string; participantes: string[]
  status: ReuniaoStatus; tipo: ReuniaoTipo; atividadeVinculadaId?: string
  calendario?: "google" | "microsoft"; notificado?: boolean; documento?: string
  cancelamento?: ReuniaoCancelamento; remarcacoes: ReuniaoRemarcacao[]
  materiais: MaterialReuniao[]
  notificacaoConsultor?: NotificacaoConsultor
}

export const reunioes: Reuniao[] = [
  {
    titulo: "Kickoff do projeto", data: "11/01/2025", horario: "10:00",
    participantes: ["Carlos Souza", "Helena Costa"], status: "realizada", tipo: "online",
    documento: "https://docs.google.com/document/d/kickoff-ata", remarcacoes: [],
    materiais: [
      { id: "m1", nome: "Apresentação_Kickoff.pdf",  tamanho: "2,3 MB", adicionadoEm: "10/01/2025", notificado: true },
      { id: "m2", nome: "Cronograma_Inicial.xlsx",   tamanho: "890 KB", adicionadoEm: "10/01/2025", notificado: true },
    ],
    notificacaoConsultor: { canais: ["email", "whatsapp"], status: "visualizado", enviadoEm: "10/01/2025 09:15" },
  },
  {
    titulo: "Apresentação do questionário — Compliance", data: "12/02/2025", horario: "14:00",
    participantes: ["Carlos Souza", "André Costa", "Helena Costa"], status: "realizada", tipo: "online",
    documento: "https://drive.google.com/recordings/apresentacao-compliance", remarcacoes: [],
    materiais: [
      { id: "m3", nome: "Questionario_Compliance_v2.pdf", tamanho: "1,1 MB", adicionadoEm: "11/02/2025", notificado: true },
    ],
    notificacaoConsultor: { canais: ["email"], status: "enviado", enviadoEm: "11/02/2025 17:30" },
  },
  {
    titulo: "Devolutiva do resultado — Compliance", data: "20/02/2025", horario: "09:30",
    participantes: ["Diretoria", "Helena Costa"], status: "realizada", tipo: "presencial",
    remarcacoes: [], materiais: [],
    notificacaoConsultor: { canais: ["email", "whatsapp"], status: "enviado", enviadoEm: "19/02/2025 16:00" },
  },
  {
    titulo: "Alinhamento — Maturidade de Governança", data: "15/07/2025", horario: "10:00",
    participantes: ["Carlos Souza", "Helena Costa"], status: "agendada", tipo: "online",
    remarcacoes: [], materiais: [],
    notificacaoConsultor: { canais: ["email", "whatsapp"], status: "nao_enviado" },
  },
  {
    titulo: "Workshop de Governança Familiar", data: "28/07/2025", horario: "14:00",
    participantes: ["Família Serra", "Helena Costa"], status: "agendada", tipo: "presencial",
    remarcacoes: [],
    materiais: [
      { id: "m4", nome: "Roteiro_Workshop.pdf", tamanho: "3,2 MB", adicionadoEm: "20/07/2025", notificado: false },
    ],
    notificacaoConsultor: { canais: ["email", "whatsapp"], status: "nao_enviado" },
  },
]

// ── Projeto / Entregas ───────────────────────────────────────────────
export type EntregaTipo   = "assinatura" | "ata" | "documento"
export type EntregaStatus = "pendente" | "em_andamento" | "concluido" | "aguardando_assinatura"
export type Assinante     = { nome: string; cargo: string; assinado: boolean; data?: string }
export type Entrega = {
  id: string; nome: string; tipo: EntregaTipo; status: EntregaStatus
  descricao?: string; assinantes?: Assinante[]; dataEntrega?: string
}
export type FaseEntregas = { numero: number; nome: string; status: "pendente" | "em_andamento" | "concluido"; entregas: Entrega[] }

export const ENTREGA_TIPO_LABEL: Record<EntregaTipo, string> = { assinatura: "Requer assinatura", ata: "Ata", documento: "Documento" }
export const ENTREGA_STATUS_LABEL: Record<EntregaStatus, string> = {
  pendente: "Pendente", em_andamento: "Em elaboração", concluido: "Concluído", aguardando_assinatura: "Aguardando assinatura",
}

export const fasesDocumentos: FaseEntregas[] = [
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
      { id: "e3", nome: "PDGC — Protocolo Geral de Governança", tipo: "assinatura", status: "aguardando_assinatura", descricao: "Formaliza as regras de governança nas dimensões de Sociedade, Família e Gestão.", assinantes: [
        { nome: "Ricardo Serra",  cargo: "Sócio-Fundador",     assinado: false },
        { nome: "Camila Serra",   cargo: "Sócia",              assinado: false },
        { nome: "Fernando Serra", cargo: "Sócio",              assinado: false },
        { nome: "Helena Costa",   cargo: "Consultora GoNext",  assinado: true, data: "20/05/2026" },
      ]},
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

export const projetos = [
  { id: 1, nome: "Diagnóstico de Governança Corporativa", inicio: "Jan", fim: "Mar", status: "concluido",  progresso: 100 },
  { id: 2, nome: "Avaliação de Compliance",               inicio: "Mar", fim: "Jun", status: "andamento",  progresso: 65  },
  { id: 3, nome: "Maturidade ESG",                        inicio: "Jun", fim: "Set", status: "andamento",  progresso: 20  },
  { id: 4, nome: "Gestão de Riscos",                      inicio: "Set", fim: "Nov", status: "pendente",   progresso: 0   },
]

export const meses = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"]

export const historico = [
  { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "12/05/2025" },
  { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "14/05/2025" },
  { nome: "Roberto Farias",  cargo: "COO",         respondeu: false, data: null         },
  { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: false, data: null         },
  { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "10/05/2025" },
]

// ── Plataforma ────────────────────────────────────────────────────────
export type AcessoTipo = "indicador" | "documento"
export type AcessoAcao = "acessou" | "abriu" | "visualizou"
export type AcessoPlataforma = { usuario: string; cargo: string; tipo: AcessoTipo; nome: string; acao: AcessoAcao; data: string; hora: string }
export const acessosPlataforma: AcessoPlataforma[] = [
  { usuario: "Carlos Souza",    cargo: "CEO",         tipo: "indicador", nome: "Avaliação de Compliance",    acao: "acessou",    data: "12/06/2026", hora: "09:14" },
  { usuario: "Mariana Lima",    cargo: "CFO",         tipo: "documento", nome: "Ata Reunião Maio.docx",       acao: "abriu",      data: "12/06/2026", hora: "10:02" },
  { usuario: "André Costa",     cargo: "Diretor TI",  tipo: "indicador", nome: "Diagnóstico de Governança",   acao: "visualizou", data: "11/06/2026", hora: "16:45" },
  { usuario: "Carlos Souza",    cargo: "CEO",         tipo: "documento", nome: "Relatório de Compliance.pdf", acao: "visualizou", data: "11/06/2026", hora: "14:20" },
  { usuario: "Patrícia Mendes", cargo: "Conselheira", tipo: "indicador", nome: "Maturidade ESG",              acao: "acessou",    data: "10/06/2026", hora: "11:30" },
  { usuario: "Roberto Farias",  cargo: "COO",         tipo: "documento", nome: "Apresentação Kickoff.pptx",   acao: "abriu",      data: "09/06/2026", hora: "08:55" },
]
export const ACESSO_ACAO_LABEL: Record<AcessoAcao, string> = { acessou: "Acessou o indicador", abriu: "Abriu o documento", visualizou: "Visualizou" }

// ── Indicadores ───────────────────────────────────────────────────────
export type IndicadorResultadoTema = { nome: string; pct: number; nivel: string; cor: string; descricao: string; caracteristicas: string[]; subtemas: { nome: string; score: number }[] }
export type IndicadorResultado = { pct: number; nivel: string; descricao: string; temas: IndicadorResultadoTema[] }
export type IndicadorAvaliacaoConsultor = { autor: string; cargo: string; data: string; notaFinal: number; analiseGeral: string; porTema: { tema: string; nota: number | null; comentario: string }[] }
export type EntrevistaAnexo = { nome: string; url: string }
export type EntrevistaRespondente = { respondente: string; cargo: string; data: string; duracao: string; formato: "presencial" | "online"; resumo: string; pontosFortes: string[]; pontosAtencao: string[]; recomendacoes: string; transcricao?: string; gravacao?: string; anexos?: EntrevistaAnexo[] }
export type Indicador = { id: number; nome: string; criacao: string; inicio: string; fim: string; status: string; respondentes: { nome: string; cargo: string; respondeu: boolean; data: string | null; score: number | null }[]; resultado?: IndicadorResultado; avaliacaoConsultor?: IndicadorAvaliacaoConsultor; entrevistas?: EntrevistaRespondente[] }

export const indicadores: Indicador[] = [
  {
    id: 1, nome: "Diagnóstico de Governança", criacao: "12/03/2025", inicio: "12/03/2025", fim: "30/06/2025", status: "concluido",
    respondentes: [
      { nome: "Carlos Souza",    cargo: "CEO",         respondeu: true,  data: "20/04/2025", score: 74 },
      { nome: "Mariana Lima",    cargo: "CFO",         respondeu: true,  data: "22/04/2025", score: 81 },
      { nome: "Roberto Farias",  cargo: "COO",         respondeu: true,  data: "25/04/2025", score: 58 },
      { nome: "Patrícia Mendes", cargo: "Conselheira", respondeu: true,  data: "27/04/2025", score: 65 },
      { nome: "André Costa",     cargo: "Diretor TI",  respondeu: true,  data: "18/04/2025", score: 69 },
    ],
    resultado: {
      pct: 69, nivel: "Efetivo",
      descricao: "A organização demonstra avanços relevantes na formalização de práticas de governança, com estruturas familiares em desenvolvimento e gestão em processo de profissionalização. Os pontos de maior atenção estão na propriedade, onde a formalização de acordos e Conselhos ainda é incipiente.",
      temas: [
        { nome: "Família", pct: 72, nivel: "Efetivo", cor: "#003D66", descricao: "A família empresária demonstra avanços na formalização de princípios e valores, com critérios de equidade em amadurecimento. O processo sucessório e os fóruns de discussão familiar ainda necessitam de estruturação formal.", caracteristicas: ["Princípios e valores reconhecidos pela família e parte dos colaboradores;","Critérios de equidade aplicados de forma crescente entre familiares e não familiares;","Processo sucessório e fóruns familiares ainda em fase inicial de formalização."], subtemas: [{ nome: "Princípios e Valores", score: 82 },{ nome: "Equidade no Tratamento", score: 65 },{ nome: "Sucessão Familiar no Negócio", score: 48 },{ nome: "Fórum Temas Familiares / Conselho de Família", score: 55 }] },
        { nome: "Gestão", pct: 61, nivel: "Efetivo", cor: "#534AB7", descricao: "A gestão opera com processos em formalização, com avanços no planejamento estratégico mas ainda dependente dos gestores-chave. Indicadores de performance e rotinas de acompanhamento de resultados estão sendo estruturados.", caracteristicas: ["Planejamento estratégico iniciado, com metas de curto prazo definidas;","Estrutura organizacional clara nos níveis superiores, com lacunas operacionais;","Adoção crescente de ferramentas gerenciais, sem integração plena."], subtemas: [{ nome: "Planejamento", score: 68 },{ nome: "Pessoas", score: 62 },{ nome: "Processos", score: 55 },{ nome: "Tecnologia", score: 45 }] },
        { nome: "Propriedade", pct: 38, nivel: "Informal", cor: "#E0860A", descricao: "A propriedade apresenta baixa formalização das estruturas de governança societária. Conselhos, acordos societários e mecanismos de controle estão em estágio inicial ou ausentes.", caracteristicas: ["Conselho de Administração ainda não instalado formalmente;","Ausência de acordo de sócios/acionistas estruturado;","Decisões societárias concentradas nos fundadores."], subtemas: [{ nome: "Conselho de Administração / Consultivo", score: 42 },{ nome: "Riscos e Compliance", score: 35 },{ nome: "Conselho de Sócios / Acionistas", score: 30 },{ nome: "Acordo de Sócios / Acionistas", score: 38 },{ nome: "Estrutura Societária", score: 40 }] },
      ],
    },
    avaliacaoConsultor: {
      autor: "Helena Costa", cargo: "Consultora", data: "15/05/2025", notaFinal: 4,
      analiseGeral: "A Plantar Agro demonstra uma maturidade de governança consistente com empresas familiares em fase de transição para maior profissionalização. Os avanços na dimensão Família são encorajadores — há clareza de valores e uma cultura de respeito mútuo entre os sócios. Na Gestão, o grande desafio está na integração dos processos e na adoção plena de ferramentas que permitam acompanhar os resultados com mais rigor. A Propriedade é a dimensão que exige maior atenção nos próximos 12 meses: a formalização de um acordo de sócios e a instalação de um Conselho, mesmo que consultivo, são passos fundamentais para proteger o patrimônio e garantir a continuidade do negócio nas próximas gerações.",
      porTema: [
        { tema: "Família", nota: 4, comentario: "A empresa tem uma base sólida em termos de valores compartilhados. O próximo passo é transformar esses valores em documentos formais — Protocolo Familiar e Acordo de Família — e criar um fórum regular para discutir temas que envolvem a relação família-empresa. A preparação dos herdeiros é um ponto a ser iniciado com urgência." },
        { tema: "Gestão", nota: 3, comentario: "Recomendo priorizar a formalização do planejamento estratégico com horizonte de 3 anos, acompanhado por indicadores mensais de resultado. A estruturação de um Comitê de Gestão com reuniões mensais formais seria um avanço significativo. A área de Tecnologia merece atenção especial: há oportunidade de ganho de eficiência com sistemas integrados." },
        { tema: "Propriedade", nota: null, comentario: "Esta é a dimensão mais crítica no momento. Recomendo iniciar pela formalização de um acordo básico entre os sócios, definindo regras de entrada e saída, critérios de distribuição de dividendos e mecanismos de resolução de conflitos. A instalação de um Conselho Consultivo com membros externos pode ser um primeiro passo viável antes de um Conselho de Administração pleno." },
      ],
    },
    entrevistas: [
      { respondente: "Carlos Souza", cargo: "CEO", data: "10/04/2025", duracao: "1h40min", formato: "presencial", resumo: "Entrevista realizada na sede da empresa em São Paulo. Carlos demonstrou profundo conhecimento do negócio e visão clara sobre os desafios de curto e médio prazo. Mostrou abertura para processos de governança, mas sinalizou preocupação com a velocidade de implementação das mudanças em relação ao ritmo operacional da empresa.", pontosFortes: ["Visão estratégica clara e alinhada com o crescimento da empresa nos próximos 5 anos;","Reconhecimento explícito da importância de separar família e empresa nas decisões de gestão;","Engajamento genuíno com o processo de diagnóstico e abertura para mudanças."], pontosAtencao: ["Centralização de decisões operacionais e estratégicas na figura do CEO;","Ausência de delegação formal para a segunda linha de gestão;","Resistência implícita à formalização de um Conselho com membros externos."], recomendacoes: "Iniciar um processo gradual de delegação estruturada, começando por definir alçadas claras por nível hierárquico. Propor a instalação de um Comitê Executivo como etapa anterior ao Conselho, para criar o hábito de decisão colegiada.", gravacao: "https://drive.google.com/file/d/exemplo-gravacao-carlos", transcricao: "https://docs.google.com/document/d/exemplo-transcricao-carlos", anexos: [{ nome: "Ata da entrevista — Carlos Souza.pdf", url: "https://drive.google.com/file/d/exemplo-ata-carlos" },{ nome: "Materiais compartilhados pelo CEO.pdf", url: "https://drive.google.com/file/d/exemplo-materiais-carlos" }] },
      { respondente: "Mariana Lima", cargo: "CFO", data: "11/04/2025", duracao: "1h15min", formato: "online", resumo: "Entrevista realizada por videoconferência. Mariana apresentou domínio técnico da área financeira e trouxe dados concretos sobre os processos atuais. Foi a respondente mais favorável à implementação de controles formais e evidenciou frustração com a falta de processos estruturados em outras áreas da empresa.", pontosFortes: ["Área financeira com maior maturidade de processos em relação às demais áreas;","Capacidade analítica e disposição para construir indicadores de performance;","Visão realista sobre os riscos patrimoniais da ausência de um acordo de sócios."], pontosAtencao: ["Pouca integração entre a área financeira e as demais áreas operacionais;","Ausência de processos de auditoria interna ou revisão periódica de controles;","Dependência de processos manuais para consolidação de informações."], recomendacoes: "Utilizar a área financeira como modelo para disseminar cultura de processos nas demais áreas. Iniciar implantação de sistema integrado de gestão (ERP), começando pelo módulo financeiro, com expansão gradual. Propor ao CEO a criação de um Comitê de Riscos.", gravacao: "https://drive.google.com/file/d/exemplo-gravacao-mariana", transcricao: "https://docs.google.com/document/d/exemplo-transcricao-mariana", anexos: [{ nome: "Ata da entrevista — Mariana Lima.pdf", url: "https://drive.google.com/file/d/exemplo-ata-mariana" }] },
      { respondente: "Roberto Farias", cargo: "COO", data: "15/04/2025", duracao: "1h25min", formato: "presencial", resumo: "Entrevista realizada na unidade de Mato Grosso. Roberto é o principal responsável pela operação e tem visão privilegiada dos desafios do dia a dia. Demonstrou preocupação com a escalabilidade dos processos operacionais e reconheceu que o crescimento recente gerou lacunas de gestão que precisam ser endereçadas.", pontosFortes: ["Profundo conhecimento operacional e capacidade de gestão em ambientes complexos;","Relacionamento sólido com equipes de campo e parceiros logísticos;","Reconhecimento claro das lacunas operacionais e disposição para mudança."], pontosAtencao: ["Ausência de manuais e procedimentos operacionais padronizados;","Alta dependência de decisões ad hoc sem registro formal;","Comunicação fragmentada entre as unidades regionais."], recomendacoes: "Priorizar a documentação dos principais processos operacionais. Implementar reuniões semanais estruturadas entre os gerentes de unidade com pauta e registro de deliberações. Criar um dashboard operacional simples com indicadores-chave de cada unidade.", anexos: [{ nome: "Ata da entrevista — Roberto Farias.pdf", url: "https://drive.google.com/file/d/exemplo-ata-roberto" },{ nome: "Diagnóstico operacional — MT.pdf", url: "https://drive.google.com/file/d/exemplo-diag-roberto" }] },
      { respondente: "Patrícia Mendes", cargo: "Conselheira", data: "17/04/2025", duracao: "55min", formato: "online", resumo: "Entrevista realizada por videoconferência. Patrícia atua como conselheira independente e trouxe perspectiva externa valiosa sobre as práticas de governança da empresa. Identificou oportunidades claras de aprimoramento e compartilhou benchmarks de empresas familiares em estágios similares de desenvolvimento.", pontosFortes: ["Perspectiva externa isenta e embasada em boas práticas de governança corporativa;","Capacidade de identificar riscos estruturais que passam despercebidos internamente;","Disposição para atuar como mediadora em eventuais conflitos entre os sócios."], pontosAtencao: ["Atuação do Conselho ainda informal, sem calendário anual e pauta estruturada;","Ausência de ata das deliberações do Conselho;","Baixo alinhamento entre os temas discutidos no Conselho e as prioridades estratégicas."], recomendacoes: "Formalizar o funcionamento do Conselho com regimento interno, calendário anual de reuniões e política de documentação. Definir um pacote de informações padrão (board pack) a ser enviado aos conselheiros antes de cada reunião. Considerar a ampliação do Conselho com mais um membro externo especializado em sucessão familiar.", gravacao: "https://drive.google.com/file/d/exemplo-gravacao-patricia", transcricao: "https://docs.google.com/document/d/exemplo-transcricao-patricia", anexos: [{ nome: "Ata da entrevista — Patrícia Mendes.pdf", url: "https://drive.google.com/file/d/exemplo-ata-patricia" },{ nome: "Benchmark Conselho — empresas familiares.pdf", url: "https://drive.google.com/file/d/exemplo-benchmark-patricia" }] },
      { respondente: "André Costa", cargo: "Diretor TI", data: "08/04/2025", duracao: "1h05min", formato: "online", resumo: "Entrevista realizada por videoconferência. André apresentou diagnóstico detalhado da infraestrutura tecnológica da empresa e destacou o gap entre as demandas de crescimento e a capacidade atual dos sistemas. Demonstrou visão estratégica para a área de TI como habilitadora de governança e transparência.", pontosFortes: ["Clareza sobre o papel estratégico da tecnologia na habilitação da governança;","Capacidade técnica para implementar soluções integradas de gestão;","Alinhamento com a agenda de transformação digital da empresa."], pontosAtencao: ["Sistemas legados fragmentados sem integração entre as áreas;","Ausência de política formal de segurança da informação e proteção de dados;","Baixo investimento histórico em infraestrutura de TI em relação ao porte da empresa."], recomendacoes: "Elaborar um plano de modernização tecnológica com priorização por impacto na governança e eficiência operacional. Iniciar imediatamente com a implementação de uma política básica de segurança da informação. Propor ao CEO um orçamento dedicado para TI como porcentagem da receita anual.", gravacao: "https://drive.google.com/file/d/exemplo-gravacao-andre", transcricao: "https://docs.google.com/document/d/exemplo-transcricao-andre", anexos: [{ nome: "Ata da entrevista — André Costa.pdf", url: "https://drive.google.com/file/d/exemplo-ata-andre" },{ nome: "Mapeamento de sistemas — TI Plantar.pdf", url: "https://drive.google.com/file/d/exemplo-sistemas-andre" }] },
    ],
  },
]

// ── Nível / maturidade ───────────────────────────────────────────────
export const NIVEIS = [
  { nome: "Elementar", min: 0,  max: 25,  cor: "#E8A0A0" },
  { nome: "Informal",  min: 25, max: 50,  cor: "#C9CDD6" },
  { nome: "Efetivo",   min: 50, max: 75,  cor: "#003D66" },
  { nome: "Avançado",  min: 75, max: 100, cor: "#A9AEBB" },
]
export function nivelFromScore(score: number) {
  return NIVEIS.find(n => score >= n.min && score <= n.max) ?? NIVEIS[0]
}

export const NIVEL_CARACTERISTICAS: Record<string, string[]> = {
  Elementar: ["Práticas de gestão, propriedade e família ainda informais e pouco documentadas;","Decisões concentradas nos sócios ou fundadores, sem fóruns estruturados;","Ausência de acordos formais entre sócios e de planejamento sucessório."],
  Informal:  ["Primeiros avanços na formalização de processos, papéis e responsabilidades;","Discussões sobre estratégia e resultados ocorrem, mas de forma pouco sistemática;","Conselhos e fóruns de família ainda em estágio inicial de estruturação."],
  Efetivo:   ["Discussão mais formal sobre a estratégia da empresa com a participação de mais pessoas;","Comitê de Gestão ou Conselho pode estar implantado;","Acordo de Sócios e de Família podem estar formalizados;"],
  Avançado:  ["Governança institucionalizada, com Conselhos atuantes e processos de melhoria contínua;","Decisões estratégicas amparadas por avaliações formais e indicadores de desempenho;","Sucessão, propriedade e relações familiares tratadas com alto grau de profissionalização."],
}

export const RECOMENDACOES_TEMA: Record<string, Record<string, string>> = {
  Elementar: { Gestão: "Priorizar a formalização mínima de planejamento, orçamento, indicadores e papéis-chave.", Propriedade: "Iniciar acordos básicos entre sócios, definindo regras de decisão, direitos e deveres.", Família: "Promover conversas estruturadas sobre valores, limites entre família e empresa e primeiros alinhamentos sobre sucessão." },
  Informal:  { Gestão: "Consolidar processos, rotinas de acompanhamento de resultados e estrutura organizacional clara.", Propriedade: "Formalizar Conselho de Sócios e fortalecer acordos societários, reduzindo interferências no dia a dia.", Família: "Avançar na formalização de um acordo de família e criar fóruns regulares para tratar temas familiares." },
  Efetivo:   { Gestão: "Aprofundar a profissionalização, fortalecer conselhos, comitês e gestão de riscos.", Propriedade: "Utilizar o Conselho de Administração como instância estratégica, com avaliações e decisões estruturadas.", Família: "Formalizar planos de sucessão, critérios meritocráticos e preparar as próximas gerações." },
  Avançado:  { Gestão: "Manter melhoria contínua, inovação, sucessão executiva e avaliação constante dos órgãos de governança.", Propriedade: "Atuar de forma estratégica e disciplinada, com foco em valor de longo prazo.", Família: "Fortalecer o Conselho de Família, educação continuada dos herdeiros e mecanismos que preservem harmonia e legado." },
}

export const SUBTEMA_TEXTOS: Record<string, { abaixo: string; acima: string }> = {
  "Planejamento": { abaixo: "A empresa pode apresentar baixa formalização do planejamento estratégico e financeiro, com atuação mais reativa e dependente dos gestores-chave. Orçamento, indicadores e acompanhamento de resultados tendem a ocorrer de maneira pouco estruturada. Também pode haver baixa previsibilidade financeira e pouca utilização de dados para tomada de decisão.", acima: "A empresa demonstra maior organização do planejamento estratégico e financeiro, com metas, indicadores e orçamento formalizados. Há acompanhamento periódico de resultados e maior utilização de informações gerenciais para tomada de decisão." },
  "Pessoas": { abaixo: "A empresa pode apresentar estrutura organizacional pouco definida, com responsabilidades e critérios de gestão de pessoas pouco formalizados. Avaliações de desempenho, políticas de remuneração e reconhecimento podem ocorrer de maneira subjetiva.", acima: "A empresa demonstra maior profissionalização da gestão de pessoas, com estrutura organizacional definida e clareza de responsabilidades. Os processos de avaliação, desenvolvimento e reconhecimento tendem a ocorrer de forma estruturada." },
  "Processos": { abaixo: "A empresa pode apresentar processos pouco padronizados e excessivamente dependentes do conhecimento individual das equipes. A ausência de fluxos e procedimentos documentados tende a gerar retrabalho, inconsistências operacionais e dificuldade de escalabilidade.", acima: "A empresa demonstra maior organização operacional, com processos mapeados, padronizados e documentados." },
  "Tecnologia": { abaixo: "A empresa pode apresentar baixa integração tecnológica e utilização limitada de sistemas gerenciais e ferramentas analíticas. Também pode haver fragilidades nas práticas de segurança da informação e dependência excessiva de controles manuais.", acima: "A empresa demonstra maior maturidade tecnológica, com utilização de sistemas integrados, ferramentas de BI e práticas mais estruturadas de segurança da informação." },
  "Conselho de Administração / Consultivo": { abaixo: "A empresa pode apresentar baixa formalização dos Conselhos e dos mecanismos de supervisão estratégica. As reuniões tendem a ocorrer sem frequência definida, preparação prévia ou registro estruturado das decisões. Também pode haver forte concentração das decisões nos sócios ou fundadores.", acima: "A empresa demonstra maior estruturação da governança estratégica, com Conselhos formalizados e reuniões organizadas. Há preparação prévia, definição de pautas, registros formais e acompanhamento das decisões." },
  "Riscos e Compliance": { abaixo: "A empresa pode apresentar baixa formalização das práticas de compliance, auditoria, ética e gestão de riscos. Políticas, controles e mecanismos de prevenção podem estar ausentes ou pouco estruturados, aumentando exposição a riscos operacionais, legais e reputacionais.", acima: "A empresa demonstra evolução na gestão de riscos e integridade corporativa, com políticas, controles e mecanismos de monitoramento mais estruturados. A presença de auditorias, canal de denúncias e práticas de compliance demonstra maior formalização dos mecanismos de controle, integridade e monitoramento." },
  "Conselho de Sócios / Acionistas": { abaixo: "A empresa pode apresentar baixa formalização dos fóruns societários, com reuniões pouco estruturadas e forte centralização das decisões. Também pode haver ausência de espaços voltados ao alinhamento e preparação das próximas gerações.", acima: "A empresa demonstra maior organização da governança societária, com fóruns de sócios e acionistas estruturados e reuniões regulares." },
  "Acordo de Sócios / Acionistas": { abaixo: "A empresa pode apresentar fragilidades na formalização das regras societárias e dos critérios que disciplinam a relação entre os sócios. Questões relacionadas à entrada, saída, transferência de participações e distribuição de resultados podem não estar claramente definidas.", acima: "A empresa demonstra maior maturidade na formalização das relações societárias, com regras mais claras para funcionamento da sociedade e proteção dos interesses dos sócios." },
  "Estrutura Societária": { abaixo: "A empresa pode apresentar estrutura societária pouco alinhada aos objetivos estratégicos, patrimoniais e tributários. Também pode haver baixa separação entre patrimônio pessoal e empresarial, aumentando riscos patrimoniais e sucessórios.", acima: "A empresa demonstra maior organização societária e patrimonial, com estrutura alinhada aos objetivos estratégicos e sucessórios. A utilização de holdings e mecanismos de separação patrimonial indica maior organização patrimonial e societária." },
  "Princípios e Valores": { abaixo: "A empresa pode não possuir princípios e valores claramente definidos ou formalizados. Quando existentes, podem estar pouco disseminados entre os familiares, gestores e colaboradores, com baixa presença nas práticas, comportamentos e decisões do dia a dia.", acima: "A empresa possui princípios e valores definidos e conhecidos pelos membros da família empresária, gestores e colaboradores. Esses valores podem estar formalizados em documentos institucionais e presentes nas práticas, comportamentos e decisões da organização." },
  "Sucessão Familiar no Negócio": { abaixo: "A empresa pode apresentar baixa formalização do processo sucessório, sem critérios claros para preparação e escolha de sucessores. Questões relacionadas à sucessão tendem a ocorrer de maneira pouco estruturada, aumentando riscos de insegurança e conflitos familiares.", acima: "A empresa demonstra maior preparação para continuidade geracional, com critérios mais claros para desenvolvimento e sucessão das futuras lideranças. A existência de acordos e planos sucessórios demonstra maior formalização dos critérios de sucessão e preparação das futuras lideranças." },
  "Equidade no Tratamento": { abaixo: "A empresa pode apresentar dificuldades na aplicação uniforme de critérios entre familiares e não familiares. Também pode haver maior tolerância a privilégios, baixa responsabilização e fragilidade na percepção de meritocracia.", acima: "A empresa demonstra maior compromisso com princípios de equidade, meritocracia e responsabilização. Os critérios de avaliação e tratamento tendem a ser aplicados de forma mais uniforme entre familiares e não familiares." },
  "Fórum Temas Familiares / Conselho de Família": { abaixo: "A empresa pode apresentar ausência de fóruns estruturados para discussão de temas familiares e societários. Questões familiares e empresariais tendem a se misturar, aumentando riscos de conflitos e desalinhamentos.", acima: "A empresa demonstra maior organização da governança familiar, com fóruns específicos para discussão de temas da família empresária. Os temas familiares, societários e empresariais tendem a ser tratados em ambientes mais específicos e estruturados." },
}

export const ESCALA_PADRAO = ["Não é feito", "É feito informalmente", "É feito formalmente", "É documentado e divulgado"]
export const PERGUNTAS = [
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

export function gerarRespostas(score: number) {
  return PERGUNTAS.map((p, i) => {
    const base = (score / 100) * 3
    const variacao = ((i * 13 + score) % 5) - 2
    let idx = Math.round(base + variacao * 0.4)
    idx = Math.max(0, Math.min(3, idx))
    return { ...p, opcoes: ESCALA_PADRAO, selecionada: idx }
  })
}

// ── Documentos do projeto ─────────────────────────────────────────────
export type DocArquivo = { id: string; nome: string; tamanho: string; data: string }
export type DocPasta   = { id: string; nome: string; cor: string; arquivos: DocArquivo[] }

export const PASTAS_INICIAIS: DocPasta[] = [
  { id: "contrato",     nome: "Contrato",                cor: "#534AB7", arquivos: [{ id: "c1", nome: "Contrato de Consultoria.pdf",  tamanho: "2.4 MB", data: "10/01/2025" }] },
  { id: "docs_cliente", nome: "Documentos do cliente",   cor: "#003D66", arquivos: [] },
  { id: "atas",         nome: "Atas",                    cor: "#0F6E56", arquivos: [{ id: "a1", nome: "Ata Reunião Kickoff.docx", tamanho: "0.5 MB", data: "11/01/2025" },{ id: "a2", nome: "Ata – Alinhamento Fase 2.docx", tamanho: "0.4 MB", data: "15/05/2025" }] },
  { id: "entrevistas",  nome: "Entrevistas",             cor: "#C2410C", arquivos: [] },
  { id: "docs_analise", nome: "Documentos para análise", cor: "#6B21A8", arquivos: [{ id: "d1", nome: "Relatório Diagnóstico Q1.pdf", tamanho: "5.1 MB", data: "02/04/2025" },{ id: "d2", nome: "Plano de Ação 2025.xlsx", tamanho: "1.8 MB", data: "15/04/2025" }] },
  { id: "pdi",          nome: "PDI",                     cor: "#0369A1", arquivos: [] },
]
export const documentos: { nome: string; tamanho: string; data: string }[] = []

// ── Usuários ──────────────────────────────────────────────────────────
export type UsuarioProjeto = { nome: string; cargo: string; email: string; whatsapp: string }
export const usuariosIniciais: UsuarioProjeto[] = [
  { nome: "Carlos Souza",    cargo: "CEO",         email: "carlos@empresa.com",   whatsapp: "(11) 97777-2001" },
  { nome: "Mariana Lima",    cargo: "CFO",         email: "mariana@empresa.com",  whatsapp: "(11) 97777-2002" },
  { nome: "Roberto Farias",  cargo: "COO",         email: "roberto@empresa.com",  whatsapp: "(11) 97777-2003" },
  { nome: "Patrícia Mendes", cargo: "Conselheira", email: "patricia@empresa.com", whatsapp: "(11) 97777-2004" },
  { nome: "André Costa",     cargo: "Diretor TI",  email: "andre@empresa.com",    whatsapp: "(11) 97777-2005" },
]

// ── Hierarquia: Módulo → Produto → Atividade ────────────────────────────
export type AtividadeModulo = {
  id: string
  nome: string
  status: "pendente" | "andamento" | "concluido" | "atrasada"
  responsavel: string
  prazo: string
  descricao?: string
}

export type Produto = {
  id: string
  nome: string
  tipo: "assinatura" | "ata" | "documento" | "atividade"
  status: "pendente" | "em_andamento" | "concluido"
  progresso: number
  atividades: AtividadeModulo[]
}

export type Modulo = {
  id: string
  nome: string
  descricao: string
  faseNum: number        // matches KanbanPlano faseNum (used for card filtering)
  status: "pendente" | "em_andamento" | "concluido"
  progresso: number
  opcional?: boolean     // módulo pode ser contratado separadamente
  produtos: Produto[]   // regra: sempre ao menos 1 produto por módulo
}

export const MODULOS_POR_PROJETO: Record<string, Modulo[]> = {
  "gov-corporativa": [
    {
      id: "gc-m1", nome: "Diagnóstico de Governança", faseNum: 1,
      descricao: "Mapeamento do cenário atual, entrevistas e análise de maturidade de governança",
      status: "concluido", progresso: 100,
      produtos: [
        {
          id: "gc-m1-p1", nome: "Relatório de Entrevistas em Profundidade",
          tipo: "documento", status: "concluido", progresso: 100,
          atividades: [
            { id: "a1", nome: "Realizar entrevistas com sócios", status: "concluido", responsavel: "Helena Costa", prazo: "15/03/2026" },
            { id: "a2", nome: "Consolidar e analisar respostas", status: "concluido", responsavel: "Helena Costa", prazo: "30/03/2026" },
          ],
        },
        {
          id: "gc-m1-p2", nome: "Ata de Alinhamento e Customização",
          tipo: "ata", status: "concluido", progresso: 100,
          atividades: [
            { id: "a3", nome: "Reunião de kickoff com sócios", status: "concluido", responsavel: "Carlos Plantar", prazo: "05/03/2026" },
          ],
        },
        {
          id: "gc-m1-p3", nome: "Indicador de Governança Corporativa",
          tipo: "documento", status: "concluido", progresso: 100,
          atividades: [
            { id: "a4", nome: "Enviar questionário de diagnóstico", status: "concluido", responsavel: "Carlos Plantar", prazo: "10/03/2026" },
            { id: "a5", nome: "Analisar e interpretar resultados", status: "concluido", responsavel: "Helena Costa", prazo: "20/03/2026" },
          ],
        },
      ],
    },
    {
      id: "gc-m2", nome: "Plano Diretor (PDGC)", faseNum: 2,
      descricao: "Elaboração do Plano Diretor de Governança Corporativa com diretrizes e estrutura",
      status: "em_andamento", progresso: 60,
      produtos: [
        {
          id: "gc-m2-p1", nome: "PDGC — Protocolo de Governança",
          tipo: "assinatura", status: "em_andamento", progresso: 80,
          atividades: [
            { id: "a6", nome: "Elaborar minuta do PDGC", status: "concluido", responsavel: "Helena Costa", prazo: "10/05/2026" },
            { id: "a7", nome: "Revisão com os sócios", status: "concluido", responsavel: "Carlos Plantar", prazo: "20/05/2026" },
            { id: "a8", nome: "Coleta de assinaturas", status: "andamento", responsavel: "Carlos Plantar", prazo: "30/06/2026" },
          ],
        },
        {
          id: "gc-m2-p2", nome: "Ata de Apresentação do Regimento",
          tipo: "ata", status: "em_andamento", progresso: 40,
          atividades: [
            { id: "a9", nome: "Preparar pauta da reunião", status: "concluido", responsavel: "Helena Costa", prazo: "05/06/2026" },
            { id: "a10", nome: "Realizar reunião de apresentação", status: "andamento", responsavel: "Carlos Plantar", prazo: "20/06/2026" },
          ],
        },
      ],
    },
    {
      id: "gc-m3", nome: "Órgãos de Governança", faseNum: 3,
      descricao: "Estruturação dos conselhos: Sócios, Consultivo, CAD e Comitê de Gestão",
      status: "pendente", progresso: 0, opcional: true,
      produtos: [
        {
          id: "gc-m3-p1", nome: "Ata de Análise do Conselho de Administração",
          tipo: "ata", status: "pendente", progresso: 0,
          atividades: [
            { id: "a11", nome: "Reunião de análise do CAD", status: "pendente", responsavel: "Helena Costa", prazo: "15/07/2026" },
          ],
        },
        {
          id: "gc-m3-p2", nome: "Indicadores de Performance do Conselho",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "a12", nome: "Definir KPIs do conselho", status: "pendente", responsavel: "Helena Costa", prazo: "30/07/2026" },
            { id: "a13", nome: "Validar com o presidente do conselho", status: "pendente", responsavel: "Carlos Plantar", prazo: "10/08/2026" },
          ],
        },
      ],
    },
    {
      id: "gc-m4", nome: "Avaliação de Desempenho", faseNum: 4,
      descricao: "Assessment dos herdeiros e sucessores, PDI e acompanhamento de desenvolvimento",
      status: "pendente", progresso: 0, opcional: true,
      produtos: [
        {
          id: "gc-m4-p1", nome: "Assessment dos Herdeiros e Sucessores",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "a14", nome: "Aplicar assessment individual", status: "pendente", responsavel: "Helena Costa", prazo: "01/08/2026" },
          ],
        },
        {
          id: "gc-m4-p2", nome: "PDI — Plano de Desenvolvimento Individual",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "a15", nome: "Elaborar PDI por sucessor", status: "pendente", responsavel: "Helena Costa", prazo: "20/08/2026" },
          ],
        },
      ],
    },
    {
      id: "gc-m5", nome: "Guias e Orientações", faseNum: 5,
      descricao: "Acompanhamento do conselho, atas recorrentes e relatórios de performance",
      status: "pendente", progresso: 0, opcional: true,
      produtos: [
        {
          id: "gc-m5-p1", nome: "Atas das Reuniões do Conselho",
          tipo: "ata", status: "pendente", progresso: 0,
          atividades: [
            { id: "a16", nome: "Secretariar reuniões mensais", status: "pendente", responsavel: "Helena Costa", prazo: "Recorrente" },
          ],
        },
        {
          id: "gc-m5-p2", nome: "Relatório de Performance e Metas",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "a17", nome: "Elaborar relatório semestral", status: "pendente", responsavel: "Helena Costa", prazo: "31/12/2026" },
          ],
        },
      ],
    },
  ],
  "gov-familiar": [
    {
      id: "gf-m1", nome: "Diagnóstico Familiar", faseNum: 1,
      descricao: "Mapeamento do cenário familiar, dinâmicas e desafios da família empresária",
      status: "concluido", progresso: 100,
      produtos: [
        {
          id: "gf-m1-p1", nome: "Indicador de Governança Familiar",
          tipo: "documento", status: "concluido", progresso: 100,
          atividades: [
            { id: "b1", nome: "Enviar questionário para família", status: "concluido", responsavel: "Carlos Plantar", prazo: "15/03/2026" },
            { id: "b2", nome: "Analisar resultados familiares", status: "concluido", responsavel: "Helena Costa", prazo: "30/03/2026" },
          ],
        },
        {
          id: "gf-m1-p2", nome: "Relatório de Entrevistas Familiares",
          tipo: "documento", status: "concluido", progresso: 100,
          atividades: [
            { id: "b3", nome: "Entrevistas individuais com membros", status: "concluido", responsavel: "Helena Costa", prazo: "25/03/2026" },
          ],
        },
      ],
    },
    {
      id: "gf-m2", nome: "Plano Diretor (PDGF)", faseNum: 2,
      descricao: "Protocolo Familiar com regras de convivência, tomada de decisão e propriedade",
      status: "em_andamento", progresso: 35,
      produtos: [
        {
          id: "gf-m2-p1", nome: "PDGF — Protocolo Familiar",
          tipo: "assinatura", status: "em_andamento", progresso: 35,
          atividades: [
            { id: "b4", nome: "Elaborar minuta do protocolo", status: "andamento", responsavel: "Helena Costa", prazo: "30/06/2026" },
            { id: "b5", nome: "Validar com membros da família", status: "pendente", responsavel: "Carlos Plantar", prazo: "15/07/2026" },
            { id: "b6", nome: "Assinar protocolo", status: "pendente", responsavel: "Carlos Plantar", prazo: "30/07/2026" },
          ],
        },
      ],
    },
    {
      id: "gf-m3", nome: "Órgãos de Governança Familiar", faseNum: 3,
      descricao: "Conselho de Família, Conselho de Herdeiros e modelo de reuniões",
      status: "pendente", progresso: 0, opcional: true,
      produtos: [
        {
          id: "gf-m3-p1", nome: "Ata de Criação do Conselho de Família",
          tipo: "ata", status: "pendente", progresso: 0,
          atividades: [
            { id: "b7", nome: "Reunião de constituição do Conselho de Família", status: "pendente", responsavel: "Helena Costa", prazo: "01/08/2026" },
            { id: "b8", nome: "Definir regimento do conselho", status: "pendente", responsavel: "Helena Costa", prazo: "15/08/2026" },
          ],
        },
        {
          id: "gf-m3-p2", nome: "Regimento do Conselho de Herdeiros",
          tipo: "assinatura", status: "pendente", progresso: 0,
          atividades: [
            { id: "b9", nome: "Elaborar regimento", status: "pendente", responsavel: "Helena Costa", prazo: "20/08/2026" },
            { id: "b10", nome: "Coletar assinaturas dos herdeiros", status: "pendente", responsavel: "Carlos Plantar", prazo: "30/08/2026" },
          ],
        },
      ],
    },
    {
      id: "gf-m4", nome: "Family Office", faseNum: 4,
      descricao: "Estruturação da gestão patrimonial familiar e Family Office",
      status: "pendente", progresso: 0, opcional: true,
      produtos: [
        {
          id: "gf-m4-p1", nome: "Diagnóstico Patrimonial",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "b11", nome: "Mapear ativos familiares", status: "pendente", responsavel: "Helena Costa", prazo: "01/09/2026" },
          ],
        },
        {
          id: "gf-m4-p2", nome: "Estrutura do Family Office",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "b12", nome: "Definir modelo de gestão patrimonial", status: "pendente", responsavel: "Helena Costa", prazo: "30/09/2026" },
          ],
        },
      ],
    },
    {
      id: "gf-m5", nome: "Guias e Orientações", faseNum: 5,
      descricao: "Guias de governança familiar e orientações para os conselhos",
      status: "pendente", progresso: 0, opcional: true,
      produtos: [
        {
          id: "gf-m5-p1", nome: "Atas do Conselho de Família",
          tipo: "ata", status: "pendente", progresso: 0,
          atividades: [
            { id: "b13", nome: "Secretariar reuniões bimestrais do conselho", status: "pendente", responsavel: "Helena Costa", prazo: "Recorrente" },
          ],
        },
        {
          id: "gf-m5-p2", nome: "Guia de Governança Familiar",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "b14", nome: "Elaborar guia de boas práticas", status: "pendente", responsavel: "Helena Costa", prazo: "31/12/2026" },
          ],
        },
      ],
    },
  ],
  "programa-sucessao": [
    {
      id: "ps-m1", nome: "Diagnóstico de Maturidade", faseNum: 1,
      descricao: "Avaliação do estágio de prontidão sucessória da organização e dos sucessores",
      status: "em_andamento", progresso: 20,
      produtos: [
        {
          id: "ps-m1-p1", nome: "Indicador de Maturidade de Sucessão",
          tipo: "documento", status: "em_andamento", progresso: 20,
          atividades: [
            { id: "c1", nome: "Enviar indicador de prontidão", status: "andamento", responsavel: "Carlos Plantar", prazo: "15/07/2026" },
            { id: "c2", nome: "Analisar resultados e recomendar", status: "pendente", responsavel: "Helena Costa", prazo: "30/07/2026" },
          ],
        },
      ],
    },
    {
      id: "ps-m2", nome: "Assessment & PDI", faseNum: 2,
      descricao: "Assessment individual dos sucessores e elaboração dos PDIs",
      status: "pendente", progresso: 0,
      produtos: [
        {
          id: "ps-m2-p1", nome: "Assessment Individual dos Sucessores",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "c3", nome: "Aplicar assessment por sucessor", status: "pendente", responsavel: "Helena Costa", prazo: "01/08/2026" },
          ],
        },
        {
          id: "ps-m2-p2", nome: "PDI — Plano de Desenvolvimento Individual",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "c4", nome: "Elaborar PDI individualizado", status: "pendente", responsavel: "Helena Costa", prazo: "30/08/2026" },
          ],
        },
      ],
    },
    {
      id: "ps-m3", nome: "Desenvolvimento de Lideranças", faseNum: 3,
      descricao: "Acompanhamento do desenvolvimento e evolução dos sucessores",
      status: "pendente", progresso: 0, opcional: true,
      produtos: [
        {
          id: "ps-m3-p1", nome: "Relatório de Acompanhamento de Desenvolvimento",
          tipo: "documento", status: "pendente", progresso: 0,
          atividades: [
            { id: "c5", nome: "Reunião trimestral de acompanhamento", status: "pendente", responsavel: "Helena Costa", prazo: "Recorrente" },
            { id: "c6", nome: "Avaliar evolução vs. metas do PDI", status: "pendente", responsavel: "Helena Costa", prazo: "31/12/2026" },
          ],
        },
        {
          id: "ps-m3-p2", nome: "Ata de Revisão do PDI",
          tipo: "ata", status: "pendente", progresso: 0,
          atividades: [
            { id: "c7", nome: "Revisar e atualizar PDI semestralmente", status: "pendente", responsavel: "Carlos Plantar", prazo: "Recorrente" },
          ],
        },
      ],
    },
  ],
}

// ── Helpers ────────────────────────────────────────────────────────────
export const statusBar     = (s: string) => s === "concluido" ? "bg-[#639922]" : s === "andamento" ? "bg-primary" : "bg-border"
export const statusLabel   = (s: string) => s === "concluido" ? "Concluído" : s === "andamento" ? "Em andamento" : "Pendente"
export const statusVariant = (s: string): "green" | "default" | "gray" => s === "concluido" ? "green" : s === "andamento" ? "default" : "gray"
export const initials      = (nome: string) => nome.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()
