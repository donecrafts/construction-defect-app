import type {
  Defect,
  DefectFilters,
  DefectStatus,
  DashboardStats,
  Person,
  Severity,
  Trade,
} from "../types";

export const SEVERITIES: Severity[] = [
  "critical",
  "major",
  "minor",
  "observation",
];

export const STATUSES: DefectStatus[] = [
  "open",
  "assigned",
  "in-progress",
  "ready-for-inspection",
  "closed",
  "reopened",
];

export const TRADES: Trade[] = [
  "structural",
  "electrical",
  "plumbing",
  "hvac",
  "waterproofing",
  "finishes",
  "carpentry",
  "fire-safety",
  "external",
];

export const OPEN_STATUSES: DefectStatus[] = [
  "open",
  "assigned",
  "in-progress",
  "ready-for-inspection",
  "reopened",
];

const TRANSITIONS: Record<DefectStatus, DefectStatus[]> = {
  open: ["assigned", "in-progress"],
  assigned: ["in-progress", "open"],
  "in-progress": ["ready-for-inspection", "assigned"],
  "ready-for-inspection": ["closed", "in-progress"],
  closed: ["reopened"],
  reopened: ["in-progress", "assigned"],
};

export function allowedTransitions(status: DefectStatus): DefectStatus[] {
  return TRANSITIONS[status];
}

export function canTransition(from: DefectStatus, to: DefectStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function snagCode(snagNumber: number): string {
  return `SNAG-${String(snagNumber).padStart(4, "0")}`;
}

export function nextSnagNumber(defects: Defect[], projectId: string): number {
  const max = defects
    .filter((d) => d.projectId === projectId)
    .reduce((acc, d) => Math.max(acc, d.snagNumber), 0);
  return max + 1;
}

export function isOverdue(
  defect: Pick<Defect, "dueDate" | "status">,
  now: Date = new Date(),
): boolean {
  if (!defect.dueDate || defect.status === "closed") return false;
  return new Date(defect.dueDate).getTime() < now.getTime();
}

export function isClosedThisWeek(
  defect: Pick<Defect, "status" | "updatedAt">,
  now: Date = new Date(),
): boolean {
  if (defect.status !== "closed") return false;
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  return new Date(defect.updatedAt).getTime() >= weekAgo.getTime();
}

export function matchesQuery(defect: Defect, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    snagCode(defect.snagNumber),
    defect.title,
    defect.description,
    defect.unit,
    defect.locationNote,
    defect.trade,
    defect.severity,
    defect.status,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export function filterDefects(
  defects: Defect[],
  filters: DefectFilters,
  now: Date = new Date(),
): Defect[] {
  return defects.filter((defect) => {
    if (!matchesQuery(defect, filters.query)) return false;
    if (filters.statuses.length && !filters.statuses.includes(defect.status)) {
      return false;
    }
    if (
      filters.severities.length &&
      !filters.severities.includes(defect.severity)
    ) {
      return false;
    }
    if (filters.trades.length && !filters.trades.includes(defect.trade)) {
      return false;
    }
    if (filters.assigneeId === "unassigned" && defect.assigneeId !== null) {
      return false;
    }
    if (
      filters.assigneeId !== "all" &&
      filters.assigneeId !== "unassigned" &&
      defect.assigneeId !== filters.assigneeId
    ) {
      return false;
    }
    if (filters.overdueOnly && !isOverdue(defect, now)) return false;
    return true;
  });
}

export function visibleDefects(defects: Defect[], person: Person): Defect[] {
  if (person.role !== "contractor") return defects;
  return defects.filter(
    (d) => d.assigneeId === person.id || d.trade === person.trade,
  );
}

export function computeStats(
  defects: Defect[],
  now: Date = new Date(),
): DashboardStats {
  const bySeverity: Record<Severity, number> = {
    critical: 0,
    major: 0,
    minor: 0,
    observation: 0,
  };
  const byStatus: Record<DefectStatus, number> = {
    open: 0,
    assigned: 0,
    "in-progress": 0,
    "ready-for-inspection": 0,
    closed: 0,
    reopened: 0,
  };
  const tradeMap = new Map<Trade, { open: number; closed: number }>();
  for (const trade of TRADES) tradeMap.set(trade, { open: 0, closed: 0 });

  let openCount = 0;
  let overdueCount = 0;
  let readyCount = 0;
  let closedThisWeek = 0;

  for (const defect of defects) {
    byStatus[defect.status] += 1;
    const bucket = tradeMap.get(defect.trade);
    if (defect.status === "closed") {
      if (bucket) bucket.closed += 1;
      if (isClosedThisWeek(defect, now)) closedThisWeek += 1;
    } else {
      openCount += 1;
      bySeverity[defect.severity] += 1;
      if (bucket) bucket.open += 1;
      if (isOverdue(defect, now)) overdueCount += 1;
      if (defect.status === "ready-for-inspection") readyCount += 1;
    }
  }

  return {
    openCount,
    overdueCount,
    readyCount,
    closedThisWeek,
    bySeverity,
    byStatus,
    byTrade: TRADES.map((trade) => ({ trade, ...tradeMap.get(trade)! })),
  };
}

export function severityRank(severity: Severity): number {
  const ranks: Record<Severity, number> = {
    critical: 0,
    major: 1,
    minor: 2,
    observation: 3,
  };
  return ranks[severity];
}

export function sortDefects(defects: Defect[]): Defect[] {
  return [...defects].sort((a, b) => {
    const openA = a.status === "closed" ? 1 : 0;
    const openB = b.status === "closed" ? 1 : 0;
    if (openA !== openB) return openA - openB;
    const sev = severityRank(a.severity) - severityRank(b.severity);
    if (sev !== 0) return sev;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export const emptyFilters: DefectFilters = {
  query: "",
  statuses: [],
  severities: [],
  trades: [],
  assigneeId: "all",
  overdueOnly: false,
};
