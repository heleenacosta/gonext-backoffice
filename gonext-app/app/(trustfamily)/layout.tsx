"use client"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppSidebarFamilia } from "@/components/layout/app-sidebar-familia"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { usePathname } from "next/navigation"

const pageTitles: Record<string, string> = {
  "/familia":                    "Visão Geral",
  "/familia/reunioes":           "Reuniões de Conselho",
  "/familia/documentos":         "Cofre de Documentos",
  "/familia/membros":            "Membros",
  "/familia/atas":               "Atas e Deliberações",
  "/familia/comunicados":        "Comunicados",
  "/familia/relatorios":         "Relatórios",
  "/familia/notificacoes":       "Notificações",
  "/familia/configuracoes":      "Configurações",
  "/familia/pdi":                "Plano de Desenvolvimento",
  "/familia/arvore-genealogica": "Árvore Genealógica",
}

function tituloRota(path: string) {
  if (path.startsWith("/familia/perfil/")) return "Perfil do Membro"
  return pageTitles[path] ?? "Gestão da Governança"
}

export default function TrustFamilyLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const title = tituloRota(pathname)

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebarFamilia />
        <SidebarInset>
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-5">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <span className="text-sm text-muted-foreground">{title}</span>
          </header>
          <main className="flex-1 overflow-auto px-8 py-10">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
