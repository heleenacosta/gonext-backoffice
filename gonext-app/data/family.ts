export type FamilyTipo = "Conselho" | "Família" | "Falecido" | "Cônjuge"

export interface FamilyActivity {
  tipo: "reuniao" | "documento" | "deliberacao" | "comunicado" | "marco"
  texto: string
  quando: string
}

export interface FamilyMember {
  id: string
  nome: string
  papel: string
  tipo: FamilyTipo
  geracao: string
  geracaoLabel: string
  nascimento: string
  falecimento?: string
  email?: string
  local: string
  vinculo: string
  resumo: string
  atividade: FamilyActivity[]
  proximoCompromisso?: { titulo: string; data: string }
  ultimaInteracao?: string
  atual?: boolean
}

export const family: Record<string, FamilyMember> = {
  eduardo: {
    id: "eduardo",
    nome: "Eduardo Vianello Neto",
    papel: "Presidente do Conselho",
    tipo: "Conselho",
    geracao: "3ª",
    geracaoLabel: "Geração no comando",
    nascimento: "1974",
    email: "eduardo@vianello.com.br",
    local: "São Paulo, SP",
    vinculo: "Neto do fundador",
    atual: true,
    resumo:
      "Eduardo preside o Conselho de Administração desde 2018. Conduz a sucessão formal da 3ª para a 4ª geração e lidera as decisões estratégicas do grupo, com foco na integração da LogVia e na Academia de Herdeiros.",
    ultimaInteracao: "há 2 horas",
    proximoCompromisso: { titulo: "Reunião Ordinária do Conselho", data: "3 jun, 14h00" },
    atividade: [
      { tipo: "comunicado", texto: "publicou a convocação da RO de Junho", quando: "há 2 dias" },
      { tipo: "documento", texto: "assinou o PDGC 2026-2028", quando: "há 4 dias" },
      { tipo: "reuniao", texto: "presidiu a Reunião Ordinária de Maio", quando: "há 8 dias" },
    ],
  },
  mariana: {
    id: "mariana",
    nome: "Mariana Vianello Costa",
    papel: "Conselheira",
    tipo: "Conselho",
    geracao: "3ª",
    geracaoLabel: "Geração no comando",
    nascimento: "1977",
    email: "mariana@vianello.com.br",
    local: "São Paulo, SP",
    vinculo: "Neta do fundador",
    resumo:
      "Mariana lidera o Comitê de Sucessão e responde pela frente de desenvolvimento de herdeiros. É a principal articuladora do programa Academia de Herdeiros para a 4ª geração.",
    ultimaInteracao: "há 1 dia",
    proximoCompromisso: { titulo: "Comitê de Sucessão", data: "9 jul, 14h00" },
    atividade: [
      { tipo: "deliberacao", texto: "assumiu a deliberação da Academia de Herdeiros", quando: "há 5 dias" },
      { tipo: "reuniao", texto: "participou da Reunião Ordinária de Maio", quando: "há 8 dias" },
    ],
  },
  rafael: {
    id: "rafael",
    nome: "Rafael Vianello",
    papel: "Conselheiro",
    tipo: "Conselho",
    geracao: "3ª",
    geracaoLabel: "Geração no comando",
    nascimento: "1980",
    email: "rafael@vianello.com.br",
    local: "Curitiba, PR",
    vinculo: "Neto do fundador",
    resumo:
      "Rafael acompanha a operação do agronegócio e representa a visão operacional no Conselho. Atua na ponte entre a gestão executiva e as deliberações estratégicas.",
    ultimaInteracao: "há 3 dias",
    proximoCompromisso: { titulo: "Comitê de Gestão", data: "11 jun, 10h00" },
    atividade: [
      { tipo: "reuniao", texto: "participou da Reunião Ordinária de Maio", quando: "há 8 dias" },
      { tipo: "documento", texto: "revisou o Orçamento 2026", quando: "há 20 dias" },
    ],
  },
  fernanda: {
    id: "fernanda",
    nome: "Fernanda Vianello Assis",
    papel: "Acionista",
    tipo: "Família",
    geracao: "3ª",
    geracaoLabel: "Geração no comando",
    nascimento: "1982",
    email: "fernanda@vianello.com.br",
    local: "Florianópolis, SC",
    vinculo: "Neta do fundador (ramo Roberto)",
    resumo:
      "Fernanda representa o ramo de Roberto Vianello como acionista. Não atua na gestão, mas participa das assembleias e acompanha a Política de Dividendos.",
    ultimaInteracao: "há 12 dias",
    atividade: [
      { tipo: "documento", texto: "acessou a Política de Dividendos 2026", quando: "há 12 dias" },
    ],
  },
  marco: {
    id: "marco",
    nome: "Marco Vianello",
    papel: "Ex-CEO e fundador do Conselho",
    tipo: "Falecido",
    geracao: "2ª",
    geracaoLabel: "Sucessores diretos",
    nascimento: "1948",
    falecimento: "2018",
    local: "São Paulo, SP",
    vinculo: "Filho do fundador",
    resumo:
      "Marco assumiu a empresa em 1991 e a transformou em grupo, diversificando para o agronegócio. Fundou o Conselho de Administração em 2010 e estruturou a governança que vigora até hoje.",
    atividade: [
      { tipo: "marco", texto: "fundou o Conselho de Administração", quando: "2010" },
      { tipo: "marco", texto: "liderou a diversificação para o agronegócio", quando: "1994" },
    ],
  },
  lucia: {
    id: "lucia",
    nome: "Lucia Martins Vianello",
    papel: "Matriarca",
    tipo: "Cônjuge",
    geracao: "2ª",
    geracaoLabel: "Sucessores diretos",
    nascimento: "1951",
    local: "São Paulo, SP",
    vinculo: "Viúva de Marco Vianello",
    resumo:
      "Lucia é a matriarca da família e guardiã dos valores definidos pelos fundadores. Tem assento honorário no Conselho de Família e voz consultiva nas decisões sucessórias.",
    ultimaInteracao: "há 30 dias",
    atividade: [
      { tipo: "comunicado", texto: "participou do Conselho de Família", quando: "há 30 dias" },
    ],
  },
  roberto: {
    id: "roberto",
    nome: "Roberto Vianello",
    papel: "Acionista não atuante",
    tipo: "Família",
    geracao: "2ª",
    geracaoLabel: "Sucessores diretos",
    nascimento: "1953",
    email: "roberto@vianello.com.br",
    local: "Balneário Camboriú, SC",
    vinculo: "Filho do fundador",
    resumo:
      "Roberto é irmão de Marco e representa o segundo ramo familiar. Acionista não atuante, acompanha os resultados e a distribuição de dividendos por meio das assembleias.",
    ultimaInteracao: "há 18 dias",
    atividade: [
      { tipo: "documento", texto: "acessou o Relatório de Resultados Q1", quando: "há 18 dias" },
    ],
  },
  giuseppe: {
    id: "giuseppe",
    nome: "Giuseppe Vianello",
    papel: "Fundador",
    tipo: "Falecido",
    geracao: "1ª",
    geracaoLabel: "Fundadores",
    nascimento: "1921",
    falecimento: "1991",
    local: "São Paulo, SP",
    vinculo: "Fundador",
    resumo:
      "Giuseppe fundou a Vianello Transportes em 1962. Imigrante italiano, definiu os valores de longo prazo e o compromisso com a continuidade familiar que orientam o grupo até hoje.",
    atividade: [
      { tipo: "marco", texto: "fundou a Vianello Transportes", quando: "1962" },
    ],
  },
  rosa: {
    id: "rosa",
    nome: "Rosa Benedetti Vianello",
    papel: "Cofundadora",
    tipo: "Falecido",
    geracao: "1ª",
    geracaoLabel: "Fundadores",
    nascimento: "1925",
    falecimento: "2003",
    local: "São Paulo, SP",
    vinculo: "Esposa do fundador",
    resumo:
      "Rosa foi cofundadora e cuidou da gestão administrativa nos primeiros anos. É referência dos valores familiares preservados na primeira geração.",
    atividade: [
      { tipo: "marco", texto: "cofundou a Vianello Transportes", quando: "1962" },
    ],
  },
  nicolas: {
    id: "nicolas",
    nome: "Nicolas Vianello",
    papel: "Conselho de Herdeiros",
    tipo: "Família",
    geracao: "4ª",
    geracaoLabel: "Herdeiros em formação",
    nascimento: "2001",
    email: "nicolas@vianello.com.br",
    local: "São Paulo, SP",
    vinculo: "Bisneto do fundador (filho de Eduardo)",
    resumo:
      "Nicolas é o primeiro da 4ª geração a integrar o Conselho de Herdeiros. Está em formação pela Academia de Herdeiros, preparando-se para futuros papéis na governança.",
    ultimaInteracao: "há 6 dias",
    proximoCompromisso: { titulo: "Academia de Herdeiros, módulo 3", data: "20 jun, 09h00" },
    atividade: [
      { tipo: "marco", texto: "ingressou no Conselho de Herdeiros", quando: "há 90 dias" },
      { tipo: "comunicado", texto: "concluiu o módulo 2 da Academia", quando: "há 30 dias" },
    ],
  },
  valentina: {
    id: "valentina",
    nome: "Valentina Vianello Costa",
    papel: "Herdeira",
    tipo: "Família",
    geracao: "4ª",
    geracaoLabel: "Herdeiros em formação",
    nascimento: "2003",
    local: "São Paulo, SP",
    vinculo: "Bisneta do fundador (filha de Mariana)",
    resumo:
      "Valentina integra a 4ª geração e participa das atividades de formação da Academia de Herdeiros, ainda sem papel formal na governança.",
    atividade: [
      { tipo: "comunicado", texto: "iniciou a Academia de Herdeiros", quando: "há 45 dias" },
    ],
  },
  gabriel: {
    id: "gabriel",
    nome: "Gabriel Vianello",
    papel: "Herdeiro",
    tipo: "Família",
    geracao: "4ª",
    geracaoLabel: "Herdeiros em formação",
    nascimento: "2005",
    local: "Curitiba, PR",
    vinculo: "Bisneto do fundador (filho de Rafael)",
    resumo:
      "Gabriel é parte da 4ª geração. Ainda na fase inicial de envolvimento familiar, acompanha encontros do Conselho de Família.",
    atividade: [],
  },
  isabela: {
    id: "isabela",
    nome: "Isabela Vianello Assis",
    papel: "Herdeira",
    tipo: "Família",
    geracao: "4ª",
    geracaoLabel: "Herdeiros em formação",
    nascimento: "2008",
    local: "Florianópolis, SC",
    vinculo: "Bisneta do fundador (filha de Fernanda)",
    resumo:
      "Isabela é a mais jovem da 4ª geração registrada. Ainda menor de idade, consta na árvore para fins de planejamento sucessório de longo prazo.",
    atividade: [],
  },
}

export const getMember = (id: string): FamilyMember | undefined => family[id]
