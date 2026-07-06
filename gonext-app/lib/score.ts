/**
 * Utilitários compartilhados de score de governança.
 * Centraliza lógica antes duplicada em dashboard, empresas e empresas/[id].
 */

export const scoreColor = (s: number) =>
  s >= 80 ? "var(--color-success)" : s >= 60 ? "var(--color-warning)" : "var(--color-danger)"

export const scoreBg = (s: number) =>
  s >= 80 ? "var(--color-success-bg)" : s >= 60 ? "var(--color-warning-bg)" : "var(--color-danger-bg)"

export const scoreBadgeVariant = (s: number): "green" | "amber" | "red" =>
  s >= 80 ? "green" : s >= 60 ? "amber" : "red"

/** Iniciais (até 2 letras) a partir do nome da empresa/pessoa, para avatares. */
export const getInitials = (nome: string) =>
  nome
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
