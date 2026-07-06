"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  Shield,
  LogOut,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ViewSwitcher } from "@/components/layout/view-switcher"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard",               href: "/cliente/dashboard",  exact: true },
  { icon: Briefcase,       label: "Projetos",                href: "/cliente/projetos",   exact: false },
  { icon: GraduationCap,  label: "Desenvolvimento Pessoal", href: "/cliente/familia/pdi", exact: false },
  { icon: Shield,          label: "Conselho",                href: "/cliente/conselho",   exact: false },
]

function NavItem({
  icon: Icon,
  label,
  href,
  isActive,
}: {
  icon: typeof LayoutDashboard
  label: string
  href: string
  isActive: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 px-3 h-9 rounded-lg text-sm transition-all duration-150",
        isActive
          ? "border-l-[3px] border-primary bg-primary/6 text-primary font-semibold pl-[9px]"
          : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
      )}
    >
      <Icon size={14} className="shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  )
}

export function SidebarCliente() {
  const pathname = usePathname()

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href || pathname === href + "/"
    return pathname.startsWith(href)
  }

  return (
    <aside className="w-52 h-screen bg-white border-r border-border flex flex-col shrink-0 overflow-y-auto">

      {/* ── Logo ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border shrink-0">
        <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-[#003D66]">
          <span className="text-white text-[10px] font-bold">GN</span>
        </div>
        <span className="text-[#003D66] text-sm font-bold tracking-tight leading-none">GoNext On</span>
      </div>

      {/* ── View switcher ────────────────────────────────────── */}
      <div className="pt-3">
        <ViewSwitcher />
      </div>

      {/* ── Nav ──────────────────────────────────────────────── */}
      <nav className="flex flex-col gap-0.5 px-2 pt-2 flex-1">
        {navItems.map((item) => (
          <NavItem
            key={item.href}
            icon={item.icon}
            label={item.label}
            href={item.href}
            isActive={isActive(item.href, item.exact)}
          />
        ))}
      </nav>

      {/* ── Sair ─────────────────────────────────────────────── */}
      <div className="px-2 pb-4 pt-3 border-t border-border mt-2 shrink-0">
        <button className="flex items-center gap-2.5 w-full px-3 h-9 rounded-lg text-sm text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-all duration-150">
          <LogOut size={14} className="shrink-0" />
          Sair
        </button>
      </div>
    </aside>
  )
}
