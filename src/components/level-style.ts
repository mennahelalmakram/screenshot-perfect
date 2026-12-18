import type { Level, ReasonKind } from "@/lib/analysis";

export const LEVEL_STYLE: Record<
  Level,
  { pill: string; soft: string; stroke: string; ink: string; dot: string }
> = {
  safe: {
    pill: "bg-safe-soft text-safe-ink border-safe/30",
    soft: "bg-safe-soft",
    stroke: "stroke-safe",
    ink: "text-safe-ink",
    dot: "bg-safe",
  },
  caution: {
    pill: "bg-caution-soft text-caution-ink border-caution/40",
    soft: "bg-caution-soft",
    stroke: "stroke-caution",
    ink: "text-caution-ink",
    dot: "bg-caution",
  },
  danger: {
    pill: "bg-danger-soft text-danger-ink border-danger/30",
    soft: "bg-danger-soft",
    stroke: "stroke-danger",
    ink: "text-danger-ink",
    dot: "bg-danger",
  },
};

export const REASON_STYLE: Record<ReasonKind, string> = {
  good: "bg-safe-soft text-safe-ink",
  warn: "bg-caution-soft text-caution-ink",
  bad: "bg-danger-soft text-danger-ink",
};
