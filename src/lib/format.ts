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
