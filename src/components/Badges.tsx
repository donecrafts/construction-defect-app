import type { DefectStatus, Severity, Trade } from "../types";
import { cn } from "../lib/format";
import { severityLabel, statusLabel, tradeLabel } from "../lib/format";

const severityClass: Record<Severity, string> = {
  critical: "bg-red-700 text-white",
  major: "bg-orange-600 text-white",
  minor: "bg-amber-200 text-amber-950",
  observation: "bg-sky-100 text-sky-950",
};

const statusClass: Record<DefectStatus, string> = {
  open: "bg-stone-200 text-stone-800",
  assigned: "bg-amber-100 text-amber-950",
  "in-progress": "bg-orange-100 text-orange-950",
  "ready-for-inspection": "bg-teal-100 text-teal-950",
  closed: "bg-emerald-700 text-white",
  reopened: "bg-rose-100 text-rose-950",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        severityClass[severity],
      )}
    >
      {severityLabel(severity)}
    </span>
  );
}

export function StatusBadge({ status }: { status: DefectStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold",
        statusClass[status],
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

export function TradeChip({ trade }: { trade: Trade }) {
  return (
    <span className="inline-flex items-center rounded-sm border border-stone-300 bg-white px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-stone-600">
      {tradeLabel(trade)}
    </span>
  );
}

export function Avatar({
  initials,
  className,
}: {
  initials: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full bg-stone-800 text-[11px] font-semibold text-amber-100",
        className,
      )}
    >
      {initials}
    </span>
  );
}
