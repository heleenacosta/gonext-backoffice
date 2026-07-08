"use client"
import * as React from "react"
import { cn } from "@/lib/utils"

// Minimal headless dropdown — no Radix dependency needed
type DropdownCtx = { open: boolean; setOpen: (v: boolean) => void }
const DropdownCtx = React.createContext<DropdownCtx>({ open: false, setOpen: () => {} })

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <DropdownCtx.Provider value={{ open, setOpen }}>
      <div className="relative inline-block">
        {children}
      </div>
    </DropdownCtx.Provider>
  )
}

export function DropdownMenuTrigger({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) {
  const { open, setOpen } = React.useContext(DropdownCtx)
  const child = React.Children.only(children) as React.ReactElement<any>
  if (asChild) {
    return React.cloneElement(child, {
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation()
        setOpen(!open)
        child.props.onClick?.(e)
      },
    })
  }
  return (
    <button onClick={e => { e.stopPropagation(); setOpen(!open) }}>
      {children}
    </button>
  )
}

type ContentProps = {
  children: React.ReactNode
  align?: "start" | "end" | "center"
  className?: string
}

export function DropdownMenuContent({ children, align = "end", className }: ContentProps) {
  const { open, setOpen } = React.useContext(DropdownCtx)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open, setOpen])

  if (!open) return null
  return (
    <div
      ref={ref}
      className={cn(
        "absolute z-50 mt-1 min-w-[8rem] overflow-hidden rounded-xl border bg-white shadow-lg py-1",
        align === "end" ? "right-0" : align === "start" ? "left-0" : "left-1/2 -translate-x-1/2",
        className
      )}
    >
      {children}
    </div>
  )
}

export function DropdownMenuItem({
  children, className, onClick, disabled, title
}: { children: React.ReactNode; className?: string; onClick?: () => void; disabled?: boolean; title?: string }) {
  const { setOpen } = React.useContext(DropdownCtx)
  return (
    <button
      disabled={disabled}
      title={title}
      className={cn(
        "flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors",
        disabled && "opacity-40 cursor-not-allowed hover:bg-transparent",
        className
      )}
      onClick={e => {
        e.stopPropagation()
        if (disabled) return
        setOpen(false)
        onClick?.()
      }}
    >
      {children}
      {disabled && (
        <span className="ml-auto text-[9px] font-semibold bg-muted px-1.5 py-0.5 rounded text-muted-foreground">Em breve</span>
      )}
    </button>
  )
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn("my-1 h-px bg-border", className)} />
}

export function DropdownMenuLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-3 py-1.5 text-xs font-semibold text-muted-foreground", className)}>{children}</div>
}
