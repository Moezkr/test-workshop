export const COLORS = ["#22d3ee", "#a855f7", "#f59e0b", "#34d399", "#f87171", "#60a5fa"];
export const pct = (p) => (p.taskCount ? Math.round((p.doneCount / p.taskCount) * 100) : 0);
export function dueLabel(d) {
  if (!d) return null;
  const days = Math.ceil((new Date(d) - Date.now()) / 86400000);
  if (days < 0) return { text: `${-days}d overdue`, cls: "late" };
  if (days === 0) return { text: "due today", cls: "soon" };
  if (days <= 3) return { text: `in ${days}d`, cls: "soon" };
  return { text: new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" }), cls: "" };
}
