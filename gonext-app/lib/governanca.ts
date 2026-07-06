// ── Modelo de maturidade de governança ───────────────────────────
// Compartilhado entre a visão backoffice e a visão cliente.

export type Unidade = { uf: string; nome: string; score: number }

export const NIVEIS = [
  { nome: "Elementar", min: 0,  max: 25,  cor: "#E8A0A0" },
  { nome: "Informal",  min: 25, max: 50,  cor: "#C9CDD6" },
  { nome: "Efetivo",   min: 50, max: 75,  cor: "#003D66" },
  { nome: "Avançado",  min: 75, max: 100, cor: "#A9AEBB" },
]

export function nivelFromScore(score: number) {
  return NIVEIS.find(n => score >= n.min && score <= n.max) ?? NIVEIS[0]
}
