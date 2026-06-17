"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  LayoutDashboard,
  FolderLock,
  CalendarDays,
  Users,
  FileText,
  Bell,
  MessageSquare,
  BarChart3,
  Settings,
  BookOpen,
  Network,
} from "lucide-react"
import { cn } from "@/lib/utils"

// Prefixo base de todas as rotas do módulo família
const BASE = "/familia"

const navMain = [
  { title: "Visão Geral",        icon: LayoutDashboard, to: BASE },
  { title: "Reuniões",           icon: CalendarDays,    to: `${BASE}/reunioes` },
  { title: "Documentos",         icon: FolderLock,      to: `${BASE}/documentos` },
  { title: "Membros",            icon: Users,           to: `${BASE}/membros` },
  { title: "Atas e Deliberações",icon: FileText,        to: `${BASE}/atas` },
  { title: "Comunicados",        icon: MessageSquare,   to: `${BASE}/comunicados` },
]

const navTools = [
  { title: "Relatórios",         icon: BarChart3,       to: `${BASE}/relatorios` },
  { title: "Árvore Genealógica", icon: Network,         to: `${BASE}/arvore-genealogica` },
]

const navPessoal = [
  { title: "Meu PDI",            icon: BookOpen,        to: `${BASE}/pdi` },
  { title: "Notificações",       icon: Bell,            to: `${BASE}/notificacoes` },
  { title: "Configurações",      icon: Settings,        to: `${BASE}/configuracoes` },
]

function NavGroup({ items }: { items: typeof navMain }) {
  const pathname = usePathname()
  return (
    <SidebarMenu>
      {items.map((item) => {
        const isActive = item.to === BASE
          ? pathname === BASE
          : pathname.startsWith(item.to)
        return (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton isActive={isActive} asChild>
              <Link href={item.to} className="flex items-center gap-2">
                <item.icon className={cn("h-4 w-4", !isActive && "opacity-50")} />
                <span className="text-sm">{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}

export function AppSidebarFamilia() {
  return (
    <Sidebar>
      <SidebarHeader className="px-5 py-5 border-b border-sidebar-border">
        <div className="leading-tight">
          <img
            src="/gonext-logo-branco.png"
            alt="GoNext"
            className="h-5 w-auto object-contain"
          />
          <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-sidebar-foreground/40">
            Gestão da Governança
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <NavGroup items={navMain} />
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/30 px-2 mb-1">
            Ferramentas
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <NavGroup items={navTools} />
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/30 px-2 mb-1">
            Pessoal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <NavGroup items={navPessoal} />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-4 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-[10px] font-semibold">
              EV
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-[13px] text-sidebar-foreground leading-tight">
              Eduardo Vianello Neto
            </p>
            <p className="text-[10px] text-sidebar-foreground/40 leading-tight">
              Presidente do Conselho
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
