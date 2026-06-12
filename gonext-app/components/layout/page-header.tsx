interface PageHeaderProps {
  breadcrumb?: string
  title: string
  description?: string
  children: React.ReactNode
}

// Bloco branco que envolve o conteúdo da página, com breadcrumb, título e
// descrição no topo — separa visualmente o cabeçalho da página do fundo cinza.
export function PageHeader({ breadcrumb, title, description, children }: PageHeaderProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          {breadcrumb && (
            <p className="text-[11px] text-muted-foreground mb-1.5">{breadcrumb}</p>
          )}
          <h1 className="text-base font-semibold text-foreground">{title}</h1>
          {description && (
            <p className="text-xs text-muted-foreground mt-1 max-w-2xl">{description}</p>
          )}
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}
