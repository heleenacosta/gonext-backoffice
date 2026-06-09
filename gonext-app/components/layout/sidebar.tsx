"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Building2, FileText, Users, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard",   href: "/dashboard",   section: "dashboard"   },
  { icon: Building2,       label: "Empresas",     href: "/empresas",    section: "empresas"    },
  { icon: FileText,        label: "Indicadores",  href: "/indicadores", section: "indicadores" },
  { icon: Users,           label: "Operadores",   href: "/operadores",  section: "operadores"  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-48 h-screen bg-[#1A1A2E] flex flex-col py-3 gap-1 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 mb-3">
        <div className="w-7 h-7 bg-white rounded-md flex items-center justify-center text-[10px] font-bold text-[#1A1A2E] shrink-0">
          GN
        </div>
        <span className="text-white text-sm font-semibold">GoNext On</span>
      </div>

      {/* Nav items */}
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = pathname.startsWith("/" + item.section)
        return (
          <Link
            key={item.section}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 mx-2 px-3 h-9 rounded-md text-sm transition-colors",
              isActive
                ? "bg-primary text-primary-foreground font-medium"
                : "text-[#9999AA] hover:text-white hover:bg-white/10"
            )}
          >
            <Icon size={15} className="shrink-0" />
            {item.label}
          </Link>
        )
      })}

      {/* Settings at bottom */}
      <Link
        href="/configuracoes"
        className="flex items-center gap-2.5 mx-2 px-3 h-9 rounded-md text-sm text-[#9999AA] hover:text-white hover:bg-white/10 transition-colors mt-auto"
      >
        <Settings size={15} className="shrink-0" />
        Configurações
      </Link>
    </aside>
  )
}
