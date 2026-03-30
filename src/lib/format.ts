/**
 * Converts a database slug into a human-readable display label.
 * e.g. "market-entry" → "Market Entry", "m&a" → "M&A", "beginner" → "Foundational"
 */
export function formatLabel(slug: string): string {
  // Domain-specific overrides where the slug can't be mechanically derived
  if (slug === "m&a") return "M&A";
  if (slug === "beginner") return "Foundational";

  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

type ScoreTier = "high" | "mid" | "low";

/** Returns the performance tier for a numeric score. */
export function scoreTier(score: number): ScoreTier {
  if (score >= 85) return "high";
  if (score >= 70) return "mid";
  return "low";
}

/** CSS variable-based color for a score, respects dark/light mode. */
export function scoreColor(score: number): string {
  const tier = scoreTier(score);
  if (tier === "high") return "var(--sage)";
  if (tier === "mid") return "var(--warm)";
  return "var(--destructive)";
}

/** CSS variable-based gradient for score bars/rings. */
export function scoreGradient(score: number): string {
  const tier = scoreTier(score);
  if (tier === "high") return "linear-gradient(90deg, var(--chart-3), var(--sage))";
  if (tier === "mid") return "linear-gradient(90deg, var(--warm), var(--chart-4))";
  return "var(--destructive)";
}

/** Tailwind class tokens for score-colored text/bg (used in badge contexts). */
export function scoreClasses(score: number): string {
  const tier = scoreTier(score);
  if (tier === "high") return "text-sage";
  if (tier === "mid") return "text-warm";
  return "text-destructive";
}
