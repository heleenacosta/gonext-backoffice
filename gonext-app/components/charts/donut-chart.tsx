"use client"
import { Pie, PieChart, Cell, Label } from "recharts"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

// ── Donut genérico no padrão shadcn/ui charts (recharts) ─────────
export function DonutChart({
  data, config, centerLabel, centerSub, centerColor,
  innerRadius = "70%", outerRadius = "100%", startAngle = 90, endAngle = -270,
  className, centerLabelClassName = "text-xl", centerSubClassName = "text-[10px]", centerSubGap = 16,
}: {
  data: { name: string; value: number; fill: string }[]
  config: ChartConfig
  centerLabel?: string
  centerSub?: string
  centerColor?: string
  innerRadius?: string | number
  outerRadius?: string | number
  startAngle?: number
  endAngle?: number
  className?: string
  centerLabelClassName?: string
  centerSubClassName?: string
  centerSubGap?: number
}) {
  return (
    <ChartContainer config={config} className={cn("mx-auto aspect-square w-full", className)}>
      <PieChart>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          strokeWidth={3}
          stroke="var(--card)"
          paddingAngle={2}
          cornerRadius={6}
          animationDuration={700}
          animationEasing="ease-out"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
          {centerLabel && (
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className={cn("font-bold", centerLabelClassName)}
                        fill={centerColor ?? "var(--foreground)"}
                      >
                        {centerLabel}
                      </tspan>
                      {centerSub && (
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy ?? 0) + centerSubGap}
                          className={cn("fill-muted-foreground", centerSubClassName)}
                        >
                          {centerSub}
                        </tspan>
                      )}
                    </text>
                  )
                }
              }}
            />
          )}
        </Pie>
      </PieChart>
    </ChartContainer>
  )
}
