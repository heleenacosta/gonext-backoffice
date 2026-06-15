"use client"
import { Pie, PieChart, Cell, Label } from "recharts"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { NIVEIS } from "@/lib/governanca"

// ── Gauge de maturidade de governança ────────────────────────────
export function GaugeChart({ pct }: { pct: number }) {
  const activeIdx = NIVEIS.findIndex(n => pct >= n.min && pct <= n.max)
  const nivel = NIVEIS[activeIdx] ?? NIVEIS[0]

  // Zonas de maturidade (faixa de fundo)
  const zonas = NIVEIS.map(n => ({ name: n.nome, value: n.max - n.min, fill: n.cor }))
  // Progresso atual sobre as zonas
  const progresso = [
    { name: "progresso", value: pct, fill: "#534AB7" },
    { name: "restante", value: 100 - pct, fill: "transparent" },
  ]

  const config = Object.fromEntries(
    NIVEIS.map(n => [n.nome, { label: n.nome, color: n.cor }])
  ) satisfies ChartConfig

  return (
    <div className="flex flex-col items-center justify-center h-full w-full gap-3">
      <div className="relative w-full max-w-[280px] h-[170px]">
        <ChartContainer config={config} className="mx-auto aspect-auto h-full w-full">
          <PieChart>
            {/* Zonas de maturidade (fundo) */}
            <Pie
              data={zonas}
              dataKey="value"
              nameKey="name"
              innerRadius="78%"
              outerRadius="100%"
              startAngle={180}
              endAngle={0}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {zonas.map((z, i) => <Cell key={i} fill={z.fill} />)}
            </Pie>
            {/* Progresso atual */}
            <Pie
              data={progresso}
              dataKey="value"
              nameKey="name"
              innerRadius="56%"
              outerRadius="74%"
              startAngle={180}
              endAngle={0}
              stroke="none"
              cornerRadius={8}
              animationDuration={800}
              animationEasing="ease-out"
              animationBegin={150}
            >
              {progresso.map((p, i) => <Cell key={i} fill={p.fill} />)}
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 6} className="text-3xl font-bold" fill={nivel.cor}>
                          {pct}%
                        </tspan>
                        <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 18} className="fill-muted-foreground text-sm">
                          {nivel.nome}
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <span className="absolute left-1 bottom-2 text-xs text-[#9999AA]">0%</span>
        <span className="absolute right-1 bottom-2 text-xs text-[#9999AA]">100%</span>
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 w-full max-w-[220px]">
        {NIVEIS.map((n, i) => (
          <div key={n.nome} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: n.cor }} />
            <span className={`text-xs ${i === activeIdx ? "font-bold text-foreground" : "text-muted-foreground"}`}>
              {n.nome}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
