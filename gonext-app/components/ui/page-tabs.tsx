"use client"
import * as React from "react"
import * as RadixTabs from "@radix-ui/react-tabs"
import { cn } from "@/lib/utils"

export const PageTabs = RadixTabs.Root

export function PageTabsList({ className, ...props }: React.ComponentProps<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List
      className={cn(
        "flex items-end border-b border-border bg-card px-5 gap-1",
        className
      )}
      {...props}
    />
  )
}

export function PageTabsTrigger({ className, ...props }: React.ComponentProps<typeof RadixTabs.Trigger>) {
  return (
    <RadixTabs.Trigger
      className={cn(
        "relative flex items-center gap-2 px-5 pt-4 pb-3",
        "text-sm font-medium text-muted-foreground whitespace-nowrap cursor-pointer",
        "border-b-2 border-transparent -mb-px transition-colors duration-150",
        "hover:text-foreground hover:bg-accent/30 rounded-t-md",
        "data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:font-semibold",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
        "data-[state=active]:[&_svg]:text-primary",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
        className
      )}
      {...props}
    />
  )
}

export function PageTabsContent({ className, ...props }: React.ComponentProps<typeof RadixTabs.Content>) {
  return (
    <RadixTabs.Content
      className={cn("flex-1 overflow-auto outline-none", className)}
      {...props}
    />
  )
}
