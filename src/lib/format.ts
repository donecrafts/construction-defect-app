import type { DefectStatus, ProjectStatus, Role, Severity, Trade } from "../types";

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return dateFmt.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

export function relativeDay(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const startNow = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const startThen = Date.UTC(
    then.getFullYear(),
    then.getMonth(),
    then.getDate(),
  );
  const diff = Math.round((startThen - startNow) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 1) return `In ${diff} days`;
  return `${Math.abs(diff)} days ago`;
}

export function tradeLabel(trade: Trade): string {
  const labels: Record<Trade, string> = {
    structural: "Structural",
    electrical: "Electrical",
    plumbing: "Plumbing",
    hvac: "HVAC",
    waterproofing: "Waterproofing",
    finishes: "Finishes",
    carpentry: "Carpentry",
    "fire-safety": "Fire safety",
    external: "External",
  };
  return labels[trade];
}

export function statusLabel(status: DefectStatus): string {
  const labels: Record<DefectStatus, string> = {
    open: "Open",
    assigned: "Assigned",
    "in-progress": "In progress",
    "ready-for-inspection": "Ready for inspection",
    closed: "Closed",
    reopened: "Reopened",
  };
  return labels[status];
}

export function severityLabel(severity: Severity): string {
  return severity.charAt(0).toUpperCase() + severity.slice(1);
}

export function roleLabel(role: Role): string {
  const labels: Record<Role, string> = {
    "site-manager": "Site manager",
    inspector: "QA inspector",
    contractor: "Trade contractor",
  };
  return labels[role];
}

export function projectStatusLabel(status: ProjectStatus): string {
  const labels: Record<ProjectStatus, string> = {
    active: "In construction",
    handover: "Handover",
    complete: "Complete",
  };
  return labels[status];
}
