import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "./useAppStore";
import { snagCode } from "../lib/defects";

describe("app store", () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.getState().resetDemo();
    useAppStore.getState().signIn("p-maya");
  });

  it("logs a new snag with the next number on the active project", () => {
    const created = useAppStore.getState().createDefect({
      projectId: "pr-riverside",
      title: "Missing drip flashing at 11B balcony",
      description: "Head flashing omitted at the slider.",
      trade: "waterproofing",
      severity: "major",
      floorId: "fl-11",
      unit: "11B",
      locationNote: "Balcony door head",
      assigneeId: "p-hana",
      dueDate: "2026-08-25T17:00:00.000Z",
    });
    expect(created.snagNumber).toBe(129);
    expect(snagCode(created.snagNumber)).toBe("SNAG-0129");
    expect(created.status).toBe("assigned");
    expect(created.assigneeId).toBe("p-hana");
    expect(created.reporterId).toBe("p-maya");
  });

  it("refuses illegal status jumps and records a legal one", () => {
    useAppStore.getState().updateStatus("d-04", "closed");
    expect(useAppStore.getState().defects.find((d) => d.id === "d-04")?.status).toBe(
      "open",
    );
    useAppStore.getState().updateStatus("d-04", "assigned");
    const updated = useAppStore.getState().defects.find((d) => d.id === "d-04");
    expect(updated?.status).toBe("assigned");
    expect(updated?.activity[0]?.kind).toBe("status");
  });

  it("posts comments onto the activity log", () => {
    useAppStore.getState().addComment("d-04", "  Painter booked for Thursday  ");
    const updated = useAppStore.getState().defects.find((d) => d.id === "d-04");
    expect(updated?.activity[0]?.message).toBe("Painter booked for Thursday");
  });
});
