// ── Risk utilities — single source of truth ──
// Used by: IntelligenceCard, HabitRow, dashboard API

export interface RiskConfig {
  label: string;
  color: string;
  hex: string;  // for rgba()
  icon: string; // accessibility: never use color alone
}

export function getRiskConfig(score: number): RiskConfig {
  if (score <= 30) return { label: "Low Risk", color: "#22c55e", hex: "34,197,94", icon: "↓" };
  if (score <= 60) return { label: "Moderate", color: "#eab308", hex: "234,179,8", icon: "→" };
  if (score <= 80) return { label: "High Risk", color: "#f97316", hex: "249,115,22", icon: "↑" };
  return { label: "Critical", color: "#ef4444", hex: "239,68,68", icon: "⚠" };
}

export function getRiskColor(score: number): string {
  return getRiskConfig(score).color;
}
