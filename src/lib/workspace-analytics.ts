/** Real usage only: every figure is counted from the account's own stored records. */
export interface GenerationRow { status: string; funded_by: string; usage_month: string }
export interface ScriptSummaryRow { language: string; platform: string; words: number }
export interface WorkspaceAnalytics {
  scriptsSaved: number;
  wordsWritten: number;
  generationsCompleted: number;
  generationsFailed: number;
  freeScriptsThisMonth: number;
  creditScriptsThisMonth: number;
  creditsSpent: number;
  byLanguage: { label: string; count: number }[];
  byPlatform: { label: string; count: number }[];
}

function tally(values: string[]): { label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
export function countWords(text: string): number { return text.trim() ? text.trim().split(/\s+/u).length : 0; }

export function computeWorkspaceAnalytics(generations: GenerationRow[], scripts: ScriptSummaryRow[], ledgerDeltas: number[], month: string): WorkspaceAnalytics {
  const completed = generations.filter((row) => row.status === "completed");
  const thisMonth = completed.filter((row) => row.usage_month === month);
  return {
    scriptsSaved: scripts.length,
    wordsWritten: scripts.reduce((sum, row) => sum + row.words, 0),
    generationsCompleted: completed.length,
    generationsFailed: generations.filter((row) => row.status === "failed").length,
    freeScriptsThisMonth: thisMonth.filter((row) => row.funded_by === "free").length,
    creditScriptsThisMonth: thisMonth.filter((row) => row.funded_by === "credit").length,
    // Net of automatic refunds: a failed paid script returns its credit.
    creditsSpent: Math.max(0, -ledgerDeltas.reduce((sum, delta) => sum + delta, 0)),
    byLanguage: tally(scripts.map((row) => row.language)),
    byPlatform: tally(scripts.map((row) => row.platform)),
  };
}
