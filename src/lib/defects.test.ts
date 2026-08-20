import { describe, expect, it } from "vitest";
import {
  allowedTransitions,
  canTransition,
  computeStats,
  emptyFilters,
  filterDefects,
  isOverdue,
  nextSnagNumber,
  snagCode,
  sortDefects,
  visibleDefects,
} from "./defects";
import type { Defect, Person } from "../types";

const now = new Date("2026-08-20T12:00:00.000Z");

function defect(partial: Partial<Defect> & Pick<Defect, "id" | "snagNumber">): Defect {
  return {
    projectId: "p1",
    title: "Crack",
    description: "Hairline",
    trade: "structural",
    severity: "major",
    status: "open",
    floorId: "f1",
    unit: "12A",
    locationNote: "Soffit",
    assigneeId: null,
    reporterId: "p-maya",
    dueDate: null,
    createdAt: "2026-08-18T10:00:00.000Z",
    updatedAt: "2026-08-18T10:00:00.000Z",
    photos: [],
    activity: [],
    ...partial,
  };
}

const inspector: Person = {
  id: "p-james",
  name: "James",
  role: "inspector",
  company: "Northline",
  initials: "JO",
  email: "j@x",
};

const electrician: Person = {
  id: "p-priya",
  name: "Priya",
  role: "contractor",
  trade: "electrical",
  company: "Volt",
  initials: "PS",
  email: "p@x",
};

describe("snag codes and numbering", () => {
  it("pads snag numbers", () => {
    expect(snagCode(7)).toBe("SNAG-0007");
    expect(snagCode(128)).toBe("SNAG-0128");
  });

  it("increments per project", () => {
    const defects = [
      defect({ id: "1", snagNumber: 12, projectId: "a" }),
      defect({ id: "2", snagNumber: 40, projectId: "b" }),
      defect({ id: "3", snagNumber: 9, projectId: "a" }),
    ];
    expect(nextSnagNumber(defects, "a")).toBe(13);
    expect(nextSnagNumber(defects, "c")).toBe(1);
  });
});

describe("status workflow", () => {
  it("only allows legal transitions", () => {
    expect(canTransition("open", "assigned")).toBe(true);
    expect(canTransition("open", "closed")).toBe(false);
    expect(canTransition("ready-for-inspection", "closed")).toBe(true);
    expect(canTransition("closed", "reopened")).toBe(true);
    expect(allowedTransitions("in-progress")).toEqual([
      "ready-for-inspection",
      "assigned",
    ]);
  });
});

describe("overdue and stats", () => {
  it("treats past-due open defects as overdue", () => {
    const open = defect({
      id: "1",
      snagNumber: 1,
      dueDate: "2026-08-19T17:00:00.000Z",
      status: "assigned",
    });
    const closed = defect({
      id: "2",
      snagNumber: 2,
      dueDate: "2026-08-19T17:00:00.000Z",
      status: "closed",
    });
    expect(isOverdue(open, now)).toBe(true);
    expect(isOverdue(closed, now)).toBe(false);
  });

  it("computes dashboard stats from the live register", () => {
    const defects = [
      defect({
        id: "1",
        snagNumber: 1,
        severity: "critical",
        status: "open",
        dueDate: "2026-08-01T00:00:00.000Z",
      }),
      defect({
        id: "2",
        snagNumber: 2,
        trade: "electrical",
        severity: "minor",
        status: "ready-for-inspection",
      }),
      defect({
        id: "3",
        snagNumber: 3,
        status: "closed",
        updatedAt: "2026-08-18T10:00:00.000Z",
      }),
    ];
    const stats = computeStats(defects, now);
    expect(stats.openCount).toBe(2);
    expect(stats.overdueCount).toBe(1);
    expect(stats.readyCount).toBe(1);
    expect(stats.closedThisWeek).toBe(1);
    expect(stats.bySeverity.critical).toBe(1);
    expect(stats.byStatus.closed).toBe(1);
  });
});

describe("filters and visibility", () => {
  const defects = [
    defect({
      id: "1",
      snagNumber: 118,
      title: "Slab soffit crack",
      trade: "structural",
      assigneeId: "p-omar",
    }),
    defect({
      id: "2",
      snagNumber: 119,
      title: "Island sockets",
      trade: "electrical",
      status: "in-progress",
      assigneeId: "p-priya",
    }),
  ];

  it("matches snag codes and free text", () => {
    const found = filterDefects(defects, {
      ...emptyFilters,
      query: "snag-0119",
    });
    expect(found.map((d) => d.id)).toEqual(["2"]);
  });

  it("filters by trade and unassigned", () => {
    const byTrade = filterDefects(defects, {
      ...emptyFilters,
      trades: ["electrical"],
    });
    expect(byTrade).toHaveLength(1);
    const unassigned = filterDefects(
      [
        ...defects,
        defect({ id: "3", snagNumber: 3, assigneeId: null, title: "Paint" }),
      ],
      { ...emptyFilters, assigneeId: "unassigned" },
    );
    expect(unassigned.map((d) => d.id)).toEqual(["3"]);
  });

  it("lets contractors see their trade plus assigned work", () => {
    expect(visibleDefects(defects, inspector)).toHaveLength(2);
    expect(visibleDefects(defects, electrician).map((d) => d.id)).toEqual(["2"]);
  });

  it("sorts open critical work ahead of closed items", () => {
    const sorted = sortDefects([
      defect({ id: "c", snagNumber: 1, status: "closed", severity: "critical" }),
      defect({ id: "m", snagNumber: 2, status: "open", severity: "minor" }),
      defect({ id: "k", snagNumber: 3, status: "open", severity: "critical" }),
    ]);
    expect(sorted.map((d) => d.id)).toEqual(["k", "m", "c"]);
  });
});

describe("empty filter defaults", () => {
  it("starts with no chips selected", () => {
    expect(emptyFilters.statuses).toEqual([]);
    expect(emptyFilters.overdueOnly).toBe(false);
  });
});
