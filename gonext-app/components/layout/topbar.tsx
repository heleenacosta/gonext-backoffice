import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface TopbarProps {
  title: string
  breadcrumb?: string
  actions?: React.ReactNode
}

export function Topbar({ title, breadcrumb, actions }: TopbarProps) {
  return (
    <header className="h-11 border-b border-border bg-card flex items-center px-5 gap-3 shrink-0">
      <div className="flex-1 min-w-0">
        {breadcrumb && (
          <p className="text-[10px] text-muted-foreground leading-none mb-0.5">{breadcrumb}</p>
        )}
        <h1 className="text-sm font-semibold text-foreground truncate">{title}</h1>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {actions}
        <Avatar className="h-7 w-7">
          <AvatarFallback className="text-[10px]">JM</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
