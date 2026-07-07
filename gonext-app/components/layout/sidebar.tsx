"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Building2, FileText, Users, LogOut, Layers } from "lucide-react"
import { cn } from "@/lib/utils"
import { ViewSwitcher } from "@/components/layout/view-switcher"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard",       href: "/dashboard",       section: "dashboard"       },
  { icon: Building2,       label: "Empresas",         href: "/empresas",        section: "empresas"        },
  { icon: FileText,        label: "Indicadores",      href: "/indicadores",     section: "indicadores"     },
  { icon: Layers,          label: "Templates",        href: "/templates",       section: "templates"       },
  { icon: Users,           label: "Operadores",       href: "/operadores",      section: "operadores"      },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-52 h-screen bg-white border-r border-border flex flex-col py-4 shrink-0">

      {/* Logo */}
      <Link href="/dashboard" className="flex items-center gap-2.5 px-5 mb-6 group">
        <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-[#003D66] group-hover:bg-[#005C99] transition-colors">
          <span className="text-white text-[11px] font-bold">GN</span>
        </div>
        <span className="text-[#003D66] text-sm font-bold tracking-tight group-hover:text-[#005C99] transition-colors">GoNext On</span>
      </Link>

      {/* View switcher */}
      <ViewSwitcher />

      {/* Nav items */}
      <nav className="flex flex-col gap-0.5 px-3 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname.startsWith("/" + item.section)
          return (
            <Link
              key={item.section}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 px-3 h-9 rounded-lg text-sm transition-all duration-150",
                isActive
                  ? "border-l-[3px] border-[#003D66] bg-[#003D66]/5 text-[#003D66] font-semibold pl-[9px]"
                  : "text-muted-foreground hover:text-[#003D66] hover:bg-[#003D66]/5"
              )}
            >
              <Icon size={15} className="shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Sair at bottom */}
      <div className="px-3 pt-3 border-t border-border mt-2">
        <button className="flex items-center gap-2.5 w-full px-3 h-9 rounded-lg text-sm text-muted-foreground hover:text-danger hover:bg-danger-bg transition-all duration-150">
          <LogOut size={15} className="shrink-0" />
          Sair
        </button>
      </div>
    </aside>
  )
}
