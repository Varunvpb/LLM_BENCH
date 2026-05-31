/** Simple accuracy scoring — Phase 3 will replace with DeepEval */

export function scoreResponse(expected: string, generated: string): number {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, "")
      .replace(/\s+/g, " ");

  const e = normalize(expected);
  const g = normalize(generated);

  if (!e || !g) return 0;
  if (e === g) return 1.0;
  if (g.includes(e) || e.includes(g)) return 0.92;

  const eWords = new Set(e.split(" ").filter(Boolean));
  const gWords = g.split(" ").filter(Boolean);
  if (eWords.size === 0) return 0;

  const overlap = gWords.filter((w) => eWords.has(w)).length;
  const recall = overlap / eWords.size;
  const precision = gWords.length > 0 ? overlap / gWords.length : 0;

  if (recall >= 0.8) return 0.85;
  if (recall >= 0.5) return 0.7;
  return Math.min(recall * 0.6 + precision * 0.4, 0.65);
}

export function computeAggregateScore(
  accuracy: number,
  latencyMs: number,
  cost: number
): number {
  const latencyScore = Math.max(0, 100 - latencyMs / 50);
  const costScore = Math.max(0, 100 - cost * 1000);
  return accuracy * 60 + (latencyScore / 100) * 20 + (costScore / 100) * 20;
}
