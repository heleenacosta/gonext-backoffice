import type { Notificacao } from "@/components/notifications/notification-bell"

export const BACKOFFICE_NOTIFICACOES: Notificacao[] = [
  {
    id: 1, tipo: "formulario",
    titulo: "Questionário respondido",
    desc: "Carlos Mendes (Plantar Agro) respondeu o Questionário de Maturidade — Gestão",
    href: "/empresas/1", naoLida: true, quando: "Hoje, 10:32",
  },
  {
    id: 2, tipo: "documento",
    titulo: "Documento assinado",
    desc: "Família Bezerra assinou o PDGC — Protocolo Geral de Governança",
    href: "/empresas/8", naoLida: true, quando: "Hoje, 08:15",
  },
  {
    id: 3, tipo: "formulario",
    titulo: "Indicador concluído",
    desc: "Casa China Comércio finalizou o Indicador de ESG — todas as respostas enviadas",
    href: "/empresas/7", naoLida: false, quando: "Ontem, 17:48",
  },
  {
    id: 4, tipo: "atualizacao",
    titulo: "Assessment enviado",
    desc: "Grupo Tavares concluiu o Assessment de Governança — aguardando análise",
    href: "/empresas/9", naoLida: false, quando: "15/06/2026",
  },
]
