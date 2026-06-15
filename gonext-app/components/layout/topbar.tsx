"use client"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search } from "lucide-react"

interface TopbarProps {
  title?: string
  search?: boolean
  searchPlaceholder?: string
  actions?: React.ReactNode
  userName?: string
  userRole?: string
  userInitials?: string
}

export function Topbar({
  title, search, searchPlaceholder = "Buscar empresa, indicador ou projeto...", actions,
  userName = "Helena C.", userRole = "Consultora", userInitials = "HC",
}: TopbarProps) {
  return (
    <header className="h-14 border-b border-border bg-card flex items-center px-6 gap-4 shrink-0">
      {/* Left: search or title */}
      <div className="flex-1 min-w-0">
        {search ? (
          <div className="relative max-w-sm">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              className="w-full h-8 pl-9 pr-10 rounded-lg border border-border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none inline-flex items-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground">
              /
            </kbd>
          </div>
        ) : (
          <h1 className="text-base font-semibold text-foreground truncate">{title}</h1>
        )}
      </div>

      {/* Right: actions + avatar */}
      <div className="flex items-center gap-2 shrink-0">
        {actions}
        <div className="flex items-center gap-2 pl-2 border-l border-border ml-1">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">{userInitials}</AvatarFallback>
          </Avatar>
          <div className="leading-none">
            <p className="text-xs font-semibold text-foreground">{userName}</p>
            <p className="text-[10px] text-muted-foreground">{userRole}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
